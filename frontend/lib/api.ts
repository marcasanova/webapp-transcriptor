const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type TranscribeResponse = {
  text: string;
  folder: string;
  filename: string;
};

export type FolderInfo = {
  name: string;
  file_count: number;
};

export type FileInfo = {
  filename: string;
  size: number;
  modified_at: number;
};

export type FileContent = {
  folder: string;
  filename: string;
  text: string;
};

function extractErrorMessage(
  data: unknown,
  fallback = "Ha ocurrido un error",
): string {
  if (!data || typeof data !== "object") {
    return fallback;
  }

  const detail = (data as { detail?: unknown }).detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    if (typeof first?.msg === "string") {
      return first.msg;
    }
  }

  return fallback;
}

async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  fallbackError = "Ha ocurrido un error",
): Promise<T> {
  if (!API_URL) {
    throw new Error("Falta NEXT_PUBLIC_API_URL en la configuración");
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new Error(
      "No se pudo conectar con el servidor. ¿Está el backend en marcha?",
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(extractErrorMessage(data, fallbackError));
  }

  return res.json();
}

export async function transcribeReel(
  url: string,
  folder: string,
): Promise<TranscribeResponse> {
  return apiFetch<TranscribeResponse>(
    "/api/transcribe",
    {
      method: "POST",
      body: JSON.stringify({ url, folder }),
    },
    "No se pudo transcribir el audio",
  );
}

export async function listFolders(): Promise<FolderInfo[]> {
  return apiFetch<FolderInfo[]>("/api/folders");
}

export async function createFolder(name: string): Promise<FolderInfo> {
  return apiFetch<FolderInfo>("/api/folders", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function renameFolder(
  name: string,
  newName: string,
): Promise<FolderInfo> {
  return apiFetch<FolderInfo>(`/api/folders/${encodeURIComponent(name)}`, {
    method: "PATCH",
    body: JSON.stringify({ new_name: newName }),
  });
}

export async function deleteFolder(name: string): Promise<void> {
  return apiFetch<void>(`/api/folders/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
}

export async function listFiles(folder: string): Promise<FileInfo[]> {
  return apiFetch<FileInfo[]>(
    `/api/folders/${encodeURIComponent(folder)}/files`,
  );
}

export async function readFile(
  folder: string,
  filename: string,
): Promise<FileContent> {
  return apiFetch<FileContent>(
    `/api/folders/${encodeURIComponent(folder)}/files/${encodeURIComponent(filename)}`,
  );
}

export async function deleteFile(
  folder: string,
  filename: string,
): Promise<void> {
  return apiFetch<void>(
    `/api/folders/${encodeURIComponent(folder)}/files/${encodeURIComponent(filename)}`,
    { method: "DELETE" },
  );
}
