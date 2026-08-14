"use client";

import { useCallback, useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { TranscribeForm } from "@/components/TranscribeForm";
import { TranscribeProgress } from "@/components/TranscribeProgress";
import { EmptyGuide } from "@/components/EmptyGuide";
import { ErrorMessage } from "@/components/ErrorMessage";
import { TranscriptionResults } from "@/components/TranscriptionResults";
import { FolderManager } from "@/components/FolderManager";
import { FileList } from "@/components/FileList";
import {
  createFolder,
  deleteFile,
  deleteFolder,
  listFiles,
  listFolders,
  readFile,
  renameFolder,
  transcribeReel,
  type FileInfo,
  type FolderInfo,
} from "@/lib/api";

type Status = "idle" | "loading" | "success" | "error";

const STORAGE_KEY = "reelscribe_selected_folder";
const LEGACY_STORAGE_KEY = "reelscript_selected_folder";

function readStoredFolder(): string {
  if (typeof window === "undefined") return "";
  return (
    window.localStorage.getItem(STORAGE_KEY) ||
    window.localStorage.getItem(LEGACY_STORAGE_KEY) ||
    ""
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [savedFolder, setSavedFolder] = useState("");
  const [savedFilename, setSavedFilename] = useState("");

  const [folders, setFolders] = useState<FolderInfo[]>([]);
  const [selectedFolder, setSelectedFolder] = useState("");
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [openFilename, setOpenFilename] = useState<string | null>(null);
  const [highlightFilename, setHighlightFilename] = useState<string | null>(
    null,
  );
  const [storageBusy, setStorageBusy] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const refreshFolders = useCallback(async () => {
    const data = await listFolders();
    setFolders(data);
    return data;
  }, []);

  const refreshFiles = useCallback(async (folder: string) => {
    if (!folder) {
      setFiles([]);
      return [];
    }
    const data = await listFiles(folder);
    setFiles(data);
    return data;
  }, []);

  useEffect(() => {
    const initial = readStoredFolder();

    void (async () => {
      try {
        const data = await refreshFolders();
        const exists = data.some((f) => f.name === initial);
        const folder = exists ? initial : (data[0]?.name ?? "");
        setSelectedFolder(folder);
        if (folder) {
          window.localStorage.setItem(STORAGE_KEY, folder);
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
          await refreshFiles(folder);
        } else {
          setFiles([]);
        }
      } catch (err) {
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las carpetas",
        );
      }
    })();
  }, [refreshFolders, refreshFiles]);

  useEffect(() => {
    if (!highlightFilename) return;
    const timer = window.setTimeout(() => setHighlightFilename(null), 3500);
    return () => window.clearTimeout(timer);
  }, [highlightFilename]);

  function selectFolder(name: string) {
    setSelectedFolder(name);
    if (name) {
      window.localStorage.setItem(STORAGE_KEY, name);
    }
    setOpenFilename(null);
    void refreshFiles(name).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Error al listar archivos");
      setStatus("error");
    });
  }

  async function handleSubmit() {
    const trimmed = url.trim();
    if (!trimmed) {
      setStatus("error");
      setError("Pega la URL de un Reel de Instagram.");
      return;
    }
    if (!selectedFolder) {
      setStatus("error");
      setError("Crea o selecciona una carpeta antes de transcribir.");
      return;
    }

    setStatus("loading");
    setText("");
    setError("");
    setSavedFolder("");
    setSavedFilename("");
    setOpenFilename(null);

    try {
      const result = await transcribeReel(trimmed, selectedFolder);
      setText(result.text);
      setSavedFolder(result.folder);
      setSavedFilename(result.filename);
      setStatus("success");
      setOpenFilename(result.filename);
      setHighlightFilename(result.filename);
      setUrl("");
      await refreshFolders();
      await refreshFiles(result.folder);
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "No se pudo transcribir el audio",
      );
    }
  }

  async function handleCreateFolder(name: string) {
    setStorageBusy(true);
    setError("");
    try {
      await createFolder(name);
      await refreshFolders();
      selectFolder(name);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "No se pudo crear la carpeta");
    } finally {
      setStorageBusy(false);
    }
  }

  async function handleRenameFolder(name: string, newName: string) {
    setStorageBusy(true);
    setError("");
    try {
      await renameFolder(name, newName);
      await refreshFolders();
      if (selectedFolder === name) {
        selectFolder(newName);
      } else if (selectedFolder) {
        await refreshFiles(selectedFolder);
      }
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "No se pudo renombrar la carpeta",
      );
    } finally {
      setStorageBusy(false);
    }
  }

  async function handleDeleteFolder(name: string) {
    setStorageBusy(true);
    setError("");
    try {
      await deleteFolder(name);
      const data = await refreshFolders();
      if (selectedFolder === name) {
        const next = data[0]?.name ?? "";
        selectFolder(next);
        if (!next) {
          setFiles([]);
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } else if (selectedFolder) {
        await refreshFiles(selectedFolder);
      }
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar la carpeta",
      );
    } finally {
      setStorageBusy(false);
    }
  }

  async function handleOpenFile(filename: string) {
    if (!selectedFolder) return;
    setStorageBusy(true);
    setError("");
    try {
      const content = await readFile(selectedFolder, filename);
      setText(content.text);
      setSavedFolder(content.folder);
      setSavedFilename(content.filename);
      setOpenFilename(filename);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "No se pudo abrir el archivo");
    } finally {
      setStorageBusy(false);
    }
  }

  async function handleDeleteFile(filename: string) {
    if (!selectedFolder) return;
    setStorageBusy(true);
    setError("");
    try {
      await deleteFile(selectedFolder, filename);
      if (openFilename === filename) {
        setOpenFilename(null);
        setText("");
        setSavedFolder("");
        setSavedFilename("");
        setStatus("idle");
      }
      await refreshFolders();
      await refreshFiles(selectedFolder);
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el archivo",
      );
    } finally {
      setStorageBusy(false);
    }
  }

  const busy = status === "loading" || storageBusy;

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandMark />
        <div className="topbar-right">
          <p className="topbar-tagline">Audio vertical → texto puro</p>
          <button
            type="button"
            className="ghost-button library-toggle"
            onClick={() => setLibraryOpen((open) => !open)}
          >
            {libraryOpen ? "Ocultar biblioteca" : "Biblioteca"}
          </button>
        </div>
      </header>

      <div className={`app-grid ${libraryOpen ? "library-open" : ""}`}>
        <section className="work-panel">
          <TranscribeForm
            url={url}
            folders={folders}
            selectedFolder={selectedFolder}
            disabled={busy}
            onUrlChange={setUrl}
            onFolderChange={selectFolder}
            onSubmit={handleSubmit}
          />

          {!selectedFolder && folders.length === 0 && status !== "error" && (
            <p className="work-hint">
              Crea una carpeta en la biblioteca para poder guardar transcripciones.
            </p>
          )}

          <div className="work-stage">
            {status === "loading" && <TranscribeProgress />}
            {status === "error" && <ErrorMessage message={error} />}
            {status === "success" && text && (
              <TranscriptionResults
                text={text}
                folder={savedFolder}
                filename={savedFilename}
              />
            )}
            {status === "idle" && <EmptyGuide />}
          </div>
        </section>

        <aside className={`library-panel ${libraryOpen ? "is-open" : ""}`}>
          <h1 className="library-heading">Biblioteca</h1>
          <FolderManager
            folders={folders}
            selected={selectedFolder}
            busy={busy}
            onSelect={selectFolder}
            onCreate={handleCreateFolder}
            onRename={handleRenameFolder}
            onDelete={handleDeleteFolder}
          />
          <FileList
            folder={selectedFolder}
            files={files}
            selectedFilename={openFilename}
            highlightFilename={highlightFilename}
            busy={busy}
            onOpen={handleOpenFile}
            onDelete={handleDeleteFile}
          />
        </aside>
      </div>
    </div>
  );
}
