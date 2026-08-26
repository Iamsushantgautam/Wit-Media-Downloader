import React from 'react';

/**
 * Button Component - Video Downloader Plus
 * Token-driven, WCAG 2.2 AA compliant, zero hover/shadow effects.
 */
export function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'dark' | 'success'
  size = 'md', // 'sm' | 'md' | 'lg'
  isLoading = false,
  isDisabled = false,
  onClick,
  type = 'button',
  fullWidth = false,
  icon = null,
  ariaLabel,
  className = '',
  ...props
}) {
  // Variant styles map to design tokens
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: 'var(--color-surface-strong)',
          color: 'var(--color-text-on-brand)',
          border: '1px solid var(--color-surface-strong)',
        };
      case 'secondary':
        return {
          backgroundColor: 'var(--color-surface-raised)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-default)',
        };
      case 'outline':
        return {
          backgroundColor: 'var(--color-surface-muted)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-default)',
        };
      case 'dark':
        return {
          backgroundColor: 'var(--color-surface-base)',
          color: 'var(--color-text-on-dark)',
          border: '1px solid var(--color-surface-base)',
        };
      case 'success':
        return {
          backgroundColor: 'var(--color-status-success)',
          color: '#ffffff',
          border: '1px solid var(--color-status-success)',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          padding: 'var(--space-2) var(--space-5)',
          fontSize: 'var(--font-size-sm)',
          height: '32px',
          borderRadius: 'var(--radius-xs)',
        };
      case 'lg':
        return {
          padding: 'var(--space-6) var(--space-12)',
          fontSize: 'var(--font-size-xl)',
          height: '52px',
          borderRadius: 'var(--radius-md)',
        };
      case 'md':
      default:
        return {
          padding: 'var(--space-4) var(--space-8)',
          fontSize: 'var(--font-size-md)',
          height: '42px',
          borderRadius: 'var(--radius-sm)',
        };
    }
  };

  const buttonStyle = {
    ...getVariantStyles(),
    ...getSizeStyles(),
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-3)',
    fontWeight: 'var(--font-weight-semibold)',
    cursor: isDisabled || isLoading ? 'not-allowed' : 'pointer',
    opacity: isDisabled ? 0.55 : 1,
    width: fullWidth ? '100%' : 'auto',
    userSelect: 'none',
    boxShadow: 'none',
    transition: 'none',
  };

  return (
    <button
      type={type}
      style={buttonStyle}
      onClick={onClick}
      disabled={isDisabled || isLoading}
      aria-label={ariaLabel}
      aria-busy={isLoading}
      className={`vdp-button ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span
            style={{
              width: '16px',
              height: '16px',
              border: '2px solid currentColor',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'vdp-spin 0.6s linear infinite',
            }}
            aria-hidden="true"
          />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</span>}
          <span>{children}</span>
        </>
      )}
      
      {/* Keyframe spinner style injection */}
      <style>{`
        @keyframes vdp-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
}
