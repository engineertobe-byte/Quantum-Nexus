export interface Complex {
  re: number;
  im: number;
}

export type GateMatrix = Complex[][];

export const I: GateMatrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: 1, im: 0 }],
];

export const X: GateMatrix = [
  [{ re: 0, im: 0 }, { re: 1, im: 0 }],
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
];

export const Y: GateMatrix = [
  [{ re: 0, im: 0 }, { re: 0, im: -1 }],
  [{ re: 0, im: 1 }, { re: 0, im: 0 }],
];

export const Z: GateMatrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: -1, im: 0 }],
];

export const H: GateMatrix = [
  [{ re: 1 / Math.SQRT2, im: 0 }, { re: 1 / Math.SQRT2, im: 0 }],
  [{ re: 1 / Math.SQRT2, im: 0 }, { re: -1 / Math.SQRT2, im: 0 }],
];

export const S: GateMatrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: 0, im: 1 }],
];

export const T: GateMatrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: Math.SQRT1_2, im: Math.SQRT1_2 }],
];

export const GATES: Record<string, GateMatrix> = { I, X, Y, Z, H, S, T };

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function mul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function magnitude(c: Complex): number {
  return Math.sqrt(c.re * c.re + c.im * c.im);
}

export function phase(c: Complex): number {
  return Math.atan2(c.im, c.re);
}

export function initialState(numQubits: number): Complex[] {
  const dim = 1 << numQubits;
  const state = Array.from({ length: dim }, () => ({ re: 0, im: 0 }));
  state[0] = { re: 1, im: 0 };
  return state;
}

function cmul(scalar: Complex, v: Complex): Complex {
  return mul(scalar, v);
}

function cadd(a: Complex, b: Complex): Complex {
  return add(a, b);
}

export function applyGate(
  state: Complex[],
  gate: GateMatrix,
  qubitIndex: number,
  numQubits: number
): Complex[] {
  const dim = 1 << numQubits;
  const newState = state.map((c) => ({ ...c }));
  const mask = 1 << qubitIndex;

  for (let i = 0; i < dim; i++) {
    if ((i & mask) !== 0) continue;

    const i0 = i;
    const i1 = i | mask;
    const a0 = state[i0];
    const a1 = state[i1];

    newState[i0] = cadd(cmul(gate[0][0], a0), cmul(gate[0][1], a1));
    newState[i1] = cadd(cmul(gate[1][0], a0), cmul(gate[1][1], a1));
  }

  return newState;
}

export function applyCNOT(
  state: Complex[],
  control: number,
  target: number,
  numQubits: number
): Complex[] {
  const dim = 1 << numQubits;
  const newState = state.map((c) => ({ ...c }));

  for (let i = 0; i < dim; i++) {
    if (((i >> control) & 1) === 1) {
      const flipped = i ^ (1 << target);
      if (i < flipped) {
        const tmp = newState[i];
        newState[i] = newState[flipped];
        newState[flipped] = tmp;
      }
    }
  }

  return newState;
}

export interface MeasureResult {
  outcome: 0 | 1;
  newState: Complex[];
  probability: number;
}

export function measure(
  state: Complex[],
  qubitIndex: number,
  numQubits: number
): MeasureResult {
  const dim = 1 << numQubits;
  let prob0 = 0;

  for (let i = 0; i < dim; i++) {
    if (((i >> qubitIndex) & 1) === 0) {
      const amp = magnitude(state[i]);
      prob0 += amp * amp;
    }
  }

  const outcome: 0 | 1 = Math.random() < prob0 ? 0 : 1;
  const prob = outcome === 0 ? prob0 : 1 - prob0;
  const newState = Array.from({ length: dim }, () => ({ re: 0, im: 0 }));

  for (let i = 0; i < dim; i++) {
    if (((i >> qubitIndex) & 1) === outcome) {
      const amp = state[i];
      const norm = Math.sqrt(prob);
      newState[i] = norm > 0
        ? { re: amp.re / norm, im: amp.im / norm }
        : { re: 0, im: 0 };
    }
  }

  return { outcome, newState, probability: prob };
}

export function blochCoords(state: Complex[]): { x: number; y: number; z: number } {
  const alpha = state[0] ?? { re: 1, im: 0 };
  const beta = state[1] ?? { re: 0, im: 0 };

  const aMag = magnitude(alpha);
  const bMag = magnitude(beta);

  if (aMag < 1e-10 && bMag < 1e-10) {
    return { x: 0, y: 0, z: 1 };
  }

  const theta = 2 * Math.acos(Math.min(1, aMag));
  const phi = phase(beta) - phase(alpha);

  return {
    x: Math.sin(theta) * Math.cos(phi),
    y: Math.sin(theta) * Math.sin(phi),
    z: Math.cos(theta),
  };
}

export function formatState(state: Complex[]): string {
  const terms: string[] = [];

  for (let i = 0; i < state.length; i++) {
    const amp = state[i];
    if (magnitude(amp) < 1e-6) continue;

    const re = amp.re.toFixed(3);
    const im = amp.im >= 0 ? `+${amp.im.toFixed(3)}i` : `${amp.im.toFixed(3)}i`;
    const coeff = amp.im === 0 ? re : `(${re}${im})`;

    if (state.length === 2) {
      terms.push(i === 0 ? `${coeff}|0⟩` : `${coeff}|1⟩`);
    } else {
      const label = i.toString(2).padStart(Math.log2(state.length), "0");
      terms.push(`${coeff}|${label}⟩`);
    }
  }

  return terms.length ? terms.join(" + ") : "0";
}

export function probQubitZero(state: Complex[], qubitIndex: number, numQubits: number): number {
  const dim = 1 << numQubits;
  let prob = 0;
  for (let i = 0; i < dim; i++) {
    if (((i >> qubitIndex) & 1) === 0) {
      const amp = magnitude(state[i]);
      prob += amp * amp;
    }
  }
  return prob;
}

export function singleQubitAmplitudes(state: Complex[]): [Complex, Complex] {
  if (state.length === 2) {
    return [state[0], state[1]];
  }
  return [state[0] ?? { re: 1, im: 0 }, state[1] ?? { re: 0, im: 0 }];
}
