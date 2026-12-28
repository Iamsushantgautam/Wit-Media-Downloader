import React, { useEffect, useState, useCallback } from 'react';
import {
  fetchFounderData,
  getSafeUrl,
  extractSocialLinks,
} from '../utils/founderApi';
import {
  IconMail,
  IconGlobe,
  IconDownload,
  IconExternalLink,
  IconRefresh,
  IconGitHub,
  IconLinkedIn,
  IconInstagram,
} from '../components/founder/FounderIcons';
import '../components/founder/FounderPage.css';

function getInitials(name) {
  if (!name) return 'F';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function sortByOrder(items) {
  if (!Array.isArray(items)) return [];
  return [...items].sort((a, b) => (a?.order ?? 999) - (b?.order ?? 999));
}

function isCurrentApp(item) {
  const name = (item?.name || '').toLowerCase();
  const url = (item?.storeUrl || item?.liveUrl || '').toLowerCase();
  return name.includes('wit media') || url.includes('witmediadownloader');
}

function SocialIcon({ linkKey }) {
  if (linkKey === 'github') return <IconGitHub />;
  if (linkKey === 'linkedin') return <IconLinkedIn />;
  if (linkKey === 'instagram') return <IconInstagram />;
  return <IconExternalLink />;
}

function ItemIcon({ src, name }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = getSafeUrl(src);

  return (
    <div className="founder-item-icon" aria-hidden="true">
      {safeSrc && !failed ? (
        <img
          src={safeSrc}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="founder-item-icon-fallback">{getInitials(name)}</span>
      )}
    </div>
  );
}

function CurrentTag() {
  return (
    <span className="founder-current-tag">
      <span className="founder-current-dot" aria-hidden="true" />
      <span>This app</span>
    </span>
  );
}

function ItemActions({ item }) {
  const primaryUrl = getSafeUrl(item.storeUrl || item.liveUrl);
  const primaryLabel = item.storeUrl ? 'Open extension' : 'Visit site';
  const repoUrl = getSafeUrl(item.repoUrl);

  if (!primaryUrl && !repoUrl) return null;

  return (
    <div className="founder-item-actions">
      {primaryUrl && (
        <a
          href={primaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="founder-btn founder-btn-secondary founder-btn-sm"
        >
          <span>{primaryLabel}</span>
          <IconExternalLink />
        </a>
      )}
      {repoUrl && (
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="founder-text-link"
        >
          <IconGitHub />
          <span>Source</span>
        </a>
      )}
    </div>
  );
}

function ItemCardMeta({ item, showCurrentBadge, showTech = true }) {
  const subtitle = item.subtitle?.trim();
  const points = Array.isArray(item.points) ? item.points.filter(Boolean) : [];
  const techStack =
    showTech && Array.isArray(item.techStack) ? item.techStack.filter(Boolean) : [];

  return (
    <>
      <div className="founder-item-header">
        <ItemIcon src={item.iconUrl} name={item.name} />
        <div className="founder-item-titles">
          <div className="founder-item-title-row">
            <h3 className="founder-item-name">{item.name}</h3>
            {showCurrentBadge && <CurrentTag />}
          </div>
          {subtitle && <p className="founder-item-subtitle">{subtitle}</p>}
        </div>
      </div>

      {item.description && <p className="founder-item-desc">{item.description}</p>}

      {points.length > 0 && (
        <ul className="founder-item-points">
          {points.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>
      )}

      {techStack.length > 0 && (
        <div className="founder-item-tags">
          {techStack.map((tech) => (
            <span key={tech} className="founder-tech-tag">{tech}</span>
          ))}
        </div>
      )}

      <ItemActions item={item} />
    </>
  );
}

function ShowcaseCollection({ items, highlightCurrent = false, showTech = true }) {
  const ordered = sortByOrder(items);
  const useTwoColumns = ordered.length === 2 || ordered.length === 4;

  return (
    <div
      className={`founder-compact-grid${
        useTwoColumns ? ' founder-compact-grid-two' : ''
      }`}
    >
      {ordered.map((item) => (
        <article key={item.id || item.name} className="founder-compact-card">
          <ItemCardMeta
            item={item}
            showCurrentBadge={highlightCurrent && isCurrentApp(item)}
            showTech={showTech}
          />
        </article>
      ))}
    </div>
  );
}

function FounderSkeleton() {
  return (
    <div className="founder-state-container" aria-busy="true" aria-label="Loading founder profile">
      <div className="container">
        <div className="founder-hero-grid">
          <div className="founder-skeleton-col">
            <div className="founder-skeleton-bar founder-skeleton-title" />
            <div className="founder-skeleton-bar founder-skeleton-role" />
            <div className="founder-skeleton-bar founder-skeleton-btn" />
            <div className="founder-skeleton-bar founder-skeleton-bio" />
          </div>
          <div className="founder-portrait-wrap">
            <div className="founder-skeleton-photo" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function FounderPage({ onNavigateHome }) {
  const [payload, setPayload] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [photoFailed, setPhotoFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = useCallback(() => {
    setStatus('loading');
    setErrorMessage('');
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchFounderData({ forceRefresh: reloadKey > 0 })
      .then((json) => {
        if (!active) return;
        setPayload(json);
        setPhotoFailed(false);
        setStatus('ready');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(err?.message || 'Unable to load founder profile right now');
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const profileName = payload?.data?.profile?.fullName;
    document.title = profileName
      ? `${profileName} | Founder — Wit Media Downloader`
      : 'Founder | Wit Media Downloader';
  }, [payload]);

  const data = payload?.data;
  const profile = data?.profile;
  const visibility = data?.visibility || {};
  const tools = visibility.tools !== false && Array.isArray(data?.tools) ? data.tools : [];
  const extensions = visibility.extensions !== false && Array.isArray(data?.extensions) ? data.extensions : [];

  const socialItems = extractSocialLinks(profile);
  const portfolioUrl = getSafeUrl(profile?.websites?.portfolio);
  const superProfileUrl = getSafeUrl(profile?.websites?.superProfile);
  const cvUrl = getSafeUrl(profile?.cvDownloadUrl || profile?.cvUrl);
  const photoUrl = getSafeUrl(profile?.photoUrl);

  return (
    <div className="founder-page">
      {status === 'loading' && <FounderSkeleton />}

      {status === 'error' && (
        <section className="founder-state-container">
          <div className="container">
            <div className="founder-error-card" role="alert">
              <h1 className="founder-error-title">Could not load founder profile</h1>
              <p className="founder-error-text">{errorMessage}</p>
              <div className="founder-error-actions">
                <button
                  type="button"
                  className="founder-btn founder-btn-primary"
                  onClick={handleRetry}
                >
                  <IconRefresh />
                  <span>Try again</span>
                </button>
                <a
                  href="/"
                  className="founder-btn founder-btn-secondary"
                  onClick={(e) => {
                    if (onNavigateHome) {
                      e.preventDefault();
                      onNavigateHome();
                    }
                  }}
                >
                  <span>Back to home</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {status === 'ready' && profile && (
        <div className="container founder-page-inner">
          {/* Top editorial section: portrait floats right, Hero + About wrap seamlessly beside and beneath it */}
          <div className="founder-top-wrap">
            <aside className="founder-float-photo founder-reveal-delay">
              {photoUrl && !photoFailed ? (
                <img
                  src={photoUrl}
                  alt={profile.fullName}
                  className="founder-portrait-img"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <div className="founder-portrait-fallback" aria-label={profile.fullName}>
                  {getInitials(profile.fullName)}
                </div>
              )}
            </aside>

            <section className="founder-hero-content founder-reveal">
              <h1 className="founder-name">{profile.fullName}</h1>

              {profile.role && (
                <p className="founder-role-line">{profile.role}</p>
              )}

              {(cvUrl || portfolioUrl) && (
                <div className="founder-hero-actions">
                  {cvUrl && (
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-btn founder-btn-primary"
                    >
                      <IconDownload />
                      <span>Download CV</span>
                    </a>
                  )}

                  {portfolioUrl && (
                    <a
                      href={portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-btn founder-btn-secondary"
                    >
                      <IconGlobe />
                      <span>Visit portfolio</span>
                    </a>
                  )}
                </div>
              )}

              {profile.tagline && (
                <blockquote className="founder-tagline">{profile.tagline}</blockquote>
              )}

              {profile.shortBio && (
                <p className="founder-short-bio">{profile.shortBio}</p>
              )}

              {(socialItems.length > 0 || superProfileUrl) && (
                <nav className="founder-socials" aria-label="Founder links">
                  {socialItems.map((social) => (
                    <a
                      key={social.key}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-social-link"
                    >
                      <SocialIcon linkKey={social.key} />
                      <span>{social.label}</span>
                    </a>
                  ))}
                  {superProfileUrl && (
                    <a
                      href={superProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-social-link"
                    >
                      <IconExternalLink />
                      <span>SuperProfile</span>
                    </a>
                  )}
                </nav>
              )}
            </section>

            {profile.about && (
              <section className="founder-about-wrap" id="about">
                <h2 className="founder-section-title founder-about-title">
                  About {profile.firstName || 'the founder'}
                </h2>
                <p className="founder-about-text">{profile.about}</p>
              </section>
            )}
          </div>

          {/* Full-width sections below the founder image & about row */}
          {extensions.length > 0 && (
            <section className="founder-full-section" id="extensions">
              <div className="founder-section-head">
                <div className="founder-section-title-group">
                  <h2 className="founder-section-title">Browser extensions</h2>
                  <p className="founder-section-desc">
                    Chrome and Edge extensions built under the Wit name, including Wit Media Downloader
                  </p>
                </div>
                <span className="founder-section-count">
                  {extensions.length} {extensions.length === 1 ? 'extension' : 'extensions'}
                </span>
              </div>

              <ShowcaseCollection items={extensions} highlightCurrent />
            </section>
          )}

          {tools.length > 0 && (
            <section className="founder-full-section" id="tools">
              <div className="founder-section-head">
                <div className="founder-section-title-group">
                  <h2 className="founder-section-title">Web tools and platforms</h2>
                  <p className="founder-section-desc">
                    Full-stack web applications and everyday utilities built across the Wit suite
                  </p>
                </div>
                <span className="founder-section-count">
                  {tools.length} {tools.length === 1 ? 'product' : 'products'}
                </span>
              </div>

              <ShowcaseCollection items={tools} showTech={false} />
            </section>
          )}

          <section className="founder-cta-block">
            <div className="founder-cta-box">
              <div className="founder-cta-copy">
                <h2 className="founder-cta-title">Get in touch with {profile.firstName || profile.fullName}</h2>
                <p className="founder-cta-desc">
                  Open to MERN stack and Shopify roles, browser extension builds, and product collaborations
                </p>
              </div>

              <div className="founder-cta-actions">
                {profile.contactEmail && (
                  <a
                    href={`mailto:${profile.contactEmail}`}
                    className="founder-btn founder-btn-primary"
                  >
                    <IconMail />
                    <span>Send email</span>
                  </a>
                )}
                {getSafeUrl(profile.socialLinks?.linkedin) && (
                  <a
                    href={getSafeUrl(profile.socialLinks.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-btn founder-btn-secondary"
                  >
                    <IconLinkedIn />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
