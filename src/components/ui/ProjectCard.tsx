import React from 'react';
import styled, { css } from 'styled-components';
import { useTranslation } from 'react-i18next';
import { SiGithub } from 'react-icons/si';
import { HiExternalLink } from 'react-icons/hi';
import { Repo } from '@/types/repo';
import { FONT_MONO } from '@/styles/GlobalStyle';
import { ProjectVisual } from '@/components/ui/ProjectVisual';

/**
 * One project. "featured" is a wide sheet with the reason it was picked;
 * "compact" is a ruled entry for the long list of other repositories.
 * Every repository here is public, so the visibility tag is not shown.
 */

interface ProjectCardProps {
  project: Repo;
  variant?: 'featured' | 'compact';
}

const Card = styled.article<{ $featured: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;

  ${({ $featured, theme }) => $featured ? css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 15rem);
    gap: 0.75rem 2.5rem;
    padding: 1.75rem 2rem;
    background: ${theme.colors.surface};
    border: 1px solid ${theme.colors.border};
    border-radius: 6px;

    @media (max-width: ${theme.breakpoints.tablet}) {
      grid-template-columns: minmax(0, 1fr);
      padding: 1.4rem 1.25rem;
    }
  ` : css`
    padding: 1.25rem 0 1.4rem;
    border-top: 1px solid ${theme.colors.border};
  `}
`;

const Main = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  flex: 1;
`;

const Title = styled.h4<{ $featured: boolean }>`
  font-size: ${({ $featured }) => $featured ? '1.55rem' : '1.1rem'};
  font-weight: 800;
  letter-spacing: -0.015em;
  line-height: 1.2;
`;

const RepoName = styled.span`
  display: block;
  margin-top: 0.2rem;
  font-family: ${FONT_MONO};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  overflow-wrap: anywhere;
`;

const Description = styled.p<{ $featured: boolean }>`
  margin-top: 0.7rem;
  max-width: 60ch;
  font-size: ${({ $featured }) => $featured ? '1.02rem' : '0.93rem'};
  line-height: 1.55;
  color: ${({ theme, $featured }) => $featured ? theme.colors.text : theme.colors.textSecondary};
`;

const Reason = styled.p`
  margin-top: 0.75rem;
  padding-left: 0.85rem;
  border-left: 2px solid ${({ theme }) => theme.colors.accent};
  max-width: 60ch;
  font-size: 0.92rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Side = styled.div<{ $featured: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  font-size: 0.88rem;
  ${({ $featured }) => !$featured && css`
    margin-top: auto;
    padding-top: 0.8rem;
    gap: 0.6rem;
  `}
`;

const Meta = styled.dl`
  display: grid;
  gap: 0.4rem;

  div {
    display: grid;
    gap: 0.1rem;
  }

  dt {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 0.8rem;
  }

  dd {
    margin: 0;
    color: ${({ theme }) => theme.colors.text};
  }
`;

const TechLine = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.85rem;
`;

const Archived = styled.span`
  display: inline-block;
  margin-left: 0.5rem;
  padding: 0.05rem 0.4rem;
  border: 1px solid ${({ theme }) => theme.colors.error};
  border-radius: 3px;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.error};
  vertical-align: middle;
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
`;

const Link = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 700;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.link};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
`;

const repoSlug = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? '';

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, variant = 'compact' }) => {
  const { t } = useTranslation();
  const featured = variant === 'featured';
  const description = project.description.trim() || project.featuredReason || t('projects.descriptionFallback');
  const slug = repoSlug(project.githubUrl);
  const hasStats = (project.stars ?? 0) > 0 || (project.forks ?? 0) > 0;
  const technologies = project.technologies.join(', ');
  // The portfolio links to itself; a "visit" link there would just reload the page.
  const liveUrl = project.liveUrl && new URL(project.liveUrl).origin !== window.location.origin ? project.liveUrl : undefined;

  const links = (
    <Links>
      <Link
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t('projects.viewGithub')}: ${project.title}`}
      >
        <SiGithub aria-hidden="true" />
        {t('projects.viewGithub')}
      </Link>
      {liveUrl && (
        <Link
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('projects.visitLive')}: ${project.title}`}
        >
          <HiExternalLink aria-hidden="true" />
          {t('projects.visitLive')}
        </Link>
      )}
    </Links>
  );

  return (
    <Card $featured={featured}>
      {featured && <ProjectVisual id={project.id} title={project.title} />}
      <Main>
        <Title $featured={featured}>
          {project.title}
          {project.archived && <Archived>{t('projects.tags.archived')}</Archived>}
        </Title>
        {slug && slug.toLowerCase() !== project.title.toLowerCase() && <RepoName>{slug}</RepoName>}
        <Description $featured={featured}>{description}</Description>
        {featured && project.description.trim() && project.featuredReason && (
          <Reason>{project.featuredReason}</Reason>
        )}
      </Main>

      <Side $featured={featured}>
        {featured ? (
          <Meta>
            {technologies && (
              <div>
                <dt>{t('projects.technologiesLabel')}</dt>
                <dd>{technologies}</dd>
              </div>
            )}
            {hasStats && (
              <div>
                <dt>GitHub</dt>
                <dd>★ {project.stars ?? 0} · ⎇ {project.forks ?? 0}</dd>
              </div>
            )}
          </Meta>
        ) : (
          technologies && <TechLine>{technologies}</TechLine>
        )}
        {links}
      </Side>
    </Card>
  );
};
