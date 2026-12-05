function assertStreamSupport() {
  if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') {
    throw new Error(
      'This browser does not support the CompressionStream API. Use a modern version of Chrome, Edge, Firefox, or Safari.',
    );
  }
}

export function toBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(str) {
  const cleaned = str.replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('Input is empty.');
  }
  let base64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) {
    base64 += '=';
  }
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    throw new Error('Invalid Base64URL characters in compressed text.');
  }
}

async function gzipCompressString(input) {
  assertStreamSupport();
  const encoder = new TextEncoder();
  const rawBytes = encoder.encode(input);
  const stream = new Blob([rawBytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function gzipDecompressToString(bytes) {
  assertStreamSupport();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Blob([copy.buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}

export async function exportJson(rawJson) {
  if (!rawJson.trim()) {
    throw new Error('Enter valid JSON before compressing.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Syntax error';
    throw new Error(`Invalid JSON: ${detail}`);
  }

  const minified = JSON.stringify(parsed);
  const compressedBytes = await gzipCompressString(minified);
  const encoded = toBase64Url(compressedBytes);
  const rawChars = rawJson.length;
  const minifiedChars = minified.length;
  const encodedChars = encoded.length;
  const savingsPct = rawChars > 0 ? ((rawChars - encodedChars) / rawChars) * 100 : 0;

  return {
    encoded,
    rawChars,
    minifiedChars,
    encodedChars,
    compressedBytes: compressedBytes.length,
    savingsPct,
  };
}

export async function importJson(encodedText, indent = 2) {
  const cleaned = encodedText.replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('Paste a compressed string to decode.');
  }

  let decompressed;
  try {
    const bytes = fromBase64Url(cleaned);
    decompressed = await gzipDecompressToString(bytes);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Corrupted gzip payload';
    throw new Error(`Decompression failed: ${detail}`);
  }

  try {
    const parsed = JSON.parse(decompressed);
    const formatted = JSON.stringify(parsed, null, indent);
    return {
      formatted,
      compressedChars: cleaned.length,
      outputChars: formatted.length,
    };
  } catch {
    throw new Error('Data decompressed, but it is not valid JSON. Try Plain Text Import instead.');
  }
}

export async function exportPlainText(rawText) {
  if (rawText.length === 0) {
    throw new Error('Enter plain text before compressing.');
  }

  const compressedBytes = await gzipCompressString(rawText);
  const encoded = toBase64Url(compressedBytes);
  const rawChars = rawText.length;
  const encodedChars = encoded.length;
  const savingsPct = rawChars > 0 ? ((rawChars - encodedChars) / rawChars) * 100 : 0;

  return {
    encoded,
    rawChars,
    minifiedChars: rawChars,
    encodedChars,
    compressedBytes: compressedBytes.length,
    savingsPct,
  };
}

export async function importPlainText(encodedText) {
  const cleaned = encodedText.replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('Paste a compressed string to decode.');
  }

  try {
    const bytes = fromBase64Url(cleaned);
    const text = await gzipDecompressToString(bytes);
    return {
      text,
      compressedChars: cleaned.length,
      outputChars: text.length,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Corrupted gzip payload';
    throw new Error(`Decode failed: ${detail}`);
  }
}

export async function copyToClipboard(text) {
  if (!text) {
    throw new Error('Nothing to copy yet.');
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback for restricted iframe contexts
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Clipboard access was denied by the browser.');
  }
}

export async function pasteFromClipboard() {
  if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
    throw new Error('Clipboard paste is unavailable here. Click the input box and press Ctrl+V or Cmd+V.');
  }

  let text;
  try {
    text = await navigator.clipboard.readText();
  } catch {
    throw new Error('Clipboard read permission was denied. Click the input box and press Ctrl+V or Cmd+V.');
  }

  if (!text) {
    throw new Error('Clipboard is empty.');
  }

  return text;
}

export const SAMPLE_JSON = JSON.stringify(
  {
    workspace: 'production-eu-west',
    exportedAt: '2026-12-05T14:30:00Z',
    retentionPolicy: { days: 90, archiveTier: 'cold', compress: true },
    services: Array.from({ length: 8 }, (_, idx) => ({
      id: `svc-${idx + 101}`,
      region: idx % 2 === 0 ? 'eu-west-1' : 'us-east-1',
      replicas: 3,
      healthy: true,
      tags: ['api', 'telemetry', 'v2'],
    })),
  },
  null,
  2,
);

export const SAMPLE_TEXT = `Deployment checklist — Release 2026.12.05

1. Verify environment variables and TLS certificates across eu-west-1 and us-east-1.
2. Run schema migrations against staging replica and confirm row counts match baseline.
3. Promote container digest to production canary pool (10% traffic) and monitor error budget.
4. Roll out to 100% traffic once p99 latency stays below 45ms for 15 consecutive minutes.
5. Export post-deploy configuration snapshot and archive release notes for audit trail.`;
