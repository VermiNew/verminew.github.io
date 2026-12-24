import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { CONTAINER_MAX } from '@/components/layout/containerSize';
import FocusTrap from 'focus-trap-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useTranslation } from 'react-i18next';
import { FiMenu, FiX } from 'react-icons/fi';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

const HeaderContainer = styled.header<{ $isScrolled: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  padding: 0 max(1.5rem, calc((100% - ${CONTAINER_MAX}px) / 2 + 1.5rem));
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: ${({ theme }) => theme.zIndices.header};
  background: ${({ theme, $isScrolled }) => $isScrolled ? `${theme.colors.background}f2` : 'transparent'};
  border-bottom: 1px solid ${({ theme, $isScrolled }) => $isScrolled ? theme.colors.border : 'transparent'};
  transition: background-color ${({ theme }) => theme.transitions.default},
    border-color ${({ theme }) => theme.transitions.default};

  @supports (backdrop-filter: blur(8px)) {
    backdrop-filter: ${({ $isScrolled }) => $isScrolled ? 'blur(8px)' : 'none'};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    padding: 0 1.25rem 0 2rem;
  }
`;

const LogoContainer = styled.a`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  border-radius: 4px;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Logo = styled.img`
  height: 28px;
  width: auto;
  filter: ${({ theme }) => theme.logoFilter};
`;

const LogoText = styled.span`
  font-weight: 800;
  font-size: 1.05rem;
  letter-spacing: -0.01em;
`;

const HeaderControls = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    gap: 0.5rem;
  }
`;

const NavLinks = styled.nav`
  display: flex;
  gap: 0.25rem;
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    display: none;
  }
`;

const NavLink = styled.a<{ $isActive?: boolean }>`
  position: relative;
  display: inline-block;
  padding: 0.45rem 0.6rem;
  border-radius: 4px;
  font-size: 0.93rem;
  font-weight: ${({ $isActive }) => $isActive ? 700 : 500};
  color: ${({ theme, $isActive }) => $isActive ? theme.colors.text : theme.colors.textSecondary};
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    left: 0.6rem;
    right: 0.6rem;
    bottom: 0.15rem;
    height: 2px;
    background: ${({ theme }) => theme.colors.primary};
    transform: scaleX(${({ $isActive }) => $isActive ? 1 : 0});
    transform-origin: left;
    transition: transform ${({ theme }) => theme.transitions.default};
  }

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;

  svg {
    width: 100%;
    height: 100%;
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    display: flex;
  }
`;

const MobileMenuCloseButton = styled.button`
  position: absolute;
  top: 12px;
  right: 1.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text};
  }
`;

const MobileMenu = styled(motion.nav)`
  display: none;
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.background};
  padding: 5rem 1.25rem 2rem 2rem;
  z-index: ${({ theme }) => theme.zIndices.header + 1};
  overflow-y: auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    display: flex;
    flex-direction: column;
  }
`;

const MobileNavLink = styled.a<{ $isActive?: boolean }>`
  padding: 0.85rem 0;
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme, $isActive }) => $isActive ? theme.colors.link : theme.colors.text};
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.link};
  }
`;

const menuVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export const Header: React.FC = () => {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t } = useTranslation();
  const activeSection = useActiveSection();

  useBodyScrollLock(isMobileMenuOpen);

  useEffect(() => {
    const unsubscribe = scrollY.on('change', (latest: number) => {
      setIsScrolled(latest > 50);
    });
    return () => {
      unsubscribe();
    };
  }, [scrollY]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  const navItems = [
    { href: '#home', label: t('navigation.start') },
    { href: '#about', label: t('navigation.background') },
    { href: '#projects', label: t('navigation.projects') },
    { href: '#skills', label: t('navigation.skills') },
    { href: '#services', label: t('navigation.services') },
    { href: '#order', label: t('navigation.order') },
    { href: '#faq', label: t('navigation.faq') },
    { href: '#contact', label: t('navigation.contact') }
  ];

  return (
    <>
      <HeaderContainer $isScrolled={isScrolled}>
        <LogoContainer href="#home" aria-label={t('navigation.homeLabel')}>
          <Logo src="/assets/images/Logo.webp" alt="" />
          <LogoText>VermiNew</LogoText>
        </LogoContainer>

        <HeaderControls>
          <NavLinks aria-label={t('navigation.primaryLabel')}>
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                $isActive={activeSection === item.href.substring(1)}
                aria-current={activeSection === item.href.substring(1) ? 'location' : undefined}
              >
                {item.label}
              </NavLink>
            ))}
          </NavLinks>

          <ThemeToggle />

          <MobileMenuButton 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? t('navigation.close') : t('navigation.menu')}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <IconWrapper>
              {isMobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
            </IconWrapper>
          </MobileMenuButton>
        </HeaderControls>
      </HeaderContainer>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <FocusTrap
            focusTrapOptions={{
              allowOutsideClick: true,
              escapeDeactivates: false,
              returnFocusOnDeactivate: true,
            }}
          >
            <MobileMenu
              id="mobile-menu"
              aria-label={t('navigation.mobileLabel')}
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <MobileMenuCloseButton
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={t('navigation.close')}
              >
                <FiX aria-hidden="true" size={24} />
              </MobileMenuCloseButton>
              {navItems.map((item) => (
                <MobileNavLink
                  $isActive={activeSection === item.href.substring(1)}
                  key={item.href}
                  href={item.href}
                  aria-current={activeSection === item.href.substring(1) ? 'location' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </MobileNavLink>
              ))}
            </MobileMenu>
          </FocusTrap>
        )}
      </AnimatePresence>
    </>
  );
};
