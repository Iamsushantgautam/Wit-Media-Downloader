import React, { useState } from 'react';
import { Button } from './Button';

/**
 * Header / Navbar Component - Video Downloader Plus
 * Accessible navigation header with mobile drawer toggle and CTA.
 */
export function Header({ onExtensionClick, onNavClick }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Downloader', href: '#downloader' },
    { label: 'Platforms', href: '#platforms' },
    { label: 'M3U8 Converter', href: '#m3u8-converter' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Extension', href: '#chrome-extension' },
    { label: 'FAQ', href: '#faq' },
  ];

  const handleNav = (e, href) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    if (onNavClick) {
      onNavClick(href);
    } else {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header
      style={{
        backgroundColor: 'var(--color-surface-muted)',
        borderBottom: '1px solid var(--color-border-default)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        padding: 'var(--space-6) 0',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Brand Logo */}
        <a
          href="#"
          onClick={(e) => handleNav(e, '#downloader')}
          aria-label="Video Downloader Plus Home"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            textDecoration: 'none',
            color: 'var(--color-text-primary)',
          }}
        >
          <img
            src="/icons.svg"
            alt="Wit Media Downloader Logo"
            style={{
              width: '38px',
              height: '38px',
              objectFit: 'contain',
              borderRadius: 'var(--radius-xs)',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 'var(--font-weight-bold)', fontSize: 'var(--font-size-xl)', lineHeight: 1.1 }}>
              Wit Media <span style={{ color: 'var(--color-surface-strong)' }}>Downloader</span>
            </span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              wit-media-downloader v2.4
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main Navigation" className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNav(e, link.href)}
              style={{
                color: 'var(--color-text-primary)',
                fontWeight: 'var(--font-weight-medium)',
                fontSize: 'var(--font-size-md)',
                textDecoration: 'none',
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Button & Mobile Menu Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <Button
            variant="primary"
            size="sm"
            onClick={onExtensionClick}
            icon={<span aria-hidden="true">🧩</span>}
          >
            Chrome Extension
          </Button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation menu"
            style={{
              display: 'none',
              backgroundColor: 'var(--color-surface-raised)',
              border: '1px solid var(--color-border-default)',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-xs)',
              cursor: 'pointer',
              fontSize: 'var(--font-size-xl)',
            }}
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
            padding: 'var(--space-6) var(--space-8)',
            backgroundColor: 'var(--color-surface-raised)',
            borderTop: '1px solid var(--color-border-default)',
            marginTop: 'var(--space-6)',
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNav(e, link.href)}
              style={{
                color: 'var(--color-text-primary)',
                fontWeight: 'var(--font-weight-medium)',
                fontSize: 'var(--font-size-lg)',
                padding: 'var(--space-2) 0',
                textDecoration: 'none',
                borderBottom: '1px solid var(--color-border-default)',
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}

      {/* Media query styling for responsive header */}
      <style>{`
        @media (max-width: 868px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </header>
  );
}
