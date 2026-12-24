import React, { useState } from 'react';
import styled from 'styled-components';
import { MdEmail, MdPrivacyTip } from 'react-icons/md';
import { SiGithub } from 'react-icons/si';
import { socialConfig } from '@/config/social';
import { useTranslation } from 'react-i18next';
import { PrivacyPolicyModal } from '@/components/legal/PrivacyPolicyModal';
import { Container } from '@/components/layout/Container';
import { marginLine, MARGIN_COLUMN, MARGIN_GAP } from '@/components/layout/notebook';

const CURRENT_YEAR = new Date().getFullYear();

const FooterWrapper = styled.footer`
  position: relative;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  padding: 1.75rem 0 2rem;
  ${marginLine}
`;

const Inner = styled.div`
  display: grid;
  grid-template-columns: ${MARGIN_COLUMN} minmax(0, 1fr);
  column-gap: ${MARGIN_GAP};
  row-gap: 0.75rem;
  align-items: baseline;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Right = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem 2rem;
`;

const Copyright = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const Links = styled.div`
  display: flex;
  gap: 0.5rem 1.5rem;
  flex-wrap: wrap;
`;

const FooterLink = styled.a`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font: inherit;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-decoration: none;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }

  svg {
    font-size: 1rem;
    flex-shrink: 0;
  }
`;

const Meta = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <>
      <FooterWrapper>
        <Container>
          <Inner>
            <Copyright>© {CURRENT_YEAR} Michał Oślizło / VermiNew</Copyright>
            <Right>
              <Links>
                <FooterLink href={socialConfig.email.url} aria-label={t('footer.sendEmail')}>
                  <MdEmail aria-hidden="true" />
                  {socialConfig.email.address}
                </FooterLink>
                <FooterLink
                  href={socialConfig.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('footer.githubProfile')}
                >
                  <SiGithub aria-hidden="true" />
                  {socialConfig.github.username}
                </FooterLink>
                <FooterLink as="button" type="button" onClick={() => setPrivacyOpen(true)}>
                  <MdPrivacyTip aria-hidden="true" />
                  {t('privacy.openLink')}
                </FooterLink>
              </Links>
              <Meta>v{__APP_VERSION__}</Meta>
            </Right>
          </Inner>
        </Container>
      </FooterWrapper>
      <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
};
