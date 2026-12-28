import React, { useEffect, useState } from 'react';
import { WIT_TOOLS_URL } from '../../data/mockData';
import { fetchFounderData, extractSocialLinks } from '../../utils/founderApi';
import {
  IconGitHub,
  IconLinkedIn,
  IconInstagram,
  IconExternalLink,
} from '../founder/FounderIcons';
import './Footer.css';

const NAVIGATION_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Supported media', href: '#supported-media' },
  { label: 'M3U8 converter', href: '#m3u8-converter' },
  { label: 'FAQ', href: '#faq' },
];

const COMPANY_LINKS = [
  { label: 'Wit Tools', href: WIT_TOOLS_URL, external: true },
  { label: 'Founder', href: '/founder', external: false },
  { label: 'Contact', href: '/contact', external: false },
];

const LEGAL_LINKS = [
  { label: 'Privacy policy', href: '/privacy' },
  { label: 'Terms and conditions', href: '/terms' },
];

function SocialIcon({ linkKey }) {
  if (linkKey === 'github') return <IconGitHub />;
  if (linkKey === 'linkedin') return <IconLinkedIn />;
  if (linkKey === 'instagram') return <IconInstagram />;
  return <IconExternalLink />;
}

export function Footer({ onNavigate }) {
  const [socialLinks, setSocialLinks] = useState([]);

  useEffect(() => {
    let active = true;
    fetchFounderData()
      .then((payload) => {
        if (!active) return;
        setSocialLinks(extractSocialLinks(payload?.data?.profile));
      })
      .catch(() => {
        if (!active) return;
        setSocialLinks([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLinkClick = (e, target) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a
              href="/"
              className="footer-brand-link"
              onClick={(e) => handleLinkClick(e, '/')}
            >
              <img
                src="/icons.svg"
                alt="Wit Media Downloader"
                className="footer-logo"
              />
              <span className="footer-brand-name">Wit Media Downloader</span>
            </a>
            <p className="footer-brand-by">
              A{' '}
              <a
                href={WIT_TOOLS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-inline-link"
              >
                Wit Tools
              </a>{' '}
              product
            </p>
            <p className="footer-tagline">
              Extract and download video and audio from Pinterest, Dailymotion, and M3U8 HLS streams on the web or with the Chrome extension.
            </p>
            {socialLinks.length > 0 && (
              <nav className="footer-socials" aria-label="Social media">
                {socialLinks.map((item) => (
                  <a
                    key={item.key}
                    href={item.url}
                    className="footer-social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SocialIcon linkKey={item.key} />
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            )}
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Navigation</h2>
            <ul className="footer-list">
              {NAVIGATION_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="footer-link"
                    onClick={(e) => handleLinkClick(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Company</h2>
            <ul className="footer-list">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  {item.external ? (
                    <a
                      href={item.href}
                      className="footer-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      className="footer-link"
                      onClick={(e) => handleLinkClick(e, item.href)}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Legal</h2>
            <ul className="footer-list">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="footer-link"
                    onClick={(e) => handleLinkClick(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} Wit Media Downloader · A{' '}
            <a
              href={WIT_TOOLS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-inline-link"
            >
              Wit Tools
            </a>{' '}
            product
          </p>
          <p className="footer-note">
            No copyrighted media is hosted on this site
          </p>
        </div>
      </div>
    </footer>
  );
}
