// The match. Lengths are in cells of the picture, time in ticks, sixty a second.
import { CAST, DOUBTS, FALLACY, FOULS, IDLE, QUESTIONS, SCORED, TEAMS, type Cast } from './cast';

export interface Man {
  c: Cast;
  id: string;
  side: number;
  gk: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Which way he faces. */
  dx: number;
  dy: number;
  tx: number;
  ty: number;
  pace: number;
  /** Distance walked, for the legs. */
  step: number;
  state: 'ok' | 'down' | 'hold';
  until: number;
  then: (() => void) | null;
  say: string;
  sayUntil: number;
  /** No small talk before this tick. */
  quiet: number;
  /** Cannot touch the ball before this tick. */
  cool: number;
  /** Cannot argue before this tick. */
  duel: number;
  /** Cannot be argued with before this tick. */
  safe: number;
  took: number;
  touches: number;
  aiming: boolean;
  aimX: number;
  aimY: number;
  /** Zeno's next halfway point. */
  wx: number;
  wy: number;
  /** When his habit is due next. */
  next: number;
  lunge: number;
}

export interface Burst {
  x: number;
  y: number;
  text: string;
  from: number;
}

/** Ninety minutes in three. */
export const MINUTE = 120;
const FULL = 90 * MINUTE;
const REACH = 3.2;

export const f = { L: 0, W: 0, goal: 0, box: 0, u: 1 };
export const men: Man[] = [];
export let kant: Man;
export const ball = { x: 0, y: 0, vx: 0, vy: 0, spin: 0, owner: null as Man | null, last: null as Man | null };
export const m = {
  tick: 0,
  clock: 0,
  phase: 'play' as 'play' | 'goal' | 'full',
  until: 0,
  next: 0,
  score: [0, 0],
  /** Which side is jumping about, or -1. */
  joy: -1,
  news: '',
  card: 0,
  touched: 0,
  chat: 300,
  newsAt: 0,
  duels: 0,
};
export const bursts: Burst[] = [];
/** Sounds to play: drained by the page every tick. */
export const heard: string[] = [];
/** The visitor's hands, when they take a side. */
export const ctl = { on: false, dx: 0, dy: 0, kick: false, man: null as Man | null };

