import './style.css';
import { TEAMS } from './cast';
import { MINUTE, ball, ctl, f, heard, m, men, size, step } from './match';
import { draw, fit, view } from './draw';
import * as sound from './sound';

function el<T extends HTMLElement>(sel: string): T {
  const e = document.querySelector<T>(sel);
  if (e === null) throw new Error(`Missing ${sel} in index.html`);
  return e;
}

const low = el<HTMLCanvasElement>('#pitch');
const top = el<HTMLCanvasElement>('#words');
const scoreEl = [el<HTMLElement>('#sa'), el<HTMLElement>('#sm')];
const clockEl = el<HTMLElement>('#clock');
const newsEl = el<HTMLElement>('#news');
const hintEl = el<HTMLElement>('#hint');
const soundBtn = el<HTMLButtonElement>('#sound');

function layout(): void {
  const S = Math.max(3, Math.min(6, Math.round(Math.sqrt((innerWidth * innerHeight) / 52000))));
  view.S = S;
  view.cw = Math.ceil(innerWidth / S);
  view.ch = Math.ceil(innerHeight / S);
  view.portrait = innerHeight > innerWidth * 1.05;
  const narrow = innerWidth < 720;
  view.head = narrow ? 100 : 48;
  const head = Math.ceil(view.head / S);
  const foot = Math.ceil(62 / S);
  const net = 7;
  let L: number;
  let W: number;
  if (view.portrait) {
    view.ox = 4;
    view.oy = head + net + 1;
    L = view.ch - view.oy - foot - net - 1;
    W = view.cw - 8;
  } else {
    view.ox = net + 3;
    view.oy = head + 12;
    L = view.cw - 2 * view.ox;
    W = view.ch - view.oy - foot - 3;
  }
  size(L, W);
  fit(low, top);
}

// A browser plays nothing before a click, so the sound starts off.
let soundOn = false;
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  soundBtn.textContent = soundOn ? 'sound on' : 'sound off';
  sound.setOn(soundOn);
  if (soundOn) sound.wake();
});

// The match plays itself until somebody takes the Ancients, and again once they let go.
const IDLE = 8000;
let touchedAt = 0;
const keys = new Set<string>();
const DIRS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1],
};
let padX = 0;
let padY = 0;

function mine(): void {
  touchedAt = performance.now();
  if (!ctl.on) {
    ctl.on = true;
    hintEl.hidden = true;
  }
}

/** A direction on the screen, turned into one on the pitch. */
function aim(): void {
  let x = padX;
  let y = padY;
  for (const k of keys) {
    const d = DIRS[k];
    if (d !== undefined) {
      x += d[0];
      y += d[1];
    }
  }
  ctl.dx = view.portrait ? -y : x;
  ctl.dy = view.portrait ? x : y;
}

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyX') {
    if (e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    if (!e.repeat) ctl.kick = true;
    mine();
  } else if (DIRS[e.code] !== undefined) {
    e.preventDefault();
    keys.add(e.code);
    mine();
    aim();
  }
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  aim();
});
addEventListener('blur', () => {
  keys.clear();
  aim();
});

// A finger or the mouse: drag to run, a short tap to kick.
let downAt = 0;
let downX = 0;
let downY = 0;
let moved = false;
low.addEventListener('pointerdown', (e) => {
  low.setPointerCapture(e.pointerId);
  downAt = performance.now();
  downX = e.clientX;
  downY = e.clientY;
  moved = false;
  mine();
});
low.addEventListener('pointermove', (e) => {
  if (downAt === 0) return;
  const x = e.clientX - downX;
  const y = e.clientY - downY;
  const d = Math.hypot(x, y);
  if (d > 12) {
    moved = true;
    padX = x / d;
    padY = y / d;
  } else padX = padY = 0;
  touchedAt = performance.now();
  aim();
});
function lift(): void {
  if (downAt === 0) return;
  if (!moved && performance.now() - downAt < 350) ctl.kick = true;
  downAt = 0;
  padX = padY = 0;
  aim();
}
low.addEventListener('pointerup', lift);
low.addEventListener('pointercancel', lift);

let shownNews = '';
let shownClock = -1;
const shownScore = [-1, -1];
function board(): void {
  for (let s = 0; s < 2; s++) {
    if (m.score[s] !== shownScore[s]) {
      shownScore[s] = m.score[s]!;
      scoreEl[s]!.textContent = String(m.score[s]);
    }
  }
  const min = Math.min(90, Math.floor(m.clock / MINUTE));
  if (min !== shownClock) {
    shownClock = min;
    clockEl.textContent = `${min}'`;
  }
  if (m.news !== shownNews) {
    shownNews = m.news;
    newsEl.textContent = m.news;
  }
}

function tick(): void {
  step();
  for (const h of heard) sound.play(h);
  heard.length = 0;
}

let then = performance.now();
let owed = 0;
function frame(now: number): void {
  owed += Math.min(100, now - then);
  then = now;
  let n = 0;
  while (owed >= 1000 / 60 && n < 5) {
    tick();
    owed -= 1000 / 60;
    n++;
  }
  if (owed > 200) owed = 0;
  if (ctl.on && now - touchedAt > IDLE && keys.size === 0 && downAt === 0) {
    ctl.on = false;
    hintEl.hidden = false;
  }
  draw();
  board();
  requestAnimationFrame(frame);
}

if (matchMedia('(pointer: coarse)').matches) hintEl.textContent = `drag to run, tap to kick: you play for the ${TEAMS[0]}`;
layout();
addEventListener('resize', layout);
requestAnimationFrame(frame);

// For tests: run the clock forward and look at the numbers.
Object.assign(window, {
  __m: {
    run(n: number): void {
      for (let i = 0; i < n; i++) step();
      heard.length = 0;
    },
    state(): object {
      return {
        L: f.L, W: f.W, S: view.S, portrait: view.portrait, tick: m.tick, clock: m.clock, phase: m.phase,
        score: [...m.score], news: m.news, owner: ball.owner?.id ?? null, ball: [Math.round(ball.x), Math.round(ball.y)],
        ctl: ctl.on ? (ctl.man?.id ?? 'none') : 'off',
        duels: m.duels,
        touches: Object.fromEntries(men.map((p) => [p.id, p.touches])),
      };
    },
  },
});
