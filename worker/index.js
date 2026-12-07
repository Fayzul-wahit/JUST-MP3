const ALLOWED_ORIGINS = new Set([
  'https://fayzul-wahit.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
]);

const CATALOGUE = {
  'aaluma-doluma': {
    title: 'Aaluma Doluma',
    artist: 'Anirudh Ravichander, Badshah',
    album: 'Vedalam',
    objectKey: 'Aaluma-Doluma.mp3',
  },
  'arasan-theme': {
    title: 'Arasan Theme',
    artist: 'Anirudh Ravichander',
    album: 'Arasan',
    objectKey: 'Arasan-Theme-MassTamilan.dev.mp3',
  },
  'ethana-saami': {
    title: 'Ethana Saami',
    artist: 'G. V. Prakash Kumar, Pushpavanam Kuppusamy',
    album: 'Idli Kadai',
    objectKey: 'Ethana Saami.mp3',
  },
  'god-mode': {
    title: 'God Mode',
    artist: 'Sai Abhyankkar, Gana Muthu',
    album: 'Karuppu',
    objectKey: 'God-Mode-MassTamilan.dev.mp3',
  },
  jigar: {
    title: 'Jigar',
    artist: 'Pradeep Kumar',
    album: 'Jigarthanda',
    objectKey: 'Jigar.mp3',
  },
  'ka-ka-ka-po': {
    title: 'Ka Ka Ka Po',
    artist: 'Santhosh Narayanan, Ananthu & Meenakshi',
    album: 'Kadhalum Kadanthu Pogum',
    objectKey: 'Ka-Ka-Ka-Po.mp3',
  },
  kannukulla: {
    title: 'Kannukulla',
    artist: 'Sai Abhyankkar, Jonita Gandhi',
    album: 'Dude',
    objectKey: 'Kannukulla.mp3',
  },
  'nallaru-po': {
    title: 'Nallaru Po',
    artist: 'Sai Abhyankkar, Tippu, Mohit Chauhan',
    album: 'Dude',
    objectKey: 'Nallaru Po.mp3',
  },
  'para-para': {
    title: 'Para Para',
    artist: 'G. V. Prakash Kumar',
    album: 'Neerparavai',
    objectKey: 'Para-Para.mp3',
  },
  powerhouse: {
    title: 'Powerhouse',
    artist: 'Anirudh Ravichander, Arivu',
    album: 'Coolie',
    objectKey: 'Powerhouse.mp3',
  },
  'the-one': {
    title: 'The One',
    artist: 'Sid Sriram, Santhosh Narayanan, SVDP',
    album: 'Retro',
    objectKey: 'The One.mp3',
  },
};

const EMPTY_PAYLOAD_HASH =
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

const encoder = new TextEncoder();

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return toHex(digest);
}

async function hmacSha256(keyBytes, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return crypto.subtle.sign('HMAC', key, encoder.encode(message));
}

async function getSigningKey(secretKey, dateStamp, region, service) {
  const kDate = await hmacSha256(encoder.encode(`AWS4${secretKey}`), dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  return hmacSha256(kService, 'aws4_request');
}

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin');
  const headers = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range, Content-Type',
    'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length',
  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }

  return headers;
}

