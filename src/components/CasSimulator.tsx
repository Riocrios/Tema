import React, { useState, useMemo } from 'react';
import {
  SECP256K1_P,
  SECP256K1_BETA,
  G_X,
  evalF,
  evalG,
  evalFactorF,
  isAbscissaOnCurve,
  toHex,
  modPow,
  modAdd,
} from '../math/bigint';
import { MathView } from './MathView';
import { Play, CheckCircle2, XCircle, RefreshCw, Sparkles, Binary, Compass } from 'lucide-react';

interface PresetPoint {
  label: string;
  desc: string;
  xHex: string;
}

const PRESETS: PresetPoint[] = [
  {
    label: 'Генератор G (secp256k1 base point)',
    desc: 'Канонічна точка порядку n на кривій',
    xHex: toHex(G_X),
  },
  {
    label: 'Нерухома точка x = 0',
    desc: 'Точка де f(0) = 0, мультиплікатор -2',
    xHex: '0x0000000000000000000000000000000000000000000000000000000000000000',
  },
  {
    label: 'Квадратичний твіст (x = 1)',
    desc: 'Точка де 1³ + 7 = 8, перевірка інваріантності твісту',
    xHex: '0x0000000000000000000000000000000000000000000000000000000000000001',
  },
  {
    label: 'Випадкова точка поля',
    desc: 'Довільна 256-бітна координата',
    xHex: '0x3c2a6f874d129a17e5894b92c4e6108153f9a7d2b6e4c81093a52f7e1b4c90d8',
  },
];

