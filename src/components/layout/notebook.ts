import styled, { css } from 'styled-components';
import { CONTAINER_MAX } from '@/components/layout/containerSize';

/**
 * Shared pieces of the "squared notebook" layout: the margin column for
 * section headings, the red margin line and the section heading itself.
 */

/** Width of the margin column that holds section headings. */
export const MARGIN_COLUMN = '13rem';
/** Gap between the margin column and the content; the margin line sits in its middle. */
export const MARGIN_GAP = '3rem';

/** Shared margin line, also used by the hero and footer so it reads as one line. */
export const marginLine = css`
  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(max(0px, (100% - ${CONTAINER_MAX}px) / 2) + 1.5rem + ${MARGIN_COLUMN} + ${MARGIN_GAP} / 2);
    width: 1px;
    background: ${({ theme }) => `${theme.colors.accent}99`};
    pointer-events: none;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    &::before {
      left: 1rem;
    }
  }
`;

export const SectionHeading = styled.h2`
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  hyphens: auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    font-size: clamp(1.9rem, 6vw, 2.4rem);
  }
`;

