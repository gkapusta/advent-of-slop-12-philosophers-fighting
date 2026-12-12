// The picture. The pitch and the men are drawn one cell per pixel and scaled up; the words go on a sharp layer on top.
import { ball, bursts, ctl, f, kant, m, men, type Man } from './match';

export const view = { S: 4, cw: 0, ch: 0, ox: 0, oy: 0, portrait: false, head: 44 };

const ADS = ['OCKHAM RAZORS', 'DRINK HEMLOCK RESPONSIBLY', "PASCAL'S BETS", 'TABULA RASA CLEANERS', 'CAVE TV', 'LEVIATHAN SECURITY'];

let g: CanvasRenderingContext2D;
let o: CanvasRenderingContext2D;
let ratio = 1;

export function fit(low: HTMLCanvasElement, top: HTMLCanvasElement): void {
  low.width = view.cw;
  low.height = view.ch;
  low.style.width = `${view.cw * view.S}px`;
  low.style.height = `${view.ch * view.S}px`;
  ratio = Math.min(2, window.devicePixelRatio || 1);
  top.width = Math.round(innerWidth * ratio);
  top.height = Math.round(innerHeight * ratio);
  top.style.width = `${innerWidth}px`;
  top.style.height = `${innerHeight}px`;
  g = low.getContext('2d')!;
  o = top.getContext('2d')!;
}

/** Pitch to picture, in cells. An upright screen gets an upright pitch: the Ancients play up it. */
export function sx(x: number, y: number): number {
  return view.ox + (view.portrait ? y : x);
}
export function sy(x: number, y: number): number {
  return view.oy + (view.portrait ? f.L - x : y);
}

function box(x0: number, y0: number, x1: number, y1: number, col: string): void {
  const ax = Math.round(sx(x0, y0));
  const ay = Math.round(sy(x0, y0));
  const bx = Math.round(sx(x1, y1));
  const by = Math.round(sy(x1, y1));
  g.fillStyle = col;
  g.fillRect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay));
}

const LINE = '#e6f0d8';

function pitch(): void {
  g.fillStyle = '#1f3a26';
  g.fillRect(0, 0, view.cw, view.ch);
  box(-3, -3, f.L + 3, f.W + 3, '#2f6a33');
  const bands = 10;
  for (let i = 0; i < bands; i++) box((f.L * i) / bands, 0, (f.L * (i + 1)) / bands, f.W, i % 2 === 0 ? '#3f8f3a' : '#47993f');
  const mid = f.W / 2;
  box(0, 0, f.L, 1, LINE);
  box(0, f.W - 1, f.L, f.W, LINE);
  box(0, 0, 1, f.W, LINE);
  box(f.L - 1, 0, f.L, f.W, LINE);
  box(f.L / 2 - 0.5, 0, f.L / 2 + 0.5, f.W, LINE);
  const r = Math.min(f.W * 0.17, 24);
  g.fillStyle = LINE;
  for (let a = 0; a < 6.283; a += 0.5 / r) {
    const x = f.L / 2 + Math.cos(a) * r;
    const y = mid + Math.sin(a) * r;
    g.fillRect(Math.round(sx(x, y)), Math.round(sy(x, y)), 1, 1);
  }
  box(f.L / 2 - 1, mid - 1, f.L / 2 + 1, mid + 1, LINE);
  const bw = f.goal + 12;
  for (const s of [0, 1]) {
    const x0 = s === 0 ? 0 : f.L - f.box;
    const x1 = s === 0 ? f.box : f.L;
    box(x0, mid - bw, x1, mid - bw + 1, LINE);
    box(x0, mid + bw - 1, x1, mid + bw, LINE);
    box(s === 0 ? x1 - 1 : x0, mid - bw, s === 0 ? x1 : x0 + 1, mid + bw, LINE);
    // The net.
    const n0 = s === 0 ? -6 : f.L;
    box(n0, mid - f.goal, n0 + 6, mid + f.goal, '#c9d3cc');
    const ax = Math.round(Math.min(sx(n0, mid - f.goal), sx(n0 + 6, mid + f.goal)));
    const ay = Math.round(Math.min(sy(n0, mid - f.goal), sy(n0 + 6, mid + f.goal)));
    const w = view.portrait ? f.goal * 2 : 6;
    const h = view.portrait ? 6 : f.goal * 2;
    g.fillStyle = '#7f8f88';
    for (let y = 0; y < h; y++) for (let x = (y % 2) * 1; x < w; x += 2) g.fillRect(ax + x, ay + y, 1, 1);
    box(s === 0 ? -1 : f.L, mid - f.goal - 1, s === 0 ? 0 : f.L + 1, mid - f.goal + 1, '#ffffff');
    box(s === 0 ? -1 : f.L, mid + f.goal - 1, s === 0 ? 0 : f.L + 1, mid + f.goal + 1, '#ffffff');
  }
  if (!view.portrait) {
    g.fillStyle = '#15171f';
    g.fillRect(view.ox - 3, view.oy - 11, f.L + 6, 7);
    g.fillStyle = '#b3202a';
    g.fillRect(view.ox - 3, view.oy - 11, f.L + 6, 1);
  }
}