export const CasSimulator: React.FC = () => {
  const [inputHex, setInputHex] = useState<string>(PRESETS[0].xHex);
  const [orbitSteps, setOrbitSteps] = useState<number>(5);

  const xBig = useMemo(() => {
    try {
      const clean = inputHex.trim();
      return BigInt(clean);
    } catch {
      return null;
    }
  }, [inputHex]);

  const computation = useMemo(() => {
    if (xBig === null) return null;

    const x = ((xBig % SECP256K1_P) + SECP256K1_P) % SECP256K1_P;
    const fx = evalF(x);
    const gx = evalG(x);

    let fog: bigint | null = null;
    let gof: bigint | null = null;

    if (gx !== null) {
      fog = evalF(gx);
    }
    if (fx !== null) {
      gof = evalG(fx);
    }

    const commutativityIdentity = fog !== null && gof !== null && fog === gof;

    // Factor map computation
    const u = modPow(x, 3n, SECP256K1_P);
    const factorFu = evalFactorF(u);
    const fxCubed = fx !== null ? modPow(fx, 3n, SECP256K1_P) : null;
    const factorMatches = factorFu !== null && fxCubed !== null && factorFu === fxCubed;

    // Curve membership
    const onCurve = isAbscissaOnCurve(x);
    const fxOnCurve = fx !== null ? isAbscissaOnCurve(fx) : null;

    // Orbit calculation under f
    const orbit: { step: number; x: bigint | null; hex: string }[] = [];
    let curr: bigint | null = x;
    orbit.push({ step: 0, x: curr, hex: toHex(curr) });
    for (let i = 1; i <= orbitSteps; i++) {
      if (curr === null) {
        orbit.push({ step: i, x: null, hex: '∞ (Точка 2-кручення / О)' });
        break;
      }
      curr = evalF(curr);
      orbit.push({ step: i, x: curr, hex: curr !== null ? toHex(curr) : '∞ (Точка 2-кручення / О)' });
    }

    return {
      x,
      fx,
      gx,
      fog,
      gof,
      commutativityIdentity,
      u,
      factorFu,
      fxCubed,
      factorMatches,
      onCurve,
      fxOnCurve,
      orbit,
    };
  }, [xBig, orbitSteps]);

  return (
    <div className="space-y-8 text-stone-200">
      {/* Header Banner */}
      <div className="rounded-2xl border border-stone-800 bg-gradient-to-br from-stone-900/90 via-stone-900/50 to-stone-950 p-6 shadow-xl backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400 uppercase">
              <Compass className="h-4 w-4" />
              Комп'ютерна алгебра secp256k1 над F_p
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-100">
              Калькулятор лінії Куммера та перевірка тотожностей
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Точні обчислення в полі <MathView math="p = 2^{256} - 2^{32} - 977" /> для відображення Латтеса{' '}
              <MathView math="f(x) = x(2P)" /> та GLV-автоморфізму <MathView math="g(x) = \beta x" />.
            </p>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-6">
          <label className="text-xs font-medium text-stone-400">Швидкі пресети точок:</label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setInputHex(p.xHex)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  inputHex.toLowerCase() === p.xHex.toLowerCase()
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-200 shadow-md shadow-amber-950/30'
                    : 'border-stone-800/80 bg-stone-950/60 text-stone-300 hover:border-stone-700 hover:bg-stone-900/50'
                }`}
              >
                <div className="text-xs font-semibold">{p.label}</div>
                <div className="mt-0.5 text-[11px] text-stone-400">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Input Field */}
        <div className="mt-5">
          <label className="block text-xs font-medium text-stone-300">
            Вхідна X-координата (Hexadecimal BigInt 256-bit):
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              value={inputHex}
              onChange={(e) => setInputHex(e.target.value)}
              className="w-full rounded-xl border border-stone-700/80 bg-stone-950 px-4 py-2.5 font-mono text-xs text-amber-300 placeholder-stone-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="0x..."
            />
          </div>
          {xBig === null && (
            <p className="mt-1.5 text-xs text-red-400">Некоректний hex формат для BigInt.</p>
          )}
        </div>
      </div>

      {computation && (
        <>
          {/* Main Verification Panels */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Panel 1: Commutativity Identity */}
            <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-stone-100 flex items-center gap-2">
                  <Binary className="h-5 w-5 text-amber-400" />
                  Перевірка комутативності: f ∘ g ≡ g ∘ f
                </h3>
                {computation.commutativityIdentity ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Строго тотожно
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-medium text-red-300 border border-red-500/30">
                    <XCircle className="h-3.5 w-3.5" />
                    Помилка
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="rounded-lg bg-stone-950/70 p-3 border border-stone-800/80">
                  <div className="text-[11px] text-stone-400">f(g(x)) = f(βx):</div>
                  <div className="mt-1 truncate text-amber-200">
                    {computation.fog !== null ? toHex(computation.fog) : '∞'}
                  </div>
                </div>

                <div className="rounded-lg bg-stone-950/70 p-3 border border-stone-800/80">
                  <div className="text-[11px] text-stone-400">g(f(x)) = β · f(x):</div>
                  <div className="mt-1 truncate text-amber-200">
                    {computation.gof !== null ? toHex(computation.gof) : '∞'}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-900/40 text-[11px] text-stone-300">
                  <span className="font-semibold text-amber-300">Алгебраїчна причина:</span> Оскільки{' '}
                  <MathView math="\beta^3 \equiv 1" />, маємо{' '}
                  <MathView math="f(\beta x) = \frac{(\beta x)^4 - 56\beta x}{4((\beta x)^3 + 7)} = \frac{\beta(x^4 - 56x)}{4(x^3 + 7)} = \beta f(x)" />.
                </div>
              </div>
            </div>

            {/* Panel 2: Factor System u = x^3 */}
            <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-stone-100 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                  Фактор-система на u = x³ (GLV-інваріант)
                </h3>
                {computation.factorMatches ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    F(u) ≡ (f(x))³
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-medium text-red-300 border border-red-500/30">
                    <XCircle className="h-3.5 w-3.5" />
                    Невідповідність
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="rounded-lg bg-stone-950/70 p-3 border border-stone-800/80">
                  <div className="text-[11px] text-stone-400">Координата фактора u = x³ mod p:</div>
                  <div className="mt-1 truncate text-amber-200">{toHex(computation.u)}</div>
                </div>

                <div className="rounded-lg bg-stone-950/70 p-3 border border-stone-800/80">
                  <div className="text-[11px] text-stone-400">F(u) = u · ((u - 56) / 4(u + 7))³ mod p:</div>
                  <div className="mt-1 truncate text-amber-200">
                    {computation.factorFu !== null ? toHex(computation.factorFu) : '∞'}
                  </div>
                </div>

                <div className="rounded-lg bg-stone-950/70 p-3 border border-stone-800/80">
                  <div className="text-[11px] text-stone-400">(f(x))³ mod p:</div>
                  <div className="mt-1 truncate text-amber-200">
                    {computation.fxCubed !== null ? toHex(computation.fxCubed) : '∞'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Subsets and Quadratic Twist */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
            <h3 className="font-serif text-lg font-bold text-stone-100">
              Геометрія приналежності: Крива E(F_p) vs Квадратичний Твіст Ẽ(F_p)
            </h3>
            <p className="mt-1 text-xs text-stone-400">
              Кожна абсциса лінії Куммера належить або точці оригінальної кривої (якщо{' '}
              <MathView math="x^3+7" /> є квадратом), або точці квадратичного твісту (якщо нелишком).
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
                <div className="text-xs text-stone-400">Статус вхідної точки x:</div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      computation.onCurve ? 'bg-emerald-400' : 'bg-purple-400'
                    }`}
                  />
                  <span className="font-semibold text-stone-200">
                    {computation.onCurve ? 'Належить кривій E(F_p)' : 'Належить квадратичному твісту Ẽ(F_p)'}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-stone-400 font-mono">
                  Символ Лежандра ((x³ + 7)/p) = {computation.onCurve ? '+1' : '-1'}
                </div>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
                <div className="text-xs text-stone-400">Статус образу f(x):</div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      computation.fxOnCurve ? 'bg-emerald-400' : 'bg-purple-400'
                    }`}
                  />
                  <span className="font-semibold text-stone-200">
                    {computation.fxOnCurve ? 'Належить кривій E(F_p)' : 'Належить квадратичному твісту Ẽ(F_p)'}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-stone-400 font-mono">
                  {computation.onCurve === computation.fxOnCurve
                    ? '✓ Інваріантність підмножин збережена'
                    : '✗ Порушення інваріантності'}
                </div>
              </div>
            </div>
          </div>

          {/* Orbit Generation */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-100 flex items-center gap-2">
                  <Play className="h-4 w-4 text-amber-400" />
                  Ітераційна траєкторія fⁿ(x) на лінії Куммера
                </h3>
                <p className="text-xs text-stone-400">Послідовні подвоєння точок x → x(2P) → x(4P) → x(8P)...</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-400">Кількість кроків:</span>
                <select
                  value={orbitSteps}
                  onChange={(e) => setOrbitSteps(parseInt(e.target.value, 10))}
                  className="rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1 text-xs text-amber-300 focus:outline-none"
                >
                  <option value={3}>3 кроки</option>
                  <option value={5}>5 кроків</option>
                  <option value={8}>8 кроків</option>
                  <option value={10}>10 кроків</option>
                </select>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-stone-800 bg-stone-950/70">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-800 bg-stone-900/60 text-[11px] text-stone-400">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Ітерація</th>
                    <th className="py-2.5 px-4 font-semibold">Точка кривої</th>
                    <th className="py-2.5 px-4 font-semibold">Hex Значення абсциси X</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/60 font-mono">
                  {computation.orbit.map((orb) => (
                    <tr key={orb.step} className="hover:bg-stone-900/30">
                      <td className="py-2.5 px-4 text-stone-400">n = {orb.step}</td>
                      <td className="py-2.5 px-4 text-amber-400 font-sans text-xs">
                        {orb.step === 0 ? 'x(P)' : `x(2^${orb.step} P)`}
                      </td>
                      <td className="py-2.5 px-4 text-stone-200 truncate max-w-xs">{orb.hex}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