const rnd = Math.random;
function pick<X>(a: readonly X[]): X {
  return a[Math.floor(rnd() * a.length)]!;
}
function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}
function gap(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function make(c: Cast): Man {
  return {
    c, id: c.id, side: c.side, gk: c.gk, x: 0, y: 0, vx: 0, vy: 0, dx: c.side === 1 ? -1 : 1, dy: 0, tx: 0, ty: 0,
    pace: 1, step: 0, state: 'ok', until: 0, then: null, say: '', sayUntil: 0, quiet: 0, cool: 0, duel: 0, safe: 0,
    took: 0, touches: 0, aiming: false, aimX: 0, aimY: 0, wx: 0, wy: 0, next: 600 + rnd() * 900, lunge: 0,
  };
}

/** Set or change the size of the pitch. Returns true the first time. */
export function size(L: number, W: number): boolean {
  const first = men.length === 0;
  const kx = first ? 1 : L / f.L;
  const ky = first ? 1 : W / f.W;
  f.L = L;
  f.W = W;
  f.goal = Math.max(11, Math.round(W * 0.135));
  f.box = Math.round(L * 0.13);
  f.u = Math.max(0.6, L / 330);
  if (first) {
    for (const c of CAST) {
      const p = make(c);
      if (c.side === 2) kant = p;
      else men.push(p);
    }
    m.next = rnd() < 0.5 ? 0 : 1;
    kickoff();
    return true;
  }
  for (const p of [...men, kant]) {
    p.x *= kx;
    p.y *= ky;
    p.wx *= kx;
    p.wy *= ky;
  }
  ball.x *= kx;
  ball.y *= ky;
  return false;
}

function spot(p: Man, kicking: boolean): [number, number] {
  let hx = Math.min(p.c.hx, 0.44);
  let hy = p.c.hy;
  if (kicking && (p.id === 'hypatia' || p.id === 'sartre')) {
    hx = 0.5 - 5 / f.L;
    hy = 0.5;
  }
  return p.side === 0 ? [hx * f.L, hy * f.W] : [f.L - hx * f.L, (1 - hy) * f.W];
}

function kickoff(): void {
  for (const p of men) {
    const [x, y] = spot(p, p.side === m.next);
    p.x = x;
    p.y = y;
    p.vx = p.vy = 0;
    p.state = 'ok';
    p.then = null;
    p.aiming = false;
    p.wx = x;
    p.wy = y;
    p.cool = p.duel = p.safe = 0;
  }
  ball.x = f.L / 2;
  ball.y = f.W / 2;
  ball.vx = ball.vy = 0;
  ball.owner = null;
  m.phase = 'play';
  m.joy = -1;
  m.touched = m.tick;
  heard.push('whistle');
}

function talk(p: Man, text: string, loud = true, ticks = 130): void {
  const t = m.tick;
  if (!loud) {
    if (t < p.quiet || t < p.sayUntil) return;
    let n = t < kant.sayUntil ? 1 : 0;
    for (const q of men) if (t < q.sayUntil) n++;
    if (n >= 2) return;
  }
  p.say = text;
  p.sayUntil = t + ticks + text.length * 2;
  p.quiet = p.sayUntil + 240;
}

function news(text: string): void {
  m.news = text;
  m.newsAt = m.tick;
}

function hold(p: Man, ticks: number, then: (() => void) | null = null): void {
  p.state = 'hold';
  p.until = m.tick + ticks;
  p.then = then;
}

function rival(p: Man): { q: Man; d: number } {
  let best = men[0]!;
  let d = 1e9;
  for (const q of men) {
    if (q.side === p.side || q.gk || q.state === 'down') continue;
    const g = gap(p, q);
    if (g < d) {
      d = g;
      best = q;
    }
  }
  return { q: best, d };
}

function keeper(side: number): Man {
  return men.find((p) => p.side === side && p.gk)!;
}

function strike(p: Man, tx: number, ty: number, speed: number, err: number): void {
  const a = Math.atan2(ty - p.y, tx - p.x) + (rnd() - 0.5) * err;
  ball.owner = null;
  ball.last = p;
  ball.x = p.x + Math.cos(a) * 3;
  ball.y = p.y + Math.sin(a) * 3;
  ball.vx = Math.cos(a) * speed;
  ball.vy = Math.sin(a) * speed;
  p.dx = Math.cos(a);
  p.dy = Math.sin(a);
  p.cool = m.tick + 26;
  p.aiming = false;
  m.touched = m.tick;
  heard.push('kick');
}

/** Where a shot goes: the side of the goal the keeper is not on. Aristotle takes the mean of keeper and post. */
function target(p: Man): [number, number] {
  const gx = p.side === 0 ? f.L + 2 : -2;
  const k = keeper(1 - p.side);
  const away = k.y > f.W / 2 ? -1 : 1;
  const post = f.W / 2 + away * f.goal;
  return [gx, p.id === 'aristotle' ? (k.y + post) / 2 : f.W / 2 + away * f.goal * 0.68];
}

function shoot(p: Man, err = (1 - p.c.aim) * 0.55): void {
  const [tx, ty] = target(p);
  if (p.id === 'aristotle') talk(p, 'Virtue lies between keeper and post.', false);
  if (p.id === 'sartre') talk(p, 'Condemned to choose a corner.', false);
  if (p.id === 'nietzsche') talk(p, 'Beyond good and evil. And the far post.', false);
  strike(p, tx, ty, 2.5 * f.u * p.c.power * (p.id === 'beauvoir' ? grown(p) : 1), err);
}

function pass(p: Man, q: Man): void {
  const d = gap(p, q);
  const speed = clamp(d * 0.0155 + 0.75 * f.u, 0.9 * f.u, 2.3 * f.u);
  const lead = d / speed / 2;
  strike(p, q.x + q.vx * lead, q.y + q.vy * lead, speed, 0.08);
}

/** Is anyone standing in the way from a to b? */
function blocked(a: Man, b: Man): boolean {
  const ax = b.x - a.x;
  const ay = b.y - a.y;
  const len = ax * ax + ay * ay;
  for (const q of men) {
    if (q.side === a.side || q.state === 'down') continue;
    const k = clamp(((q.x - a.x) * ax + (q.y - a.y) * ay) / len, 0, 1);
    if (Math.hypot(a.x + ax * k - q.x, a.y + ay * k - q.y) < 5) return true;
  }
  return false;
}

/** The best man to pass to, or null. */
function mate(p: Man): Man | null {
  const dir = p.side === 0 ? 1 : -1;
  let best: Man | null = null;
  let top = p.gk ? -9 : 0.05;
  for (const q of men) {
    if (q === p || q.side !== p.side || q.gk || q.state !== 'ok') continue;
    const d = gap(p, q);
    if (d < 14 || d > f.L * 0.6 || blocked(p, q)) continue;
    let s = (((q.x - p.x) * dir) / f.L) * 1.4 + (Math.min(30, rival(q).d) / 30) * 0.5 + rnd() * 0.3 - q.touches * 0.015;
    // Teacher to pupil.
    if ((p.id === 'socrates' && q.id === 'plato') || (p.id === 'plato' && q.id === 'aristotle')) s += 0.6;
    // They fell out in 1952.
    if (p.id === 'camus' && q.id === 'sartre') continue;
    if (s > top) {
      top = s;
      best = q;
    }
  }
  return best;
}

/** De Beauvoir gets better with every touch. */
function grown(p: Man): number {
  return 0.85 + Math.min(0.45, p.touches * 0.03);
}

function pace(p: Man): number {
  return p.c.speed * (p.id === 'beauvoir' ? grown(p) : 1);
}

function take(p: Man): void {
  const t = m.tick;
  ball.owner = p;
  ball.last = p;
  ball.vx = ball.vy = 0;
  p.touches++;
  p.took = t;
  m.touched = t;
  p.wx = p.x;
  p.wy = p.y;
  if (p.gk) {
    hold(p, 46, () => {
      if (ball.owner === p) clear(p);
    });
    return;
  }
  if (p.id === 'descartes') {
    talk(p, pick(DOUBTS), true, 60);
    if (rnd() < 0.4) news('Descartes has the ball. He is not sure of it.');
    hold(p, 58, () => {
      if (ball.owner !== p) return;
      talk(p, 'I think, therefore I kick.', true, 70);
      const gx = p.side === 0 ? f.L : 0;
      const q = mate(p);
      if (Math.abs(gx - p.x) < f.L * 0.55 || q === null) shoot(p, 0.05);
      else pass(p, q);
    });
  }
  if (p.id === 'beauvoir') {
    if (p.touches === 1) talk(p, 'One is not born a striker.', false);
    if (p.touches === 8) talk(p, 'One becomes one.', false);
  }
}

/** A keeper gets rid of the ball. */
function clear(p: Man): void {
  const q = mate(p);
  if (q !== null) {
    if (p.id === 'camus' && rnd() < 0.3) talk(p, 'Anyone but Sartre.', false);
    pass(p, q);
  } else strike(p, f.L / 2, f.W * (0.2 + rnd() * 0.6), 2.3 * f.u, 0.2);
}

function steer(p: Man, x: number, y: number, speed = 1): void {
  p.tx = clamp(x, 2, f.L - 2);
  p.ty = clamp(y, 2, f.W - 2);
  p.pace = speed;
}

/** Sartre keeps his distance from everybody. */
function shy(p: Man, x: number, y: number): [number, number] {
  let n = 0;
  for (const q of [...men, kant]) {
    if (q === p) continue;
    const d = gap(p, q);
    if (d < 18 && d > 0.01) {
      x += ((p.x - q.x) / d) * (18 - d) * 1.3;
      y += ((p.y - q.y) / d) * (18 - d) * 1.3;
      if (d < 12) n++;
    }
  }
  if (n >= 2) talk(p, 'Hell is other players.', false);
  return [x, y];
}

function carry(p: Man): void {
  const t = m.tick;
  const dir = p.side === 0 ? 1 : -1;
  const gx = p.side === 0 ? f.L : 0;
  const d = Math.hypot(gx - p.x, f.W / 2 - p.y);
  const since = t - p.took;
  const o = rival(p);
  let range = 0.24;

  if (p.id === 'marx' && since > 22 && d > f.L * 0.2) {
    // To whoever has had the least of it.
    let poor: Man | null = null;
    for (const q of men) {
      if (q === p || q.side !== p.side || q.gk || q.state !== 'ok') continue;
      if (poor === null || q.touches < poor.touches) poor = q;
    }
    if (poor !== null) {
      talk(p, pick(['To each according to his needs.', 'From each according to his ability.', 'Share the means of production.']), false);
      pass(p, poor);
      return;
    }
  }
  if (p.id === 'hypatia') {
    range = 0.3;
    if (d < f.L * range && since > 8 && o.d > 12) {
      // She works it out first.
      const [ax, ay] = target(p);
      p.aiming = true;
      p.aimX = ax;
      p.aimY = ay;
      talk(p, 'Measure, then shoot.', false);
      hold(p, 44, () => {
        p.aiming = false;
        if (ball.owner === p) shoot(p, 0.1);
      });
      return;
    }
  }
  if (p.id === 'sartre' || p.id === 'nietzsche' || p.id === 'aristotle') range = 0.3;
  if (p.id === 'beauvoir' && p.touches >= 6) range = 0.32;
  if (p.id === 'zeno') {
    // Half of what is left, then half of that.
    if (d < f.L * 0.34) {
      shoot(p);
      return;
    }
    if (Math.hypot(p.wx - p.x, p.wy - p.y) < 1.5) {
      talk(p, 'Halfway to the goal.', false);
      hold(p, 22, () => {
        p.wx = (p.x + gx) / 2;
        p.wy = (p.y + f.W / 2) / 2;
      });
    }
    steer(p, p.wx, p.wy, 0.95);
    return;
  }

  const far = d < f.L * 0.45 && since > 30 && rnd() < 0.02;
  if ((d < f.L * range || far) && since > 10 && Math.abs(p.y - f.W / 2) < f.W * 0.42) {
    shoot(p);
    if (p.id === 'socrates') talk(p, 'I know that I know nothing.', false);
    return;
  }
  if (p.id !== 'sartre' && since > 18 && ((o.d < 14 && rnd() < 0.07) || rnd() < 0.008)) {
    const q = mate(p);
    if (q !== null) {
      pass(p, q);
      return;
    }
  }
  let x = gx - dir * f.L * 0.08;
  let y = f.W / 2 + (p.y - f.W / 2) * 0.6;
  if (p.id === 'aristotle') y = f.W / 2;
  if (o.d < 16 && (o.q.x - p.x) * dir > -2) y += (p.y >= o.q.y ? 1 : -1) * 14;
  if (p.id === 'sartre') [x, y] = shy(p, x, y);
  steer(p, x, y, 0.8);
}

function guard(p: Man): void {
  const gx = p.side === 0 ? 5 : f.L - 5;
  let y = ball.y;
  const coming = p.side === 0 ? ball.vx < -0.2 : ball.vx > 0.2;
  if (ball.owner === null && coming) y = ball.y + (ball.vy * (gx - ball.x)) / ball.vx;
  let x = gx;
  y = clamp(y, f.W / 2 - f.goal * 0.9, f.W / 2 + f.goal * 0.9);
  const slow = Math.hypot(ball.vx, ball.vy) < 0.4 * f.u;
  if (ball.owner === null && slow && Math.abs(ball.x - gx) < f.box && Math.abs(ball.y - f.W / 2) < f.goal + 12) {
    x = ball.x;
    y = ball.y;
  }
  steer(p, x, y, 1);
  const o = ball.owner;
  if (p.id === 'diogenes' && o !== null && o.side !== p.side && gap(o, p) < 40) talk(p, 'Stand out of my light.', false);
}

function chase(p: Man): void {
  const o = ball.owner;
  if (o !== null) steer(p, o.x + o.vx * 6, o.y + o.vy * 6);
  else {
    const lead = Math.min(18, gap(p, ball) / (0.5 * f.u));
    steer(p, ball.x + ball.vx * lead * 0.6, ball.y + ball.vy * lead * 0.6);
  }
}

function support(p: Man, ours: boolean): void {
  const bx = ball.x / f.L - 0.5;
  // With the ball the middle of the team runs up to join in.
  let up = !ours ? -0.03 : p.c.hx > 0.3 && p.c.hx < 0.56 ? 0.24 : 0.1;
  // De Beauvoir plays further up with every touch.
  if (p.id === 'beauvoir') up += Math.min(0.2, p.touches * 0.025);
  const hx = clamp(p.c.hx + (p.side === 0 ? bx : -bx) * 0.45 + up, 0.08, 0.9);
  let x = p.side === 0 ? hx * f.L : f.L - hx * f.L;
  let y = (p.side === 0 ? p.c.hy : 1 - p.c.hy) * f.W + (ball.y - f.W / 2) * 0.3;
  // Without the ball the men at the back get between it and the goal.
  if (!ours && p.c.hx < 0.46) y = y * 0.65 + ball.y * 0.35;
  if (p.id === 'aristotle') y = f.W / 2;
  if (p.id === 'sartre') [x, y] = shy(p, x, y);
  steer(p, x, y, 0.8);
}

/** Zeno goes after the ball: half the way, a rest, half of what is left. */
function zeno(p: Man): void {
  const t = m.tick;
  if (Math.hypot(p.wx - p.x, p.wy - p.y) < 1.5) {
    if (gap(p, ball) > 7.5) {
      talk(p, 'Halfway there.', false, 60);
      hold(p, 26, () => {
        p.wx = (p.x + ball.x) / 2;
        p.wy = (p.y + ball.y) / 2;
      });
    } else if (t > p.next && ball.owner === null) {
      p.next = t + 900;
      talk(p, 'Halfway again.');
      news('Zeno is halfway to the ball. Again.');
    }
  }
  steer(p, p.wx, p.wy, 1.15);
}

/** The visitor's kick: at goal or to a team-mate if one is that way, else straight ahead. A lunge without the ball. */
function userKick(p: Man): void {
  const t = m.tick;
  const mag = Math.hypot(ctl.dx, ctl.dy);
  const ux = mag > 0.1 ? ctl.dx / mag : p.dx;
  const uy = mag > 0.1 ? ctl.dy / mag : p.dy;
  if (ball.owner !== p) {
    p.lunge = t + 16;
    const o = ball.owner;
    if (p.id === 'socrates' && o !== null && o.side !== p.side && !o.gk && gap(p, o) < 16 && t > p.next) ask(p, o);
    return;
  }
  const off = (x: number, y: number): number => {
    const d = Math.hypot(x - p.x, y - p.y);
    return Math.acos(clamp(((x - p.x) * ux + (y - p.y) * uy) / d, -1, 1));
  };
  const [gx, gy] = target(p);
  if (off(gx, f.W / 2) < 0.7 && Math.abs(gx - p.x) < f.L * 0.6) {
    const side = uy > 0.3 ? 1 : uy < -0.3 ? -1 : Math.sign(gy - f.W / 2);
    strike(p, gx, p.id === 'aristotle' ? gy : f.W / 2 + side * f.goal * 0.68, 2.5 * f.u * p.c.power, (1 - p.c.aim) * 0.45);
    return;
  }
  let best: Man | null = null;
  let least = 0.5;
  for (const q of men) {
    if (q === p || q.side !== p.side || q.state !== 'ok') continue;
    const a = off(q.x, q.y);
    if (a < least) {
      least = a;
      best = q;
    }
  }
  if (best !== null) pass(p, best);
  else strike(p, p.x + ux * 50, p.y + uy * 50, 2 * f.u, 0.05);
}

function drive(p: Man): void {
  const t = m.tick;
  const mag = Math.hypot(ctl.dx, ctl.dy);
  let speed = ball.owner === p ? 0.9 : 1;
  if (p.id === 'zeno' && ball.owner !== p) {
    // In the visitor's hands too.
    speed = clamp((gap(p, ball) - 4) / 30, 0, 1);
    if (speed < 0.25 && mag > 0.1) talk(p, 'Halfway there.', false, 60);
  }
  if (t < p.lunge) speed = 1.7;
  if (mag > 0.1) steer(p, p.x + (ctl.dx / mag) * 12, p.y + (ctl.dy / mag) * 12, speed);
  else if (t < p.lunge) steer(p, p.x + p.dx * 12, p.y + p.dy * 12, speed);
  else steer(p, p.x, p.y);
  if (ctl.kick) userKick(p);
}

/** Socrates takes the ball by asking about it. */
function ask(p: Man, o: Man): void {
  const t = m.tick;
  p.next = t + 1100;
  talk(p, pick(QUESTIONS));
  hold(o, 95);
  o.say = pick(['Hm.', 'Well.', 'Let me think.', 'It depends.']);
  o.sayUntil = t + 95;
  o.cool = t + 110;
  ball.owner = null;
  ball.vx = ball.vy = 0;
  news(`Socrates asks ${o.c.name} a question. ${o.c.name} is thinking.`);
}

function think(): void {
  const t = m.tick;
  for (const p of [...men, kant]) {
    if (p.state !== 'ok' && t >= p.until) {
      p.state = 'ok';
      const fn = p.then;
      p.then = null;
      if (fn !== null) fn();
    }
  }
  if (m.phase !== 'play') {
    ctl.kick = false;
    const home = m.phase === 'goal' && t > m.until - 130;
    for (const p of men) {
      if (home) {
        const [x, y] = spot(p, p.side === m.next);
        steer(p, x, y, 1.7);
      } else steer(p, p.x, p.y);
    }
    return;
  }

  const own = ball.owner;
  // The visitor gets whoever is on the ball, or nearest to it.
  if (ctl.on) {
    let best = ctl.man !== null && ctl.man.state === 'ok' ? ctl.man : null;
    let d = best === null ? 1e9 : gap(best, ball) - 12;
    for (const p of men) {
      if (p.side !== 0 || p.gk || p.state !== 'ok') continue;
      const g = p === own ? -1e9 : gap(p, ball);
      if (g < d) {
        d = g;
        best = p;
      }
    }
    ctl.man = best;
  } else ctl.man = null;

  const first: (Man | null)[] = [null, null];
  for (let s = 0; s < 2; s++) {
    if (own !== null && own.side === s) continue;
    let d = 1e9;
    for (const p of men) {
      if (p.side !== s || p.gk || p.state !== 'ok' || p.id === 'zeno' || p === ctl.man || t < p.cool) continue;
      const g = gap(p, ball) / pace(p);
      if (g < d) {
        d = g;
        first[s] = p;
      }
    }
  }

  // The last man goes out to meet whoever brings the ball into his half.
  const back: (Man | null)[] = [null, null];
  if (own !== null && !own.gk && (own.side === 1 ? own.x < f.L * 0.5 : own.x > f.L * 0.5)) {
    const s = 1 - own.side;
    for (const p of men) {
      if (p.side !== s || p.gk || p.state !== 'ok' || p.id === 'zeno' || p === ctl.man || p === first[s]) continue;
      if (back[s] === null || p.c.hx < back[s]!.c.hx) back[s] = p;
    }
  }

  for (const p of men) {
    if (p.state !== 'ok') continue;
    if (p === ctl.man) drive(p);
    else if (own === p) {
      if (p.gk) clear(p);
      else carry(p);
    } else if (p.gk) guard(p);
    else if (p.id === 'zeno' && (own === null || own.side !== p.side)) zeno(p);
    else if (p === first[p.side] || p === back[p.side]) chase(p);
    else {
      p.wx = p.x;
      p.wy = p.y;
      support(p, own !== null && own.side === p.side);
    }
  }
  ctl.kick = false;

  const soc = men.find((p) => p.id === 'socrates')!;
  if (own !== null && own.side !== soc.side && !own.gk && own.state === 'ok' && soc.state === 'ok' && soc !== ctl.man) {
    if (t > soc.next && t >= own.safe && gap(soc, own) < 11) ask(soc, own);
  }
  const pl = men.find((p) => p.id === 'plato')!;
  if (t > pl.next && pl.state === 'ok' && own !== pl && pl !== first[0] && pl !== ctl.man) {
    pl.next = t + 1300 + rnd() * 700;
    talk(pl, pick(IDLE.plato!), true, 150);
    hold(pl, 200);
  }
  if (t > m.chat) {
    m.chat = t + 380 + rnd() * 300;
    const p = pick([...men, kant]);
    if (p.state === 'ok' && p !== own && p.id !== 'plato' && gap(p, ball) > 30) talk(p, pick(IDLE[p.id]!), false);
  }
}

function move(): void {
  const all = [...men, kant];
  for (const p of all) {
    if (p.state === 'ok') {
      const ex = p.tx - p.x;
      const ey = p.ty - p.y;
      const d = Math.hypot(ex, ey);
      const v = Math.min(0.54 * f.u * pace(p) * p.pace, d * 0.25);
      const ax = d > 0.01 ? (ex / d) * v : 0;
      const ay = d > 0.01 ? (ey / d) * v : 0;
      p.vx += (ax - p.vx) * 0.3;
      p.vy += (ay - p.vy) * 0.3;
    } else {
      p.vx *= 0.85;
      p.vy *= 0.85;
    }
    p.x = clamp(p.x + p.vx, 2, f.L - 2);
    p.y = clamp(p.y + p.vy, 2, f.W - 2);
    const sp = Math.hypot(p.vx, p.vy);
    p.step += sp;
    if (sp > 0.08) {
      p.dx = p.vx / sp;
      p.dy = p.vy / sp;
    }
  }
  // Nobody stands inside anybody.
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i]!;
      const b = all[j]!;
      const d = gap(a, b);
      // Team-mates keep further apart than rivals.
      const room = a.side === b.side ? 12 : a === ball.owner || b === ball.owner ? 0 : 6;
      if (d >= room || d < 0.01) continue;
      const k = ((room - d) * 0.08) / d;
      if (a.state === 'ok' && !a.gk) {
        a.x += (a.x - b.x) * k;
        a.y += (a.y - b.y) * k;
      }
      if (b.state === 'ok' && !b.gk) {
        b.x -= (a.x - b.x) * k;
        b.y -= (a.y - b.y) * k;
      }
    }
  }
}

