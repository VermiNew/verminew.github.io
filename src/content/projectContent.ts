import type { SupportedLanguage } from '@/i18n';
import type { Repo } from '@/types/repo';

/**
 * Hand-written project copy, layered over the data generated from GitHub
 * (public/data/repos.json). The generator only knows repository names and
 * English one-liners; this file adds Polish/English descriptions, readable
 * titles and live links. Repositories without an entry keep their GitHub data.
 */

interface ProjectCopy {
  description: string;
  featuredReason?: string;
}

interface ProjectOverride {
  /** Display title, when the generated one ("Esp32 Stm32 Bridge") reads badly. */
  title?: string;
  /** Live address, when the repository has no homepage set on GitHub. */
  liveUrl?: string;
  copy?: Record<SupportedLanguage, ProjectCopy>;
}

/** Repositories that are not projects (the GitHub profile README). */
const HIDDEN_PROJECTS = new Set(['VermiNew']);

const PROJECTS: Record<string, ProjectOverride> = {
  'w-chrystusie': {
    title: 'W Chrystusie',
    liveUrl: 'https://w-chrystusie.pl/',
    copy: {
      pl: {
        description: 'Katolicka aplikacja webowa: modlitwy, Pismo Święte, brewiarz, śpiewnik, różaniec, koronka i kalendarz liturgiczny w jednym miejscu.',
        featuredReason: 'Działa publicznie pod w-chrystusie.pl. Dużo treści, którą trzeba było poukładać tak, żeby czytało się ją spokojnie i wygodnie.',
      },
      en: {
        description: 'A Catholic web app: prayers, the Bible, the Liturgy of the Hours, a songbook, the rosary, the Divine Mercy Chaplet and a liturgical calendar in one place.',
        featuredReason: 'Live at w-chrystusie.pl. A lot of content that had to be organised so it reads calmly and comfortably.',
      },
    },
  },
  'esp32-stm32-bridge': {
    title: 'ESP32 ↔ STM32 Bridge',
    copy: {
      pl: {
        description: 'ESP32 jako master i STM32 Blue Pill połączone przez UART. Własny protokół tekstowy z sumą kontrolną CRC16 i pełnym sterowaniem peryferiami: GPIO, ADC, PWM, I2C, SPI, EEPROM i przerwania.',
        featuredReason: 'Elektronika i firmware: dwa mikrokontrolery, własny protokół komunikacji i obsługa sprzętu na niskim poziomie.',
      },
      en: {
        description: 'An ESP32 master and an STM32 Blue Pill talking over UART. A custom ASCII protocol with CRC16 and full peripheral control: GPIO, ADC, PWM, I2C, SPI, EEPROM and interrupts.',
        featuredReason: 'Electronics and firmware: two microcontrollers, a custom communication protocol and low-level hardware control.',
      },
    },
  },
  wintonomy: {
    title: 'Wintonomy',
    copy: {
      pl: {
        description: 'Zestaw narzędzi w PowerShellu do konfiguracji świeżo zainstalowanego Windowsa — bezpiecznie, krok po kroku i z pełną kontrolą użytkownika.',
        featuredReason: 'Automatyzacja systemu, w której najważniejsze jest bezpieczeństwo: nic nie dzieje się bez wiedzy użytkownika.',
      },
      en: {
        description: 'A PowerShell toolkit for configuring fresh Windows installs safely, step by step and with full user control.',
        featuredReason: 'System automation where safety comes first: nothing happens without the user knowing.',
      },
    },
  },
  pwt: {
    title: 'pwt',
    copy: {
      pl: { description: 'Mój osobisty zestaw narzędzi w PowerShell 7+. Jedno polecenie pwt, a pod nim narzędzia do systemu, sieci, plików, pracy programisty i nie tylko.' },
      en: { description: 'My personal PowerShell 7+ toolbox. One pwt command with tools for the system, network, files, development and more.' },
    },
  },
  'hidden-in-plain-sight': {
    copy: {
      pl: { description: 'Zabawne enkodery, które ukrywają tekst w wideo i dźwięku: widać go gołym okiem, ale nie na zrzucie ekranu. Powstały, żeby zagiąć kolegę.' },
      en: { description: 'Fun encoders that hide text in video and audio: readable to the eye, invisible on a screenshot. Made to puzzle a friend.' },
    },
  },
  rose: {
    copy: {
      pl: { description: 'Asystent AI, w którym jeden model myśli i rozdziela zadania między specjalistów, którym ufa najbardziej. Żaden model nie robi wszystkiego sam.' },
      en: { description: 'An AI assistant where one model thinks and delegates to the specialists it trusts most. No single model does everything.' },
    },
  },
  muteify: {
    copy: {
      pl: { description: 'Inteligentne wyciszanie telefonu na Androidzie 12+ (API 31).' },
      en: { description: 'A smart silence manager for Android 12+ (API 31).' },
    },
  },
  Hook: {
    copy: {
      pl: { description: 'Szybkie i przydatne ulepszenie wiersza poleceń w Windowsie.' },
      en: { description: 'A fast and useful Windows command-prompt enhancer.' },
    },
  },
  mardovae: {
    copy: {
      pl: { description: 'Markdown dopracowany do wygodnego czytania.' },
      en: { description: 'Markdown refined for reading.' },
    },
  },
  'untitled-rhythm-game': {
    copy: {
      pl: { description: 'Gra rytmiczna, w której grasz rękami przed kamerą.' },
      en: { description: 'A rhythm game you play with your hands in front of a camera.' },
    },
  },
  'energy-monitoring-system': {
    copy: {
      pl: { description: 'Panel monitorowania zużycia energii dla systemu smart home, zbudowany w React i TypeScript.' },
      en: { description: 'A React and TypeScript smart-home dashboard for monitoring energy consumption.' },
    },
  },
  'verminew.github.io': {
    title: 'Portfolio (ta strona)',
    copy: {
      pl: { description: 'Ta strona: dwujęzyczne portfolio w React i TypeScript, z motywami, automatycznie pobieraną listą projektów i lokalnym formularzem zlecenia.' },
      en: { description: 'This site: a bilingual React and TypeScript portfolio with themes, an automatically updated project list and a local order form.' },
    },
  },
  myMaps: { title: 'myMaps' },
  TheFriendlyDesktopPet: { title: 'The Friendly Desktop Pet' },
};

/** English titles where the Polish one is language-specific. */
const ENGLISH_TITLES: Record<string, string> = {
  'verminew.github.io': 'Portfolio (this site)',
};

export const isHiddenProject = (id: string): boolean => HIDDEN_PROJECTS.has(id);

/** Returns the repository with the hand-written copy for the given language applied. */
export const applyProjectCopy = (repo: Repo, language: SupportedLanguage): Repo => {
  const override = PROJECTS[repo.id];
  if (!override) return repo;

  const copy = override.copy?.[language];
  const title = (language === 'en' ? ENGLISH_TITLES[repo.id] : undefined) ?? override.title ?? repo.title;

  return {
    ...repo,
    title,
    liveUrl: repo.liveUrl || override.liveUrl,
    description: copy?.description ?? repo.description,
    featuredReason: copy?.featuredReason ?? repo.featuredReason,
  };
};
