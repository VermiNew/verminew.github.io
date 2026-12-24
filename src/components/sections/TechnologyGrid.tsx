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

type SkillLevel = 'learning' | 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master' | 'hobby' | 'professional' | 'planned';

/** How many of the four graph-paper squares are filled for each level. */
const LEVEL_SQUARES: Record<SkillLevel, number> = {
  planned: 0,
  learning: 1,
  hobby: 1,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  professional: 3,
  expert: 4,
  master: 4,
};
const MAX_SQUARES = 4;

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
  grid-template-columns: 11rem 12.5rem minmax(0, 1fr);
  gap: 1.5rem;
  align-items: baseline;
  padding: 0.8rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.3rem 1rem;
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

const Level = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
`;

const Squares = styled.span`
  display: inline-flex;
  gap: 2px;
  transform: translateY(0.05em);
`;

const Square = styled.span<{ $filled: boolean }>`
  width: 10px;
  height: 10px;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  background: ${({ theme, $filled }) => $filled ? theme.colors.primary : 'transparent'};
`;

const SkillDescription = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.93rem;
  line-height: 1.5;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-column: 1 / -1;
  }
`;

const technologies = {
  frontendCore: [
    { id: 'html5', icon: <SiHtml5 />, level: 'advanced' as SkillLevel },
    { id: 'css3', icon: <SiCss3 />, level: 'advanced' as SkillLevel },
    { id: 'javascript', icon: <SiJavascript />, level: 'intermediate' as SkillLevel },
    { id: 'typescript', icon: <SiTypescript />, level: 'intermediate' as SkillLevel }
  ],
  frontendFrameworks: [
    { id: 'react', icon: <SiReact />, level: 'learning' as SkillLevel },
    { id: 'nextjs', icon: <SiNextdotjs />, level: 'learning' as SkillLevel },
    { id: 'tailwindcss', icon: <SiTailwindcss />, level: 'learning' as SkillLevel },
    { id: 'angular', icon: <SiAngular />, level: 'learning' as SkillLevel },
    { id: 'bootstrap', icon: <SiBootstrap />, level: 'beginner' as SkillLevel }
  ],
  backendDb: [
    { id: 'php', icon: <SiPhp />, level: 'beginner' as SkillLevel },
    { id: 'mysql', icon: <SiMysql />, level: 'beginner' as SkillLevel }
  ],
  programming: [
    { id: 'cpp', icon: <SiCplusplus />, level: 'intermediate' as SkillLevel },
    { id: 'csharp', icon: <SiSharp />, level: 'intermediate' as SkillLevel },
    { id: 'python', icon: <SiPython />, level: 'beginner' as SkillLevel },
    { id: 'java', icon: <FaJava />, level: 'beginner' as SkillLevel }
  ],
  devTools: [
    { id: 'git', icon: <SiGit />, level: 'intermediate' as SkillLevel },
    { id: 'markdown', icon: <SiMarkdown />, level: 'advanced' as SkillLevel }
  ],
  systemDevops: [
    { id: 'powershell', icon: <VscTerminalPowershell />, level: 'intermediate' as SkillLevel },
    { id: 'androidStudio', icon: <SiAndroidstudio />, level: 'beginner' as SkillLevel },
    { id: 'batch', icon: <IoTerminal />, level: 'intermediate' as SkillLevel }
  ],
  plannedSkills: [
    { id: 'bash', icon: <SiGnubash />, level: 'planned' as SkillLevel }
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
              {techs.map((tech) => {
                const filled = LEVEL_SQUARES[tech.level];
                return (
                  <Row key={tech.id}>
                    <Name>
                      <span aria-hidden="true">{tech.icon}</span>
                      {t(`about.skills.categories.${category}.skills.${tech.id}.name`)}
                    </Name>
                    <Level>
                      <Squares aria-hidden="true">
                        {Array.from({ length: MAX_SQUARES }, (_, index) => (
                          <Square key={index} $filled={index < filled} />
                        ))}
                      </Squares>
                      {t(`about.skills.levels.${tech.level}`)}
                    </Level>
                    <SkillDescription>
                      {t(`about.skills.categories.${category}.skills.${tech.id}.description`)}
                    </SkillDescription>
                  </Row>
                );
              })}
            </Rows>
          </CategorySection>
        ))}
      </Container>
    </>
  );
};
