/**
 * Small Prime Dynamical Simulator for E: y^2 = x^3 + 7 over F_q with j(E)=0
 * Computes exact state transitions, cycles, trees, and commuting verification.
 */

export interface FinitePrimeConfig {
  p: number;
  beta: number;
  name: string;
}

// Notable small primes p = 1 mod 3 with primitive cube roots of unity beta
export const SMALL_PRIMES: FinitePrimeConfig[] = [
  { p: 7, beta: 2, name: 'F_7 (beta=2)' },
  { p: 13, beta: 3, name: 'F_13 (beta=3)' },
  { p: 19, beta: 7, name: 'F_19 (beta=7)' },
  { p: 31, beta: 5, name: 'F_31 (beta=5)' },
  { p: 43, beta: 6, name: 'F_43 (beta=6)' },
  { p: 67, beta: 29, name: 'F_67 (beta=29)' },
  { p: 109, beta: 45, name: 'F_109 (beta=45)' },
];

export interface DynNode {
  id: string; // '0', '1', ..., or 'inf'
  val: number | null; // null for infinity
  is2Torsion: boolean;
  isOnCurve: boolean; // has y in F_q
  inDegreeF: number;
  fTarget: string;
  gTarget: string;
  cycleIdF?: number;
  orbitDepthF?: number;
  quotientU?: number | null; // x^3 mod p
}

export interface DynGraphResult {
  nodes: DynNode[];
  cyclesF: string[][];
  fixedPointsF: string[];
  superAttractorsF: string[];
  commutativityHoldsAll: boolean;
  componentsCount: number;
  quotientNodesCount: number;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function modPow(base: number, exp: number, m: number): number {
  let res = 1;
  let b = mod(base, m);
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) res = mod(res * b, m);
    b = mod(b * b, m);
    e = Math.floor(e / 2);
  }
  return res;
}

function modInv(a: number, m: number): number {
  let [old_r, r] = [mod(a, m), m];
  let [old_s, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  if (old_r !== 1) return 0;
  return mod(old_s, m);
}

export function evalFSmall(x: number | null, p: number): number | null {
  if (x === null) return null; // f(inf) = inf
  const x3 = modPow(x, 3, p);
  const denom = mod(4 * (x3 + 7), p);
  if (denom === 0) return null; // maps to infinity
  const num = mod(x * x3 - 56 * x, p);
  const inv = modInv(denom, p);
  return mod(num * inv, p);
}

export function evalGSmall(x: number | null, p: number, beta: number): number | null {
  if (x === null) return null; // g(inf) = inf
  return mod(beta * x, p);
}

export function computeDynamicalGraph(p: number, beta: number): DynGraphResult {
  const nodeIds: string[] = [];
  for (let i = 0; i < p; i++) {
    nodeIds.push(i.toString());
  }
  nodeIds.push('inf');

  const nodesMap = new Map<string, DynNode>();
  let commutativityHolds = true;

  for (const id of nodeIds) {
    const val = id === 'inf' ? null : parseInt(id, 10);
    const is2T = val !== null && mod(modPow(val, 3, p) + 7, p) === 0;

    let onCurve = false;
    if (val === null) {
      onCurve = true; // O point
    } else {
      const rhs = mod(modPow(val, 3, p) + 7, p);
      if (rhs === 0) onCurve = true;
      else {
        // Euler criterion
        const leg = modPow(rhs, Math.floor((p - 1) / 2), p);
        onCurve = leg === 1;
      }
    }

    const fVal = evalFSmall(val, p);
    const gVal = evalGSmall(val, p, beta);

    const fTarget = fVal === null ? 'inf' : fVal.toString();
    const gTarget = gVal === null ? 'inf' : gVal.toString();

    // Check commutativity: f(g(val)) === g(f(val))
    const fogVal = evalFSmall(gVal, p);
    const gofVal = evalGSmall(fVal, p, beta);
    if (fogVal !== gofVal) {
      commutativityHolds = false;
    }

    const quotientU = val === null ? null : modPow(val, 3, p);

    nodesMap.set(id, {
      id,
      val,
      is2Torsion: is2T,
      isOnCurve: onCurve,
      inDegreeF: 0,
      fTarget,
      gTarget,
      quotientU,
    });
  }

  // Calculate in-degree for f
  for (const node of nodesMap.values()) {
    const target = nodesMap.get(node.fTarget);
    if (target) {
      target.inDegreeF++;
    }
  }

  // Cycle detection for f
  const visited = new Map<string, number>(); // 0: unvisited, 1: visiting, 2: visited
  const cycleList: string[][] = [];
  const fixedPoints: string[] = [];

  for (const startId of nodeIds) {
    if (visited.get(startId) === 2) continue;

    const path: string[] = [];
    let curr: string | undefined = startId;

    while (curr && !visited.has(curr)) {
      visited.set(curr, 1);
      path.push(curr);
      curr = nodesMap.get(curr)?.fTarget;
    }

    if (curr && visited.get(curr) === 1) {
      // Found cycle
      const cycleStartIndex = path.indexOf(curr);
      const cycle = path.slice(cycleStartIndex);
      cycleList.push(cycle);
      if (cycle.length === 1) {
        fixedPoints.push(cycle[0]);
      }
    }

    for (const id of path) {
      visited.set(id, 2);
    }
  }

  // Superattractors: critical points in cycle
  // For f(x), branch points are where y=0 (denom=0), or x=0
  const superAttractors: string[] = [];
  for (const fp of fixedPoints) {
    const node = nodesMap.get(fp);
    if (fp === '0' || fp === 'inf') {
      superAttractors.push(fp);
    }
  }

  // Unique quotient values u = x^3 mod p
  const uniqueU = new Set<string>();
  for (const node of nodesMap.values()) {
    uniqueU.add(node.quotientU === null || node.quotientU === undefined ? 'inf' : node.quotientU.toString());
  }

  return {
    nodes: Array.from(nodesMap.values()),
    cyclesF: cycleList,
    fixedPointsF: fixedPoints,
    superAttractorsF: superAttractors,
    commutativityHoldsAll: commutativityHolds,
    componentsCount: cycleList.length,
    quotientNodesCount: uniqueU.size,
  };
}