/** One man, feet at X, Y. */
function figure(p: Man, X: number, Y: number, flip: number): void {
  const k = p.c.look;
  const t = m.tick;
  const lying = p.state === 'down';
  const jar = k.dress === 'jar';
  const moving = Math.hypot(p.vx, p.vy) > 0.06;
  const stride = moving && Math.floor(p.step / 3) % 2 === 0;
  const happy = m.joy === p.side && (m.phase === 'full' || t < m.until - 130);
  if (happy && !jar) Y -= Math.round(Math.abs(Math.sin(t * 0.22 + p.x)) * 3);
  if (jar && moving) Y -= Math.floor(p.step / 2) % 2;

  g.fillStyle = 'rgb(10 40 15 / 0.35)';
  if (lying) g.fillRect(X - 8, Y, 17, 1);
  else g.fillRect(X - (jar ? 6 : 3), Y, jar ? 13 : 7, 1);

  // Upper body of a man in a jar sits higher.
  let up = 0;
  const px = (x: number, y: number, w: number, h: number, col: string): void => {
    g.fillStyle = col;
    y += up;
    if (lying) {
      const lx = -8 - y - h + 1;
      g.fillRect(flip === 1 ? X + lx : X - lx - h + 1, Y - 4 + x, h, w);
    } else g.fillRect(flip === 1 ? X + x : X - x - w + 1, Y + y, w, h);
  };

  const shoe = k.dress === 'toga' ? '#7a5632' : '#111114';
  if (jar) {
    const clay = '#b5613a';
    const dark = '#8f4526';
    px(-3, -1, 7, 1, dark);
    px(-5, -2, 11, 1, clay);
    px(-6, -8, 13, 6, clay);
    px(-5, -9, 11, 1, clay);
    px(-4, -10, 9, 1, dark);
    px(-3, -10, 7, 1, '#2a1810');
    for (let x = -5; x <= 5; x += 2) px(x, -6, 1, 1, dark);
    px(-6, -4, 13, 1, dark);
    px(4, -8, 1, 5, '#cf7a50');
    up = -4;
  } else {
    // Legs.
    const a = stride ? -3 : -2;
    const b = stride ? 2 : 1;
    const bare = k.dress !== 'coat';
    px(a, -3, 2, 2, bare ? k.legs : k.legs);
    px(b, -3, 2, 2, k.legs);
    px(a, -1, 2, 1, shoe);
    px(b, -1, 2, 1, shoe);
    if (!bare) {
      px(a, -4, 2, 1, k.legs);
      px(b, -4, 2, 1, k.legs);
    }
  }

  // Body.
  if (k.dress === 'toga') {
    px(-3, -10, 7, 7, k.cloth);
    px(-3, -4, 7, 1, '#cfc6b2');
    for (let i = 0; i < 5; i++) px(-3 + i, -10 + i, 2, 1, k.trim);
  } else if (k.dress === 'skirt') {
    px(-3, -10, 7, 4, k.cloth);
    px(-3, -6, 7, 3, k.trim);
    px(0, -10, 1, 2, '#f0ead8');
  } else if (k.dress === 'coat') {
    px(-3, -10, 7, 6, k.cloth);
    px(0, -10, 1, 4, k.trim);
    px(-3, -4, 2, 1, k.cloth);
    px(2, -4, 2, 1, k.cloth);
  } else {
    px(-3, -10, 7, 4, k.cloth);
    px(-1, -10, 3, 1, k.trim);
  }
  if (k.extra === 'collar') px(-2, -10, 5, 1, '#f4f4f4');

  // Arms.
  const sleeve = k.dress === 'toga' ? k.skin : k.cloth;
  const card = p === kant && m.card > t;
  if (happy || card) {
    px(-4, -13, 1, 4, sleeve);
    px(4, -14, 1, 5, sleeve);
    px(4, -15, 1, 1, k.skin);
    if (card) px(3, -18, 3, 3, '#f2d21b');
  } else {
    const s = stride ? 1 : 0;
    px(-4, -9 + s, 1, 4, sleeve);
    px(4, -10 + s, 1, 4, sleeve);
    px(-4, -5 + s, 1, 1, k.skin);
    px(4, -6 + s, 1, 1, k.skin);
  }
  if (k.extra === 'lantern') {
    px(5, -9, 2, 1, k.skin);
    px(7, -10, 1, 1, '#555');
    px(6, -9, 3, 3, '#444');
    px(7, -8, 1, 1, t % 40 < 30 ? '#ffe066' : '#ffb400');
  }

  // Head.
  px(-2, -15, 5, 5, k.skin);
  px(3, -12, 1, 1, k.skin);
  const hair = k.hair;
  if (k.top !== 'bald') px(-2, -16, 5, 1, hair);
  if (k.top === 'bald') {
    px(-3, -14, 1, 3, hair);
    px(-2, -15, 1, 1, hair);
  } else if (k.top === 'short') px(-3, -15, 1, 3, hair);
  else if (k.top === 'long') px(-4, -15, 2, 6, hair);
  else if (k.top === 'curls') {
    px(-3, -16, 1, 3, hair);
    px(-2, -17, 1, 1, hair);
    px(0, -17, 1, 1, hair);
    px(2, -17, 1, 1, hair);
    px(3, -16, 1, 1, hair);
  } else if (k.top === 'wig') {
    px(-3, -17, 6, 2, hair);
    px(-3, -15, 1, 3, hair);
    px(3, -15, 1, 1, hair);
    px(-4, -12, 1, 3, hair);
    px(-4, -12, 1, 1, '#111');
  } else if (k.top === 'bun') {
    px(-3, -15, 1, 4, hair);
    px(-5, -17, 3, 3, hair);
    px(-2, -17, 4, 1, hair);
  } else {
    px(-3, -18, 7, 2, hair);
    px(-4, -17, 1, 5, hair);
    px(4, -16, 1, 2, hair);
  }
  const lash = '#1a1410';
  if (k.extra === 'glasses') {
    px(-1, -13, 5, 1, lash);
    px(0, -13, 1, 1, '#bfe3ee');
    px(2, -13, 1, 1, '#bfe3ee');
    px(3, -11, 2, 1, '#5a3a1e');
    px(4, -12, 1, 1, '#5a3a1e');
    if (t % 90 < 45) px(4, -14 - ((t % 45) >> 4), 1, 1, '#d8d8d8');
  } else {
    px(0, -13, 1, 1, lash);
    px(2, -13, 1, 1, lash);
  }
  if (k.extra === 'smoke') {
    px(3, -11, 2, 1, '#f4f4f4');
    if (t % 80 < 40) px(5, -12 - ((t % 40) >> 4), 1, 1, '#d8d8d8');
  }
  if (k.beard === 1) {
    px(-1, -11, 4, 1, hair);
    px(0, -10, 3, 1, hair);
  } else if (k.beard === 2) {
    px(-2, -11, 5, 2, hair);
    px(-1, -9, 4, 2, hair);
    px(0, -7, 2, 1, hair);
  } else if (k.beard === 3) {
    px(-3, -12, 2, 1, hair);
    px(-3, -11, 7, 3, hair);
    px(-2, -8, 5, 2, hair);
  }
  if (k.tache === 1) {
    px(0, -11, 3, 1, hair);
    px(1, -10, 1, 1, hair);
  } else if (k.tache === 2) {
    px(-1, -11, 6, 1, hair);
    px(1, -10, 4, 1, hair);
    px(4, -9, 1, 1, hair);
  }

  if (lying) {
    // Seeing stars.
    for (let i = 0; i < 3; i++) {
      const a = t * 0.15 + i * 2.1;
      g.fillStyle = '#ffe066';
      g.fillRect(Math.round(X + flip * 9 + Math.cos(a) * 4), Math.round(Y - 9 + Math.sin(a) * 2), 1, 1);
    }
  }
}

