import React, { useState, useMemo, useCallback } from 'react';
import styled from 'styled-components';
import { Section } from '@/components/layout/Section';
import { useTranslation } from 'react-i18next';
import { useRepos } from '@/hooks/useRepos';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Repo } from '@/types/repo';
import { applyProjectCopy, isHiddenProject } from '@/content/projectContent';
import type { SupportedLanguage } from '@/i18n';

const Description = styled.p`
  max-width: 62ch;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 1.05rem;
  line-height: 1.6;
  margin-bottom: 1.75rem;
`;

const FilterContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 2.75rem;
`;

const FilterButton = styled.button<{ $isActive: boolean }>`
  padding: 0.35rem 0.75rem;
  border-radius: 4px;
  border: 1px solid ${({ theme, $isActive }) => $isActive ? theme.colors.text : theme.colors.border};
  background: ${({ theme, $isActive }) => $isActive ? theme.colors.text : theme.colors.surface};
  color: ${({ theme, $isActive }) => $isActive ? theme.colors.background : theme.colors.text};
  font-size: 0.88rem;
  font-weight: 600;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text};
  }
`;

const FeaturedList = styled.div`
  display: grid;
  gap: 1rem;
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 2.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const ProjectsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
`;

const ProjectsCategory = styled.div`
  display: flex;
  flex-direction: column;
`;

const CategoryTitle = styled.h3`
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
  font-size: 1.15rem;
  margin-bottom: 1rem;

  span {
    font-size: 0.9rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const DataWarning = styled.p`
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  max-width: 62ch;
  border-left: 3px solid ${({ theme }) => theme.colors.warning};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.9rem;
`;

const VisuallyHidden = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  min-height: 200px;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 2rem 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ShowMoreButton = styled.button`
  align-self: flex-start;
  margin-top: 1.5rem;
  padding: 0.55rem 1.1rem;
  border-radius: 6px;
  border: 1.5px solid ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.92rem;
  font-weight: 700;

  &:hover {
    background: ${({ theme }) => theme.colors.text};
    color: ${({ theme }) => theme.colors.background};
  }
`;

const ACTIVE_REPO_LIMIT = 6;

const ALLOWED_FILTER_TECHNOLOGIES = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'go', 'rust', 'ruby',
  'html', 'css', 'react', 'vue', 'angular', 'nextjs', 'next.js', 'svelte',
  'node.js', 'express', 'django', 'flask', 'fastapi', 'laravel',
  'mysql', 'postgresql', 'mongodb', 'sqlite',
  'docker', 'kubernetes', 'bash', 'shell', 'powershell',
];

const filterValidTechnology = (tech: string) =>
  ALLOWED_FILTER_TECHNOLOGIES.includes(tech.toLowerCase());

interface OrganizedProjects {
  featured: Repo[];
  active: Repo[];
  planned: Repo[];
}

