import { BALL_R as R, CUSHIONS, POCKETS, clamp, clamp01, pocketAimPoint, pocketById, reflectOverRail } from './constants';
import type { AimSpec, Ball, Frame, Guides, RailName, Scene, SimEvent, SimResult, Spin, Vec2 } from './types';

const G = 386.1;
const SLIDE = 0.2 * G;
const ROLL = 0.01 * G;
const MAX_T = 40;
export const CUSHION_RESTITUTION = 0.78;
export const CUSHION_FRICTION = 0.2;
const EPS = 1e-8;

export interface MovingBall extends Ball {
  vx: number;
  vy: number;
  wx: number;
  wy: number;
  wz: number;
}

export function cueSpeedMph(power: number): number { return 1 + 17 * clamp01(power) ** 2; }
export function powerForMph(mph: number): number { return Math.sqrt(clamp01((mph - 1) / 17)); }

function unit(x: number, y: number): Vec2 {
  const d = Math.hypot(x, y);
  return d > EPS ? { x: x / d, y: y / d } : { x: 1, y: 0 };
}
function angle(a: Vec2, b: Vec2): number { return Math.atan2(b.y - a.y, b.x - a.x); }
function wrap(a: number): number { return Math.atan2(Math.sin(a), Math.cos(a)); }
function find(balls: Ball[], id: string) { return balls.find(b => b.id === id && !b.pocketed); }
export function ghostBallPos(ball: Vec2 | null | undefined, target: Vec2 | null | undefined): Vec2 {
  if (!ball) return { x: 0, y: 0 };
  if (!target) return { ...ball };
  const u = unit(target.x - ball.x, target.y - ball.y);
  return { x: ball.x - 2 * R * u.x, y: ball.y - 2 * R * u.y };
}
export function mirrorPoint(p: Vec2 | null | undefined, rail: RailName): Vec2 {
  return p ? reflectOverRail(p, rail) : { x: 0, y: 0 };
}

