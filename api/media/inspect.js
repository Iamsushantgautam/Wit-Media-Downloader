import http from 'http';
import https from 'https';
import { URL } from 'url';
import dns from 'dns/promises';
import { scanHtmlForMedia, resolveUrl } from '../../src/utils/mediaScanner.js';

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

// Fetch Target Webpage for Inspection with timeout & max size limits
function fetchWebpageHtml(targetUrl, timeoutMs = 8000, maxSizeBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const client = targetUrl.startsWith('https:') ? https : http;
    const req = client.get(
      targetUrl,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const redirectUrl = resolveUrl(res.headers.location, targetUrl);
          if (redirectUrl) {
            return resolve(fetchWebpageHtml(redirectUrl, timeoutMs, maxSizeBytes));
          }
        }

        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`Server returned HTTP status ${res.statusCode}`));
        }

        let body = '';
        let totalSize = 0;

        res.on('data', (chunk) => {
          totalSize += chunk.length;
          if (totalSize > maxSizeBytes) {
            req.destroy();
            return reject(new Error('Page response size exceeded 5MB limit'));
          }
          body += chunk.toString('utf-8');
        });

        res.on('end', () => resolve(body));
      }
    );

    req.on('error', (err) => reject(err));
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      reject(new Error('Target webpage request timed out after 8s'));
    });
  });
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    let bodyData = req.body;
    if (typeof bodyData === 'string') {
      try {
        bodyData = JSON.parse(bodyData);
      } catch {
        bodyData = {};
      }
    }
    const targetUrl = bodyData?.url;

    if (!targetUrl) {
      return res.status(400).json({ success: false, error: 'Missing target URL' });
    }

    const ssrfCheck = await validateSsrfUrl(targetUrl);
    if (!ssrfCheck.valid) {
      return res.status(400).json({ success: false, error: ssrfCheck.reason });
    }

    let html = '';
    try {
      html = await fetchWebpageHtml(targetUrl);
    } catch {
      const scanned = scanHtmlForMedia('', targetUrl);
      return res.status(200).json({
        success: true,
        page: { title: targetUrl, url: targetUrl },
        media: scanned,
      });
    }

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const pageTitle = titleMatch ? titleMatch[1].trim() : targetUrl;
    const mediaList = scanHtmlForMedia(html, targetUrl);

    return res.status(200).json({
      success: true,
      page: { title: pageTitle, url: targetUrl },
      media: mediaList,
      html: html,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}
