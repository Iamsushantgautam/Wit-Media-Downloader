import React, { useEffect, useState } from 'react';
import { fetchFounderData, extractSocialLinks, getSafeUrl } from '../utils/founderApi';
import { SelectDropdown } from '../components/common/SelectDropdown';
import {
  IconGitHub,
  IconLinkedIn,
  IconInstagram,
  IconExternalLink,
} from '../components/founder/FounderIcons';
import '../components/common/LegalPage.css';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'b3b48ffe-9e5e-41c5-b7f6-b4e505acff7e';

const TOPIC_OPTIONS = [
  { value: 'Contact', label: 'General contact' },
  { value: 'Feedback', label: 'Feedback' },
  { value: 'Bug report', label: 'Bug report' },
];

function SocialIcon({ linkKey }) {
  if (linkKey === 'github') return <IconGitHub />;
  if (linkKey === 'linkedin') return <IconLinkedIn />;
  if (linkKey === 'instagram') return <IconInstagram />;
  return <IconExternalLink />;
}

export function ContactPage() {
  const [profile, setProfile] = useState(null);
  const [topic, setTopic] = useState('Contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'sending' | 'success' | 'error'
  const [feedbackMessage, setFeedbackMessage] = useState('');

  useEffect(() => {
    document.title = 'Contact | Wit Media Downloader';
    let active = true;
    fetchFounderData()
      .then((payload) => {
        if (!active) return;
        setProfile(payload?.data?.profile || null);
      })
      .catch(() => {
        if (!active) return;
        setProfile(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setSubmitState('error');
      setFeedbackMessage('Please fill in your name, email address, and message.');
      return;
    }

    setSubmitState('sending');
    setFeedbackMessage('');

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          from_name: 'Wit Media Downloader',
          subject: subject.trim() || `Wit Media Downloader — ${topic}`,
          topic,
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          botcheck,
        }),
      });

      const result = await response.json();

      if (response.ok && result?.success) {
        setSubmitState('success');
        setFeedbackMessage('Thank you. Your message has been sent.');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setTopic('Contact');
      } else {
        setSubmitState('error');
        setFeedbackMessage(result?.message || 'Could not send your message. Please try again.');
      }
    } catch {
      setSubmitState('error');
      setFeedbackMessage('Network error while sending your message. Please try again.');
    }
  };

  const socialLinks = extractSocialLinks(profile);
  const portfolioUrl = getSafeUrl(profile?.websites?.portfolio);

  return (
    <article className="legal-page">
      <div className="contact-layout">
        {/* Left side: Contact information */}
        <div className="contact-info-col">
          <div className="contact-intro">
            <h1 className="legal-title">Contact</h1>
            <p className="legal-updated">
              Send a message, feedback, or bug report for Wit Media Downloader. We respond through the email configured in Web3Forms.
            </p>
          </div>

          {(portfolioUrl || socialLinks.length > 0) && (
            <div className="contact-list">
              {portfolioUrl && (
                <div className="contact-item">
                  <span className="contact-label">Website</span>
                  <a
                    href={portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-value"
                  >
                    {portfolioUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </a>
                </div>
              )}

              {socialLinks.length > 0 && (
                <nav className="contact-socials" aria-label="Social links">
                  {socialLinks.map((item) => (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-link"
                    >
                      <SocialIcon linkKey={item.key} />
                      <span>{item.label}</span>
                    </a>
                  ))}
                </nav>
              )}
            </div>
          )}
        </div>

        {/* Right side: Contact & feedback form */}
        <form
          className="contact-form"
          onSubmit={handleSubmit}
          aria-label="Contact and feedback form"
          noValidate
        >
          <input
            type="checkbox"
            name="botcheck"
            className="contact-honeypot"
            tabIndex={-1}
            autoComplete="off"
            checked={Boolean(botcheck)}
            onChange={(e) => setBotcheck(e.target.checked ? '1' : '')}
            aria-hidden="true"
          />

          <div className="contact-field">
            <label htmlFor="contact-topic" className="contact-field-label">
              Type
            </label>
            <SelectDropdown
              id="contact-topic"
              ariaLabel="Message type"
              value={topic}
              onChange={setTopic}
              options={TOPIC_OPTIONS}
            />
          </div>

          <div className="contact-row">
            <div className="contact-field">
              <label htmlFor="contact-name" className="contact-field-label">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="contact-input"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email" className="contact-field-label">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                className="contact-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-subject" className="contact-field-label">
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              className="contact-input"
              placeholder="Optional subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message" className="contact-field-label">
              Message
            </label>
            <textarea
              id="contact-message"
              className="contact-textarea"
              placeholder="Share your question, feedback, or issue details"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          {submitState === 'success' && (
            <p className="contact-feedback is-success" role="status">
              {feedbackMessage}
            </p>
          )}

          {submitState === 'error' && (
            <p className="contact-feedback is-error" role="alert">
              {feedbackMessage}
            </p>
          )}

          <button
            type="submit"
            className="contact-submit"
            disabled={submitState === 'sending'}
          >
            {submitState === 'sending' ? (
              <>
                <span className="spinner-icon" aria-hidden="true" />
                <span>Sending</span>
              </>
            ) : (
              <span>Send message</span>
            )}
          </button>
        </form>
      </div>
    </article>
  );
}
