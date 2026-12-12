// The squads. Home spots are for a team that attacks to the right: 0 is its own goal line, 1 the other one.
export type Top = 'bald' | 'short' | 'long' | 'curls' | 'wig' | 'bun' | 'wild';
export type Dress = 'toga' | 'coat' | 'skirt' | 'jar';

export interface Look {
  skin: string;
  hair: string;
  top: Top;
  /** 0 none, 1 short, 2 long, 3 the whole chest. */
  beard: number;
  /** 0 none, 1 small, 2 walrus. */
  tache: number;
  dress: Dress;
  cloth: string;
  trim: string;
  legs: string;
  extra?: 'glasses' | 'collar' | 'lantern' | 'smoke';
}

export interface Cast {
  id: string;
  name: string;
  /** 0 Ancients, 1 Moderns, 2 the referee. */
  side: number;
  gk: boolean;
  hx: number;
  hy: number;
  speed: number;
  power: number;
  /** 1 hits what it aims at. */
  aim: number;
  /** Weight in an argument. */
  grit: number;
  look: Look;
}

const PALE = '#f0c9a0';
const TAN = '#d9a877';
const CHITON = '#f3ecdc';

export const CAST: Cast[] = [
  {
    id: 'diogenes', name: 'Diogenes', side: 0, gk: true, hx: 0.02, hy: 0.5, speed: 0.6, power: 1, aim: 0.7, grit: 0,
    look: { skin: TAN, hair: '#b9b4a6', top: 'bald', beard: 2, tache: 0, dress: 'jar', cloth: '#8a6a45', trim: '#6d5236', legs: TAN, extra: 'lantern' },
  },
  {
    id: 'plato', name: 'Plato', side: 0, gk: false, hx: 0.38, hy: 0.24, speed: 0.9, power: 1, aim: 0.7, grit: 0.5,
    look: { skin: PALE, hair: '#d8d4c8', top: 'short', beard: 2, tache: 0, dress: 'toga', cloth: CHITON, trim: '#7a3fa0', legs: PALE },
  },
  {
    id: 'socrates', name: 'Socrates', side: 0, gk: false, hx: 0.2, hy: 0.55, speed: 0.85, power: 0.9, aim: 0.3, grit: 0.3,
    look: { skin: PALE, hair: '#e6e2d6', top: 'bald', beard: 1, tache: 0, dress: 'toga', cloth: '#e4dccb', trim: '#9a8f78', legs: PALE },
  },
  {
    id: 'aristotle', name: 'Aristotle', side: 0, gk: false, hx: 0.44, hy: 0.5, speed: 0.92, power: 1.15, aim: 1, grit: 0.2,
    look: { skin: TAN, hair: '#4a3626', top: 'short', beard: 1, tache: 0, dress: 'toga', cloth: CHITON, trim: '#c0392b', legs: TAN },
  },
  {
    id: 'zeno', name: 'Zeno', side: 0, gk: false, hx: 0.54, hy: 0.7, speed: 1, power: 1, aim: 0.75, grit: 0.1,
    look: { skin: TAN, hair: '#2a2420', top: 'curls', beard: 1, tache: 0, dress: 'toga', cloth: CHITON, trim: '#d08a1d', legs: TAN },
  },
  {
    id: 'hypatia', name: 'Hypatia', side: 0, gk: false, hx: 0.62, hy: 0.42, speed: 1.05, power: 1.1, aim: 0.85, grit: 0.1,
    look: { skin: TAN, hair: '#33241c', top: 'bun', beard: 0, tache: 0, dress: 'toga', cloth: CHITON, trim: '#1f8f8a', legs: TAN },
  },
  {
    id: 'camus', name: 'Camus', side: 1, gk: true, hx: 0.02, hy: 0.5, speed: 1, power: 1, aim: 0.8, grit: 0,
    look: { skin: PALE, hair: '#2b2622', top: 'short', beard: 0, tache: 0, dress: 'coat', cloth: '#c9b48a', trim: '#a8946c', legs: '#4a4a52', extra: 'smoke' },
  },
  {
    id: 'marx', name: 'Marx', side: 1, gk: false, hx: 0.2, hy: 0.45, speed: 0.85, power: 1, aim: 0.7, grit: 0.3,
    look: { skin: PALE, hair: '#c9c9c9', top: 'wild', beard: 3, tache: 0, dress: 'coat', cloth: '#26262c', trim: '#b3202a', legs: '#33333a' },
  },
  {
    id: 'descartes', name: 'Descartes', side: 1, gk: false, hx: 0.5, hy: 0.78, speed: 0.85, power: 1.2, aim: 0.92, grit: 0,
    look: { skin: PALE, hair: '#2c2019', top: 'long', beard: 0, tache: 1, dress: 'coat', cloth: '#1c1c22', trim: '#e8e8e8', legs: '#1c1c22', extra: 'collar' },
  },
  {
    id: 'beauvoir', name: 'de Beauvoir', side: 1, gk: false, hx: 0.42, hy: 0.26, speed: 0.8, power: 1, aim: 0.6, grit: 0.2,
    look: { skin: PALE, hair: '#3a2a20', top: 'bun', beard: 0, tache: 0, dress: 'skirt', cloth: '#8c2438', trim: '#5e1826', legs: PALE },
  },
  {
    id: 'nietzsche', name: 'Nietzsche', side: 1, gk: false, hx: 0.56, hy: 0.3, speed: 1.15, power: 1.25, aim: 0.65, grit: 0.7,
    look: { skin: PALE, hair: '#3b2a1c', top: 'short', beard: 0, tache: 2, dress: 'coat', cloth: '#3d4250', trim: '#d8d8d8', legs: '#2c2f3a' },
  },
  {
    id: 'sartre', name: 'Sartre', side: 1, gk: false, hx: 0.64, hy: 0.55, speed: 0.95, power: 1, aim: 0.75, grit: 0.1,
    look: { skin: PALE, hair: '#3a3028', top: 'short', beard: 0, tache: 0, dress: 'coat', cloth: '#6b4a2e', trim: '#e0d6c0', legs: '#4a3522', extra: 'glasses' },
  },
  {
    id: 'kant', name: 'Kant', side: 2, gk: false, hx: 0.5, hy: 0.2, speed: 0.95, power: 1, aim: 1, grit: 9,
    look: { skin: PALE, hair: '#efefef', top: 'wig', beard: 0, tache: 0, dress: 'coat', cloth: '#111114', trim: '#f4f4f4', legs: '#111114' },
  },
];

