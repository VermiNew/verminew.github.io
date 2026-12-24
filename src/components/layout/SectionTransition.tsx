import React from 'react';

interface SectionTransitionProps {
  children: React.ReactNode;
}

/**
 * Sections used to fade and slide in on scroll. The redesign drops that
 * entrance animation; this wrapper is kept so App.tsx stays unchanged.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({ children }) => <>{children}</>;