export const ProjectsSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const language: SupportedLanguage = (i18n.resolvedLanguage ?? i18n.language).startsWith('pl') ? 'pl' : 'en';
  const [activeFilters, setActiveFilters] = useState<string[]>(['all']);
  const [showAllActive, setShowAllActive] = useState(false);
  const { data, isLoading, error, warning, retry } = useRepos();

  // Generated GitHub data with hand-written titles/descriptions applied and
  // non-project repositories (profile README) removed.
  const repos = useMemo(
    () => (data?.repos ?? [])
      .filter((repo) => !isHiddenProject(repo.id))
      .map((repo) => applyProjectCopy(repo, language)),
    [data?.repos, language],
  );

  const availableTechnologies = useMemo(() => {
    const technologies = new Set<string>();

    repos
      .filter((project) => !project.archived && project.status !== 'archived')
      .forEach((project) => {
        if (project.language && filterValidTechnology(project.language)) {
          technologies.add(project.language);
        }
        project.technologies.forEach((technology) => {
          if (filterValidTechnology(technology)) {
            technologies.add(technology);
          }
        });
      });

    return Array.from(technologies).sort();
  }, [repos]);

  const filters = useMemo(() => [
    { id: 'all', label: t('projects.filters.all') },
    ...availableTechnologies.map(tech => ({
      id: tech.toLowerCase(),
      label: tech
    }))
  ], [availableTechnologies, t]);

  const handleFilterClick = useCallback((filterId: string) => {
    setActiveFilters((current) => {
      if (filterId === 'all') return ['all'];
      const next = current.includes('all')
        ? [filterId]
        : current.includes(filterId)
          ? current.filter((filter) => filter !== filterId)
          : [...current, filterId];
      return next.length === 0 ? ['all'] : next;
    });
    setShowAllActive(false);
  }, []);

  const filteredProjects = useMemo(() => {
    const visibleRepositories = repos.filter((project) => !project.archived && project.status !== 'archived');
    if (activeFilters.includes('all')) return visibleRepositories;
    return visibleRepositories.filter(project => {
      const projectTechnologies = [
        ...(project.language ? [project.language] : []),
        ...project.technologies
      ].map(tech => tech.toLowerCase());
      return activeFilters.some(filter =>
        projectTechnologies.includes(filter.toLowerCase())
      );
    });
  }, [repos, activeFilters]);

  const organizedProjects = useMemo(() => {
    const all = filteredProjects.reduce<OrganizedProjects>((acc, project) => {
      if (project.featured) {
        acc.featured.push(project);
      } else if (project.status === 'planned') {
        acc.planned.push(project);
      } else {
        acc.active.push(project);
      }
      return acc;
    }, { featured: [], active: [], planned: [] });

    all.featured = all.featured.slice(0, 3);
    all.active.sort((first, second) => {
      const firstQuality = Number(first.description.trim().length > 0) + Number(first.technologies.length > 0);
      const secondQuality = Number(second.description.trim().length > 0) + Number(second.technologies.length > 0);

      return secondQuality - firstQuality ||
        new Date(second.updatedAt).getTime() - new Date(first.updatedAt).getTime();
    });
    return all;
  }, [filteredProjects]);

  const { visibleActive, hiddenActiveCount } = useMemo(() => ({
    visibleActive: showAllActive
      ? organizedProjects.active
      : organizedProjects.active.slice(0, ACTIVE_REPO_LIMIT),
    hiddenActiveCount: Math.max(0, organizedProjects.active.length - ACTIVE_REPO_LIMIT),
  }), [organizedProjects.active, showAllActive]);

  const grid = (projects: Repo[]) => (
    <ProjectsGrid>
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </ProjectsGrid>
  );

  return (
    <Section id="projects" title={t('projects.title')}>
      <Description>{t('projects.description')}</Description>

      <FilterContainer role="group" aria-label={t('projects.filters.label')}>
        {filters.map((filter) => (
          <FilterButton
            key={filter.id}
            type="button"
            $isActive={activeFilters.includes(filter.id)}
            onClick={() => handleFilterClick(filter.id)}
            aria-pressed={activeFilters.includes(filter.id)}
            aria-label={`${t('projects.filters.label')}: ${filter.label}`}
          >
            {filter.label}
          </FilterButton>
        ))}
      </FilterContainer>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {t('projects.resultsCount', { count: filteredProjects.length })}
      </VisuallyHidden>

      {warning && data && (
        <DataWarning role="status">{t('projects.cachedWarning')}</DataWarning>
      )}

      {isLoading ? (
        <LoadingContainer>
          <LoadingSpinner />
        </LoadingContainer>
      ) : error ? (
        <ErrorMessage
          message={t('projects.loadError')}
          actionLabel={t('projects.retry')}
          onAction={retry}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState role="status">
          <p>{t('projects.noResults')}</p>
          <ShowMoreButton type="button" onClick={() => setActiveFilters(['all'])}>
            {t('projects.clearFilters')}
          </ShowMoreButton>
        </EmptyState>
      ) : (
        <ProjectsContainer>
          {organizedProjects.featured.length > 0 && (
            <ProjectsCategory>
              <CategoryTitle>{t('projects.featuredTitle')}</CategoryTitle>
              <FeaturedList>
                {organizedProjects.featured.map((project) => (
                  <ProjectCard key={project.id} project={project} variant="featured" />
                ))}
              </FeaturedList>
            </ProjectsCategory>
          )}

          {organizedProjects.active.length > 0 && (
            <ProjectsCategory>
              <CategoryTitle>
                {t('projects.otherTitle')}
                <span>{organizedProjects.active.length}</span>
              </CategoryTitle>
              {grid(visibleActive)}
              {hiddenActiveCount > 0 && (
                <ShowMoreButton type="button" onClick={() => setShowAllActive((value) => !value)}>
                  {showAllActive ? t('projects.showLess') : t('projects.showMore', { count: hiddenActiveCount })}
                </ShowMoreButton>
              )}
            </ProjectsCategory>
          )}

          {organizedProjects.planned.length > 0 && (
            <ProjectsCategory>
              <CategoryTitle>{t('projects.plannedTitle')}</CategoryTitle>
              {grid(organizedProjects.planned)}
            </ProjectsCategory>
          )}
        </ProjectsContainer>
      )}
    </Section>
  );
};
