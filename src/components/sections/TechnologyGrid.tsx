import React, { useState, useCallback, useMemo } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import {
  // Frontend Core
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiTypescript,
  // Frontend Frameworks & Libraries
  SiReact,
  SiNextdotjs,
  SiAngular,
  SiBootstrap,
  SiTailwindcss,
  // Backend & Databases
  SiPhp,
  SiMysql,
  // Programming Languages
  SiCplusplus,
  SiSharp,
  SiPython,
  // Development Tools
  SiGit,
  SiMarkdown,
  // System & DevOps
  SiGnubash,
  SiAndroidstudio
} from 'react-icons/si';
import { VscTerminalPowershell } from 'react-icons/vsc';
import { IoTerminal } from "react-icons/io5";
import { FaJava } from "react-icons/fa";

type CategoryFilter = 'all' | 'frontend' | 'backend' | 'languages' | 'tools' | 'planned';

const CATEGORY_FILTER_MAP: Record<CategoryFilter, string[]> = {
  all: [],
  frontend: ['frontendCore', 'frontendFrameworks'],
  backend: ['backendDb'],
  languages: ['programming'],
  tools: ['devTools', 'systemDevops'],
  planned: ['plannedSkills'],
};

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 2.5rem;
`;

const FilterChip = styled.button<{ $isActive: boolean }>`
  padding: 0.35rem 0.75rem;
  border-radius: 4px;
  border: 1px solid ${({ theme, $isActive }) => $isActive ? theme.colors.text : theme.colors.border};
  background: ${({ theme, $isActive }) => $isActive ? theme.colors.text : theme.colors.surface};
  color: ${({ theme, $isActive }) => $isActive ? theme.colors.background : theme.colors.text};
  font-size: 0.88rem;
  font-weight: 600;

  &:hover {
    border-color: ${({ theme }) => theme.colors.text};
  }
`;

const Container = styled.div`
  display: grid;
  gap: 2.75rem;
`;

const CategorySection = styled.section<{ $isPlanned?: boolean }>`
  opacity: ${({ $isPlanned }) => $isPlanned ? 0.85 : 1};
`;

const CategoryTitle = styled.h3`
  font-size: 1.15rem;
`;

const CategoryDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.92rem;
  margin: 0.2rem 0 0.9rem;
`;

const Rows = styled.ul`
  list-style: none;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: 12rem minmax(0, 1fr);
  gap: 1.5rem;
  align-items: baseline;
  padding: 0.8rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.2rem;
  }
`;

const Name = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;

  svg {
    flex: none;
    width: 1.05rem;
    height: 1.05rem;
    color: ${({ theme }) => theme.colors.textSecondary};
    transform: translateY(0.1em);
  }
`;

const SkillDescription = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.93rem;
  line-height: 1.5;

`;

const technologies = {
  frontendCore: [
    { id: 'html5', icon: <SiHtml5 /> },
    { id: 'css3', icon: <SiCss3 /> },
    { id: 'javascript', icon: <SiJavascript /> },
    { id: 'typescript', icon: <SiTypescript /> }
  ],
  frontendFrameworks: [
    { id: 'react', icon: <SiReact /> },
    { id: 'nextjs', icon: <SiNextdotjs /> },
    { id: 'tailwindcss', icon: <SiTailwindcss /> },
    { id: 'angular', icon: <SiAngular /> },
    { id: 'bootstrap', icon: <SiBootstrap /> }
  ],
  backendDb: [
    { id: 'php', icon: <SiPhp /> },
    { id: 'mysql', icon: <SiMysql /> }
  ],
  programming: [
    { id: 'cpp', icon: <SiCplusplus /> },
    { id: 'csharp', icon: <SiSharp /> },
    { id: 'python', icon: <SiPython /> },
    { id: 'java', icon: <FaJava /> }
  ],
  devTools: [
    { id: 'git', icon: <SiGit /> },
    { id: 'markdown', icon: <SiMarkdown /> }
  ],
  systemDevops: [
    { id: 'powershell', icon: <VscTerminalPowershell /> },
    { id: 'androidStudio', icon: <SiAndroidstudio /> },
    { id: 'batch', icon: <IoTerminal /> }
  ],
  plannedSkills: [
    { id: 'bash', icon: <SiGnubash /> }
  ]
};

const CATEGORY_FILTERS: CategoryFilter[] = ['all', 'frontend', 'backend', 'languages', 'tools', 'planned'];

export const TechnologyGrid: React.FC = () => {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  const handleFilterClick = useCallback((f: CategoryFilter) => {
    setActiveFilter(f);
  }, []);

  const visibleCategories = useMemo(
    () => Object.entries(technologies).filter(([category]) =>
      activeFilter === 'all' || CATEGORY_FILTER_MAP[activeFilter].includes(category)
    ),
    [activeFilter]
  );

  return (
    <>
      <FilterRow role="group" aria-label={t('about.skills.title')}>
        {CATEGORY_FILTERS.map((f) => (
          <FilterChip
            key={f}
            type="button"
            $isActive={activeFilter === f}
            onClick={() => handleFilterClick(f)}
            aria-pressed={activeFilter === f}
          >
            {t(`about.skills.filter${f.charAt(0).toUpperCase()}${f.slice(1)}`)}
          </FilterChip>
        ))}
      </FilterRow>
      <Container>
        {visibleCategories.map(([category, techs]) => (
          <CategorySection key={category} $isPlanned={category === 'plannedSkills'}>
            <CategoryTitle>{t(`about.skills.categories.${category}.title`)}</CategoryTitle>
            <CategoryDescription>{t(`about.skills.categories.${category}.description`)}</CategoryDescription>
            <Rows>
              {techs.map((tech) => (
                <Row key={tech.id}>
                  <Name>
                    <span aria-hidden="true">{tech.icon}</span>
                    {t(`about.skills.categories.${category}.skills.${tech.id}.name`)}
                  </Name>
                  <SkillDescription>
                    {t(`about.skills.categories.${category}.skills.${tech.id}.description`)}
                  </SkillDescription>
                </Row>
              ))}
            </Rows>
          </CategorySection>
        ))}
      </Container>
    </>
  );
};
