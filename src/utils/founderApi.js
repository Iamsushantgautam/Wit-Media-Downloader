export const FOUNDER_API_URL = 'https://sushant-profile-hub.vercel.app/api/custom/founder-page';

let cachedPayload = null;
let inflightRequest = null;

export function getSafeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

export function extractSocialLinks(profile) {
  const links = [];
  const social = profile?.socialLinks;
  if (!social) return links;

  const github = getSafeUrl(social.github);
  const linkedin = getSafeUrl(social.linkedin);
  const instagram = getSafeUrl(social.instagram);

  if (github) links.push({ key: 'github', label: 'GitHub', url: github });
  if (linkedin) links.push({ key: 'linkedin', label: 'LinkedIn', url: linkedin });
  if (instagram) links.push({ key: 'instagram', label: 'Instagram', url: instagram });

  if (Array.isArray(social.additional)) {
    social.additional.forEach((entry, idx) => {
      const url = getSafeUrl(typeof entry === 'string' ? entry : entry?.url || entry?.href);
      if (url) {
        const label =
          typeof entry === 'object' && (entry.label || entry.name)
            ? entry.label || entry.name
            : `Link ${idx + 1}`;
        links.push({ key: `additional-${idx}`, label, url });
      }
    });
  }

  return links;
}

export function fetchFounderData({ forceRefresh = false } = {}) {
  if (!forceRefresh && cachedPayload) {
    return Promise.resolve(cachedPayload);
  }

  if (!forceRefresh && inflightRequest) {
    return inflightRequest;
  }

  const request = fetch(FOUNDER_API_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const json = await response.json();
      if (!json?.ok || !json?.data?.profile) {
        throw new Error('Unexpected response format from founder profile API');
      }
      cachedPayload = json;
      return json;
    })
    .finally(() => {
      if (inflightRequest === request) {
        inflightRequest = null;
      }
    });

  inflightRequest = request;
  return request;
}