function jsonResponse(body, status, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

function encodeS3Key(key) {
  return key
    .split('/')
    .map((segment) =>
      encodeURIComponent(segment)
        .replace(/'/g, '%27')
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29')
    )
    .join('/');
}

async function signB2Request({
  method,
  endpoint,
  bucket,
  objectKey,
  region,
  keyId,
  appKey,
  rangeHeader,
}) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const service = 's3';

  const encodedKey = encodeS3Key(objectKey);
  const canonicalUri = `/${bucket}/${encodedKey}`;

  const cleanRange = rangeHeader ? rangeHeader.trim() : '';
  const hasRange = Boolean(cleanRange);

  const signedHeaders = hasRange
    ? 'host;range;x-amz-content-sha256;x-amz-date'
    : 'host;x-amz-content-sha256;x-amz-date';

  const canonicalHeaders = hasRange
    ? `host:${endpoint}\nrange:${cleanRange}\nx-amz-content-sha256:${EMPTY_PAYLOAD_HASH}\nx-amz-date:${amzDate}\n`
    : `host:${endpoint}\nx-amz-content-sha256:${EMPTY_PAYLOAD_HASH}\nx-amz-date:${amzDate}\n`;

  const canonicalRequest = [
    method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    EMPTY_PAYLOAD_HASH,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join('\n');

  const signingKey = await getSigningKey(appKey, dateStamp, region, service);
  const signature = toHex(await hmacSha256(signingKey, stringToSign));

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${keyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const requestHeaders = {
    Host: endpoint,
    'x-amz-content-sha256': EMPTY_PAYLOAD_HASH,
    'x-amz-date': amzDate,
    Authorization: authorization,
  };

  if (hasRange) {
    requestHeaders.Range = cleanRange;
  }

  return {
    url: `https://${endpoint}${canonicalUri}`,
    headers: requestHeaders,
  };
}

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonResponse({ error: 'Method not allowed' }, 405, corsHeaders);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/songs') {
      const songs = Object.entries(CATALOGUE).map(([id, meta]) => ({
        id,
        title: meta.title,
        artist: meta.artist,
        album: meta.album,
      }));
      return jsonResponse(songs, 200, corsHeaders);
    }

    if (path === '/api/test') {
      if (!env.B2_KEY_ID || !env.B2_APP_KEY) {
        return jsonResponse(
          { status: 'error', code: 500, message: 'Missing B2_KEY_ID or B2_APP_KEY secret' },
          500,
          corsHeaders
        );
      }

      const bucket = env.B2_BUCKET || 'just-mp3-audio';
      const endpoint = env.B2_ENDPOINT || 's3.us-east-005.backblazeb2.com';
      const region = env.B2_REGION || 'us-east-005';

      try {
        const signed = await signB2Request({
          method: 'GET',
          endpoint,
          bucket,
          objectKey: 'Aaluma-Doluma.mp3',
          region,
          keyId: env.B2_KEY_ID,
          appKey: env.B2_APP_KEY,
          rangeHeader: 'bytes=0-999',
        });

        const b2Response = await fetch(signed.url, {
          method: 'GET',
          headers: signed.headers,
        });

        if (!b2Response.ok && b2Response.status !== 206) {
          const errorText = await b2Response.text();
          console.error('B2 test error:', b2Response.status, errorText);
          return jsonResponse(
            { status: 'error', code: b2Response.status, message: errorText },
            502,
            corsHeaders
          );
        }

        const buffer = await b2Response.arrayBuffer();
        return jsonResponse({ status: 'ok', bytes: buffer.byteLength }, 200, corsHeaders);
      } catch (err) {
        return jsonResponse(
          { status: 'error', code: 502, message: err?.message || 'Fetch failed' },
          502,
          corsHeaders
        );
      }
    }

    if (path.startsWith('/api/stream/')) {
      const trackId = decodeURIComponent(path.slice('/api/stream/'.length));
      const track = CATALOGUE[trackId];

      if (!track) {
        return jsonResponse({ error: 'Track not found' }, 404, corsHeaders);
      }

      if (!env.B2_KEY_ID || !env.B2_APP_KEY) {
        return jsonResponse({ error: 'Storage error' }, 502, corsHeaders);
      }

      const bucket = env.B2_BUCKET || 'just-mp3-audio';
      const endpoint = env.B2_ENDPOINT || 's3.us-east-005.backblazeb2.com';
      const region = env.B2_REGION || 'us-east-005';
      const rangeHeader = request.headers.get('Range');

      try {
        const signed = await signB2Request({
          method: request.method,
          endpoint,
          bucket,
          objectKey: track.objectKey,
          region,
          keyId: env.B2_KEY_ID,
          appKey: env.B2_APP_KEY,
          rangeHeader,
        });

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        let b2Response;
        try {
          b2Response = await fetch(signed.url, {
            method: request.method,
            headers: signed.headers,
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }

        if (!b2Response.ok && b2Response.status !== 206) {
          const errorText = await b2Response.text();
          console.error('B2 fetch failed:', b2Response.status, errorText);
          return jsonResponse({ error: 'Storage error' }, 502, corsHeaders);
        }

        const responseHeaders = new Headers(corsHeaders);
        responseHeaders.set('Content-Type', 'audio/mpeg');
        responseHeaders.set('Accept-Ranges', 'bytes');
        responseHeaders.set('Cache-Control', 'private, max-age=3600');

        const contentRange = b2Response.headers.get('Content-Range');
        if (contentRange) {
          responseHeaders.set('Content-Range', contentRange);
        }

        const contentLength = b2Response.headers.get('Content-Length');
        if (contentLength) {
          responseHeaders.set('Content-Length', contentLength);
        }

        return new Response(request.method === 'HEAD' ? null : b2Response.body, {
          status: b2Response.status,
          headers: responseHeaders,
        });
      } catch (err) {
        console.error('B2 fetch exception:', err?.message || err);
        return jsonResponse({ error: 'Storage error' }, 502, corsHeaders);
      }
    }

    return jsonResponse({ error: 'Not found' }, 404, corsHeaders);
  },
};