function theBall(X: number, Y: number): void {
  g.fillStyle = 'rgb(10 40 15 / 0.35)';
  g.fillRect(X - 1, Y + 1, 4, 1);
  g.fillStyle = '#fafafa';
  g.fillRect(X - 1, Y - 2, 2, 4);
  g.fillRect(X - 2, Y - 1, 4, 2);
  g.fillStyle = '#222';
  const s = Math.floor(ball.spin / 2) % 4;
  g.fillRect(X - 1 + (s & 1), Y - 1 + (s >> 1), 1, 1);
}

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line !== '' && line.length + 1 + w.length > max) {
      out.push(line);
      line = w;
    } else line = line === '' ? w : `${line} ${w}`;
  }
  out.push(line);
  return out;
}

const FONT = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

/** Bubbles already on the screen this frame: a new one goes above any it would cover. */
const placed: { x: number; y: number; w: number; h: number }[] = [];

function bubble(text: string, X: number, Y: number): void {
  const S = view.S * ratio;
  const size = Math.max(11, view.S * 3) * ratio;
  o.font = `700 ${size}px ${FONT}`;
  const lines = wrap(text, 20);
  let w = 0;
  for (const l of lines) w = Math.max(w, o.measureText(l).width);
  const pad = Math.round(S * 1.5);
  const bw = Math.ceil(w + pad * 2);
  const bh = Math.ceil(lines.length * size * 1.2 + pad * 1.6);
  const px = X * S;
  let x = Math.round(px - bw / 2);
  let y = Math.round(Y * S - bh - S * 2);
  x = Math.max(S, Math.min(o.canvas.width - bw - S, x));
  for (let i = 0; i < 4; i++) {
    const hit = placed.find((r) => x < r.x + r.w + S * 2 && r.x < x + bw + S * 2 && y < r.y + r.h + S * 2 && r.y < y + bh + S * 2);
    if (hit === undefined) break;
    y = hit.y - bh - S * 3;
  }
  y = Math.max(view.head * ratio, y);
  placed.push({ x, y, w: bw, h: bh });
  o.fillStyle = '#15171f';
  o.fillRect(x - S, y, bw + S * 2, bh);
  o.fillRect(x, y - S, bw, bh + S * 2);
  const tail = y + bh > Y * S - S * 5;
  if (tail) o.fillRect(px - S, y + bh, S * 2, S * 2);
  o.fillStyle = '#fffdf4';
  o.fillRect(x, y, bw, bh);
  if (tail) o.fillRect(px - S, y + bh - 1, S, S + 1);
  o.fillStyle = '#15171f';
  o.textAlign = 'center';
  o.textBaseline = 'top';
  lines.forEach((l, i) => o.fillText(l, x + bw / 2, y + pad * 0.9 + i * size * 1.2));
}

