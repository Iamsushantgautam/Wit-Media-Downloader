import React from 'react';

/**
 * Clean Vector SVG Icons for Platforms & Actions
 */

export function PinterestIcon({ size = 28, color = '#E60023' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345c-.091.379-.293 1.194-.333 1.361-.053.225-.173.271-.399.165-1.487-.69-2.417-2.859-2.417-4.601 0-3.746 2.722-7.185 7.848-7.185 4.12 0 7.324 2.936 7.324 6.861 0 4.094-2.581 7.389-6.163 7.389-1.203 0-2.334-.625-2.722-1.363l-.74 2.819c-.268 1.032-.99 2.327-1.474 3.109A11.97 11.97 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"
        fill={color}
      />
    </svg>
  );
}

export function DailymotionIcon({ size = 28, color = '#0066DC' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill={color} />
      <path
        d="M7 6.5h4c2.8 0 4.5 1.8 4.5 4.5s-1.7 4.5-4.5 4.5H7V6.5zm3.2 6.6h.6c1.3 0 2-.8 2-2.1s-.7-2.1-2-2.1h-.6v4.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function M3u8Icon({ size = 28, color = '#3867FF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill={color} />
      <path
        d="M7 6v12M17 6v12M7 10h10M7 14h10"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M4 8h3M17 8h3M4 12h3M17 12h3M4 16h3M17 16h3" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="11,9.5 15,12 11,14.5" fill="#FFFFFF" />
    </svg>
  );
}

export function BoltIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" />
    </svg>
  );
}

export function CheckIcon({ size = 16, color = '#16a34a' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function PlayIcon({ size = 20, color = '#ffffff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
      <polygon points="6,4 20,12 6,20" />
    </svg>
  );
}

export function EyeIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
