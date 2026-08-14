"use client";

import { useMemo } from "react";
import type { FolderInfo } from "@/lib/api";

type TranscribeFormProps = {
  url: string;
  folders: FolderInfo[];
  selectedFolder: string;
  disabled: boolean;
  onUrlChange: (value: string) => void;
  onFolderChange: (folder: string) => void;
  onSubmit: () => void;
};

function looksLikeInstagram(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return (
      host === "instagram.com" ||
      host === "www.instagram.com" ||
      host === "instagr.am" ||
      host.endsWith(".instagram.com")
    );
  } catch {
    return false;
  }
}

export function TranscribeForm({
  url,
  folders,
  selectedFolder,
  disabled,
  onUrlChange,
  onFolderChange,
  onSubmit,
}: TranscribeFormProps) {
  const canSubmit = Boolean(url.trim() && selectedFolder && !disabled);
  const instagramOk = useMemo(() => looksLikeInstagram(url), [url]);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) onUrlChange(text.trim());
    } catch {
      // Browser may block clipboard; user can paste manually
    }
  }

  return (
    <div className="compose-card">
      <div className="compose-card-header">
        <h2 className="compose-title">Nueva transcripción</h2>
        <p className="compose-subtitle">
          Pega un Reel público y guárdalo en tu biblioteca local.
        </p>
      </div>

      <form
        className="compose-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="url-field">
          <label className="sr-only" htmlFor="reel-url">
            URL del Reel de Instagram
          </label>
          <input
            id="reel-url"
            type="url"
            name="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://www.instagram.com/reel/..."
            value={url}
            disabled={disabled}
            onChange={(event) => onUrlChange(event.target.value)}
            className={`transcribe-input ${!instagramOk ? "is-warn" : ""}`}
          />
          <div className="url-actions">
            <button
              type="button"
              className="ghost-button"
              disabled={disabled}
              onClick={() => void handlePaste()}
            >
              Pegar
            </button>
            {url ? (
              <button
                type="button"
                className="ghost-button"
                disabled={disabled}
                aria-label="Limpiar URL"
                onClick={() => onUrlChange("")}
              >
                ×
              </button>
            ) : null}
          </div>
        </div>

        {!instagramOk && (
          <p className="field-hint is-warn">
            La URL no parece de Instagram. Puedes intentar igual, pero puede fallar.
          </p>
        )}

        <div className="compose-footer">
          <div className="folder-field">
            <label htmlFor="save-folder" className="field-label">
              Guardar en
            </label>
            <select
              id="save-folder"
              className="folder-select"
              value={selectedFolder}
              disabled={disabled || folders.length === 0}
              onChange={(event) => onFolderChange(event.target.value)}
            >
              {folders.length === 0 ? (
                <option value="">Sin carpetas</option>
              ) : (
                folders.map((folder) => (
                  <option key={folder.name} value={folder.name}>
                    {folder.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="transcribe-submit"
          >
            {disabled ? "Transcribiendo…" : "Transcribir Reel"}
          </button>
        </div>
      </form>
    </div>
  );
}
