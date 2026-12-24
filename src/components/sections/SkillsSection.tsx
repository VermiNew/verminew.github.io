import React from 'react';
import { Section } from '@/components/layout/Section';
import { TechnologyGrid } from '@/components/sections/TechnologyGrid';
import { useTranslation } from 'react-i18next';

export const SkillsSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Section id="skills" title={t('about.skills.title')} lead={t('about.skills.description')}>
      <TechnologyGrid />
    </Section>
  );
};
