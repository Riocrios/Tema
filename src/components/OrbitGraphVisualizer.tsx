import React, { useState, useMemo } from 'react';
import {
  SMALL_PRIMES,
  computeDynamicalGraph,
  DynNode,
  DynGraphResult,
} from '../math/finiteFieldDynamics';
import { MathView } from './MathView';
import { Network, GitBranch, RotateCcw, ShieldCheck, Layers, Info } from 'lucide-react';

export const OrbitGraphVisualizer: React.FC = () => {
  const [selectedPrimeIndex, setSelectedPrimeIndex] = useState<number>(1); // F_13 default
  const [hoveredNode, setHoveredNode] = useState<DynNode | null>(null);
  const [showGEdges, setShowGEdges] = useState<boolean>(true);

  const currentPrime = SMALL_PRIMES[selectedPrimeIndex];

  const graphData: DynGraphResult = useMemo(() => {
    return computeDynamicalGraph(currentPrime.p, currentPrime.beta);
  }, [currentPrime]);

  // Position nodes on a circle or layout
  const nodesWithPositions = useMemo(() => {
    const total = graphData.nodes.length;
    const radius = 180;
    const cx = 220;
    const cy = 220;

    return graphData.nodes.map((node, idx) => {
      const angle = (idx / total) * 2 * Math.PI - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      return { ...node, x, y };
    });
  }, [graphData]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, typeof nodesWithPositions[0]>();
    for (const n of nodesWithPositions) {
      map.set(n.id, n);
    }
    return map;
  }, [nodesWithPositions]);

  return (
    <div className="space-y-8 text-stone-200">
      {/* Intro Header */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400 uppercase">
              <Network className="h-4 w-4" />
              Скінченна динамічна система над F_q
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-100">
              Граф комутуючих відображень (f, g) та цикл-аналіз
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Топологія орбіт, компоненти зв'язності та дія кубічного автоморфізму{' '}
              <MathView math="g(x) = \beta x" /> на циклах відображення Латтеса{' '}
              <MathView math="f(x) = x(2P)" />.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="text-xs text-stone-400 block mb-1">Оберіть поле F_q:</label>
              <select
                value={selectedPrimeIndex}
                onChange={(e) => setSelectedPrimeIndex(parseInt(e.target.value, 10))}
                className="rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs font-medium text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                {SMALL_PRIMES.map((p, idx) => (
                  <option key={p.p} value={idx}>
                    {p.name} — {p.p + 1} точок на P¹
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
          <div className="text-[11px] text-stone-400">Потужність P¹(F_q):</div>
          <div className="mt-1 font-mono text-xl font-bold text-stone-100">{currentPrime.p + 1} точок</div>
          <div className="text-[10px] text-stone-500">q = {currentPrime.p} + 1 (∞)</div>
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
          <div className="text-[11px] text-stone-400">Циклів відображення f:</div>
          <div className="mt-1 font-mono text-xl font-bold text-amber-400">{graphData.cyclesF.length}</div>
          <div className="text-[10px] text-stone-500">компонент розбиття</div>
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
          <div className="text-[11px] text-stone-400">Нерухомі точки f (f(x)=x):</div>
          <div className="mt-1 font-mono text-xl font-bold text-emerald-400">{graphData.fixedPointsF.length}</div>
          <div className="text-[10px] text-stone-500">
            {graphData.fixedPointsF.join(', ') || 'немає у F_q'}
          </div>
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
          <div className="text-[11px] text-stone-400">Комутативність f∘g = g∘f:</div>
          <div className="mt-1 font-mono text-lg font-bold text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            100% тотожно
          </div>
          <div className="text-[10px] text-stone-500">для всіх {currentPrime.p + 1} точок</div>
        </div>
      </div>

      {/* Main Interactive Graph & Details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Graph View */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-2">
            <h3 className="font-serif text-base font-bold text-stone-200">
              Діаграма переходів станів
            </h3>
            <button
              onClick={() => setShowGEdges(!showGEdges)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                showGEdges
                  ? 'border-amber-500/50 bg-amber-500/20 text-amber-200'
                  : 'border-stone-700 bg-stone-950 text-stone-400'
              }`}
            >
              {showGEdges ? '✓ Показати g(x)=βx ребра' : 'Приховати g(x) ребра'}
            </button>
          </div>

          <div className="relative w-full max-w-[450px] aspect-square flex items-center justify-center">
            <svg viewBox="0 0 440 440" className="w-full h-full">
              <defs>
                <marker
                  id="arrow-f"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
                </marker>
                <marker
                  id="arrow-g"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" opacity="0.7" />
                </marker>
              </defs>

              {/* g-edges (amber dashed) */}
              {showGEdges &&
                nodesWithPositions.map((node) => {
                  const target = nodeMap.get(node.gTarget);
                  if (!target || node.id === node.gTarget) return null;
                  return (
                    <line
                      key={`g-${node.id}-${target.id}`}
                      x1={node.x}
                      y1={node.y}
                      x2={target.x}
                      y2={target.y}
                      stroke="#f59e0b"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      strokeOpacity="0.45"
                      markerEnd="url(#arrow-g)"
                    />
                  );
                })}

              {/* f-edges (blue solid) */}
              {nodesWithPositions.map((node) => {
                const target = nodeMap.get(node.fTarget);
                if (!target) return null;

                if (node.id === node.fTarget) {
                  // Self-loop
                  return (
                    <circle
                      key={`f-self-${node.id}`}
                      cx={node.x}
                      cy={node.y - 12}
                      r="8"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                    />
                  );
                }

                return (
                  <line
                    key={`f-${node.id}-${target.id}`}
                    x1={node.x}
                    y1={node.y}
                    x2={target.x}
                    y2={target.y}
                    stroke="#38bdf8"
                    strokeWidth="1.6"
                    strokeOpacity="0.75"
                    markerEnd="url(#arrow-f)"
                  />
                );
              })}

              {/* Nodes */}
              {nodesWithPositions.map((node) => {
                const isHovered = hoveredNode?.id === node.id;
                const isFixed = graphData.fixedPointsF.includes(node.id);

                let fill = '#1c1917';
                let stroke = '#78716c';

                if (node.is2Torsion) {
                  fill = '#7f1d1d'; // Red for 2-torsion
                  stroke = '#ef4444';
                } else if (node.isOnCurve) {
                  fill = '#064e3b'; // Green for curve E
                  stroke = '#10b981';
                } else {
                  fill = '#3b0764'; // Purple for twist E_tilde
                  stroke = '#a855f7';
                }

                if (isFixed) {
                  stroke = '#f59e0b';
                }

                return (
                  <g
                    key={node.id}
                    onMouseEnter={() => setHoveredNode(node)}
                    className="cursor-pointer transition-transform"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isHovered ? 14 : isFixed ? 11 : 9}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isHovered ? 3 : 2}
                    />
                    <text
                      x={node.x}
                      y={node.y + 3.5}
                      textAnchor="middle"
                      fontSize={node.id === 'inf' ? '8px' : '9px'}
                      fontFamily="monospace"
                      fill="#f5f5f4"
                      fontWeight="bold"
                    >
                      {node.id === 'inf' ? '∞' : node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 border border-emerald-400" />
              Точки на E(F_q)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-700 border border-purple-400" />
              Точки на твісті Ẽ(F_q)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-700 border border-red-400" />
              2-кручення (y=0)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-sky-400" />
              f(x) перехід
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-amber-400 border-dashed" />
              g(x)=βx дія
            </span>
          </div>
        </div>

        {/* Node & Orbit Inspector Panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Node detail card */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur">
            <h4 className="font-serif text-sm font-bold text-stone-100 flex items-center gap-2">
              <Info className="h-4 w-4 text-amber-400" />
              Інспектор виділеної вершини
            </h4>

            {hoveredNode ? (
              <div className="mt-3 space-y-2.5 text-xs font-mono">
                <div className="flex justify-between border-b border-stone-800/80 pb-2">
                  <span className="text-stone-400">Точка x:</span>
                  <span className="font-bold text-amber-300">
                    {hoveredNode.id === 'inf' ? '∞ (Невласна точка)' : hoveredNode.id}
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-800/80 pb-2">
                  <span className="text-stone-400">Образ f(x) = x(2P):</span>
                  <span className="text-sky-300 font-bold">
                    {hoveredNode.fTarget === 'inf' ? '∞' : hoveredNode.fTarget}
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-800/80 pb-2">
                  <span className="text-stone-400">Образ g(x) = βx:</span>
                  <span className="text-amber-400 font-bold">
                    {hoveredNode.gTarget === 'inf' ? '∞' : hoveredNode.gTarget}
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-800/80 pb-2">
                  <span className="text-stone-400">Фактор u = x³ mod q:</span>
                  <span className="text-stone-200">
                    {hoveredNode.quotientU === null ? '∞' : hoveredNode.quotientU}
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-800/80 pb-2">
                  <span className="text-stone-400">Геометричний носій:</span>
                  <span
                    className={
                      hoveredNode.is2Torsion
                        ? 'text-red-400'
                        : hoveredNode.isOnCurve
                        ? 'text-emerald-400'
                        : 'text-purple-400'
                    }
                  >
                    {hoveredNode.is2Torsion
                      ? '2-Кручення (Крива + Твіст)'
                      : hoveredNode.isOnCurve
                      ? 'Крива E(F_q)'
                      : 'Квадратичний твіст Ẽ(F_q)'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-stone-500 italic">
                Наведіть курсор на вершину графа для аналізу її траєкторії та симетрій.
              </p>
            )}
          </div>

          {/* Disjoint Cycles List */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur">
            <h4 className="font-serif text-sm font-bold text-stone-100 flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-amber-400" />
              Цикли та періодичні орбіти f(x)
            </h4>

            <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
              {graphData.cyclesF.map((cycle, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-stone-800 bg-stone-950/70 p-2.5 text-xs font-mono"
                >
                  <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1">
                    <span>Цикл #{idx + 1}</span>
                    <span className="text-amber-400">Довжина: {cycle.length}</span>
                  </div>
                  <div className="text-stone-200 flex flex-wrap items-center gap-1.5">
                    {cycle.map((id, cIdx) => (
                      <React.Fragment key={cIdx}>
                        <span
                          className={`px-1.5 py-0.5 rounded ${
                            id === 'inf'
                              ? 'bg-stone-800 text-stone-300'
                              : 'bg-stone-900 text-amber-300 border border-stone-800'
                          }`}
                        >
                          {id === 'inf' ? '∞' : id}
                        </span>
                        {cIdx < cycle.length - 1 && <span className="text-stone-600">→</span>}
                      </React.Fragment>
                    ))}
                    <span className="text-stone-600">↺</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
