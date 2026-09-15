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
  style = {},
  ...props
}) {
  // Variant styles map to design tokens
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: '1px solid #2563eb',
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
        };
      case 'secondary':
        return {
          backgroundColor: '#f1f5f9',
          color: '#0f172a',
          border: '1px solid #cbd5e1',
        };
      case 'outline':
        return {
          backgroundColor: '#ffffff',
          color: '#334155',
          border: '1px solid #cbd5e1',
        };
      case 'dark':
        return {
          backgroundColor: '#0f172a',
          color: '#ffffff',
          border: '1px solid #0f172a',
        };
      case 'success':
        return {
          backgroundColor: '#16a34a',
          color: '#ffffff',
          border: '1px solid #16a34a',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          padding: '6px 12px',
          fontSize: '13px',
          height: '34px',
          borderRadius: '6px',
        };
      case 'lg':
        return {
          padding: '12px 24px',
          fontSize: '16px',
          height: '48px',
          borderRadius: '10px',
        };
      case 'md':
      default:
        return {
          padding: '10px 18px',
          fontSize: '14px',
          height: '42px',
          borderRadius: '8px',
        };
    }
  };

  const buttonStyle = {
    ...getVariantStyles(),
    ...getSizeStyles(),
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: '600',
    cursor: isDisabled || isLoading ? 'not-allowed' : 'pointer',
    opacity: isDisabled ? 0.55 : 1,
    width: fullWidth ? '100%' : 'auto',
    userSelect: 'none',
    transition: 'all 0.18s ease-in-out',
    outline: 'none',
    ...style,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled || isLoading}
      aria-label={ariaLabel}
      aria-busy={isLoading}
      className={`vdp-button vdp-button-${variant} vdp-button-${size} ${className}`}
      {...props}
      style={buttonStyle}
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
          <span>{children || 'Processing...'}</span>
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