function reach(p: Man): number {
  return p.id === 'diogenes' ? 6.5 : p.gk ? 4.4 : REACH;
}

function goal(side: number): void {
  const t = m.tick;
  m.score[side] = m.score[side]! + 1;
  m.phase = 'goal';
  m.until = t + 250;
  m.next = 1 - side;
  m.joy = side;
  const p = ball.last;
  ball.owner = null;
  ball.vx = ball.vy = 0;
  ball.x = side === 0 ? f.L + 3 : -3;
  heard.push('goal');
  for (const q of men) {
    q.aiming = false;
    q.then = null;
    if (q.state === 'hold') q.state = 'ok';
  }
  const k = keeper(1 - side);
  if (p !== null && p.side === side && SCORED[p.id] !== undefined) {
    talk(p, SCORED[p.id]![0]);
    news(`GOAL. ${SCORED[p.id]![1]}`);
  } else if (p !== null && p.side !== side) news(`Own goal by ${p.c.name}. An unexamined clearance.`);
  else news(`GOAL for the ${TEAMS[side]!}.`);
  talk(k, k.id === 'camus' ? 'The struggle itself is enough.' : 'I own nothing. Not even that goal.');
}

function roll(): void {
  const t = m.tick;
  const o = ball.owner;
  const mouth = Math.abs(ball.y - f.W / 2) < f.goal;
  if (o !== null) {
    ball.x = o.x + o.dx * 2.6;
    ball.y = o.y + o.dy * 2.6;
    ball.spin += Math.hypot(o.vx, o.vy);
    if (m.phase !== 'play') return;
    if (!o.gk && mouth && (ball.x >= f.L || ball.x <= 0)) {
      goal(ball.x <= 0 ? 1 : 0);
      return;
    }
    const k = keeper(1 - o.side);
    if (!o.gk && k.state === 'ok' && gap(k, ball) < reach(k)) {
      o.cool = t + 40;
      take(k);
      heard.push('save');
    }
    return;
  }
  if (m.phase !== 'play') return;
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= 0.985;
  ball.vy *= 0.985;
  const sp = Math.hypot(ball.vx, ball.vy);
  ball.spin += sp;
  if (sp < 0.03) ball.vx = ball.vy = 0;
  if (ball.y < 1 || ball.y > f.W - 1) {
    ball.y = clamp(ball.y, 1, f.W - 1);
    ball.vy *= -0.6;
  }
  if (ball.x <= 0 || ball.x >= f.L) {
    if (mouth) {
      goal(ball.x <= 0 ? 1 : 0);
      return;
    }
    ball.x = clamp(ball.x, 0.5, f.L - 0.5);
    ball.vx *= -0.6;
  }
  let near: Man | null = null;
  let d = 1e9;
  for (const p of men) {
    if (p.state !== 'ok' || t < p.cool) continue;
    const g = gap(p, ball);
    if (g < reach(p) && g < d) {
      d = g;
      near = p;
    }
  }
  if (near === null) return;
  if (near.gk && sp > 1.5 * f.u) {
    const shot = ball.last !== null && ball.last.side !== near.side;
    if (rnd() < (near.id === 'camus' ? 0.74 : 0.45)) {
      take(near);
      heard.push('save');
      if (shot) talk(near, near.id === 'camus' ? 'One must imagine the keeper happy.' : 'Found it. Still no honest man.', false);
    } else {
      // Parried.
      ball.vx *= -0.4;
      ball.vy += (rnd() - 0.5) * 1.4 * f.u;
      near.cool = t + 22;
      ball.last = near;
      heard.push('save');
    }
    return;
  }
  take(near);
}