interface Motion { ax: number; ay: number; awx: number; awy: number; end: number; rolling: boolean }
function motion(b: MovingBall): Motion {
  const ux = b.vx - R * b.wy, uy = b.vy + R * b.wx;
  const slip = Math.hypot(ux, uy), speed = Math.hypot(b.vx, b.vy);
  if (slip > 1e-7) {
    const ax = -SLIDE * ux / slip, ay = -SLIDE * uy / slip;
    return { ax, ay, awx: 2.5 * ay / R, awy: -2.5 * ax / R,
      end: slip / (3.5 * SLIDE), rolling: false };
  }
  if (speed > EPS) {
    const ax = -ROLL * b.vx / speed, ay = -ROLL * b.vy / speed;
    return { ax, ay, awx: -ay / R, awy: ax / R, end: speed / ROLL, rolling: true };
  }
  return { ax: 0, ay: 0, awx: 0, awy: 0, end: Infinity, rolling: true };
}
function advance(b: MovingBall, m: Motion, dt: number) {
  b.x += b.vx * dt + m.ax * dt * dt / 2;
  b.y += b.vy * dt + m.ay * dt * dt / 2;
  b.vx += m.ax * dt; b.vy += m.ay * dt;
  b.wx += m.awx * dt; b.wy += m.awy * dt;
  b.wz = Math.sign(b.wz) * Math.max(0, Math.abs(b.wz) - 10 * dt);
  if (dt >= m.end - 1e-10) {
    if (m.rolling) b.vx = b.vy = b.wx = b.wy = 0;
    else { b.wx = -b.vy / R; b.wy = b.vx / R; }
  }
}
export function advanceCloth(ball: MovingBall, seconds: number): void {
  let remaining = seconds;
  while (remaining > EPS) {
    const m = motion(ball), dt = Math.min(remaining, m.end);
    advance(ball, m, dt); remaining -= dt;
  }
}
export function kineticEnergy(b: MovingBall): number {
  return (b.vx ** 2 + b.vy ** 2) / 2 + R * R / 5 * (b.wx ** 2 + b.wy ** 2 + b.wz ** 2);
}
export function resolveBallContact(a: MovingBall, b: MovingBall): void {
  const n = unit(b.x - a.x, b.y - a.y), tx = -n.y, ty = n.x;
  const vn = (a.vx - b.vx) * n.x + (a.vy - b.vy) * n.y;
  if (vn <= 0) return;
  const jn = 1.95 * vn / 2;
  const ut = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty + R * (a.wz + b.wz);
  const uz = R * ((a.wx + b.wx) * n.y - (a.wy + b.wy) * n.x);
  const slip = Math.hypot(ut, uz);
  const mu = 0.009951 + 0.108 * Math.exp(-1.088 * slip * 0.0254);
  const jt = slip > EPS ? Math.min(mu * jn, slip / 7) / slip : 0;
  const ft = jt * ut, fz = jt * uz;
  a.vx -= jn * n.x + ft * tx; a.vy -= jn * n.y + ft * ty;
  b.vx += jn * n.x + ft * tx; b.vy += jn * n.y + ft * ty;
  for (const ball of [a, b]) {
    ball.wx -= 2.5 / R * n.y * fz;
    ball.wy += 2.5 / R * n.x * fz;
    ball.wz -= 2.5 / R * ft;
  }
}
export function resolveCushion(b: MovingBall, inward: Vec2,
  restitution = CUSHION_RESTITUTION, friction = CUSHION_FRICTION): void {
  // Han 2005, raised contact.
  const nx = -inward.x, ny = -inward.y, tx = -ny, ty = nx;
  let vx = b.vx * nx + b.vy * ny, vy = b.vx * tx + b.vy * ty;
  if (vx <= 0) return;
  let wx = b.wx * nx + b.wy * ny, wy = b.wx * tx + b.wy * ty, wz = b.wz;
  const s = 0.27, c = Math.sqrt(1 - s * s);
  const sx = vx * s + R * wy, sy = -vy - R * wz * c + R * wx * s;
  const slip = Math.hypot(sx, sy), pn = (1 + restitution) * vx * c;
  const k = slip > EPS ? Math.min(1 / 3.5, friction * pn / slip) : 0;
  const px = sx * k, py = sy * k;
  const ix = -px * s - pn * c, iz = px * c - pn * s;
  vx += ix; vy += py;
  wx -= 2.5 / R * py * s;
  wy += 2.5 / R * (ix * s - iz * c);
  wz += 2.5 / R * py * c;
  b.vx = vx * nx + vy * tx; b.vy = vx * ny + vy * ty;
  b.wx = wx * nx + wy * tx; b.wy = wx * ny + wy * ty; b.wz = wz;
}

