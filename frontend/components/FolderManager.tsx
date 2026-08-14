"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { FolderInfo } from "@/lib/api";

type FolderManagerProps = {
  folders: FolderInfo[];
  selected: string;
  busy?: boolean;
  onSelect: (name: string) => void;
  onCreate: (name: string) => Promise<void>;
  onRename: (name: string, newName: string) => Promise<void>;
  onDelete: (name: string) => Promise<void>;
};

export function FolderManager({
  folders,
  selected,
  busy,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: FolderManagerProps) {
  const [newName, setNewName] = useState("");
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(null);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    await onCreate(trimmed);
    setNewName("");
  }

  async function handleRename(event: FormEvent) {
    event.preventDefault();
    if (!renaming) return;
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === renaming) {
      setRenaming(null);
      return;
    }
    await onRename(renaming, trimmed);
    setRenaming(null);
    setRenameValue("");
  }

  return (
    <section className="library-section">
      <h2 className="panel-title">Carpetas</h2>

      <form className="folder-create" onSubmit={handleCreate}>
        <input
          type="text"
          className="folder-input"
          placeholder="Nueva carpeta"
          value={newName}
          disabled={busy}
          onChange={(event) => setNewName(event.target.value)}
          pattern="[a-zA-Z0-9_-]{1,64}"
          title="Letras, números, _ o - (máx. 64)"
        />
        <button type="submit" className="secondary-button" disabled={busy}>
          Crear
        </button>
      </form>

      {folders.length === 0 ? (
        <p className="empty-hint">Crea una carpeta para empezar a guardar TXT.</p>
      ) : (
        <div ref={menuRef}>
          <ul className="folder-list">
            {folders.map((folder) => (
              <li key={folder.name}>
                {renaming === folder.name ? (
                  <form className="folder-rename" onSubmit={handleRename}>
                    <input
                      className="folder-input"
                      value={renameValue}
                      autoFocus
                      disabled={busy}
                      onChange={(event) => setRenameValue(event.target.value)}
                    />
                    <button
                      type="submit"
                      className="secondary-button"
                      disabled={busy}
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      disabled={busy}
                      onClick={() => setRenaming(null)}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <div
                    className={`folder-row ${selected === folder.name ? "is-active" : ""}`}
                  >
                    <button
                      type="button"
                      className="folder-select-btn"
                      disabled={busy}
                      onClick={() => onSelect(folder.name)}
                    >
                      <span className="folder-name">{folder.name}</span>
                      <span className="folder-count">{folder.file_count}</span>
                    </button>
                    <div className="folder-menu-wrap">
                      <button
                        type="button"
                        className="ghost-button menu-trigger"
                        disabled={busy}
                        aria-label={`Opciones de ${folder.name}`}
                        onClick={() =>
                          setMenuOpen((open) =>
                            open === folder.name ? null : folder.name,
                          )
                        }
                      >
                        ···
                      </button>
                      {menuOpen === folder.name && (
                        <div className="folder-menu">
                          <button
                            type="button"
                            className="folder-menu-item"
                            onClick={() => {
                              setRenaming(folder.name);
                              setRenameValue(folder.name);
                              setMenuOpen(null);
                            }}
                          >
                            Renombrar
                          </button>
                          <button
                            type="button"
                            className="folder-menu-item is-danger"
                            onClick={() => {
                              setMenuOpen(null);
                              if (
                                window.confirm(
                                  `¿Eliminar la carpeta "${folder.name}" y todos sus TXT?`,
                                )
                              ) {
                                void onDelete(folder.name);
                              }
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