/** Two men, one ball: an argument. */
function argue(q: Man, o: Man): void {
  const t = m.tick;
  q.duel = o.duel = t + 100;
  m.duels++;
  const a = rnd() + q.c.grit + (t < q.lunge ? 0.25 : 0);
  const b = rnd() + o.c.grit + 0.1 - (o.state === 'hold' ? 2 : 0);
  const win = a > b ? q : o;
  const lose = a > b ? o : q;
  bursts.push({ x: (q.x + o.x) / 2, y: (q.y + o.y) / 2, text: pick(FALLACY), from: t });
  heard.push('pow');
  const d = Math.max(0.5, gap(win, lose));
  lose.vx = ((lose.x - win.x) / d) * 0.9;
  lose.vy = ((lose.y - win.y) / d) * 0.9;
  lose.state = 'down';
  lose.until = t + 80 + rnd() * 50;
  lose.then = null;
  lose.aiming = false;
  if (win === o) return;
  if (rnd() < (q.id === 'nietzsche' ? 0.42 : 0.16) && m.card < t) {
    // Kant saw it. The ball stays with the man on the ground.
    heard.push('whistle');
    m.card = t + 130;
    talk(kant, pick(FOULS));
    hold(q, 130);
    if (q.id === 'nietzsche') {
      talk(q, 'The referee is dead.', true, 90);
      news('Nietzsche is booked for going beyond good and evil.');
    } else news(`${q.c.name} is booked. Kant asks what would happen if everybody did that.`);
    o.until = t + 30;
    o.safe = t + 170;
    return;
  }
  ball.owner = null;
  o.cool = t + 60;
  take(q);
  if (q.id === 'nietzsche') talk(q, 'What does not tackle me makes me stronger.', false);
}