function label(text: string, X: number, Y: number, size: number, col: string): void {
  const S = view.S * ratio;
  o.font = `700 ${size * ratio}px ${FONT}`;
  o.textAlign = 'center';
  o.textBaseline = 'top';
  o.lineWidth = 3 * ratio;
  o.strokeStyle = 'rgb(12 30 16 / 0.85)';
  o.strokeText(text, X * S, Y * S);
  o.fillStyle = col;
  o.fillText(text, X * S, Y * S);
}

export function draw(): void {
  const t = m.tick;
  pitch();

  const hyp = men.find((p) => p.aiming);
  if (hyp !== undefined) {
    g.fillStyle = '#ffffff';
    const n = Math.hypot(hyp.aimX - hyp.x, hyp.aimY - hyp.y);
    for (let i = 4; i < n; i += 3) {
      const x = hyp.x + ((hyp.aimX - hyp.x) * i) / n;
      const y = hyp.y + ((hyp.aimY - hyp.y) * i) / n;
      g.fillRect(Math.round(sx(x, y)), Math.round(sy(x, y)), 1, 1);
    }
  }

  const all = [...men, kant].map((p) => ({ p, X: Math.round(sx(p.x, p.y)), Y: Math.round(sy(p.x, p.y)) }));
  all.sort((a, b) => a.Y - b.Y);
  const bX = Math.round(sx(ball.x, ball.y));
  const bY = Math.round(sy(ball.x, ball.y));
  let done = false;
  for (const { p, X, Y } of all) {
    if (!done && bY < Y) {
      theBall(bX, bY);
      done = true;
    }
    // Keepers and men who stand still look at the ball.
    const vx = view.portrait ? p.vy : p.vx;
    const still = Math.abs(vx) < 0.05;
    const facing = still ? (bX >= X ? 1 : -1) : vx > 0 ? 1 : -1;
    figure(p, X, Y, facing);
  }
  if (!done) theBall(bX, bY);
  // The visitor's man.
  for (const { p, X, Y } of all) {
    if (p !== ctl.man) continue;
    const bob = (t >> 4) % 2;
    g.fillStyle = '#ffe066';
    g.fillRect(X - 2, Y - 22 - bob, 5, 1);
    g.fillRect(X - 1, Y - 21 - bob, 3, 1);
    g.fillRect(X, Y - 20 - bob, 1, 1);
  }

  for (const b of bursts) {
    const age = t - b.from;
    const X = Math.round(sx(b.x, b.y));
    const Y = Math.round(sy(b.x, b.y)) - 8;
    const r = 3 + Math.min(5, age / 2);
    g.fillStyle = age % 6 < 3 ? '#ffe066' : '#ff7b39';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r), 2, 2);
      g.fillRect(Math.round(X + Math.cos(a) * r * 0.5), Math.round(Y + Math.sin(a) * r * 0.5), 1, 1);
    }
  }

  // The sharp layer.
  o.clearRect(0, 0, o.canvas.width, o.canvas.height);
  if (!view.portrait) {
    const size = Math.max(8, view.S * 2.2);
    const n = Math.max(2, Math.min(ADS.length, Math.floor((f.L * view.S) / 260)));
    for (let i = 0; i < n; i++) {
      o.font = `700 ${size * ratio}px ${FONT}`;
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillStyle = i % 2 === 0 ? '#f2d21b' : '#e6f0d8';
      o.fillText(ADS[i]!, (view.ox + (f.L * (i + 0.5)) / n) * view.S * ratio, (view.oy - 7) * view.S * ratio);
    }
  }
  const small = Math.max(9, Math.round(view.S * 2.4));
  for (const { p, X, Y } of all) label(p.c.name.toUpperCase(), X + 0.5, Y + 1.6, small, p === ctl.man ? '#ffe066' : '#ffffff');
  placed.length = 0;
  for (const { p, X, Y } of all) {
    if (t < p.sayUntil) bubble(p.say, X + 0.5, Y - (p.c.look.dress === 'jar' ? 23 : 19));
  }
  for (const b of bursts) {
    const age = t - b.from;
    label(b.text, sx(b.x, b.y), sy(b.x, b.y) - 20 - age * 0.12, Math.max(12, view.S * 3.6), '#ffe066');
  }
}
