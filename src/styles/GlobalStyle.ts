import { createGlobalStyle } from 'styled-components';
import { Theme } from '@/types/theme';

/** Body text and UI. Atkinson Hyperlegible Next is self-hosted (see main.tsx). */
export const FONT_SANS = "'Atkinson Hyperlegible Next Variable', 'Segoe UI', system-ui, sans-serif";
/** Only for literal code-like content: repository names, file names, versions. */
export const FONT_MONO = "'Atkinson Hyperlegible Mono Variable', ui-monospace, 'Cascadia Code', monospace";

/** Size of one square of the graph-paper background, in px. */
export const GRID_SIZE = 28;

export const GlobalStyle = createGlobalStyle<{ theme: Theme }>`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-size: 17px;
    scroll-behavior: auto;
    -webkit-text-size-adjust: 100%;
    color-scheme: light dark;
  }

  html[data-smooth-scroll='true'][data-reduced-motion='false'] {
    scroll-behavior: smooth;
  }

  @media (prefers-reduced-motion: reduce) {
    html[data-smooth-scroll='true'] {
      scroll-behavior: auto;
    }
  }

  section[id] {
    scroll-margin-top: 72px;
  }

  body {
    font-family: ${FONT_SANS};
    background-color: ${({ theme }) => theme.colors.background};
    /* Graph paper: a faint square grid drawn in the theme's pen colour. */
    background-image:
      linear-gradient(${({ theme }) => `${theme.colors.primary}14`} 1px, transparent 1px),
      linear-gradient(90deg, ${({ theme }) => `${theme.colors.primary}14`} 1px, transparent 1px);
    background-size: ${GRID_SIZE}px ${GRID_SIZE}px;
    background-position: -1px -1px;
    color: ${({ theme }) => theme.colors.text};
    line-height: 1.6;
    min-width: 280px;
    overflow-x: hidden;
    font-kerning: normal;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: ${FONT_SANS};
    color: ${({ theme }) => theme.colors.text};
    font-weight: 750;
    line-height: 1.15;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  code, pre, kbd {
    font-family: ${FONT_MONO};
    font-size: 0.92em;
  }

  a {
    color: ${({ theme }) => theme.colors.link};
    text-decoration: none;
    transition: color ${({ theme }) => theme.transitions.fast};

    &:hover {
      color: ${({ theme }) => theme.colors.text};
    }
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 3px;
  }

  img {
    max-width: 100%;
    height: auto;
  }

  button, input, select, textarea {
    font: inherit;
    color: inherit;
  }

  button {
    cursor: pointer;
  }

  ::selection {
    background-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
  }

  /* Native controls styled to match the page instead of the browser default. */
  input[type='checkbox'],
  input[type='radio'] {
    accent-color: ${({ theme }) => theme.colors.primary};
  }

  progress {
    appearance: none;
    height: 6px;
    border: none;
    border-radius: 3px;
    background: ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.primary};
    overflow: hidden;
  }

  progress::-webkit-progress-bar {
    background: ${({ theme }) => theme.colors.border};
  }

  /* Kept as separate rules: an unknown pseudo-element would drop a shared rule. */
  progress::-webkit-progress-value {
    background: ${({ theme }) => theme.colors.primary};
  }

  progress::-moz-progress-bar {
    background: ${({ theme }) => theme.colors.primary};
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: ${({ theme }) => `${theme.colors.textSecondary}80`} transparent;
  }

  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => `${theme.colors.textSecondary}80`};
    border: 2px solid ${({ theme }) => theme.colors.background};
    border-radius: 6px;

    &:hover {
      background: ${({ theme }) => theme.colors.textSecondary};
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    html {
      font-size: 16px;
    }

    section[id] {
      scroll-margin-top: 64px;
    }
  }
`;
