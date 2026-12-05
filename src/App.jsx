import { useState } from 'react';
import { CodecCard } from './components/CodecCard';
import { CodeSnippets } from './components/CodeSnippets';
import {
  exportJson,
  exportPlainText,
  importJson,
  importPlainText,
  SAMPLE_JSON,
  SAMPLE_TEXT,
} from './utils/compression';

export default function App() {
  const [jsonIndent, setJsonIndent] = useState(2);

  // JSON Export state
  const [jsonExportIn, setJsonExportIn] = useState('');
  const [jsonExportOut, setJsonExportOut] = useState('');
  const [jsonExportStatus, setJsonExportStatus] = useState(null);
  const [jsonExportMetrics, setJsonExportMetrics] = useState(null);
  const [jsonExportBusy, setJsonExportBusy] = useState(false);

  // JSON Import state
  const [jsonImportIn, setJsonImportIn] = useState('');
  const [jsonImportOut, setJsonImportOut] = useState('');
  const [jsonImportStatus, setJsonImportStatus] = useState(null);
  const [jsonImportMetrics, setJsonImportMetrics] = useState(null);
  const [jsonImportBusy, setJsonImportBusy] = useState(false);

  // Plain Text Export state
  const [textExportIn, setTextExportIn] = useState('');
  const [textExportOut, setTextExportOut] = useState('');
  const [textExportStatus, setTextExportStatus] = useState(null);
  const [textExportMetrics, setTextExportMetrics] = useState(null);
  const [textExportBusy, setTextExportBusy] = useState(false);

  // Plain Text Import state
  const [textImportIn, setTextImportIn] = useState('');
  const [textImportOut, setTextImportOut] = useState('');
  const [textImportStatus, setTextImportStatus] = useState(null);
  const [textImportMetrics, setTextImportMetrics] = useState(null);
  const [textImportBusy, setTextImportBusy] = useState(false);

  const handleJsonExport = async () => {
    setJsonExportBusy(true);
    try {
      const res = await exportJson(jsonExportIn);
      setJsonExportOut(res.encoded);
      const changeLabel =
        res.savingsPct >= 0
          ? `${res.savingsPct.toFixed(1)}% smaller`
          : `${Math.abs(res.savingsPct).toFixed(1)}% larger (short payload overhead)`;
      setJsonExportMetrics(
        `${res.rawChars.toLocaleString()} → ${res.encodedChars.toLocaleString()} chars · ${changeLabel}`,
      );
      setJsonExportStatus({
        type: 'success',
        text: `Compressed ${res.minifiedChars.toLocaleString()} minified JSON chars into ${res.encodedChars.toLocaleString()} copy-paste chars.`,
      });
    } catch (err) {
      setJsonExportStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'JSON compression failed.',
      });
    } finally {
      setJsonExportBusy(false);
    }
  };

  const handleJsonPrettify = () => {
    try {
      const parsed = JSON.parse(jsonExportIn);
      setJsonExportIn(JSON.stringify(parsed, null, jsonIndent));
      setJsonExportStatus({
        type: 'info',
        text: `Formatted JSON with ${jsonIndent}-space indentation.`,
      });
    } catch (err) {
      setJsonExportStatus({
        type: 'error',
        text: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.',
      });
    }
  };

  const handleJsonImport = async (overrideInput, indentOverride) => {
    const source = overrideInput ?? jsonImportIn;
    const indent = indentOverride ?? jsonIndent;
    setJsonImportBusy(true);
    try {
      const res = await importJson(source, indent);
      setJsonImportOut(res.formatted);
      setJsonImportMetrics(
        `${res.compressedChars.toLocaleString()} compressed → ${res.outputChars.toLocaleString()} JSON chars`,
      );
      setJsonImportStatus({
        type: 'success',
        text: `Decoded into readable JSON (${indent}-space indent).`,
      });
    } catch (err) {
      setJsonImportStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'JSON decode failed.',
      });
    } finally {
      setJsonImportBusy(false);
    }
  };

  const handleIndentChange = (nextIndent) => {
    setJsonIndent(nextIndent);
    if (jsonImportOut) {
      try {
        const parsed = JSON.parse(jsonImportOut);
        const reformatted = JSON.stringify(parsed, null, nextIndent);
        setJsonImportOut(reformatted);
        setJsonImportMetrics(
          `${jsonImportIn.replace(/\s+/g, '').length.toLocaleString()} compressed → ${reformatted.length.toLocaleString()} JSON chars`,
        );
        setJsonImportStatus({
          type: 'info',
          text: `Reformatted output with ${nextIndent}-space indentation.`,
        });
      } catch {
        // Ignore if output wasn't valid JSON
      }
    }
  };

  const handleTextExport = async () => {
    setTextExportBusy(true);
    try {
      const res = await exportPlainText(textExportIn);
      setTextExportOut(res.encoded);
      const changeLabel =
        res.savingsPct >= 0
          ? `${res.savingsPct.toFixed(1)}% smaller`
          : `${Math.abs(res.savingsPct).toFixed(1)}% larger (short text overhead)`;
      setTextExportMetrics(
        `${res.rawChars.toLocaleString()} → ${res.encodedChars.toLocaleString()} chars · ${changeLabel}`,
      );
      setTextExportStatus({
        type: 'success',
        text: `Compressed ${res.rawChars.toLocaleString()} text chars into ${res.encodedChars.toLocaleString()} copy-paste chars.`,
      });
    } catch (err) {
      setTextExportStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Text compression failed.',
      });
    } finally {
      setTextExportBusy(false);
    }
  };

  const handleTextImport = async (overrideInput) => {
    const source = overrideInput ?? textImportIn;
    setTextImportBusy(true);
    try {
      const res = await importPlainText(source);
      setTextImportOut(res.text);
      setTextImportMetrics(
        `${res.compressedChars.toLocaleString()} compressed → ${res.outputChars.toLocaleString()} text chars`,
      );
      setTextImportStatus({
        type: 'success',
        text: 'Decoded into readable plain text.',
      });
    } catch (err) {
      setTextImportStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Text decode failed.',
      });
    } finally {
      setTextImportBusy(false);
    }
  };

  const handleDownloadJson = () => {
    if (!jsonImportOut) return;
    const blob = new Blob([jsonImportOut], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'decoded-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadAllSamples = async () => {
    setJsonExportIn(SAMPLE_JSON);
    setTextExportIn(SAMPLE_TEXT);

    try {
      const jsonRes = await exportJson(SAMPLE_JSON);
      setJsonExportOut(jsonRes.encoded);
      setJsonExportMetrics(
        `${jsonRes.rawChars.toLocaleString()} → ${jsonRes.encodedChars.toLocaleString()} chars · ${jsonRes.savingsPct.toFixed(1)}% smaller`,
      );
      setJsonExportStatus({
        type: 'success',
        text: 'Sample JSON loaded and compressed.',
      });
      setJsonImportIn(jsonRes.encoded);
      await handleJsonImport(jsonRes.encoded, jsonIndent);

      const textRes = await exportPlainText(SAMPLE_TEXT);
      setTextExportOut(textRes.encoded);
      setTextExportMetrics(
        `${textRes.rawChars.toLocaleString()} → ${textRes.encodedChars.toLocaleString()} chars · ${textRes.savingsPct.toFixed(1)}% smaller`,
      );
      setTextExportStatus({
        type: 'success',
        text: 'Sample plain text loaded and compressed.',
      });
      setTextImportIn(textRes.encoded);
      await handleTextImport(textRes.encoded);
    } catch {
      // Errors handled inside individual state if browser lacks CompressionStream
    }
  };

  const handleClearAll = () => {
    setJsonExportIn('');
    setJsonExportOut('');
    setJsonExportStatus(null);
    setJsonExportMetrics(null);

    setJsonImportIn('');
    setJsonImportOut('');
    setJsonImportStatus(null);
    setJsonImportMetrics(null);

    setTextExportIn('');
    setTextExportOut('');
    setTextExportStatus(null);
    setTextExportMetrics(null);

    setTextImportIn('');
    setTextImportOut('');
    setTextImportStatus(null);
    setTextImportMetrics(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            txtCompress
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#json-codec"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              JSON Codec
            </a>
            <a
              href="#text-codec"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Plain Text
            </a>
            <a
              href="#snippets"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              CLI Snippets
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleLoadAllSamples}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              Load Samples
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1200px] px-6 py-10">
        {/* Workspace Header & Toolbar */}
        <div className="flex flex-col gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              JSON &amp; Plain Text Compression
            </h1>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Minify and gzip JSON or plain text into a single URL-safe copy-paste string, then
              decode pasted strings back into readable output.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                JSON Indent
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => handleIndentChange(2)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${jsonIndent === 2
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  2 spaces
                </button>
                <button
                  type="button"
                  onClick={() => handleIndentChange(4)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${jsonIndent === 4
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  4 spaces
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Row 1: JSON Export & Import (2 columns) */}
        <div
          id="json-codec"
          className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch"
        >
          <CodecCard
            id="json-export"
            title="JSON Export"
            subtitle="Minify valid JSON, compress with gzip, and encode as a copy-paste token."
            inputLabel="Readable JSON Input"
            inputPlaceholder='{"user": "alice", "roles": ["admin", "editor"], "active": true}'
            inputValue={jsonExportIn}
            onInputChange={(val) => {
              setJsonExportIn(val);
              if (jsonExportStatus?.type === 'error') setJsonExportStatus(null);
            }}
            outputLabel="Compressed Copy-Paste Text"
            outputPlaceholder="Compressed URL-safe Base64 token will appear here..."
            outputValue={jsonExportOut}
            primaryLabel="Compress & Export"
            onPrimaryAction={handleJsonExport}
            copyLabel="Copy Output"
            onLoadSample={() => {
              setJsonExportIn(SAMPLE_JSON);
              setJsonExportStatus({ type: 'info', text: 'Sample JSON loaded.' });
            }}
            onFormatInput={handleJsonPrettify}
            onSendToImport={() => {
              if (!jsonExportOut) return;
              setJsonImportIn(jsonExportOut);
              void handleJsonImport(jsonExportOut, jsonIndent);
            }}
            onClear={() => {
              setJsonExportIn('');
              setJsonExportOut('');
              setJsonExportStatus(null);
              setJsonExportMetrics(null);
            }}
            status={jsonExportStatus}
            metrics={jsonExportMetrics}
            isBusy={jsonExportBusy}
          />

          <CodecCard
            id="json-import"
            title="JSON Import"
            subtitle="Paste a compressed token to decompress and format it into readable JSON."
            inputLabel="Paste Compressed Text"
            inputPlaceholder="Paste compressed Base64URL string here..."
            inputValue={jsonImportIn}
            onInputChange={(val) => {
              setJsonImportIn(val);
              if (jsonImportStatus?.type === 'error') setJsonImportStatus(null);
            }}
            outputLabel="Readable JSON Output"
            outputPlaceholder="Formatted JSON output will appear here..."
            outputValue={jsonImportOut}
            primaryLabel="Decode & Import"
            onPrimaryAction={() => handleJsonImport()}
            copyLabel="Copy JSON"
            onPasteInput={(text) => {
              setJsonImportIn(text);
              setJsonImportStatus({
                type: 'info',
                text: `Pasted ${text.length.toLocaleString()} chars from clipboard.`,
              });
            }}
            onDownloadOutput={handleDownloadJson}
            onClear={() => {
              setJsonImportIn('');
              setJsonImportOut('');
              setJsonImportStatus(null);
              setJsonImportMetrics(null);
            }}
            status={jsonImportStatus}
            metrics={jsonImportMetrics}
            isBusy={jsonImportBusy}
          />
        </div>

        {/* Row 2: Plain Text Export & Import (2 columns) */}
        <div
          id="text-codec"
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch"
        >
          <CodecCard
            id="text-export"
            title="Plain Text Export"
            subtitle="Compress notes, logs, or multi-line plain text into a single copy-paste token."
            inputLabel="Plain Text Input"
            inputPlaceholder="Enter any plain text, logs, or markdown to compress..."
            inputValue={textExportIn}
            onInputChange={(val) => {
              setTextExportIn(val);
              if (textExportStatus?.type === 'error') setTextExportStatus(null);
            }}
            outputLabel="Compressed Copy-Paste Text"
            outputPlaceholder="Compressed URL-safe Base64 token will appear here..."
            outputValue={textExportOut}
            primaryLabel="Compress Text"
            onPrimaryAction={handleTextExport}
            copyLabel="Copy Output"
            onLoadSample={() => {
              setTextExportIn(SAMPLE_TEXT);
              setTextExportStatus({ type: 'info', text: 'Sample plain text loaded.' });
            }}
            onSendToImport={() => {
              if (!textExportOut) return;
              setTextImportIn(textExportOut);
              void handleTextImport(textExportOut);
            }}
            onClear={() => {
              setTextExportIn('');
              setTextExportOut('');
              setTextExportStatus(null);
              setTextExportMetrics(null);
            }}
            status={textExportStatus}
            metrics={textExportMetrics}
            isBusy={textExportBusy}
          />

          <CodecCard
            id="text-import"
            title="Plain Text Import"
            subtitle="Paste a compressed token to restore the original UTF-8 plain text."
            inputLabel="Paste Compressed Text"
            inputPlaceholder="Paste compressed Base64URL string here..."
            inputValue={textImportIn}
            onInputChange={(val) => {
              setTextImportIn(val);
              if (textImportStatus?.type === 'error') setTextImportStatus(null);
            }}
            outputLabel="Readable Text Output"
            outputPlaceholder="Decoded plain text will appear here..."
            outputValue={textImportOut}
            primaryLabel="Decode Text"
            onPrimaryAction={() => handleTextImport()}
            copyLabel="Copy Text"
            onPasteInput={(text) => {
              setTextImportIn(text);
              setTextImportStatus({
                type: 'info',
                text: `Pasted ${text.length.toLocaleString()} chars from clipboard.`,
              });
            }}
            onClear={() => {
              setTextImportIn('');
              setTextImportOut('');
              setTextImportStatus(null);
              setTextImportMetrics(null);
            }}
            status={textImportStatus}
            metrics={textImportMetrics}
            isBusy={textImportBusy}
          />
        </div>

        {/* Compatible Snippets */}
        <CodeSnippets />

        <footer className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>
              CodecPad · Client-side Gzip + unpadded Base64URL encoding
            </span>
            <span>
              No data leaves your browser
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
