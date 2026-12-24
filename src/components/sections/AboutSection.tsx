import React from 'react';
import styled from 'styled-components';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SiGithub, SiDiscord, SiLinkedin } from 'react-icons/si';
import { MdEmail } from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { useAnimation } from '@/context/hooks/useAnimation';
import { getSocialUrl, socialConfig } from '@/config/social';
import { useToast } from '@/context/hooks/useToast';

/**
 * "About" laid out as a notebook page: portrait with a caption, intro text,
 * then facts as ruled rows (label on the left, content on the right) and
 * the work conditions on a separate sheet.
 */

const Intro = styled.div`
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  gap: 2.5rem;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
  }
`;

const Figure = styled.figure`
  margin: 0;
  max-width: 15rem;
`;

const Portrait = styled.img`
  display: block;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const Caption = styled.figcaption`
  margin-top: 0.6rem;
  font-size: 0.85rem;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong {
    display: block;
    color: ${({ theme }) => theme.colors.text};
  }
`;

const IntroText = styled.div`
  display: grid;
  gap: 1rem;
  max-width: 62ch;
  font-size: 1.15rem;
  line-height: 1.6;
`;

const Facts = styled.dl`
  margin-top: 3.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const FactRow = styled.div`
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  gap: 2.5rem;
  padding: 1.1rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  dt {
    font-weight: 700;
    line-height: 1.4;
  }

  dd {
    margin: 0;
    max-width: 62ch;
    color: ${({ theme }) => theme.colors.text};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.35rem;
  }
`;

const List = styled.ul`
  list-style: none;
  display: grid;
  gap: 0.3rem;

  li {
    position: relative;
    padding-left: 1.1rem;
  }

  li::before {
    content: '–';
    position: absolute;
    left: 0;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Sheet = styled.div`
  margin-top: 3rem;
  padding: 2rem;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    padding: 1.4rem 1.2rem;
  }
`;

const SheetColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem 2.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const SheetTitle = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 0.6rem;
`;

const SheetText = styled.p`
  margin-bottom: 0.9rem;
`;

const SheetFooter = styled.div`
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px dashed ${({ theme }) => theme.colors.border};
`;

const Profiles = styled.div`
  margin-top: 2.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.5rem;
`;

const ProfilesTitle = styled.h3`
  font-size: 1rem;
  margin-right: 0.5rem;
`;

const ProfileLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.2rem 0;
  background: none;
  border: none;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.link};
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => `${theme.colors.link}55`};
  text-underline-offset: 0.25em;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    text-decoration-color: currentColor;
  }

  svg {
    width: 1.05em;
    height: 1.05em;
  }
`;

export const AboutSection: React.FC = () => {
  const { t } = useTranslation();
  const { reducedMotion, smoothScroll } = useAnimation();
  const { showToast } = useToast();

  const scrollToOrder = () => {
    const element = document.querySelector('#order');
    if (element) {
      element.scrollIntoView({ behavior: reducedMotion || !smoothScroll ? 'auto' : 'smooth' });
    }
  };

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

  const interests = t('about.background.interests.list', { returnObjects: true }) as string[];
  const workConditions = t('about.background.availability.workConditions', { returnObjects: true }) as string[];
  const freelanceHighlights = t('about.background.availability.freelance.highlights', { returnObjects: true }) as string[];

  return (
    <Section id="about" title={t('about.title')}>
      <Intro>
        <Figure>
          <Portrait
            src="/assets/images/avatar.webp"
            alt={t('about.imageAlt')}
            width={480}
            height={480}
            loading="lazy"
          />
          <Caption>
            <strong>{t('about.name')}</strong>
            {t('about.birthInfo')}
          </Caption>
        </Figure>

        <IntroText>
          <p>{t('about.intro')}</p>
          <p>{t('about.focus')}</p>
        </IntroText>
      </Intro>

      <Facts>
        <FactRow>
          <dt>{t('about.background.education.title')}</dt>
          <dd>
            <List>
              <li>{t('about.background.education.current')}</li>
              <li>{t('about.background.education.achievements')}</li>
            </List>
          </dd>
        </FactRow>
        <FactRow>
          <dt>{t('about.background.languages.title')}</dt>
          <dd>
            <List>
              <li>{t('about.background.languages.native')}</li>
              <li>{t('about.background.languages.english')}</li>
            </List>
          </dd>
        </FactRow>
        <FactRow>
          <dt>{t('about.background.interests.title')}</dt>
          <dd>
            <List>
              {interests.map((interest) => <li key={interest}>{interest}</li>)}
            </List>
          </dd>
        </FactRow>
        <FactRow>
          <dt>{t('about.background.strengths.title')}</dt>
          <dd>{t('about.background.strengths.description')}</dd>
        </FactRow>
        <FactRow>
          <dt>{t('about.nameOrigin.title')}</dt>
          <dd>{t('about.nameOrigin.description')}</dd>
        </FactRow>
      </Facts>

      <Sheet>
        <SheetColumns>
          <div>
            <SheetTitle>{t('about.background.availability.title')}</SheetTitle>
            <SheetText>{t('about.background.availability.description')}</SheetText>
            <List>
              {workConditions.map((condition) => <li key={condition}>{condition}</li>)}
            </List>
          </div>
          <div>
            <SheetTitle>{t('about.background.availability.freelance.title')}</SheetTitle>
            <SheetText>{t('about.background.availability.freelance.description')}</SheetText>
            <List>
              {freelanceHighlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </List>
          </div>
        </SheetColumns>
        <SheetFooter>
          <Button onClick={scrollToOrder}>{t('about.order.button')}</Button>
        </SheetFooter>
      </Sheet>

      <Profiles>
        <ProfilesTitle>{t('about.profiles.title')}</ProfilesTitle>
        <ProfileLink
          href={getSocialUrl('github')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('about.profiles.externalLabel', { profile: t('about.profiles.github') })}
        >
          <SiGithub aria-hidden="true" />
          {t('about.profiles.github')}
        </ProfileLink>
        <ProfileLink
          as="button"
          type="button"
          onClick={copyDiscordUsername}
          aria-label={t('contact.copyDiscord')}
        >
          <SiDiscord aria-hidden="true" />
          {t('about.profiles.discord')}
        </ProfileLink>
        <ProfileLink
          href={getSocialUrl('linkedin')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('about.profiles.externalLabel', { profile: t('about.profiles.linkedin') })}
        >
          <SiLinkedin aria-hidden="true" />
          {t('about.profiles.linkedin')}
        </ProfileLink>
        <ProfileLink href={getSocialUrl('email')} aria-label={t('about.profiles.email')}>
          <MdEmail aria-hidden="true" />
          {t('about.profiles.email')}
        </ProfileLink>
      </Profiles>
    </Section>
  );
};
