import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { FAQS } from '../../data/mockData';

/**
 * FAQSection Component - Video Downloader Plus
 * Accessible accordion displaying frequently asked questions.
 */
export function FAQSection() {
  const [openId, setOpenId] = useState('faq-1');

  const toggleFaq = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="section">
      <div className="container-narrow">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <Badge variant="brand" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
            GOT QUESTIONS?
          </Badge>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle">
            Everything you need to know about using Video Downloader Plus and extracting high-quality media.
          </p>
        </div>

        {/* Accordion Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <Card key={faq.id} variant="raised" padding="sm" style={{ border: '1px solid var(--color-border-default)' }}>
                <button
                  type="button"
                  id={`faq-btn-${faq.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-ans-${faq.id}`}
                  onClick={() => toggleFaq(faq.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-4) var(--space-6)',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: 'var(--font-size-xl)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>{faq.question}</span>
                  <span style={{ fontSize: 'var(--font-size-2xl)', color: 'var(--color-surface-strong)', fontWeight: 'bold' }}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-ans-${faq.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${faq.id}`}
                    style={{
                      padding: '0 var(--space-6) var(--space-6)',
                      color: 'var(--color-text-secondary)',
                      fontSize: 'var(--font-size-md)',
                      lineHeight: '1.6',
                      borderTop: '1px solid var(--color-border-default)',
                      marginTop: 'var(--space-2)',
                      paddingTop: 'var(--space-4)',
                    }}
                  >
                    {faq.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
