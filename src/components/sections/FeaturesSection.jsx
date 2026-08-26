import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { FEATURES } from '../../data/mockData';

/**
 * FeaturesSection Component - Video Downloader Plus
 * Key features grid detailing product benefits.
 */
export function FeaturesSection() {
  return (
    <section id="features" className="section-alt">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <Badge variant="brand" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
            POWERFUL CAPABILITIES
          </Badge>
          <h2 className="section-title">Why Choose Video Downloader Plus?</h2>
          <p className="section-subtitle">
            Built from the ground up for speed, quality retention, watermarking removal, and total user privacy.
          </p>
        </div>

        {/* Features 3-column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'var(--space-8)',
          }}
        >
          {FEATURES.map((feature) => (
            <Card key={feature.id} variant="default" padding="lg">
              <div
                style={{
                  fontSize: '32px',
                  marginBottom: 'var(--space-4)',
                  display: 'inline-block',
                }}
              >
                {feature.icon}
              </div>

              <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-3)' }}>
                {feature.title}
              </h3>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: '1.6' }}>
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
