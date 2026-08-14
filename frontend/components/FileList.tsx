"use client";

import { useMemo, useState } from "react";
import type { FileInfo } from "@/lib/api";

type FileListProps = {
  folder: string;
  files: FileInfo[];
  selectedFilename: string | null;
  highlightFilename?: string | null;
  busy?: boolean;
  onOpen: (filename: string) => void;
  onDelete: (filename: string) => void;
};

export function FileList({
  folder,
  files,
  selectedFilename,
  highlightFilename,
  busy,
  onOpen,
  onDelete,
}: FileListProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((file) => file.filename.toLowerCase().includes(q));
  }, [files, query]);

  return (
    <section className="library-section">
      <h2 className="panel-title">
        {folder ? `Archivos · ${folder}` : "Archivos"}
      </h2>

      {folder && files.length > 0 && (
        <input
          type="search"
          className="folder-input file-filter"
          placeholder="Filtrar archivos…"
          value={query}
          disabled={busy}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}

      {!folder ? (
        <p className="empty-hint">Selecciona o crea una carpeta.</p>
      ) : files.length === 0 ? (
        <p className="empty-hint">Todavía no hay transcripciones aquí.</p>
      ) : filtered.length === 0 ? (
        <p className="empty-hint">Ningún archivo coincide con “{query}”.</p>
      ) : (
        <ul className="file-list">
          {filtered.map((file) => (
            <li
              key={file.filename}
              className={[
                "file-row",
                selectedFilename === file.filename ? "is-active" : "",
                highlightFilename === file.filename ? "is-new" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <button
                type="button"
                className="file-open-btn"
                disabled={busy}
                onClick={() => onOpen(file.filename)}
              >
                {file.filename}
              </button>
              <button
                type="button"
                className="danger-ghost-button"
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`¿Eliminar ${file.filename}?`)) {
                    onDelete(file.filename);
                  }
                }}
              >
                Borrar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