function referee(): void {
  const t = m.tick;
  const side = ball.y > f.W / 2 ? -1 : 1;
  kant.tx = clamp(ball.x - 18, 6, f.L - 6);
  kant.ty = clamp(ball.y + side * f.W * 0.34, 6, f.W - 6);
  kant.pace = 0.9;
  if (m.phase === 'play' && t - m.touched > 600) {
    // Nobody has touched it for ten seconds.
    m.touched = t;
    ball.owner = null;
    ball.x = f.L / 2;
    ball.y = f.W / 2;
    ball.vx = (rnd() - 0.5) * f.u;
    ball.vy = (rnd() - 0.5) * f.u;
    heard.push('whistle');
    talk(kant, 'Duty calls. Drop ball.');
  }
}

function fullTime(): void {
  const [a, b] = [m.score[0]!, m.score[1]!];
  m.phase = 'full';
  m.until = m.tick + 420;
  ball.owner = null;
  ball.vx = ball.vy = 0;
  heard.push('full');
  talk(kant, 'Time is up. It was only ever in our heads.', true, 200);
  if (a === b) {
    m.joy = -1;
    news(`Full time, ${a}:${b}. Neither side has proved anything.`);
  } else {
    m.joy = a > b ? 0 : 1;
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    news(`Full time. ${TEAMS[m.joy]!} win ${hi}:${lo}. The ${TEAMS[1 - m.joy]!} ask what is meant by 'win'.`);
  }
}

export function step(): void {
  m.tick++;
  const t = m.tick;
  if (m.phase !== 'full') {
    m.clock++;
    if (m.clock >= FULL && m.phase === 'play') fullTime();
  }
  if (m.phase !== 'play' && t >= m.until) {
    if (m.phase === 'full') {
      m.clock = 0;
      m.score = [0, 0];
      m.next = rnd() < 0.5 ? 0 : 1;
      for (const p of men) p.touches = 0;
      m.duels = 0;
      news('');
    }
    kickoff();
  }
  think();
  move();
  roll();
  const o = ball.owner;
  if (m.phase === 'play' && o !== null && !o.gk && t >= o.safe && t >= o.duel) {
    for (const q of men) {
      if (q.side === o.side || q.gk || q.state !== 'ok' || t < q.duel) continue;
      if (gap(q, o) < (t < q.lunge ? 5.5 : 3.6)) {
        argue(q, o);
        break;
      }
    }
  }
  referee();
  if (m.news !== '' && m.phase === 'play' && t - m.newsAt > 540) m.news = '';
  while (bursts.length > 0 && t - bursts[0]!.from > 60) bursts.shift();
}
