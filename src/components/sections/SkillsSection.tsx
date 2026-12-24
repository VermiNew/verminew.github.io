import React from 'react';
import styled from 'styled-components';
import { Section } from '@/components/layout/Section';
import { TechnologyGrid } from '@/components/sections/TechnologyGrid';
import { useTranslation } from 'react-i18next';

const AiNote = styled.p`
  margin-top: 2rem;
  max-width: 62ch;
  padding-left: 0.85rem;
  border-left: 2px solid ${({ theme }) => theme.colors.accent};
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const SkillsSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Section id="skills" title={t('about.skills.title')} lead={t('about.skills.description')}>
      <TechnologyGrid />
      <AiNote>{t('about.skills.aiNote')}</AiNote>
    </Section>
  );
};
