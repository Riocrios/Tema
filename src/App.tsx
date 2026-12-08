import React, { useState } from 'react';
import { MonographReader } from './components/MonographReader';
import { CasSimulator } from './components/CasSimulator';
import { OrbitGraphVisualizer } from './components/OrbitGraphVisualizer';
import { CentralizerExplorer } from './components/CentralizerExplorer';
import { LatexExporter } from './components/LatexExporter';
import {
  BookOpen,
  Binary,
  Network,
  Scale,
  FileCode2,
  Sparkles,
  ExternalLink,
  Sigma,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<
    'paper' | 'cas' | 'graph' | 'centralizer' | 'latex'
  >('paper');

  return (
    <div className="min-h-screen bg-stone-950 font-sans text-stone-100 selection:bg-amber-500/20 selection:text-amber-200">
      {/* Top Academic Header Bar */}
      <header className="sticky top-0 z-50 border-b border-stone-800/80 bg-stone-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/20 to-amber-700/30 text-amber-300 shadow-sm">
              <Sigma className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-stone-100">
                  Kummer Line secp256k1
                </span>
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                  (f, g) Dynamics
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Алгебраїчна динаміка, комутуючі відображення та централізатори
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 rounded-xl border border-stone-800 bg-stone-900/60 p-1">
            <button
              onClick={() => setActiveTab('paper')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'paper'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Монографія</span>
            </button>

            <button
              onClick={() => setActiveTab('cas')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'cas'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
              }`}
            >
              <Binary className="h-3.5 w-3.5" />
              <span>CAS secp256k1</span>
            </button>

            <button
              onClick={() => setActiveTab('graph')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'graph'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Граф F_q</span>
            </button>

            <button
              onClick={() => setActiveTab('centralizer')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'centralizer'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Централізатор & 16 Гіпотез</span>
              <span className="md:hidden">16 Гіпотез</span>
            </button>

            <button
              onClick={() => setActiveTab('latex')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'latex'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>LaTeX</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'paper' && <MonographReader />}
        {activeTab === 'cas' && <CasSimulator />}
        {activeTab === 'graph' && <OrbitGraphVisualizer />}
        {activeTab === 'centralizer' && <CentralizerExplorer />}
        {activeTab === 'latex' && <LatexExporter />}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-stone-800/80 bg-stone-950 py-8 text-center text-xs text-stone-500">
        <div className="mx-auto max-w-7xl px-4 space-y-2">
          <p className="font-serif">
            Фундаментальне дослідження алгебраїчної динаміки, теорії груп та раціональних відображень на прямій Куммера.
          </p>
          <p className="font-mono text-[11px] text-stone-600">
            E: y² = x³ + 7 • f(x) = x(2P) • g(x) = βx • End(E) ≅ Z[ω] • C(f,g) ≅ Z[ω]/&#123;±1&#125;
          </p>
        </div>
      </footer>
    </div>
  );
}
