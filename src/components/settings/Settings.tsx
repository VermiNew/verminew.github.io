import React, { useState, useRef, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSettings, FiX, FiGlobe, FiZap } from 'react-icons/fi';
import FocusTrap from 'focus-trap-react';
import { useTheme } from '@/context/hooks/useTheme';
import { isDarkTheme } from '@/utils/themeUtils';
import { LanguageSettings } from '@/components/settings/LanguageSettings';
import { useTranslation } from 'react-i18next';
import { useAnimation } from '@/context/hooks/useAnimation';
import { useSettings } from '@/context/hooks/useSettings';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

const SettingsButton = styled(motion.button)<{ $visible: boolean }>`
  position: fixed;
  bottom: 1.25rem;
  right: 1.25rem;
  width: 44px;
  height: 44px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  cursor: pointer;
  z-index: ${({ theme }) => theme.zIndices.modal - 1};
  box-shadow: ${({ theme }) => theme.shadows.medium};
  opacity: ${({ $visible }) => $visible ? 1 : 0.3};
  transition: opacity 0.3s ease;

  &:hover {
    opacity: 1;
    border-color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    opacity: 1;
    outline: 3px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 3px;
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${({ theme }) => theme.colors.overlay};
  z-index: ${({ theme }) => theme.zIndices.modal - 1};
`;

const Panel = styled(motion.div)<{ $isDark: boolean }>`
  position: fixed;
  bottom: 5rem;
  right: 2rem;
  width: 300px;
  background: ${({ theme, $isDark }) => 
    $isDark ? theme.colors.surface : theme.colors.background
  };
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: ${({ theme }) => theme.shadows.large};
  z-index: ${({ theme }) => theme.zIndices.modal};
  border: 1px solid ${({ theme }) => `${theme.colors.primary}20`};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
    width: auto;
    max-height: calc(100dvh - 2rem);
    padding: 1.25rem;
  }
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const PanelTitle = styled.h3`
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.2rem;
  margin: 0;
`;

const CloseButton = styled(motion.button)`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const panelVariants = {
  hidden: {
    opacity: 0,
    x: '120%',
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
      duration: 0.8
    }
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
      duration: 0.8
    }
  },
  exit: {
    opacity: 0,
    x: '120%',
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
      duration: 0.8
    }
  }
};

const PanelContent = styled.div`
  overflow: hidden;
  max-height: calc(100dvh - 15rem);
  overflow-y: auto;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding: 0.25rem;
  background: ${({ theme }) => theme.colors.background}40;
  border-radius: 0.5rem;
`;

const Tab = styled(motion.button)<{ $isActive: boolean }>`
  flex: 1;
  padding: 0.5rem;
  border: none;
  border-radius: 0.25rem;
  background: ${({ theme, $isActive }) => 
    $isActive ? theme.colors.primary : 'transparent'
  };
  color: ${({ theme, $isActive }) => 
    $isActive ? theme.colors.onPrimary : theme.colors.text
  };
  cursor: pointer;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme, $isActive }) => 
      $isActive ? theme.colors.primary : theme.colors.primary + '20'
    };
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 2px;
  }
`;

const PreferencesContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const PreferenceItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  background: ${({ theme }) => theme.colors.background}40;
  border-radius: 0.5rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.background}60;
  }
`;

const PreferenceLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.9rem;
  cursor: pointer;
`;

const PreferenceSelect = styled.select`
  min-width: 8.5rem;
  padding: 0.45rem 0.65rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  appearance: none;
  padding-right: 2rem;
  background-image:
    linear-gradient(45deg, transparent 50%, ${({ theme }) => theme.colors.text} 50%),
    linear-gradient(135deg, ${({ theme }) => theme.colors.text} 50%, transparent 50%);
  background-position: calc(100% - 15px) 55%, calc(100% - 10px) 55%;
  background-size: 5px 5px;
  background-repeat: no-repeat;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 2px;
  }
`;

