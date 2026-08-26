import React from 'react';

/**
 * Card Component - Video Downloader Plus
 * Flat container using exact token borders and surface fills.
 */
export function Card({
  children,
  variant = 'default', // 'default' | 'raised' | 'accent' | 'outlined'
  padding = 'md', // 'sm' | 'md' | 'lg'
  radius = 'md',
  className = '',
  style = {},
  ...props
}) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'raised':
        return {
          backgroundColor: 'var(--color-surface-raised)',
          border: '1px solid var(--color-border-default)',
        };
      case 'accent':
        return {
          backgroundColor: 'var(--color-surface-accent)',
          border: '1px solid var(--color-border-strong)',
        };
      case 'dark':
        return {
          backgroundColor: 'var(--color-surface-base)',
          color: 'var(--color-text-on-dark)',
          border: '1px solid var(--color-surface-base)',
        };
      case 'default':
      default:
        return {
          backgroundColor: 'var(--color-surface-muted)',
          border: '1px solid var(--color-border-default)',
        };
    }
  };

  const getPaddingStyles = () => {
    switch (padding) {
      case 'sm':
        return 'var(--space-6)';
      case 'lg':
        return 'var(--space-12)';
      case 'md':
      default:
        return 'var(--space-8)';
    }
  };

  const getRadiusStyles = () => {
    switch (radius) {
      case 'xs':
        return 'var(--radius-xs)';
      case 'sm':
        return 'var(--radius-sm)';
      case 'lg':
        return 'var(--radius-lg)';
      case 'md':
      default:
        return 'var(--radius-md)';
    }
  };

  const cardStyle = {
    ...getVariantStyles(),
    padding: getPaddingStyles(),
    borderRadius: getRadiusStyles(),
    boxShadow: 'none',
    transition: 'none',
    ...style,
  };

  return (
    <div className={`vdp-card ${className}`} style={cardStyle} {...props}>
      {children}
    </div>
  );
}
