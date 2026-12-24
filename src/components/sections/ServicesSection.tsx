import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { FiGlobe, FiMonitor, FiSmartphone } from 'react-icons/fi';
import { Section } from '@/components/layout/Section';

/** Three kinds of work, written as columns on the page rather than cards. */

const ServicesGrid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Service = styled.li`
  padding: 1.6rem 1.75rem 1.9rem;

  & + & {
    border-left: 1px solid ${({ theme }) => theme.colors.border};
  }

  &:first-child {
    padding-left: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: 1.4rem 0;

    & + & {
      border-left: none;
      border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
  }
`;

const ServiceIcon = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.link};
  margin-bottom: 0.9rem;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

const ServiceTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
`;

const ServiceDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.6;
`;

export const ServicesSection: React.FC = () => {
  const { t } = useTranslation();

  const services = [
    { id: 'web', icon: <FiGlobe aria-hidden="true" /> },
    { id: 'desktop', icon: <FiMonitor aria-hidden="true" /> },
    { id: 'mobile', icon: <FiSmartphone aria-hidden="true" /> },
  ];

  return (
    <Section id="services" title={t('services.title')} lead={t('services.subtitle')}>
      <ServicesGrid>
        {services.map((service) => (
          <Service key={service.id}>
            <ServiceIcon>{service.icon}</ServiceIcon>
            <ServiceTitle>{t(`services.items.${service.id}.title`)}</ServiceTitle>
            <ServiceDescription>{t(`services.items.${service.id}.description`)}</ServiceDescription>
          </Service>
        ))}
      </ServicesGrid>
    </Section>
  );
};
