import React from 'react';
import styled, { useTheme } from 'styled-components';
import { useTranslation } from 'react-i18next';
import { FONT_MONO } from '@/styles/GlobalStyle';

/**
 * Picture shown at the top of a featured project card. A screenshot where the
 * project has a live interface, otherwise a small drawing in the site's style
 * built from what the repository really contains. Drawings use theme colours,
 * so they follow the light/dark theme.
 */

const Frame = styled.div`
  position: relative;
  grid-column: 1 / -1;
  margin: -1.75rem -2rem 0.75rem;
  aspect-ratio: 16 / 7;
  overflow: hidden;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px 6px 0 0;
  background: ${({ theme }) => theme.colors.background};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    margin: -1.4rem -1.25rem 0.5rem;
    aspect-ratio: 16 / 9;
  }
`;

const Screenshot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
`;

const Drawing = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
`;

const TreeWrap = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem 2rem;
`;

const Tree = styled.pre`
  margin: 0;
  font-family: ${FONT_MONO};
  font-size: clamp(0.72rem, 1.4vw, 0.92rem);
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.text};

  span {
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  b {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.link};
  }
`;

/** ESP32 (master) and STM32 Blue Pill talking over UART. */
const BridgeDrawing: React.FC = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const ink = theme.colors.text;
  const soft = theme.colors.textSecondary;
  const pen = theme.colors.link;
  const paper = theme.colors.surface;
  const peripherals = ['GPIO', 'ADC', 'PWM', 'I2C', 'SPI', 'EEPROM', 'IRQ'];

  const board = (x: number, title: string, subtitle: string, pins: number) => (
    <g transform={`translate(${x} 62)`}>
      <rect width="220" height="120" rx="6" fill={paper} stroke={ink} strokeWidth="1.5" />
      {Array.from({ length: pins }, (_, i) => (
        <g key={i}>
          <rect x={18 + i * 17} y="-7" width="8" height="7" fill={soft} />
          <rect x={18 + i * 17} y="120" width="8" height="7" fill={soft} />
        </g>
      ))}
      <text x="20" y="54" fill={ink} fontSize="26" fontWeight="800">{title}</text>
      <text x="20" y="84" fill={soft} fontSize="16">{subtitle}</text>
    </g>
  );

  return (
    <Drawing viewBox="0 0 760 300" role="img" aria-label={t('projects.visuals.bridge')}>
      {board(40, 'ESP32', 'master', 11)}
      {board(500, 'STM32', 'Blue Pill', 11)}

      {/* Two UART lines with direction arrows */}
      <defs>
        <marker id="bridge-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={pen} />
        </marker>
      </defs>
      <line x1="268" y1="104" x2="492" y2="104" stroke={pen} strokeWidth="2" markerEnd="url(#bridge-arrow)" />
      <line x1="492" y1="142" x2="268" y2="142" stroke={pen} strokeWidth="2" markerEnd="url(#bridge-arrow)" />
      <text x="280" y="96" fill={soft} fontSize="13" fontFamily={FONT_MONO}>TX → RX</text>
      <text x="420" y="160" fill={soft} fontSize="13" fontFamily={FONT_MONO}>RX ← TX</text>
      <text x="380" y="128" fill={ink} fontSize="15" fontWeight="700" textAnchor="middle">UART</text>
      <text x="380" y="204" fill={soft} fontSize="14" textAnchor="middle">{t('projects.visuals.bridgeProtocol')}</text>

      {/* Peripherals controlled on the STM32 side */}
      <g transform="translate(40 236)">
        {peripherals.map((name, i) => (
          <g key={name} transform={`translate(${i * 98} 0)`}>
            <rect width="86" height="30" rx="3" fill="none" stroke={theme.colors.border} />
            <text x="43" y="20" fill={ink} fontSize="13" fontFamily={FONT_MONO} textAnchor="middle">{name}</text>
          </g>
        ))}
      </g>
    </Drawing>
  );
};

/** Wintonomy's real layout: one entry script, config and grouped modules. */
const WintonomyTree: React.FC = () => {
  const { t } = useTranslation();
  return (
    <TreeWrap role="img" aria-label={t('projects.visuals.wintonomy')}>
      <Tree aria-hidden="true">
        <b>PS&gt;</b> .\wintonomy.ps1{'\n'}
        {'\n'}
        wintonomy/{'\n'}
        <span>├─</span> wintonomy.ps1{'\n'}
        <span>├─</span> config/{'\n'}
        <span>└─</span> modules/{'\n'}
        <span>{'   ├─'}</span> apps/{'\n'}
        <span>{'   ├─'}</span> core/{'\n'}
        <span>{'   ├─'}</span> dev/{'\n'}
        <span>{'   ├─'}</span> system/{'\n'}
        <span>{'   └─'}</span> ui/
      </Tree>
    </TreeWrap>
  );
};

const VISUALS: Record<string, (alt: string) => React.ReactNode> = {
  'w-chrystusie': (alt) => (
    <Screenshot
      src="/assets/images/projects/w-chrystusie.webp"
      srcSet="/assets/images/projects/w-chrystusie-sm.webp 800w, /assets/images/projects/w-chrystusie.webp 1280w"
      sizes="(max-width: 768px) 100vw, 800px"
      alt={alt}
      width={1280}
      height={700}
      loading="lazy"
      decoding="async"
    />
  ),
  'esp32-stm32-bridge': () => <BridgeDrawing />,
  wintonomy: () => <WintonomyTree />,
};

export const ProjectVisual: React.FC<{ id: string; title: string }> = ({ id, title }) => {
  const { t } = useTranslation();
  const render = VISUALS[id];
  if (!render) return null;
  return <Frame>{render(t('projects.visuals.screenshot', { title }))}</Frame>;
};
