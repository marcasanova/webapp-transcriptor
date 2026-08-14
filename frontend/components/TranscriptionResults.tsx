"use client";

import { useMemo, useState } from "react";

type TranscriptionResultsProps = {
  text: string;
  folder?: string;
  filename?: string;
};

export function TranscriptionResults({
  text,
  folder,
  filename,
}: TranscriptionResultsProps) {
  const [copied, setCopied] = useState(false);
  const savedPath =
    folder && filename ? `outputs/${folder}/${filename}` : null;

  const stats = useMemo(() => {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { chars, words };
  }, [text]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="result" aria-live="polite">
      <div className="result-header">
        <div className="result-heading">
          <h2 className="result-title">Transcripción</h2>
          <p className="result-stats">
            {stats.words} palabras · {stats.chars} caracteres
          </p>
        </div>
        <div className="result-actions">
          {savedPath && (
            <p className="saved-badge" title={savedPath}>
              {savedPath}
            </p>
          )}
          <button type="button" className="copy-button" onClick={() => void handleCopy()}>
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>
      <pre className="result-text">{text}</pre>
    </section>
  );
}
