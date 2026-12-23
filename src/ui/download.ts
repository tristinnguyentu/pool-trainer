import { COARSE_QUERY } from './hooks/useMediaQuery';

export function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Safari reads the blob after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The share sheet on a touch device, where an installed app cannot rely on a download. */
export async function saveFile(filename: string, text: string, download = downloadText): Promise<void> {
  const data = { files: [new File([text], filename, { type: 'application/json' })] };
  if (window.matchMedia(COARSE_QUERY).matches && navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return; // the player cancelled
    }
  }
  download(filename, text);
}
