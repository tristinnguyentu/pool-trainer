import { describe, expect, it } from 'vitest';
import { BALL_R as R, pocketAimPoint } from '../src/engine/constants';
import { advanceCloth, computeGuides, cueSpeedMph, powerForMph, resolveBallContact, simulate } from '../src/engine/physics';
import type { MovingBall } from '../src/engine/physics';
import { SHOTS, buildScene } from '../src/engine/shots';
import type { BallPos, Spin } from '../src/engine/types';

function moving(x=0, y=0, vx=0, vy=0, wy=0, wz=0): MovingBall {
  return {id:'test', x,y,vx,vy,wx:0,wy,wz,pocketed:false};
}
function shot(balls: BallPos[], angle: number, mph: number, spin: Spin={sx:0,sy:0}) {
  return buildScene({...SHOTS[0], balls, aimSpec:{kind:'angle',angle},power:powerForMph(mph),spin});
}
function impact(mph: number, degrees: number, rolling=false, sideRatio=0) {
  const phi=degrees*Math.PI/180, v=mph*17.6;
  const a=moving(0,0,v,0,rolling?v/R:0,sideRatio*v/R);
  const b=moving(2*R*Math.cos(phi),2*R*Math.sin(phi));
  resolveBallContact(a,b);
  return {a,b,phi};
}
function straight(distance: number, mph: number, sy: number) {
  const target=pocketAimPoint('TR'), dx=target.x-10, dy=target.y-6, length=Math.hypot(dx,dy);
  const u={x:dx/length,y:dy/length};
  const scene=shot([{id:'cue',x:10,y:6},{id:'1',x:10+(distance+2*R)*u.x,y:6+(distance+2*R)*u.y}],
    Math.atan2(u.y,u.x),mph,{sx:0,sy});
  const result=simulate(scene), cue=result.frames.at(-1)!.balls[0];
  return {result, advance:(cue.x-10)*u.x+(cue.y-6)*u.y-distance};
}