const Switch = styled.input`
  appearance: none;
  width: 40px;
  height: 20px;
  background: ${({ theme }) => theme.colors.border}80;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;

  &:checked {
    background: ${({ theme }) => theme.colors.primary};
  }

  &::before {
    content: '';
    position: absolute;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    top: 2px;
    left: 2px;
    background: ${({ theme }) => theme.colors.surface};
    transition: all 0.2s ease;
  }

  &:checked::before {
    transform: translateX(20px);
    background: ${({ theme }) => theme.colors.background};
  }

  &:hover {
    background: ${({ theme }) => `${theme.colors.primary}50`};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 2px;
  }
`;

type SettingsTab = 'language' | 'preferences';

const Settings: React.FC = () => {
  const { isSettingsOpen, activeSettingsTab, openSettings, closeSettings } = useSettings();
  const { motionPreference, setMotionPreference, reducedMotion, smoothScroll, setSmoothScroll } = useAnimation();
  const [isButtonVisible, setIsButtonVisible] = useState(true);
  const buttonTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const languageTabRef = useRef<HTMLButtonElement>(null);
  const preferencesTabRef = useRef<HTMLButtonElement>(null);
  const { themeMode } = useTheme();
  const isDark = isDarkTheme(themeMode);
  const { t } = useTranslation();
  useBodyScrollLock(isSettingsOpen);
  const panelTitleId = 'settings-panel-title';
  const languageTabId = 'settings-language-tab';
  const languagePanelId = 'settings-language-panel';
  const preferencesTabId = 'settings-preferences-tab';
  const preferencesPanelId = 'settings-preferences-panel';

  const closePanel = useCallback(() => {
    closeSettings();
  }, [closeSettings]);

  // Close panel on Escape key or outside click
  useEffect(() => {
    if (!isSettingsOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      // Don't close if clicking the toggle button or inside the panel
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(e.target as Node)
      ) {
        closePanel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isSettingsOpen, closePanel]);

  const handleButtonVisibility = useCallback(() => {
    setIsButtonVisible(true);
    if (buttonTimer.current) {
      clearTimeout(buttonTimer.current);
    }
    buttonTimer.current = setTimeout(() => {
      if (!isSettingsOpen) {
        setIsButtonVisible(false);
      }
    }, 3000);
  }, [isSettingsOpen]);

  useEffect(() => {
    buttonTimer.current = setTimeout(() => {
      if (!isSettingsOpen) {
        setIsButtonVisible(false);
      }
    }, 5000);

    return () => {
      if (buttonTimer.current) {
        clearTimeout(buttonTimer.current);
      }
    };
  }, [isSettingsOpen]);

  const handleSmoothScrollChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSmoothScroll(e.target.checked);
  };

  const selectSettingsTab = (tab: SettingsTab) => {
    openSettings(tab);
    const tabRef = tab === 'language' ? languageTabRef : preferencesTabRef;
    requestAnimationFrame(() => tabRef.current?.focus());
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentTab: SettingsTab
  ) => {
    let nextTab: SettingsTab | null = null;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      nextTab = currentTab === 'language' ? 'preferences' : 'language';
    } else if (event.key === 'Home') {
      nextTab = 'language';
    } else if (event.key === 'End') {
      nextTab = 'preferences';
    }

    if (nextTab) {
      event.preventDefault();
      selectSettingsTab(nextTab);
    }
  };

  return (
    <>
      <SettingsButton
        $visible={isButtonVisible}
        onClick={() => openSettings()}
        onMouseEnter={handleButtonVisibility}
        ref={buttonRef}
        aria-haspopup="dialog"
        initial={reducedMotion ? false : { scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={reducedMotion ? { duration: 0 } : {
          type: 'spring',
          stiffness: 260,
          damping: 20,
          duration: 1
        }}
        whileHover={reducedMotion ? undefined : {
          scale: 1.1,
          rotate: 180,
          transition: { duration: 0.3 }
        }}
        whileTap={reducedMotion ? undefined : { scale: 0.9 }}
        aria-label={t('settings.open')}
      >
        <FiSettings aria-hidden="true" />
      </SettingsButton>

      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <Overlay
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              onClick={closePanel}
            />
            <FocusTrap
              focusTrapOptions={{
                allowOutsideClick: true,
                returnFocusOnDeactivate: true,
              }}
            >
            <Panel
              ref={panelRef}
              $isDark={isDark}
              variants={reducedMotion ? undefined : panelVariants}
              initial={reducedMotion ? false : 'hidden'}
              animate={reducedMotion ? undefined : 'visible'}
              exit={reducedMotion ? undefined : 'exit'}
              role="dialog"
              aria-modal="true"
              aria-labelledby={panelTitleId}
            >
              <PanelHeader>
                <PanelTitle id={panelTitleId}>{t('settings.title')}</PanelTitle>
                <CloseButton
                  onClick={closePanel}
                  whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                  aria-label={t('settings.close')}
                >
                  <FiX aria-hidden="true" />
                </CloseButton>
              </PanelHeader>

              <TabContainer role="tablist" aria-label={t('settings.title')}>
                <Tab
                  ref={languageTabRef}
                  id={languageTabId}
                  type="button"
                  $isActive={activeSettingsTab === 'language'}
                  onClick={() => openSettings('language')}
                  onKeyDown={(event) => handleTabKeyDown(event, 'language')}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  role="tab"
                  aria-selected={activeSettingsTab === 'language'}
                  aria-controls={languagePanelId}
                  tabIndex={activeSettingsTab === 'language' ? 0 : -1}
                >
                  <FiGlobe aria-hidden="true" />
                  {t('settings.tabs.language')}
                </Tab>
                <Tab
                  ref={preferencesTabRef}
                  id={preferencesTabId}
                  type="button"
                  $isActive={activeSettingsTab === 'preferences'}
                  onClick={() => openSettings('preferences')}
                  onKeyDown={(event) => handleTabKeyDown(event, 'preferences')}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  role="tab"
                  aria-selected={activeSettingsTab === 'preferences'}
                  aria-controls={preferencesPanelId}
                  tabIndex={activeSettingsTab === 'preferences' ? 0 : -1}
                >
                  <FiZap aria-hidden="true" />
                  {t('settings.tabs.preferences')}
                </Tab>
              </TabContainer>

              <PanelContent>
                <motion.div
                  id={languagePanelId}
                  role="tabpanel"
                  aria-labelledby={languageTabId}
                  hidden={activeSettingsTab !== 'language'}
                  initial={reducedMotion ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                >
                  <LanguageSettings />
                </motion.div>
                <motion.div
                  id={preferencesPanelId}
                  role="tabpanel"
                  aria-labelledby={preferencesTabId}
                  hidden={activeSettingsTab !== 'preferences'}
                  initial={reducedMotion ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                >
                  <PreferencesContainer>
                    <PreferenceItem>
                      <PreferenceLabel htmlFor="motion-preference-select">
                        <FiZap aria-hidden="true" />
                        {t('settings.preferences.motionPreference')}
                      </PreferenceLabel>
                      <PreferenceSelect
                        id="motion-preference-select"
                        value={motionPreference}
                        onChange={(event) => setMotionPreference(event.target.value as 'system' | 'full' | 'reduced')}
                        aria-label={t('settings.preferences.motionPreference')}
                      >
                        <option value="system">{t('settings.preferences.motionSystem')}</option>
                        <option value="full">{t('settings.preferences.motionFull')}</option>
                        <option value="reduced">{t('settings.preferences.motionReduced')}</option>
                      </PreferenceSelect>
                    </PreferenceItem>
                    <PreferenceItem>
                      <PreferenceLabel htmlFor="smooth-scroll-switch">
                        <FiZap aria-hidden="true" />
                        {t('settings.preferences.smoothScroll')}
                      </PreferenceLabel>
                      <Switch
                        id="smooth-scroll-switch"
                        type="checkbox"
                        checked={smoothScroll}
                        onChange={handleSmoothScrollChange}
                        aria-label={t('settings.preferences.smoothScroll')}
                      />
                    </PreferenceItem>
                  </PreferencesContainer>
                </motion.div>
              </PanelContent>
            </Panel>
            </FocusTrap>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Settings;
