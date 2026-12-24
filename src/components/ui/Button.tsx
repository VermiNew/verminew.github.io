import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  children: ReactNode;
}

const StyledButton = styled.button<{
  $variant: 'primary' | 'secondary' | 'outline';
  $size: 'small' | 'medium' | 'large';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 6px;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
  border: 1.5px solid transparent;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  padding: ${({ $size }) => {
    switch ($size) {
      case 'small': return '0.45rem 0.9rem';
      case 'large': return '0.95rem 1.6rem';
      default: return '0.75rem 1.25rem';
    }
  }};

  font-size: ${({ $size }) => {
    switch ($size) {
      case 'small': return '0.875rem';
      case 'large': return '1.05rem';
      default: return '0.97rem';
    }
  }};

  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'secondary':
        return `
          background: ${theme.colors.surface};
          color: ${theme.colors.text};
          border-color: ${theme.colors.border};
          &:hover {
            border-color: ${theme.colors.text};
          }
        `;
      case 'outline':
        return `
          background: ${theme.colors.surface};
          color: ${theme.colors.text};
          border-color: ${theme.colors.text};
          &:hover {
            background: ${theme.colors.text};
            color: ${theme.colors.background};
          }
        `;
      default:
        return `
          background: ${theme.colors.primary};
          color: ${theme.colors.onPrimary};
          &:hover {
            background: ${theme.colors.text};
            color: ${theme.colors.background};
          }
        `;
    }
  }}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: 3px;
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    cursor: not-allowed;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textSecondary};
    border-color: ${({ theme }) => theme.colors.border};
  }
`;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'medium',
  children,
  disabled = false,
  type = 'button',
  ...props
}, ref) => (
  <StyledButton
    ref={ref}
    $variant={variant}
    $size={size}
    type={type}
    disabled={disabled}
    {...props}
  >
    {children}
  </StyledButton>
));

Button.displayName = 'Button';