describe('published physics reference',()=>{
  it('A1: stun slides the reference distance and begins rolling at 5/7 speed',()=>{
    const v=60, t=2*v/(7*.2*386.1), b=moving(0,0,v);
    advanceCloth(b,t);
    expect(b.vx).toBeCloseTo(5*v/7,8);
    expect(b.x).toBeCloseTo(12*v*v/(49*.2*386.1),8);
    expect(R*b.wy).toBeCloseTo(b.vx,8);
    const split=moving(0,0,v);advanceCloth(split,t/3);advanceCloth(split,2*t/3+.1);
    advanceCloth(b,.1);
    expect(split.x).toBeCloseTo(b.x,8);
    expect(split.vx).toBeCloseTo(b.vx,8);
  });

  it('A1: rolling distance and vertical spin decay use the reference rates',()=>{
    const b=moving(0,0,20,0,20/R,35);
    advanceCloth(b,20/3.861);
    expect(b.x).toBeCloseTo(20**2/(2*.01*386.1),8);
    expect(b.vx).toBe(0);
    expect(b.wz).toBe(0);
  });

  it.each([[.25,27.3],[.5,33.7],[.75,27.6]])('A3: rolling %s-ball deflection is %s degrees', (fraction,expected)=>{
    const {a}=impact(3,Math.asin(1-fraction)*180/Math.PI,true);
    advanceCloth(a,2*Math.hypot(a.vx-R*a.wy,a.vy+R*a.wx)/(7*.2*386.1));
    expect(Math.abs(Math.abs(Math.atan2(a.vy,a.vx)*180/Math.PI)-expected)).toBeLessThan(2);
  });

  it('A3: stun separates between 80 and 90 degrees',()=>{
    const {a,b}=impact(3,30);
    const separation=Math.acos((a.vx*b.vx+a.vy*b.vy)/(Math.hypot(a.vx,a.vy)*Math.hypot(b.vx,b.vy)))*180/Math.PI;
    expect(separation).toBeGreaterThanOrEqual(80);
    expect(separation).toBeLessThan(90);
  });

  it.each([[1,45,4.94],[3,30,3.55],[7,30,1.70]])('A2: CIT at %s mph and %s degrees is %s degrees',(mph,cut,expected)=>{
    const {b,phi}=impact(mph,cut);
    expect(Math.abs(Math.abs((Math.atan2(b.vy,b.vx)-phi)*180/Math.PI)-expected)).toBeLessThan(.15);
    expect(Math.abs(b.wz)).toBeGreaterThan(0);
  });

  it('A2: straight SIT at 3 mph and 0.46 spin ratio is 3.73 degrees',()=>{
    const {b}=impact(3,0,false,.46);
    expect(Math.abs(Math.abs(Math.atan2(b.vy,b.vx)*180/Math.PI)-3.73)).toBeLessThan(.15);
  });

  it('A2: no-slip side-spin transfer is 5/14 of the incoming spin',()=>{
    const ratio=.1, initial=ratio*17.6/R;
    const {a,b}=impact(1,0,false,ratio);
    expect(Math.abs(b.wz)/initial).toBeCloseTo(5/14,8);
    expect(a.wz-initial).toBeCloseTo(b.wz,8);
  });

  it('A1/A2: a close centre hit nearly stops at impact; a soft distant hit follows',()=>{
    const near=straight(12.5,12,0), far=straight(75,3,0);
    const contact=near.result.events.find(e=>e.type==='ball-ball')!;
    const after=near.result.frames.find(f=>f.t>contact.t)!.balls[0];
    expect(Math.hypot(after.vx!,after.vy!)/(12*17.6)).toBeLessThan(.04);
    expect(far.advance).toBeGreaterThan(3);
    expect(near.advance).toBeGreaterThan(0);
  });

  it('A1: identical draw returns less from farther away',()=>{
    const near=straight(6,6,-.75), far=straight(25,6,-.75);
    expect(near.advance).toBeLessThan(0);
    expect(far.advance).toBeLessThan(0);
    expect(-near.advance).toBeGreaterThan(-far.advance);
  });

  it('A7: a 3.5 mph rolling lag runs about two 100-inch lengths',()=>{
    const scene=shot([{id:'cue',x:R,y:25}],0,3.5,{sx:0,sy:.8});
    const frames=simulate(scene).frames;
    let travel=0;
    for(let i=1;i<frames.length;i++) travel+=Math.hypot(frames[i].balls[0].x-frames[i-1].balls[0].x,frames[i].balls[0].y-frames[i-1].balls[0].y);
    expect(Math.abs(travel/100-2)).toBeLessThan(.2);
  });

  it('A6: a corner accepts a 1-inch offset and rejects 1.6 inches at 6 mph',()=>{
    for(const offset of [1,1.6]) {
      const result=simulate(shot([{id:'cue',x:18+offset/Math.SQRT2,y:18-offset/Math.SQRT2}],-3*Math.PI/4,6,{sx:0,sy:.8}));
      const firstPocket=result.events.find(e=>e.type==='pocket');
      expect(firstPocket?.type==='pocket'&&firstPocket.pocket==='BL').toBe(offset===1);
      if(offset===1.6) expect(result.events.some(e=>e.type==='rail')).toBe(true);
    }
  });

  it('A5/A7: speed conversion and natural-roll launch match the reference',()=>{
    expect(cueSpeedMph(0)).toBe(1);expect(cueSpeedMph(1)).toBe(18);
    for(const mph of [1,3.5,7,18]) expect(cueSpeedMph(powerForMph(mph))).toBeCloseTo(mph,10);
    const b=simulate(shot([{id:'cue',x:20,y:25}],0,3,{sx:0,sy:.8})).frames[0].balls[0];
    expect(b.wy!*R).toBeCloseTo(b.vx!,10);
  });
});

it('A1–A6: all library contacts dissipate energy and all final balls are stopped on the table or pocketed',()=>{
  for(const def of SHOTS) for(const power of [0,.5,1]) {
    const scene=buildScene(def);scene.aim.power=power;
    const result=simulate(scene);
    expect(result.duration).toBeLessThanOrEqual(40);
    for(const e of result.events) if(e.type!=='pocket') {
      expect(e.energyAfter!,`${def.id}, ${power}, ${e.type}`).toBeLessThanOrEqual(e.energyBefore!+1e-6);
    }
    for(const b of result.frames.at(-1)!.balls) if(!b.pocketed) {
      expect(b.x,def.id).toBeGreaterThanOrEqual(0);expect(b.x,def.id).toBeLessThanOrEqual(100);
      expect(b.y,def.id).toBeGreaterThanOrEqual(0);expect(b.y,def.id).toBeLessThanOrEqual(50);
      expect(Math.hypot(b.vx!,b.vy!,b.wx!,b.wy!,b.wz!),def.id).toBeLessThan(1e-7);
    }
  }
});

it('numerical aim follows power and spin while preserving the intended bank and combo',()=>{
  for(const id of ['bank-cross-side','combo-basic']) for(const mph of [5,6]) {
    const scene=buildScene(SHOTS.find(s=>s.id===id)!);scene.aim.power=powerForMph(mph);
    const guides=computeGuides(scene), spec=scene.shot.aimSpec;
    const target=spec.kind==='bank'?spec.ball:spec.kind==='combo'?spec.second:'';
    expect(guides.events.some(e=>e.type==='pocket'&&e.ball===target&&e.pocket===(spec as {pocket:string}).pocket)).toBe(true);
  }
});
