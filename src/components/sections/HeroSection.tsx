import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { marginLine, MARGIN_COLUMN, MARGIN_GAP } from '@/components/layout/notebook';
import { Container } from '@/components/layout/Container';
import { useAnimation as useMotionPreferences } from '@/context/hooks/useAnimation';

/**
 * Opening of the page. The name is the one loud element; everything else is
 * kept quiet. Short facts ("highlights") live in the notebook margin column.
 */

const HeroSectionRoot = styled.section`
  position: relative;
  padding: 10rem 0 6rem;
  ${marginLine}

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: 7rem 0 4rem;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: ${MARGIN_COLUMN} minmax(0, 1fr);
  column-gap: ${MARGIN_GAP};
  align-items: end;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Margin = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-bottom: 0.6rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.95rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    order: 2;
    margin-top: 2.5rem;
    padding-bottom: 0;
  }
`;

const Role = styled.p`
  color: ${({ theme }) => theme.colors.text};
  font-weight: 700;
  line-height: 1.35;
`;

const Facts = styled.ul`
  list-style: none;
  display: grid;
  gap: 0.35rem;

  li {
    line-height: 1.4;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    display: flex;
    flex-wrap: wrap;
    column-gap: 1.25rem;
  }
`;

const Main = styled.div`
  min-width: 0;
`;

const Name = styled.h1`
  font-size: clamp(3.9rem, 10.5vw, 8rem);
  font-weight: 800;
  line-height: 0.92;
  letter-spacing: -0.045em;
  margin-left: -0.05em;
  color: ${({ theme }) => theme.colors.text};
`;

const Description = styled.p`
  margin-top: 2rem;
  max-width: 34ch;
  font-size: clamp(1.15rem, 2.2vw, 1.4rem);
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.text};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.75rem;
  margin-top: 2.25rem;
`;

const TextLink = styled.a`
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.3em;
  text-decoration-color: ${({ theme }) => theme.colors.accent};

  &:hover {
    color: ${({ theme }) => theme.colors.link};
    text-decoration-color: currentColor;
  }
`;

export const HeroSection: React.FC = () => {
  const { t } = useTranslation();
  const { reducedMotion, smoothScroll } = useMotionPreferences();
  const scrollBehavior: ScrollBehavior = reducedMotion || !smoothScroll ? 'auto' : 'smooth';
  const highlights = t('hero.highlights', { returnObjects: true }) as string[];

  const scrollTo = (id: string) => (event?: React.MouseEvent) => {
    event?.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior });
  };

  return (
    <HeroSectionRoot id="home" aria-labelledby="home-heading">
      <Container>
        <Grid>
          <Margin>
            <Role>{t('hero.eyebrow')}</Role>
            <Facts aria-label={t('hero.eyebrow')}>
              {highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </Facts>
          </Margin>

          <Main>
            <Name id="home-heading">{t('hero.title')}</Name>
            <Description>{t('hero.description')}</Description>
            <Actions>
              <Button size="large" onClick={scrollTo('projects')}>
                {t('hero.cta.projects')}
              </Button>
              <TextLink href="#about" onClick={scrollTo('about')}>
                {t('hero.cta.about')}
              </TextLink>
            </Actions>
          </Main>
        </Grid>
      </Container>
    </HeroSectionRoot>
  );
};
