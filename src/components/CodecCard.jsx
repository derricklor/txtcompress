import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  RotateCcw,
  Wand2,
} from 'lucide-react';
import { copyToClipboard, pasteFromClipboard } from '../utils/compression';

export function CodecCard({
  id,
  title,
  subtitle,
  inputLabel,
  inputPlaceholder,
  inputValue,
  onInputChange,
  outputLabel,
  outputPlaceholder,
  outputValue,
  primaryLabel,
  onPrimaryAction,
  copyLabel = 'Copy Output',
  onLoadSample,
  onFormatInput,
  onPasteInput,
  onSendToImport,
  onDownloadOutput,
  onClear,
  status,
  metrics,
  isBusy = false,
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(null);
  const [pasteError, setPasteError] = useState(null);
  const inputRef = useRef(null);

  const handleCopy = async () => {
    if (!outputValue) return;
    setCopyError(null);
    setPasteError(null);
    try {
      await copyToClipboard(outputValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : 'Unable to copy.');
    }
  };

  const handlePaste = async () => {
    if (!onPasteInput) return;
    setCopyError(null);
    setPasteError(null);
    try {
      const text = await pasteFromClipboard();
      onPasteInput(text);
    } catch (err) {
      setPasteError(err instanceof Error ? err.message : 'Unable to paste from clipboard.');
      inputRef.current?.focus();
    }
  };

  const handleClear = () => {
    setCopyError(null);
    setPasteError(null);
    onClear();
  };

  return (
    <section
      id={id}
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          disabled={!inputValue && !outputValue && !copyError && !pasteError}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap"
          title="Clear input and output"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      {/* Input Block */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`${id}-input`}
            className="text-xs font-semibold text-slate-700"
          >
            {inputLabel}
          </label>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              {inputValue.length.toLocaleString()} chars
            </span>
            {onFormatInput && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onFormatInput}
                  disabled={!inputValue.trim()}
                  className="inline-flex items-center gap-1 font-medium text-slate-600 transition-colors hover:text-blue-600 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap"
                >
                  <Wand2 className="h-3 w-3" aria-hidden="true" />
                  Prettify
                </button>
              </>
            )}
            {onLoadSample && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="font-medium text-blue-600 transition-colors hover:text-blue-700 whitespace-nowrap"
                >
                  Load sample
                </button>
              </>
            )}
            {onPasteInput && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  Paste
                </button>
              </>
            )}
          </div>
        </div>

        <textarea
          ref={inputRef}
          id={`${id}-input`}
          value={inputValue}
          onChange={(e) => {
            setPasteError(null);
            onInputChange(e.target.value);
          }}
          placeholder={inputPlaceholder}
          spellCheck={false}
          className="h-44 w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-3 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />
      </div>

      {/* Primary Action Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onPrimaryAction}
          disabled={isBusy}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {isBusy ? 'Processing…' : primaryLabel}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!outputValue}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {copyLabel}
            </>
          )}
        </button>

        {onSendToImport && (
          <button
            type="button"
            onClick={onSendToImport}
            disabled={!outputValue}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0"
            title="Copy compressed text directly into the Import panel"
          >
            Test import
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        {onDownloadOutput && (
          <button
            type="button"
            onClick={onDownloadOutput}
            disabled={!outputValue}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0"
            title="Download formatted JSON file"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download .json
          </button>
        )}
      </div>

      {/* Output Block */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`${id}-output`}
            className="text-xs font-semibold text-slate-700"
          >
            {outputLabel}
          </label>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {metrics ?? `${outputValue.length.toLocaleString()} chars`}
          </span>
        </div>

        <textarea
          id={`${id}-output`}
          value={outputValue}
          readOnly
          placeholder={outputPlaceholder}
          spellCheck={false}
          onFocus={(e) => e.currentTarget.select()}
          className="h-44 w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />
      </div>

      {/* Inline Status Feedback */}
      <div className="mt-3 min-h-[1.25rem]">
        {copyError || pasteError ? (
          <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copyError || pasteError}</span>
          </p>
        ) : status ? (
          <p
            className={`flex items-center gap-1.5 text-xs font-medium ${
              status.type === 'error'
                ? 'text-red-600'
                : status.type === 'success'
                  ? 'text-emerald-700'
                  : 'text-slate-600'
            }`}
          >
            {status.type === 'error' ? (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : status.type === 'success' ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : null}
            <span>{status.text}</span>
          </p>
        ) : (
          <p className="text-xs text-slate-400">
            Gzip compression with URL-safe Base64 encoding (runs locally in your browser).
          </p>
        )}
      </div>
    </section>
  );
}