function value(p: number[], x: number): number {
  let y = 0; for (let i = p.length - 1; i >= 0; i--) y = y * x + p[i]; return y;
}
function roots(p: number[], end: number): number[] {
  while (p.length > 1 && Math.abs(p[p.length - 1]) < 1e-13) p.pop();
  if (p.length === 1) return [];
  if (p.length === 2) { const t = -p[0] / p[1]; return t >= -EPS && t <= end + EPS ? [Math.max(0, t)] : []; }
  if (p.length === 3) {
    const [c, b, a] = p, disc = b * b - 4 * a * c;
    if (disc < 0) return [];
    const q = -0.5 * (b + (b >= 0 ? 1 : -1) * Math.sqrt(disc));
    return [q / a, q ? c / q : -b / (2 * a)].filter(t => t >= -EPS && t <= end + EPS)
      .map(t => Math.max(0, t)).sort((a, b) => a - b);
  }
  const turns = roots(p.slice(1).map((v, i) => v * (i + 1)), end);
  const bounds = [0, ...turns, end], found: number[] = [];
  for (let i = 1; i < bounds.length; i++) {
    let lo = bounds[i - 1], hi = bounds[i], a = value(p, lo), b = value(p, hi);
    if (Math.abs(a) < 1e-9) found.push(lo);
    if (a * b >= 0) continue;
    for (let j = 0; j < 42; j++) {
      const mid = (lo + hi) / 2, v = value(p, mid);
      if (a * v <= 0) { hi = mid; b = v; } else { lo = mid; a = v; }
    }
    found.push((lo + hi) / 2);
  }
  return found;
}
function circleTimes(x: number, y: number, vx: number, vy: number, ax: number, ay: number,
  radius: number, end: number): number[] {
  return roots([x*x + y*y - radius*radius, 2*(x*vx+y*vy), vx*vx+vy*vy+x*ax+y*ay,
    vx*ax+vy*ay, (ax*ax+ay*ay)/4], end).filter(t =>
    (x+vx*t+ax*t*t/2)*(vx+ax*t)+(y+vy*t+ay*t*t/2)*(vy+ay*t) < -1e-7);
}
function position(b: MovingBall, m: Motion, t: number): Vec2 {
  return { x: b.x + b.vx*t + m.ax*t*t/2, y: b.y + b.vy*t + m.ay*t*t/2 };
}

interface Contact { ghost: Vec2; firstContactBall: string; cutAngleDeg: number; fraction: number }
interface Gate { ball: string; point: Vec2; direction: Vec2; rail?: RailName; kick?: boolean; pot?: string; verify?: boolean }
interface Run extends SimResult { contact: Contact | null; residual: number; departures: Record<string, number>; rebounds: Record<string, number> }
interface Hit { t: number; kind: 'ball' | 'rail' | 'pocket' | 'gate'; i: number; j?: number;
  inward?: Vec2; rail?: RailName; pocket?: string }
