import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../utils/compression';

const NODE_SNIPPET = `import { gzipSync, gunzipSync } from 'node:zlib';

export function exportJson(data) {
  const minified = JSON.stringify(typeof data === 'string' ? JSON.parse(data) : data);
  return gzipSync(Buffer.from(minified, 'utf8')).toString('base64url');
}

export function importJson(text, indent = 2) {
  const buf = Buffer.from(text.replace(/\\s+/g, ''), 'base64url');
  const jsonStr = gunzipSync(buf).toString('utf8');
  return JSON.stringify(JSON.parse(jsonStr), null, indent);
}

export function exportText(text) {
  return gzipSync(Buffer.from(text, 'utf8')).toString('base64url');
}

export function importText(text) {
  const buf = Buffer.from(text.replace(/\\s+/g, ''), 'base64url');
  return gunzipSync(buf).toString('utf8');
}`;

const PYTHON_SNIPPET = `import base64
import gzip
import json

def export_json(data) -> str:
    if isinstance(data, str):
        data = json.loads(data)
    minified = json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return base64.urlsafe_b64encode(gzip.compress(minified)).decode("ascii").rstrip("=")

def import_json(text: str, indent: int = 2) -> str:
    cleaned = "".join(text.split())
    padding = "=" * (-len(cleaned) % 4)
    raw = gzip.decompress(base64.urlsafe_b64decode(cleaned + padding)).decode("utf-8")
    return json.dumps(json.loads(raw), indent=indent, ensure_ascii=False)

def export_text(text: str) -> str:
    return base64.urlsafe_b64encode(gzip.compress(text.encode("utf-8"))).decode("ascii").rstrip("=")

def import_text(text: str) -> str:
    cleaned = "".join(text.split())
    padding = "=" * (-len(cleaned) % 4)
    return gzip.decompress(base64.urlsafe_b64decode(cleaned + padding)).decode("utf-8")`;

export function CodeSnippets() {
  const [activeTab, setActiveTab] = useState('node');
  const [copied, setCopied] = useState(false);

  const code = activeTab === 'node' ? NODE_SNIPPET : PYTHON_SNIPPET;

  const handleCopy = async () => {
    try {
      await copyToClipboard(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore if clipboard blocked
    }
  };

  return (
    <section
      id="snippets"
      className="mt-10 rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Compatible Backend Snippets
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Encode or decode the exact same gzip + Base64URL format in Node.js or Python scripts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="tablist"
            aria-label="Language runtime"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'node'}
              onClick={() => setActiveTab('node')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'node'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Node.js
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'python'}
              onClick={() => setActiveTab('python')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'python'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Python
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Copy snippet
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
        <code>{code}</code>
      </pre>
    </section>
  );
}
