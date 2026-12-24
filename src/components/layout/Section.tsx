import React from 'react';
import styled from 'styled-components';
import { Container } from '@/components/layout/Container';
import { marginLine, MARGIN_COLUMN, MARGIN_GAP, SectionHeading } from '@/components/layout/notebook';

/**
 * Page section laid out like a page of a squared notebook:
 * the section heading sits in the left margin column, the content to the
 * right of the red margin line. Below the desktop breakpoint the heading
 * moves above the content and the margin line hugs the left edge.
 */

interface SectionProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  /** Section heading shown in the margin column. */
  title?: React.ReactNode;
  /** Optional short text under the heading. */
  lead?: React.ReactNode;
  /** Renders children without the margin/content grid (used by the hero). */
  bare?: boolean;
}

const StyledSection = styled.section`
  position: relative;
  padding: 4.5rem 0;
  ${marginLine}

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: 3.25rem 0;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: ${MARGIN_COLUMN} minmax(0, 1fr);
  column-gap: ${MARGIN_GAP};
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 2rem;
  }
`;

const Heading = styled.header`
  position: sticky;
  top: 6rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    position: static;
  }
`;

const Lead = styled.p`
  margin-top: 0.75rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.95rem;
  line-height: 1.5;
  max-width: 36ch;
`;

const Content = styled.div`
  min-width: 0;
`;

export const Section: React.FC<SectionProps> = ({
  children,
  id,
  className,
  title,
  lead,
  bare = false,
}) => {
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <StyledSection id={id} className={className} aria-labelledby={title ? headingId : undefined}>
      <Container>
        {bare ? children : (
          <Grid>
            <Heading>
              {title && <SectionHeading id={headingId}>{title}</SectionHeading>}
              {lead && <Lead>{lead}</Lead>}
            </Heading>
            <Content>{children}</Content>
          </Grid>
        )}
      </Container>
    </StyledSection>
  );
};
