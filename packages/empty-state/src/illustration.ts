import { svg, type SVGTemplateResult } from "lit";

/**
 * The built-in illustration: an open, empty box with a little dust in the air, drawn
 * with slightly uneven lines so it reads as a sketch. It fits most "nothing here yet"
 * cases (no results, no files, no messages) without suggesting any one of them.
 *
 * Lines use `currentColor` (the `.loomi-img` colour) and fills are tints of it, so it
 * follows dark mode and the theme; the sparkles use the primary colour.
 */
export const DEFAULT_ILLUSTRATION: SVGTemplateResult = svg`<svg
  class="loomi-illustration"
  viewBox="0 0 200 150"
  fill="none"
  stroke="currentColor"
  stroke-width="2.4"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  <ellipse cx="100" cy="131" rx="66" ry="7" fill="currentColor" fill-opacity="0.1" stroke="none" />

  <path d="M53 71 Q76 63 100 57 Q125 63 147 70 Q124 78 100 85 Q76 79 53 71 Z" fill="currentColor" fill-opacity="0.32" />
  <path d="M53 71 Q50 54 46 43 Q70 37 92 31 Q96 44 100 57" fill="currentColor" fill-opacity="0.08" />
  <path d="M100 57 Q104 44 109 32 Q133 39 157 46 Q151 58 147 70" fill="currentColor" fill-opacity="0.08" />

  <path d="M53 71 Q76 79 100 85 Q101 105 99 125 Q76 119 55 111 Q54 91 53 71 Z" fill="currentColor" fill-opacity="0.05" />
  <path d="M100 85 Q124 78 147 70 Q147 90 145 110 Q122 118 99 125 Q101 105 100 85 Z" fill="currentColor" fill-opacity="0.12" />
  <path d="M63 92 Q72 95 82 98" stroke-opacity="0.45" />
  <path d="M112 104 Q121 101 131 98" stroke-opacity="0.45" />

  <path d="M84 47 Q80 33 87 25 Q95 18 92 10" stroke-dasharray="1 6" stroke-opacity="0.55" />
  <path d="M116 46 Q122 36 118 28" stroke-dasharray="1 6" stroke-opacity="0.55" />

  <g stroke="var(--loomi-primary-500, var(--_loomi-primary-500-default, #3b82f6))" stroke-width="2.2">
    <path d="M150 20 L151 30 M146 25 L156 25" />
    <path d="M38 30 L39 37 M35 33.5 L42 33.5" />
    <path d="M171 56 L172 61 M169 58.5 L174.5 58.5" />
  </g>
  <circle cx="61" cy="16" r="2.4" fill="currentColor" fill-opacity="0.35" stroke="none" />
  <circle cx="136" cy="12" r="1.8" fill="currentColor" fill-opacity="0.35" stroke="none" />
</svg>`;
