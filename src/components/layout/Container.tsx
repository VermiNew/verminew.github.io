import React from 'react';
import styled from 'styled-components';

import { CONTAINER_MAX } from '@/components/layout/containerSize';

interface ContainerProps {
  children: React.ReactNode;
  fullWidth?: boolean;
}

const StyledContainer = styled.div<{ $fullWidth?: boolean }>`
  width: 100%;
  max-width: ${props => props.$fullWidth ? '100%' : `${CONTAINER_MAX}px`};
  margin: 0 auto;
  padding: ${props => props.$fullWidth ? '0' : '0 1.5rem'};

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    padding: ${props => props.$fullWidth ? '0' : '0 1.25rem 0 2rem'};
  }
`;

export const Container: React.FC<ContainerProps> = ({ children, fullWidth = false }) => {
  return <StyledContainer $fullWidth={fullWidth}>{children}</StyledContainer>;
};