export const TEAMS = ['Ancients', 'Moderns'] as const;

/** What the winner of an argument shouts. */
export const FALLACY = [
  'Non sequitur!', 'Straw man!', 'Ad hominem!', 'False dilemma!', 'Circular!', 'Category error!', 'Citation needed!',
  'Slippery slope!', 'Begging the question!', 'Red herring!',
];

export const IDLE: Record<string, string[]> = {
  diogenes: ['Stand out of my light.', 'I need no goal. I have a jar.', 'I am looking for an honest striker.'],
  zeno: ['Motion is impossible. Watch.'],
  socrates: ['I know that I know nothing. Least of all offside.'],
  plato: ['This match is a shadow of the true Match.', 'The ideal ball is perfectly round.', 'We are in a cave. With a pitch.'],
  aristotle: ['One goal does not make a summer.', 'Man is by nature a footballing animal.'],
  hypatia: ['The pitch is a rectangle. Use it.'],
  camus: ['All I know of morality, I learned in goal.'],
  descartes: ['I doubt the scoreboard.'],
  nietzsche: ['God is dead. So is their left flank.'],
  marx: ['Footballers of the world, unite.'],
  beauvoir: ['I am free. Also unmarked.'],
  sartre: ['Existence precedes the pass.'],
  kant: ['Two things fill me with awe: the stars, and the offside rule.'],
};

export const SCORED: Record<string, [string, string]> = {
  hypatia: ['Q.E.D.', 'Hypatia. Proved it.'],
  aristotle: ['The golden mean.', 'Aristotle finds the mean between keeper and post.'],
  socrates: ['I only asked a question.', 'Socrates scores and says he knows nothing about it.'],
  plato: ['Almost ideal.', 'Plato scores. He says the real goal is elsewhere.'],
  zeno: ['Impossible.', 'Zeno scores. He says the ball never arrived.'],
  descartes: ['I score, therefore I am.', 'Descartes scores. Of that, at least, he is certain.'],
  nietzsche: ['Thus kicked Zarathustra.', 'Nietzsche. The keeper looked into the abyss.'],
  marx: ['It belongs to the people.', 'Marx scores and asks that it be shared out equally.'],
  beauvoir: ['I became one.', 'De Beauvoir. Not born a striker.'],
  sartre: ['I chose that.', 'Sartre scores. He was free not to.'],
};

export const QUESTIONS = [
  'But what IS a goal?', "Define 'offside'.", 'Is it your ball, or merely a ball?', 'Can one truly possess a ball?',
  "What do you mean by 'win'?", 'And what is a foul, exactly?',
];

export const DOUBTS = ['Is there a ball?', 'Do I have feet?', 'Suppose a demon moved it.', 'What if I am dreaming this pass?'];

export const FOULS = ['What if everybody did that?', 'Not a universal law, sir.', 'You used a person as a mere means.'];