function run(balls0: Ball[], launch: number, power: number, spin: Spin, record: boolean, gate?: Gate): Run {
  const balls: MovingBall[] = balls0.filter(b => !(gate?.kick && !gate.verify && b.id === gate.ball)).map(b => ({
    ...b, vx: b.vx ?? 0, vy: b.vy ?? 0, wx: b.wx ?? 0, wy: b.wy ?? 0, wz: b.wz ?? 0,
  }));
  const cue = find(balls, 'cue') as MovingBall | undefined;
  if (cue) {
    const v = cueSpeedMph(power) * 17.6;
    const magnitude = Math.max(1, Math.hypot(clamp(spin.sx,-1,1), clamp(spin.sy,-1,1)));
    const sx = clamp(spin.sx,-1,1) / magnitude, sy = clamp(spin.sy,-1,1) / magnitude;
    cue.vx = Math.cos(launch)*v; cue.vy = Math.sin(launch)*v;
    cue.wx = -cue.vy * 1.25*sy/R; cue.wy = cue.vx * 1.25*sy/R; cue.wz = 1.25*sx*v/R;
  }
  const frames: Frame[] = [], events: SimEvent[] = [];
  const snapshot = (t: number) => { if (record) frames.push({ t, balls: balls.map(b => ({ ...b })) }); };
  let t = 0, frame = 1, contact: Contact | null = null, residual = NaN;
  const departures: Record<string, number>={}, rebounds: Record<string, number>={};
  let metRail = !gate?.rail, targetMoving = false;
  snapshot(0);
  for (let iteration = 0; iteration < 30000 && t < MAX_T - EPS; iteration++) {
    const motions = balls.map(b => motion(b));
    if (balls.every(b => b.pocketed || (Math.hypot(b.vx,b.vy,b.wx,b.wy,b.wz) < EPS))) break;
    let dt = MAX_T - t;
    for (let i=0;i<balls.length;i++) if (!balls[i].pocketed) {
      dt = Math.min(dt, motions[i].end);
      if (Math.hypot(balls[i].vx,balls[i].vy,balls[i].wx,balls[i].wy)<EPS && Math.abs(balls[i].wz)>EPS)
        dt=Math.min(dt,Math.abs(balls[i].wz)/10);
    }
    let hit: Hit | null = null;
    const offer = (h: Hit) => { if (h.t <= dt + 1e-10 && (!hit || h.t < hit.t - 1e-10)) hit = h; };
    for (let i=0;i<balls.length;i++) {
      const b=balls[i], m=motions[i];
      if (b.pocketed) continue;
      for (let j=i+1;j<balls.length;j++) {
        const other=balls[j], om=motions[j];
        if (other.pocketed) continue;
        const times=circleTimes(b.x-other.x,b.y-other.y,b.vx-other.vx,b.vy-other.vy,m.ax-om.ax,m.ay-om.ay,2*R,dt);
        if (times.length) offer({ t:times[0],kind:'ball',i,j });
      }
      const freeTarget=gate && !gate.verify && metRail && b.id===(gate.kick?'cue':gate.ball);
      for (const segment of freeTarget ? [] : CUSHIONS) {
        const { a, b: end, inward: n, rail } = segment;
        const dx=end.x-a.x, dy=end.y-a.y, length=Math.hypot(dx,dy);
        const dist=(b.x-a.x)*n.x+(b.y-a.y)*n.y;
        const vn=b.vx*n.x+b.vy*n.y, an=m.ax*n.x+m.ay*n.y;
        for (const time of roots([dist-R,vn,an/2],dt)) {
          if (vn+an*time >= -1e-7) continue;
          const p=position(b,m,time), along=((p.x-a.x)*dx+(p.y-a.y)*dy)/length;
          if (along >= 0 && along <= length) offer({t:time,kind:'rail',i,inward:n,rail});
        }
        for (const point of [a,end]) {
          const times=circleTimes(b.x-point.x,b.y-point.y,b.vx,b.vy,m.ax,m.ay,R,dt);
          if (!times.length) continue;
          const time=times[0], p=position(b,m,time);
          offer({t:time,kind:'rail',i,inward:unit(p.x-point.x,p.y-point.y),rail});
        }
      }
      for (const p of freeTarget ? [] : POCKETS) {
        const n=p.inward, dist=(b.x-p.x)*n.x+(b.y-p.y)*n.y+p.shelf;
        for (const time of roots([dist,b.vx*n.x+b.vy*n.y,(m.ax*n.x+m.ay*n.y)/2],dt)) {
          if ((b.vx+m.ax*time)*n.x+(b.vy+m.ay*time)*n.y >= 0) continue;
          const q=position(b,m,time), lateral=(q.x-p.x)*-n.y+(q.y-p.y)*n.x;
          if (Math.abs(lateral) < p.r) offer({t:time,kind:'pocket',i,pocket:p.id});
        }
      }
      if (gate && !gate.verify && b.id === (gate.kick ? 'cue' : gate.ball) && metRail && (gate.kick || targetMoving)) {
        const n=gate.direction, p=gate.point;
        const d=(b.x-p.x)*n.x+(b.y-p.y)*n.y;
        for (const time of roots([d,b.vx*n.x+b.vy*n.y,(m.ax*n.x+m.ay*n.y)/2],dt)) {
          if ((b.vx+m.ax*time)*n.x+(b.vy+m.ay*time)*n.y > EPS)
            offer({t:time,kind:'gate',i});
        }
      }
    }
    const collision = hit as Hit | null;
    const elapsed=collision ? collision.t : dt;
    while (record && frame/60 <= t+elapsed+1e-10) {
      const seconds=frame/60-t;
      frames.push({t:frame/60,balls:balls.map((b,i)=>{
        const copy={...b}; if(!b.pocketed) advance(copy,motions[i],seconds); return copy;
      })});
      frame++;
    }
    for (let i=0;i<balls.length;i++) if (!balls[i].pocketed) advance(balls[i],motions[i],elapsed);
    t+=elapsed;
    if (collision) {
      const h=collision, b=balls[h.i];
      if (h.kind==='gate') {
        const n=gate!.direction; residual=(b.x-gate!.point.x)*-n.y+(b.y-gate!.point.y)*n.x; break;
      }
      if (h.kind==='pocket') {
        b.pocketed=true; b.vx=b.vy=b.wx=b.wy=b.wz=0;
        events.push({t,type:'pocket',ball:b.id,pocket:h.pocket!});
        if (gate && b.id===gate.ball) break;
      } else if (h.kind==='rail') {
        const before=kineticEnergy(b);
        const n=h.inward!;
        const incidence=Math.atan2(Math.abs(-b.vx*n.y+b.vy*n.x),-b.vx*n.x-b.vy*n.y);
        resolveCushion(b,n);
        if (rebounds[b.id]===undefined) {
          const settled={...b};
          advanceCloth(settled,Math.hypot(b.vx-R*b.wy,b.vy+R*b.wx)/(3.5*SLIDE));
          const outgoing=Math.atan2(Math.abs(-settled.vx*n.y+settled.vy*n.x),settled.vx*n.x+settled.vy*n.y);
          rebounds[b.id]=(outgoing-incidence)*180/Math.PI;
        }
        b.x+=h.inward!.x*1e-7; b.y+=h.inward!.y*1e-7;
        events.push({t,type:'rail',ball:b.id,rail:h.rail!,energyBefore:before,energyAfter:kineticEnergy(b)});
        if (gate && b.id===(gate.kick?'cue':gate.ball)) {
          if (h.rail===gate.rail) metRail=true;
          else if (!metRail) break;
        }
      } else {
        const other=balls[h.j!], n=unit(other.x-b.x,other.y-b.y);
        if (!contact && (b.id==='cue'||other.id==='cue')) {
          const cb=b.id==='cue'?b:other, ob=b.id==='cue'?other:b;
          const direction=unit(cb.vx,cb.vy), normal=unit(ob.x-cb.x,ob.y-cb.y);
          const cut=Math.acos(clamp(direction.x*normal.x+direction.y*normal.y,-1,1));
          contact={ghost:{x:cb.x,y:cb.y},firstContactBall:ob.id,cutAngleDeg:cut*180/Math.PI,fraction:clamp01(1-Math.sin(cut))};
        }
        const before=kineticEnergy(b)+kineticEnergy(other);
        resolveBallContact(b,other);
        for (const ball of [b,other]) if (departures[ball.id]===undefined && Math.hypot(ball.vx,ball.vy)>EPS)
          departures[ball.id]=Math.atan2(ball.vy,ball.vx);
        events.push({t,type:'ball-ball',a:b.id,b:other.id,energyBefore:before,energyAfter:kineticEnergy(b)+kineticEnergy(other)});
        b.x-=n.x*1e-7; b.y-=n.y*1e-7; other.x+=n.x*1e-7; other.y+=n.y*1e-7;
        if (gate && (b.id===gate.ball||other.id===gate.ball)) targetMoving=true;
        if (gate?.kick && gate.verify && (b.id==='cue'||other.id==='cue')) break;
      }
    }
    if (!record && t>12) break;
  }
  if (record && (!frames.length || frames[frames.length-1].t!==t)) snapshot(t);
  return {frames,events,duration:t,contact,residual,departures,rebounds};
}

