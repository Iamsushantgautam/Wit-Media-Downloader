/**
 * Wit Media Downloader - Production Node.js Backend API Server
 * Provides SSRF-protected webpage inspection (/api/media/inspect)
 * and HTTP streaming download proxy (/api/media/download)
 */

import http from 'http';
import https from 'https';
import { URL } from 'url';
import dns from 'dns/promises';
import { scanHtmlForMedia, resolveUrl, sanitizeFilename } from './src/utils/mediaScanner.js';

const PORT = 3001;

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

    // Resolve DNS & check IP range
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
        // Handle Redirects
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

// Create HTTP Server
const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host}`);

  // Endpoint 1: POST /api/media/inspect
  if (reqUrl.pathname === '/api/media/inspect' && req.method === 'POST') {
    let bodyText = '';
    req.on('data', (chunk) => (bodyText += chunk));
    req.on('end', async () => {
      try {
        const payload = JSON.parse(bodyText || '{}');
        const targetUrl = payload.url;

        const ssrfCheck = await validateSsrfUrl(targetUrl);
        if (!ssrfCheck.valid) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(
            JSON.stringify({
              success: false,
              error: ssrfCheck.reason,
            })
          );
        }

        // Fetch HTML & Scan
        let html = '';
        try {
          html = await fetchWebpageHtml(targetUrl);
        } catch (fetchErr) {
          // Fallback to media Scanner directly on target URL if direct media file
          const scanned = scanHtmlForMedia('', targetUrl);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(
            JSON.stringify({
              success: true,
              page: { title: targetUrl, url: targetUrl },
              media: scanned,
            })
          );
        }

        // Extract Page Title
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const pageTitle = titleMatch ? titleMatch[1].trim() : targetUrl;

        // Run Scanner
        const mediaList = scanHtmlForMedia(html, targetUrl);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: true,
            page: { title: pageTitle, url: targetUrl },
            media: mediaList,
            html: html,
          })
        );
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  // Endpoint 2: GET/POST /api/media/download Proxy Stream
  if (reqUrl.pathname === '/api/media/download') {
    const mediaUrl = reqUrl.searchParams.get('url') || req.headers['x-media-url'];

    if (!mediaUrl) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, error: 'Missing required url parameter' }));
    }

    const ssrfCheck = await validateSsrfUrl(mediaUrl);
    if (!ssrfCheck.valid) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, error: ssrfCheck.reason }));
    }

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
      const responseHeaders = {
        'Content-Type': upstreamRes.headers['content-type'] || 'application/octet-stream',
        'Accept-Ranges': 'bytes',
      };

      if (upstreamRes.headers['content-length']) {
        responseHeaders['Content-Length'] = upstreamRes.headers['content-length'];
      }

      if (upstreamRes.headers['content-disposition']) {
        responseHeaders['Content-Disposition'] = upstreamRes.headers['content-disposition'];
      } else {
        const cleanName = sanitizeFilename(upstreamUrl.pathname.split('/').pop() || 'downloaded_media.mp4');
        responseHeaders['Content-Disposition'] = `attachment; filename="${cleanName}"`;
      }

      res.writeHead(upstreamRes.statusCode || 200, responseHeaders);
      upstreamRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: `Upstream media proxy error: ${err.message}` }));
    });

    return;
  }

  // Fallback 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ success: false, error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(` Wit Media Downloader Backend API running at http://localhost:${PORT}`);
  console.log(` - Inspection Endpoint: POST http://localhost:${PORT}/api/media/inspect`);
  console.log(` - Stream Proxy Endpoint: GET http://localhost:${PORT}/api/media/download?url=...`);
});
