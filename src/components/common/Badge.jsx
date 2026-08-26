import React from 'react';

/**
 * Badge Component - Video Downloader Plus
 * Structured tag for format, quality, or status indicators.
 */
export function Badge({
  children,
  variant = 'default', // 'default' | 'brand' | 'success' | 'warning' | 'dark'
  size = 'md', // 'sm' | 'md'
  icon = null,
  className = '',
  style = {},
}) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'brand':
        return {
          backgroundColor: 'var(--color-surface-accent)',
          color: 'var(--color-surface-strong)',
          border: '1px solid var(--color-border-strong)',
        };
      case 'success':
        return {
          backgroundColor: 'var(--color-status-success-bg)',
          color: 'var(--color-status-success)',
          border: '1px solid var(--color-status-success-border)',
        };
      case 'warning':
        return {
          backgroundColor: 'var(--color-status-warning-bg)',
          color: 'var(--color-status-warning)',
          border: '1px solid var(--color-border-default)',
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
          backgroundColor: 'var(--color-surface-raised)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-default)',
        };
    }
  };

  const badgeStyle = {
    ...getVariantStyles(),
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: size === 'sm' ? 'var(--space-1) var(--space-3)' : 'var(--space-2) var(--space-4)',
    fontSize: size === 'sm' ? 'var(--font-size-xs)' : 'var(--font-size-sm)',
    fontWeight: 'var(--font-weight-medium)',
    borderRadius: 'var(--radius-xs)',
    lineHeight: '1.2',
    whiteSpace: 'nowrap',
    ...style,
  };

  return (
    <span className={`vdp-badge ${className}`} style={badgeStyle}>
      {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