// Off-centre entries play a shifted pocket, so other lines get a try.
const POCKET_OFFSETS=[0,0.35,-0.35,0.7,-0.7];
function pocketTarget(id: string, offset: number): Vec2 {
  const p=pocketById(id)!, target=pocketAimPoint(id);
  return {x:target.x-p.inward.y*offset,y:target.y+p.inward.x*offset};
}
function geometric(spec: AimSpec | null | undefined, balls: Ball[], offset=0): number {
  const cue=find(balls,'cue'); if (!cue || !spec) return 0;
  if (spec.kind==='angle') return spec.angle;
  const ball=find(balls,spec.kind==='combo'?spec.first:spec.ball); if (!ball) return 0;
  if (spec.kind==='kick') return angle(cue,mirrorPoint(ball,spec.rail));
  let target: Vec2=pocketTarget(spec.pocket,offset);
  if (spec.kind==='bank') target=mirrorPoint(target,spec.rail);
  if (spec.kind==='combo') { const second=find(balls,spec.second); if (!second) return 0; target=ghostBallPos(second,target); }
  return angle(cue,ghostBallPos(ball,target));
}
function gateFor(spec: AimSpec, balls: Ball[], offset: number): Gate | null {
  if (spec.kind==='angle') return null;
  const ball=find(balls,spec.kind==='combo'?spec.second:spec.ball), cue=find(balls,'cue');
  if (!ball || !cue) return null;
  if (spec.kind==='kick') {
    const reflected=mirrorPoint(cue,spec.rail);
    return {ball:ball.id,point:ball,direction:unit(ball.x-reflected.x,ball.y-reflected.y),rail:spec.rail,kick:true};
  }
  const target=pocketTarget(spec.pocket,offset);
  const start=spec.kind==='bank'?mirrorPoint(ball,spec.rail):ball;
  const d=unit(target.x-start.x,target.y-start.y);
  return {ball:ball.id,point:target,direction:d,
    rail:spec.kind==='bank'?spec.rail:undefined,pot:spec.pocket};
}
export function resolveAimAngle(spec: AimSpec | null | undefined, balls: Ball[], spin: Spin={sx:0,sy:0}, power=0.5): number {
  let base: number;
  try { base=geometric(spec,balls); } catch { return 0; }
  if (!spec || spec.kind==='angle') return base;
  for (const offset of spec.kind==='kick'?[0]:POCKET_OFFSETS) {
    const solved=solveAim(spec,balls,spin,power,offset);
    if (typeof solved==='number') return solved;
    if (solved==='none') break;
  }
  return base;
}
function solveAim(spec: Exclude<AimSpec,{kind:'angle'}>, balls: Ball[], spin: Spin, power: number, offset: number): number | 'none' | 'rattle' {
  const base=geometric(spec,balls,offset);
  const gate=gateFor(spec,balls,offset); if (!gate) return 'none';
  const cue=find(balls,'cue')!, object=find(balls,spec.kind==='combo'?spec.first:spec.ball)!;
  const span=spec.kind==='kick'?0.45:Math.asin(Math.min(0.99,2*R/Math.hypot(object.x-cue.x,object.y-cue.y)))*0.95;
  const evaluate=(a:number) => run(balls,a,power,spin,false,gate).residual;
  let current=base, error=evaluate(current), best=Infinity, candidate=base;
  const consider=(a:number,e:number) => { if (Number.isFinite(e) && Math.abs(e)<best) { best=Math.abs(e); candidate=a; } };
  consider(current,error);
  for (let i=0;i<8;i++) {
    if (Math.abs(error)<0.005) break;
    const h=spec.kind==='kick'?0.001:0.0001;
    const nextError=evaluate(current+h);
    const slope=(nextError-error)/h;
    if (!Number.isFinite(slope)||Math.abs(slope)<1e-6) break;
    const next=clamp(current-error/slope,base-span,base+span);
    if (Math.abs(next-current)<1e-8) break;
    current=next; error=evaluate(current); consider(current,error);
  }
  if (best>0.05) {
    let previousAngle=base-span, previous=evaluate(previousAngle);
    for(let i=1;i<=24;i++) {
      const a=base-span+2*span*i/24, e=evaluate(a); consider(a,e);
      if(Number.isFinite(previous)&&Number.isFinite(e)&&previous*e<0) {
        let lo=previousAngle, hi=a, low=previous;
        for(let j=0;j<16;j++) {
          const mid=(lo+hi)/2, f=evaluate(mid); consider(mid,f);
          if(!Number.isFinite(f)) break;
          if(Math.abs(f)<0.005) break;
          if(low*f<=0) hi=mid; else {lo=mid;low=f;}
        }
        if(best<0.05) break;
      }
      previousAngle=a;previous=e;
    }
  }
  if(best>0.1) return 'none';
  if(spec.kind==='kick') {
    const result=run(balls,candidate,power,spin,false,{...gate,verify:true});
    const rail=result.events.findIndex(e=>e.type==='rail'&&e.ball==='cue'&&e.rail===spec.rail);
    const contact=result.events.findIndex(e=>e.type==='ball-ball'&&
      ((e.a==='cue'&&e.b===spec.ball)||(e.b==='cue'&&e.a===spec.ball)));
    return rail>=0&&contact>rail ? candidate : 'none';
  }
  // Verify the mouth, including rattles.
  const result=run(balls,candidate,power,spin,false,{...gate,verify:true});
  if(result.events.some(e=>e.type==='pocket'&&e.ball===gate.ball&&e.pocket===spec.pocket)) return candidate;
  return 'rattle';
}
export function aimAngle(scene: Scene | null | undefined): number {
  return scene ? resolveAimAngle(scene.shot.aimSpec,scene.balls,scene.aim.spin,scene.aim.power)+scene.aim.angleOffsetDeg*Math.PI/180 : 0;
}
const cache=new WeakMap<Scene,{result:Run;angle:number}>();
function cached(scene: Scene) {
  let result=cache.get(scene);
  if(!result) { const a=aimAngle(scene);result={result:run(scene.balls,a,scene.aim.power,scene.aim.spin,true),angle:a};cache.set(scene,result); }
  return result;
}
export function simulate(scene: Scene): SimResult { return cached(scene).result; }
export function computeGuides(scene: Scene): Guides {
  const {result:r,angle:a}=cached(scene), paths:Record<string,Vec2[]>={};
  for(let i=0;i<scene.balls.length;i++) {
    const points:Vec2[]=[{x:scene.balls[i].x,y:scene.balls[i].y}];
    for(const frame of r.frames) {
      const b=frame.balls[i], last=points[points.length-1];
      if(Math.hypot(b.x-last.x,b.y-last.y)>1e-4) points.push({x:b.x,y:b.y});
    }
    if(points.length>1) paths[scene.balls[i].id]=points;
  }
  const spec=scene.shot.aimSpec;
  let bankGuide:Guides['bankGuide']=null, aimOffMirrorDeg:number|null=null, reboundOffMirrorDeg:number|null=null;
  if(spec.kind==='bank'||spec.kind==='kick') {
    const subject=find(scene.balls,spec.kind==='bank'?spec.ball:'cue');
    const target=spec.kind==='bank'?pocketAimPoint(spec.pocket):find(scene.balls,spec.ball);
    if(target&&subject) {
      bankGuide={mirror:mirrorPoint(target,spec.rail),rail:spec.rail};
      const incoming=spec.kind==='bank' ? r.departures[spec.ball] : a;
      reboundOffMirrorDeg=r.rebounds[subject.id]??null;
      aimOffMirrorDeg=Number.isFinite(incoming)?wrap(incoming-angle(subject,bankGuide.mirror))*180/Math.PI:null;
    }
  }
  return {aimAngle:a,ghost:r.contact?.ghost??null,firstContactBall:r.contact?.firstContactBall??null,
    cutAngleDeg:r.contact?.cutAngleDeg??null,fraction:r.contact?.fraction??null,paths,bankGuide,aimOffMirrorDeg,reboundOffMirrorDeg,
    pocketed:r.events.filter(e=>e.type==='pocket').map(e=>e.ball),events:r.events};
}
