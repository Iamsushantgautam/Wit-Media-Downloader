import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { ZipDownloadButton } from '../common/ZipDownloadButton';
import { HOW_IT_WORKS_STEPS } from '../../data/mockData';

/**
 * HowItWorksSection Component - Video Downloader Plus
 * 3-step structured guide detailing the download workflow.
 */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <Badge variant="brand" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
            SIMPLE 3-STEP PROCESS
          </Badge>
          <h2 className="section-title">How To Download Media</h2>
          <p className="section-subtitle">
            Downloading your favorite videos seamlessly, and requires zero technical skills.
          </p>
        </div>

        {/* Steps Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'var(--space-8)',
            marginBottom: 'var(--space-12)',
          }}
        >
          {HOW_IT_WORKS_STEPS.map((item) => (
            <Card key={item.step} variant="raised" padding="lg">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '48px',
                  height: '48px',
                  backgroundColor: 'var(--color-surface-strong)',
                  color: '#ffffff',
                  fontWeight: 'var(--font-weight-bold)',
                  fontSize: 'var(--font-size-xl)',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: 'var(--space-6)',
                }}
              >
                {item.step}
              </div>

              <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-3)' }}>
                {item.title}
              </h3>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: '1.6' }}>
                {item.description}
              </p>
            </Card>
          ))}
        </div>

        {/* Action Button */}
        <div style={{ textAlign: 'center' }}>
          <ZipDownloadButton size="lg">
            Download Chrome Extension ZIP
          </ZipDownloadButton>
        </div>
      </div>
    </section>
  );
}
