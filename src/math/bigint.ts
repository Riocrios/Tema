/**
 * Precise BigInt arithmetic for secp256k1 Kummer Line dynamics
 * Curve: y^2 = x^3 + 7 over F_p
 */

export const SECP256K1_P = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F');
export const SECP256K1_N = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BB5BF5670F935D43D');
export const SECP256K1_BETA = BigInt('0x7AE96A2B657C07106E64479EAC3434E99CF0497512F58995C1396C28719501EE');
export const SECP256K1_LAMBDA = BigInt('0x5363AD4CC05C30E0A5261C028812645A122E22EA20816678DF02967C1B23BD72');

export const G_X = BigInt('0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798');
export const G_Y = BigInt('0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8');

// Modular addition
export function modAdd(a: bigint, b: bigint, m: bigint = SECP256K1_P): bigint {
  const res = (a + b) % m;
  return res < 0n ? res + m : res;
}

// Modular subtraction
export function modSub(a: bigint, b: bigint, m: bigint = SECP256K1_P): bigint {
  const res = (a - b) % m;
  return res < 0n ? res + m : res;
}

// Modular multiplication
export function modMul(a: bigint, b: bigint, m: bigint = SECP256K1_P): bigint {
  const res = (a * b) % m;
  return res < 0n ? res + m : res;
}

// Modular exponentiation
export function modPow(base: bigint, exp: bigint, m: bigint = SECP256K1_P): bigint {
  if (m === 1n) return 0n;
  let res = 1n;
  let b = base % m;
  if (b < 0n) b += m;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = (res * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return res;
}

// Extended Euclidean Algorithm for modular inverse
export function modInv(a: bigint, m: bigint = SECP256K1_P): bigint {
  let [old_r, r] = [a % m, m];
  let [old_s, s] = [1n, 0n];

  while (r !== 0n) {
    const quotient = old_r / r;
    [old_r, r] = [r, old_r - quotient * r];
    [old_s, s] = [s, old_s - quotient * s];
  }

  if (old_r !== 1n && old_r !== -1n) {
    throw new Error('Inverse does not exist (not coprime)');
  }

  let res = old_s % m;
  if (res < 0n) res += m;
  return res;
}

/**
 * Lattès duplication map on Kummer line:
 * f(x) = x(2P) = (x^4 - 56x) / (4*(x^3 + 7))  mod p
 * Notice: 4*(x^3 + 7) = 4*y^2
 */
export function evalF(x: bigint, p: bigint = SECP256K1_P): bigint | null {
  const xMod = ((x % p) + p) % p;
  const x3 = modPow(xMod, 3n, p);
  const denom = modMul(4n, modAdd(x3, 7n, p), p);

  // If denominator is 0, this is a 2-torsion point (y = 0), f(x) = infinity (represented as null)
  if (denom === 0n) return null;

  const num = modSub(modMul(xMod, x3, p), modMul(56n, xMod, p), p);
  return modMul(num, modInv(denom, p), p);
}

/**
 * GLV endomorphism action on Kummer line:
 * g(x) = beta * x  mod p
 */
export function evalG(x: bigint, p: bigint = SECP256K1_P, beta: bigint = SECP256K1_BETA): bigint {
  const xMod = ((x % p) + p) % p;
  return modMul(beta, xMod, p);
}

/**
 * Factor map on u = x^3:
 * F(u) = (u * (u - 56)^3) / (64 * (u + 7)^3)  mod p
 */
export function evalFactorF(u: bigint, p: bigint = SECP256K1_P): bigint | null {
  const uMod = ((u % p) + p) % p;
  const uPlus7 = modAdd(uMod, 7n, p);
  const denomBase = modMul(4n, uPlus7, p);
  const denom = modPow(denomBase, 3n, p);

  if (denom === 0n) return null;

  const uMinus56 = modSub(uMod, 56n, p);
  const numCube = modPow(uMinus56, 3n, p);
  const num = modMul(uMod, numCube, p);

  return modMul(num, modInv(denom, p), p);
}

/**
 * Check if a given x is an abscissa of an affine point on y^2 = x^3 + 7 mod p
 * using Euler's criterion (legendre symbol)
 */
export function isAbscissaOnCurve(x: bigint, p: bigint = SECP256K1_P): boolean {
  const xMod = ((x % p) + p) % p;
  const rhs = modAdd(modPow(xMod, 3n, p), 7n, p);
  if (rhs === 0n) return true;
  const exp = (p - 1n) / 2n;
  const legendre = modPow(rhs, exp, p);
  return legendre === 1n;
}

// Convert BigInt to formatted hex string
export function toHex(n: bigint, pad = 64): string {
  let hex = n.toString(16);
  if (hex.length < pad) {
    hex = '0'.repeat(pad - hex.length) + hex;
  }
  return '0x' + hex;
}
