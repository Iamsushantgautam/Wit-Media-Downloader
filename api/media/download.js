import http from 'http';
import https from 'https';
import { URL } from 'url';
import dns from 'dns/promises';
import { sanitizeFilename } from '../../src/utils/mediaScanner.js';

// SSRF Protection: Validate target hostname and IP
async function validateSsrfUrl(targetUrlStr) {
  try {
    const parsed = new URL(targetUrlStr);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, reason: 'Only http:// and https:// URLs are allowed.' };
    }

    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname.endsWith('.local') ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '0.0.0.0'
    ) {
      return { valid: false, reason: 'SSRF Protection: Access to internal addresses is blocked.' };
    }

    try {
      const addresses = await dns.resolve4(hostname);
      for (const ip of addresses) {
        if (
          ip.startsWith('10.') ||
          ip.startsWith('192.168.') ||
          ip.startsWith('169.254.') ||
          ip.startsWith('127.') ||
          ip === '0.0.0.0'
        ) {
          return { valid: false, reason: 'SSRF Protection: Access to private IP ranges is blocked.' };
        }
        const parts = ip.split('.').map(Number);
        if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
          return { valid: false, reason: 'SSRF Protection: Access to private 172.16.0.0/12 range is blocked.' };
        }
      }
    } catch {
      // DNS lookup failed, allow fetcher to handle connection failure safely
    }

    return { valid: true, parsedUrl: parsed };
  } catch {
    return { valid: false, reason: 'Invalid URL input.' };
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const mediaUrl = req.query?.url || req.headers['x-media-url'];

  if (!mediaUrl) {
    return res.status(400).json({ success: false, error: 'Missing required url parameter' });
  }

  const ssrfCheck = await validateSsrfUrl(mediaUrl);
  if (!ssrfCheck.valid) {
    return res.status(400).json({ success: false, error: ssrfCheck.reason });
  }

  return new Promise((resolve) => {
    const upstreamUrl = new URL(mediaUrl);
    const client = upstreamUrl.protocol === 'https:' ? https : http;

    const reqHeaders = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    };

    if (req.headers.range) {
      reqHeaders.range = req.headers.range;
    }

    const proxyReq = client.get(mediaUrl, { headers: reqHeaders }, (upstreamRes) => {
      res.statusCode = upstreamRes.statusCode || 200;
      res.setHeader('Content-Type', upstreamRes.headers['content-type'] || 'application/octet-stream');
      res.setHeader('Accept-Ranges', 'bytes');

      if (upstreamRes.headers['content-length']) {
        res.setHeader('Content-Length', upstreamRes.headers['content-length']);
      }

      if (upstreamRes.headers['content-disposition']) {
        res.setHeader('Content-Disposition', upstreamRes.headers['content-disposition']);
      } else {
        const cleanName = sanitizeFilename(upstreamUrl.pathname.split('/').pop() || 'downloaded_media.mp4');
        res.setHeader('Content-Disposition', `attachment; filename="${cleanName}"`);
      }

      upstreamRes.pipe(res);
      upstreamRes.on('end', () => resolve());
    });

    proxyReq.on('error', (err) => {
      res.status(502).json({ success: false, error: `Upstream media proxy error: ${err.message}` });
      resolve();
    });
  });
}
