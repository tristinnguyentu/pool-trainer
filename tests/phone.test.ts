import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/sw/sw.js?raw';
import { saveFile } from '../src/ui/download';
import { createScreenLock } from '../src/ui/hooks/useKeepScreenOn';

const BASE = 'https://host.test/pool-trainer/';
const FILES = [
  ['index.html', 'sha256-a'],
  ['assets/app-1.js', 'sha256-b'],
];

type Handler = (event: Record<string, unknown>) => void;

/** One origin's Cache Storage, listed in creation order as browsers do. */
function fakeCaches(server: Map<string, string>) {
  const stores = new Map<string, Map<string, Response>>();
  return {
    stores,
    has: async (name: string) => stores.has(name),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    open: async (name: string) => {
      const entries = stores.get(name) ?? new Map<string, Response>();
      stores.set(name, entries);
      return {
        match: async (key: string | { url: string }) =>
          entries.get(typeof key === 'string' ? key : key.url)?.clone(),
        addAll: async (requests: Request[]) => {
          const bodies = requests.map((r) => {
            const body = server.get(r.url);
            if (body === undefined) throw new TypeError('failed to fetch');
            return [r.url, new Response(body)] as const;
          });
          bodies.forEach(([url, response]) => entries.set(url, response));
        },
      };
    },
  };
}

/** Runs the worker as the build ships it, against a server the test controls. */
function startWorker(
  version: string,
  caches: ReturnType<typeof fakeCaches>,
  fetch: (request: unknown, init?: RequestInit) => Promise<Response>,
) {
  const handlers: Record<string, Handler> = {};
  const self = {
    location: { href: `${BASE}sw.js` },
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
  };
  new Function('self', 'caches', 'fetch', 'VERSION', 'FILES', worker)(self, caches, fetch, version, FILES);
  const lifecycle = (type: 'install' | 'activate') => {
    let done: Promise<unknown> = Promise.resolve();
    handlers[type]({ waitUntil: (p: Promise<unknown>) => (done = p) });
    return done;
  };
  const get = (path: string, mode = 'cors'): Promise<Response> | null => {
    let answer: Promise<Response> | null = null;
    handlers.fetch({
      request: { method: 'GET', url: BASE + path, mode },
      respondWith: (p: Promise<Response>) => (answer = p),
    });
    return answer;
  };
  return { lifecycle, get };
}

const site = (tag: string) => new Map(FILES.map(([path]) => [BASE + path, `${tag} ${path}`]));
const offline = () => Promise.reject(new TypeError('offline'));
const text = async (response: Promise<Response> | null) => (await response!).text();

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('offline worker', () => {
  it('keeps serving the old version when the next install is interrupted', async () => {
    const server = site('v1');
    const caches = fakeCaches(server);
    const v1 = startWorker('1', caches, offline);
    await v1.lifecycle('install');

    server.delete(`${BASE}assets/app-1.js`);
    await expect(startWorker('2', caches, offline).lifecycle('install')).rejects.toThrow();

    expect([...caches.stores.keys()]).toEqual(['pool-trainer-1']);
    expect(await text(v1.get('', 'navigate'))).toBe('v1 index.html');
    expect(await text(v1.get('assets/app-1.js'))).toBe('v1 assets/app-1.js');
  });

  it('takes a page from the network, or from the cache when that fails or takes over 3 seconds', async () => {
    const caches = fakeCaches(site('cached'));
    // Unless revalidated, the browser's HTTP cache answers with the last page.
    let network = async (init?: RequestInit) => new Response(init?.cache === 'no-cache' ? 'new page' : 'last page');
    const sw = startWorker('1', caches, (_request, init) => network(init));
    await sw.lifecycle('install');

    expect(await text(sw.get('', 'navigate'))).toBe('new page');
    network = async () => new Response('gateway', { status: 502 });
    expect(await text(sw.get('', 'navigate'))).toBe('cached index.html');

    vi.useFakeTimers();
    network = () => new Promise(() => {});
    const slow = sw.get('', 'navigate');
    await vi.advanceTimersByTimeAsync(3000);
    expect(await text(slow)).toBe('cached index.html');
    // a network page never enters the version's cache
    expect(await (await caches.open('pool-trainer-1')).match(BASE)).toBeUndefined();
  });

  it('on activate drops only this app’s older caches', async () => {
    const caches = fakeCaches(site('v2'));
    await caches.open('pool-trainer-1');
    await caches.open('another-app-1');
    const v2 = startWorker('2', caches, offline);
    await v2.lifecycle('install');
    await caches.open('pool-trainer-3'); // a newer worker, mid-install

    await v2.lifecycle('activate');

    expect([...caches.stores.keys()]).toEqual(['another-app-1', 'pool-trainer-2', 'pool-trainer-3']);
  });
});

describe('screen lock', () => {
  function setup() {
    vi.useFakeTimers();
    const state = { held: 0, refuse: false, visible: true };
    const lock = createScreenLock(
      async () => {
        if (state.refuse) throw new Error('refused');
        state.held += 1;
        return { release: async () => void (state.held -= 1), addEventListener: () => {} };
      },
      () => state.visible,
    );
    return { state, lock, settle: () => vi.advanceTimersByTimeAsync(0) };
  }

  it('lets go 10 minutes after the last touch and takes hold again on the next', async () => {
    const { state, lock, settle } = setup();
    lock.setWanted(true);
    await vi.advanceTimersByTimeAsync(9 * 60_000);
    lock.touch();
    await vi.advanceTimersByTimeAsync(9 * 60_000);
    expect(state.held).toBe(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(state.held).toBe(0);
    lock.touch();
    await settle();
    expect(state.held).toBe(1);
  });

  it('asks again after a refusal, and holds nothing once unwanted', async () => {
    const { state, lock, settle } = setup();
    state.refuse = true;
    lock.setWanted(true);
    await settle();
    state.refuse = false;
    lock.touch();
    lock.setWanted(false); // before the request has answered
    await settle();
    expect(state.held).toBe(0);
  });
});

describe('backup from a phone', () => {
  async function save(failure: string | null) {
    const share = vi.fn(async () => {
      if (failure) throw Object.assign(new Error(failure), { name: failure });
    });
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    vi.stubGlobal('navigator', { canShare: () => true, share });
    const download = vi.fn();
    await saveFile('backup.json', '{}', download);
    return { shared: share.mock.calls.length, downloaded: download.mock.calls.length };
  }

  it('shares the file, and downloads it only when sharing fails', async () => {
    expect(await save(null)).toEqual({ shared: 1, downloaded: 0 });
    expect(await save('AbortError')).toEqual({ shared: 1, downloaded: 0 });
    expect(await save('NotAllowedError')).toEqual({ shared: 1, downloaded: 1 });
  });
});
