import React, { useMemo } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { SiGithub, SiDiscord, SiLinkedin } from 'react-icons/si';
import { Section } from '@/components/layout/Section';
import { socialConfig } from '@/config/social';
import { useToast } from '@/context/hooks/useToast';

/**
 * Closing section: the e-mail address is the main call to action and is set
 * large; the other channels are ruled rows, practical notes go underneath.
 */

const Description = styled.p`
  max-width: 52ch;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmailLink = styled.a`
  display: inline-block;
  margin-top: 1.25rem;
  font-size: clamp(1.6rem, 5vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.18em;
  text-decoration-color: ${({ theme }) => theme.colors.accent};
  overflow-wrap: anywhere;

  &:hover {
    color: ${({ theme }) => theme.colors.link};
    text-decoration-color: currentColor;
  }
`;

const Channels = styled.ul`
  list-style: none;
  margin-top: 2.75rem;
  max-width: 44rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Channel = styled.li`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const ChannelLink = styled.a`
  display: grid;
  grid-template-columns: 1.5rem 8rem minmax(0, 1fr) auto;
  gap: 1rem;
  align-items: center;
  width: 100%;
  padding: 0.9rem 0;
  background: none;
  border: none;
  text-align: left;
  color: ${({ theme }) => theme.colors.text};

  & > span:first-child {
    display: flex;
  }

  svg {
    width: 1.15rem;
    height: 1.15rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }

  &:hover span:last-child {
    color: ${({ theme }) => theme.colors.text};
    text-decoration: underline;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    grid-template-columns: 1.5rem minmax(0, 1fr);
    row-gap: 0.15rem;

    & > span:nth-child(3),
    & > span:nth-child(4) {
      grid-column: 2;
    }
  }
`;

const ChannelName = styled.span`
  font-weight: 700;
`;

const ChannelValue = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  overflow-wrap: anywhere;
`;

const ChannelAction = styled.span`
  font-size: 0.88rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.link};
`;

const Notes = styled.ul`
  list-style: none;
  margin-top: 2.25rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem 2.5rem;
  max-width: 44rem;
  font-size: 0.93rem;
  color: ${({ theme }) => theme.colors.textSecondary};

  li {
    position: relative;
    padding-left: 1.1rem;
    white-space: pre-line;
  }

  li::before {
    content: '–';
    position: absolute;
    left: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const ContactSection: React.FC = () => {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const copyDiscordUsername = async () => {
    try {
      await navigator.clipboard.writeText(socialConfig.discord.username);
      showToast(t('notifications.discordCopied'), 'success');
    } catch {
      showToast(
        t('notifications.copyFailed', { username: socialConfig.discord.username }),
        'error'
      );
    }
  };

  const contacts = useMemo(() => [
    {
      title: t('contact.github'),
      value: socialConfig.github.username,
      icon: <SiGithub />,
      link: socialConfig.github.url,
      newTab: true,
    },
    {
      title: t('contact.linkedin'),
      value: socialConfig.linkedin.username,
      icon: <SiLinkedin />,
      link: socialConfig.linkedin.url,
      newTab: true,
    },
    {
      title: t('contact.discord'),
      value: socialConfig.discord.username,
      icon: <SiDiscord />,
      link: undefined,
      copiesDiscord: true,
      hint: t('contact.copyDiscordHint'),
    },
  ], [t]);

  return (
    <Section id="contact" title={t('sections.contact')}>
      <Description>{t('contact.social.description')}</Description>
      <EmailLink href={socialConfig.email.url} aria-label={`${t('contact.email')}: ${socialConfig.email.address}`}>
        {socialConfig.email.address}
      </EmailLink>

      <Channels>
        {contacts.map((contact) => (
          <Channel key={contact.title}>
            <ChannelLink
              as={contact.copiesDiscord ? 'button' : 'a'}
              type={contact.copiesDiscord ? 'button' : undefined}
              href={contact.link}
              target={contact.newTab ? '_blank' : undefined}
              rel={contact.newTab ? 'noopener noreferrer' : undefined}
              onClick={contact.copiesDiscord ? copyDiscordUsername : undefined}
              aria-label={contact.copiesDiscord ? t('contact.copyDiscord') : undefined}
            >
              <span aria-hidden="true">{contact.icon}</span>
              <ChannelName>{contact.title}</ChannelName>
              <ChannelValue>{contact.value}</ChannelValue>
              <ChannelAction>{contact.hint ?? '↗'}</ChannelAction>
            </ChannelLink>
          </Channel>
        ))}
      </Channels>

      <Notes>
        <li>{t('contact.info.location')}</li>
        <li>{t('contact.info.preferred_hours')}</li>
        <li>{t('contact.info.response_time')}</li>
        <li>{t('contact.info.student_note')}</li>
      </Notes>
    </Section>
  );
};
