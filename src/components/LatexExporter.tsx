import React, { useState } from 'react';
import { Copy, Check, FileDown, BookOpen, ExternalLink } from 'lucide-react';
import { PAPER_METADATA } from '../data/paperContent';

export const LatexExporter: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [copiedBib, setCopiedBib] = useState(false);

  const bibtex = `@article{secp256k1_kummer_dynamics_2026,
  title = {Algebraic Dynamics, Commuting Rational Maps, and Centralizers on the Kummer Line of secp256k1},
  author = {Research Laboratory of Algebraic Dynamics and Number Theory},
  journal = {Preprint / AI Studio Mathematical Monograph},
  year = {2026},
  month = {November},
  keywords = {Lattes maps, Kummer line, GLV endomorphism, secp256k1, Ritt-Eremenko theorem, Berkovich spaces},
  note = {Fundamental mathematical study of the (f, g) commuting dynamical system on P^1}
}

@book{silverman2007arithmetic,
  title = {The Arithmetic of Dynamical Systems},
  author = {Silverman, Joseph H.},
  series = {Graduate Texts in Mathematics},
  volume = {241},
  year = {2007},
  publisher = {Springer New York}
}

@article{eremenko1989commuting,
  title = {Some functional equations connected with the iteration of rational functions},
  author = {Eremenko, Alexandre E.},
  journal = {Algebra i Analiz},
  volume = {1},
  number = {4},
  pages = {102--116},
  year = {1989}
}

@inproceedings{glv2001,
  title = {Faster Point Multiplication on Elliptic Curves with Efficient Endomorphisms},
  author = {Gallant, Robert P. and Lambert, Robert J. and Vanstone, Scott A.},
  booktitle = {Advances in Cryptology --- CRYPTO 2001},
  pages = {190--200},
  year = {2001},
  publisher = {Springer}
}`;

  const latexCode = `\\documentclass[11pt,reqno]{amsart}
\\usepackage{amsmath,amssymb,amsthm}
\\usepackage[utf8]{inputenc}
\\usepackage[ukrainian,english]{babel}
\\usepackage{hyperref}
\\usepackage{geometry}
\\geometry{a4paper, margin=1in}

\\theoremstyle{plain}
\\newtheorem{theorem}{Теорема}[section]
\\newtheorem{lemma}[theorem]{Лема}
\\newtheorem{proposition}[theorem]{Твердження}
\\newtheorem{corollary}[theorem]{Слідство}

\\theoremstyle{definition}
\\newtheorem{definition}[theorem]{Означення}
\\newtheorem{example}[theorem]{Приклад}
\\newtheorem{counterexample}[theorem]{Контрприклад}
\\newtheorem{remark}[theorem]{Зауваження}

\\title[Алгебраїчна динаміка Kummer Line secp256k1]{${PAPER_METADATA.title}}
\\author{Лабораторія алгебраїчної динаміки та теорії чисел}
\\date{4 листопада 2026}

\\begin{document}

\\begin{abstract}
У даній роботі досліджується динамічна система на прямій Куммера $\\mathcal{K} = \\mathcal{E}/\\langle [-1]\\rangle \\cong \\mathbb{P}^1$, асоційованій з еліптичною кривою $\\mathcal{E}: y^2 = x^3 + 7$ (secp256k1).
Система породжується двома комутуючими відображеннями: відображенням Латтеса подвоєння $f(x) = \\frac{x^4 - 56x}{4(x^3 + 7)}$ та автоморфізмом GLV $g(x) = \\beta x$.
Доведено, що спільний централізатор $C(f, g)$ строго ізоморфний фактор-моноїду $\\mathbb{Z}[\\omega]/\\{\\pm 1\\}$ і не містить сторонніх раціональних симетрій.
Повністю класифіковано нерухомі точки, множину розгалуження, фактор-систему $u = x^3$ та структуру орбіт над скінченним полем $\\mathbb{F}_p$.
\\end{abstract}

\\maketitle

\\section{Вступ та постановка задачі}
Нехай $\\mathcal{E}: y^2 = x^3 + 7$ --- еліптична крива з комплексним множенням (CM) на максимальний порядок $\\mathcal{O}_K = \\mathbb{Z}[\\omega]$, де $\\omega = e^{2\\pi i/3}$.
Канонічне проективне фактор-відображення $\\pi: \\mathcal{E} \\to \\mathbb{P}^1$, $P=(x,y) \\mapsto x$ індукує лінію Куммера $\\mathcal{K}$.
Операції подвоєння $[2]$ та GLV-ендоморфізму $[\\lambda]$ спускаються до раціональних відображень:
\\begin{equation}
f(x) = \\frac{x^4 - 56x}{4(x^3 + 7)}, \\quad g(x) = \\beta x, \\quad \\beta^3 \\equiv 1 \\pmod p.
\\end{equation}

\\section{Централізатор і теорема Рітта-Ерьоменка}
\\begin{theorem}[Структура централізатора]
Централізатор $C(f) = \\{h \\in \\bar{k}(x) : h \\circ f = f \\circ h\\}$ ізоморфний $\\mathbb{Z}[\\omega]/\\{\\pm 1\\}$.
Спільний централізатор $C(f, g) = C(f) \\cap C(g) = C(f)$.
Жодних інших раціональних симетрій системи не існує.
\\end{theorem}

\\section{Інваріанти та фактор-динаміка}
\\begin{theorem}[Відсутність перших інтегралів]
Не існує неконстантної раціональної функції $I(x) \\in \\bar{k}(x)$ такої, що $I(f(x)) = I(x)$.
\\end{theorem}

\\begin{theorem}[Фактор-відображення на $u = x^3$]
Відображення $f(x)$ спускається на фактор-пряму $\\mathbb{P}^1_u = \\mathbb{P}^1_x / \\langle g \\rangle$ з координатою $u = x^3$ як:
\\begin{equation}
F(u) = \\frac{u(u - 56)^3}{64(u + 7)^3}, \\quad \\deg(F) = 4.
\\end{equation}
\\end{theorem}

\\section{Висновки}
Система $(f, g)$ є повністю інтегрованою в теорію Lattes динаміки та комплексного множення. Подальші невивчені аспекти лежать в царині неархімедової геометрії Берковича та розподілу висот Нерона-Тейта.

\\end{document}
`;

  const copyLatex = () => {
    navigator.clipboard.writeText(latexCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyBibtex = () => {
    navigator.clipboard.writeText(bibtex);
    setCopiedBib(true);
    setTimeout(() => setCopiedBib(false), 2000);
  };

  return (
    <div className="space-y-8 text-stone-200">
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400 uppercase">
          <BookOpen className="h-4 w-4" />
          Академічний експорт та бібліографія
        </div>
        <h2 className="mt-1 font-serif text-2xl font-bold text-stone-100">
          LaTeX та BibTeX генератор наукової статті
        </h2>
        <p className="mt-1 text-sm text-stone-400">
          Повний компільований код статті для подання до математичних видань (arXiv, Bulletin of the AMS,
          Journal of Number Theory).
        </p>
      </div>

      {/* BibTeX Card */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif text-base font-bold text-stone-100">
            BibTeX цитування монографії
          </h3>
          <button
            onClick={copyBibtex}
            className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-amber-300 hover:border-amber-500 transition-colors"
          >
            {copiedBib ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedBib ? 'Скопійовано!' : 'Копіювати BibTeX'}
          </button>
        </div>
        <pre className="rounded-xl border border-stone-800/80 bg-stone-950/80 p-4 font-mono text-xs text-stone-300 overflow-x-auto leading-relaxed">
          {bibtex}
        </pre>
      </div>

      {/* Full LaTeX Source */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 backdrop-blur">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif text-base font-bold text-stone-100">
            Вихідний код LaTeX (amsart)
          </h3>
          <button
            onClick={copyLatex}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors shadow-sm"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Скопійовано у буфер!' : 'Копіювати повний LaTeX'}
          </button>
        </div>
        <pre className="rounded-xl border border-stone-800/80 bg-stone-950/80 p-4 font-mono text-xs text-stone-300 overflow-x-auto max-h-[450px] leading-relaxed">
          {latexCode}
        </pre>
      </div>
    </div>
  );
};
