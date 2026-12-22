'use strict';

// src/utils/helpers.ts
function normalizeManagerPath(path) {
  if (!path || path === "/") return "/";
  let normalized = path.replace(/\\/g, "/").replace(/\/+/g, "/");
  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }
  if (normalized.length > 1 && normalized.endsWith("/")) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}
function toStoragePath(path) {
  const normalized = normalizeManagerPath(path);
  return normalized === "/" ? "" : normalized.slice(1);
}
function sanitizeStorageFileName(fileName, maxBaseLength = 180) {
  const trimmed = fileName.trim();
  if (!trimmed) {
    return `file-${Date.now()}`;
  }
  const lastDot = trimmed.lastIndexOf(".");
  const hasExtension = lastDot > 0 && lastDot < trimmed.length - 1;
  const rawBase = hasExtension ? trimmed.slice(0, lastDot) : trimmed;
  const extension = hasExtension ? trimmed.slice(lastDot + 1).toLowerCase() : "";
  let base = rawBase.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^[-.]+|[-.]+$/g, "");
  if (!base) {
    base = "file";
  }
  if (base.length > maxBaseLength) {
    base = base.slice(0, maxBaseLength).replace(/[-.]+$/g, "");
  }
  const safeExtension = extension.replace(/[^a-z0-9]+/gi, "");
  return safeExtension ? `${base}.${safeExtension}` : base;
}

// src/adapters/SupabaseAdapter.ts
var FOLDER_PLACEHOLDER_CONTENT = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';
var FOLDER_PLACEHOLDER_MIME = "image/svg+xml";
var FOLDER_PLACEHOLDER_FILE = ".folderkeep";
var FOLDER_MARKER_FILES = [
  FOLDER_PLACEHOLDER_FILE,
  ".emptyFolderPlaceholder",
  ".gitkeep"
];
function isStorageFolder(item) {
  return item.id == null;
}
var SupabaseAdapter = class {
  constructor(config) {
    this.clientPromise = null;
    var _a;
    this.client = (_a = config.supabase) != null ? _a : null;
    this.url = config.url;
    this.anonKey = config.anonKey;
    this.bucketName = config.bucketName;
  }
  // `@supabase/supabase-js` is an optional peer: load it on first use so apps that never
  // use SupabaseAdapter don't need it installed (a static import breaks their builds).
  getClient() {
    if (this.client) return Promise.resolve(this.client);
    if (!this.clientPromise) {
      this.clientPromise = import('@supabase/supabase-js').then(({ createClient }) => {
        this.client = createClient(this.url, this.anonKey);
        return this.client;
      });
    }
    return this.clientPromise;
  }
  async listFiles(path) {
    const storagePath = toStoragePath(path);
    const parentPath = normalizeManagerPath(path);
    const { data, error } = await (await this.getClient()).storage.from(this.bucketName).list(storagePath, {
      limit: 1e3,
      sortBy: { column: "name", order: "asc" }
    });
    if (error) {
      console.error("Error listing files:", error);
      throw new Error(`Failed to list files: ${error.message}`);
    }
    return (data || []).map((item) => {
      var _a, _b;
      const fullPath = storagePath ? normalizeManagerPath(`${storagePath}/${item.name}`) : normalizeManagerPath(`/${item.name}`);
      return {
        id: item.id || fullPath,
        name: item.name,
        isDirectory: isStorageFolder(item),
        size: ((_a = item.metadata) == null ? void 0 : _a.size) || 0,
        mimeType: ((_b = item.metadata) == null ? void 0 : _b.mimetype) || "application/octet-stream",
        path: fullPath,
        parentPath,
        createdAt: item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
        modifiedAt: item.updated_at || item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
        thumbnailUrl: isStorageFolder(item) ? void 0 : this.getPreviewUrl(fullPath)
      };
    });
  }
  async createFolder(path, name) {
    const storagePath = toStoragePath(path);
    const folderPath = storagePath ? `${storagePath}/${name}/${FOLDER_PLACEHOLDER_FILE}` : `${name}/${FOLDER_PLACEHOLDER_FILE}`;
    const { error } = await (await this.getClient()).storage.from(this.bucketName).upload(
      folderPath,
      new Blob([FOLDER_PLACEHOLDER_CONTENT], { type: FOLDER_PLACEHOLDER_MIME }),
      {
        contentType: FOLDER_PLACEHOLDER_MIME,
        upsert: false
      }
    );
    if (error) {
      throw new Error(`Failed to create folder: ${error.message}`);
    }
    const fullPath = storagePath ? normalizeManagerPath(`${storagePath}/${name}`) : normalizeManagerPath(`/${name}`);
    const parentPath = normalizeManagerPath(path);
    return {
      id: fullPath,
      name,
      isDirectory: true,
      size: 0,
      mimeType: "application/folder",
      path: fullPath,
      parentPath,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      modifiedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  async deleteItems(targets) {
    for (const target of targets) {
      const storagePath = toStoragePath(target.path);
      if (target.isDirectory) {
        await this.deleteFolder(storagePath);
      } else if (storagePath) {
        await this.removeStorageObjects([storagePath]);
      }
    }
  }
  async deleteFolder(storagePath) {
    const pathsToDelete = /* @__PURE__ */ new Set();
    for (const marker of FOLDER_MARKER_FILES) {
      pathsToDelete.add(`${storagePath}/${marker}`);
    }
    await this.collectFilePathsUnderPrefix(storagePath, pathsToDelete);
    await this.removeStorageObjects([...pathsToDelete]);
  }
  async collectFilePathsUnderPrefix(prefix, paths) {
    let offset = 0;
    const limit = 100;
    while (true) {
      const { data: items, error } = await (await this.getClient()).storage.from(this.bucketName).list(prefix, {
        limit,
        offset,
        sortBy: { column: "name", order: "asc" }
      });
      if (error || !items || items.length === 0) {
        break;
      }
      for (const item of items) {
        const childPath = prefix ? `${prefix}/${item.name}` : item.name;
        if (isStorageFolder(item)) {
          for (const marker of FOLDER_MARKER_FILES) {
            paths.add(`${childPath}/${marker}`);
          }
          await this.collectFilePathsUnderPrefix(childPath, paths);
        } else {
          paths.add(childPath);
        }
      }
      if (items.length < limit) {
        break;
      }
      offset += limit;
    }
  }
  normalizeObjectKey(objectPath) {
    return objectPath.replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\//, "");
  }
  async removeStorageObjects(paths) {
    const normalized = [
      ...new Set(paths.map((p) => this.normalizeObjectKey(p)).filter(Boolean))
    ];
    if (normalized.length === 0) {
      return;
    }
    const batchSize = 100;
    for (let i = 0; i < normalized.length; i += batchSize) {
      const batch = normalized.slice(i, i + batchSize);
      const { error } = await (await this.getClient()).storage.from(this.bucketName).remove(batch);
      if (error) {
        throw new Error(`Failed to delete items: ${error.message}`);
      }
    }
  }
  async renameItem(path, newName) {
    var _a, _b;
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    const pathParts = normalizedPath.split("/");
    pathParts.pop();
    const parentPath = pathParts.join("/");
    const newPath = parentPath ? `${parentPath}/${newName}` : newName;
    const { error: moveError } = await (await this.getClient()).storage.from(this.bucketName).move(normalizedPath, newPath);
    if (moveError) {
      throw new Error(`Failed to rename item: ${moveError.message}`);
    }
    const { data, error } = await (await this.getClient()).storage.from(this.bucketName).list(parentPath, {
      search: newName
    });
    if (error || !data || data.length === 0) {
      return {
        id: `/${newPath}`,
        name: newName,
        isDirectory: false,
        size: 0,
        mimeType: "application/octet-stream",
        path: `/${newPath}`,
        parentPath: `/${parentPath}`,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        modifiedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    const item = data[0];
    return {
      id: item.id || `/${newPath}`,
      name: item.name,
      isDirectory: isStorageFolder(item),
      size: ((_a = item.metadata) == null ? void 0 : _a.size) || 0,
      mimeType: ((_b = item.metadata) == null ? void 0 : _b.mimetype) || "application/octet-stream",
      path: normalizeManagerPath(`/${newPath}`),
      parentPath: normalizeManagerPath(`/${parentPath}`),
      createdAt: item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
      modifiedAt: item.updated_at || item.created_at || (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  async moveItems(sourcePaths, targetPath) {
    const normalizedTarget = targetPath.startsWith("/") ? targetPath.slice(1) : targetPath;
    for (const sourcePath of sourcePaths) {
      const normalizedSource = sourcePath.startsWith("/") ? sourcePath.slice(1) : sourcePath;
      const fileName = normalizedSource.split("/").pop();
      const destination = normalizedTarget ? `${normalizedTarget}/${fileName}` : fileName;
      const { error } = await (await this.getClient()).storage.from(this.bucketName).move(normalizedSource, destination);
      if (error) {
        throw new Error(`Failed to move ${fileName}: ${error.message}`);
      }
    }
  }
  async copyItems(sourcePaths, targetPath) {
    const normalizedTarget = targetPath.startsWith("/") ? targetPath.slice(1) : targetPath;
    for (const sourcePath of sourcePaths) {
      const normalizedSource = sourcePath.startsWith("/") ? sourcePath.slice(1) : sourcePath;
      const fileName = normalizedSource.split("/").pop();
      const destination = normalizedTarget ? `${normalizedTarget}/${fileName}` : fileName;
      const { error } = await (await this.getClient()).storage.from(this.bucketName).copy(normalizedSource, destination);
      if (error) {
        throw new Error(`Failed to copy ${fileName}: ${error.message}`);
      }
    }
  }
  async uploadFiles(path, files, onProgress) {
    const storagePath = toStoragePath(path);
    const uploadedItems = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const safeName = sanitizeStorageFileName(file.name);
      const filePath = storagePath ? `${storagePath}/${safeName}` : safeName;
      if (onProgress) {
        onProgress(
          files.map((f, idx) => ({
            file: f,
            progress: idx < i ? 100 : idx === i ? 50 : 0,
            status: idx < i ? "success" : idx === i ? "uploading" : "pending"
          }))
        );
      }
      const { error } = await (await this.getClient()).storage.from(this.bucketName).upload(filePath, file, {
        contentType: file.type,
        upsert: true
      });
      if (error) {
        if (onProgress) {
          onProgress(
            files.map((f, idx) => ({
              file: f,
              progress: idx <= i ? 100 : 0,
              status: idx < i ? "success" : idx === i ? "error" : "pending",
              error: idx === i ? error.message : void 0
            }))
          );
        }
        throw new Error(`Failed to upload ${file.name}: ${error.message}`);
      }
      uploadedItems.push({
        id: normalizeManagerPath(`/${filePath}`),
        name: safeName,
        isDirectory: false,
        size: file.size,
        mimeType: file.type,
        path: normalizeManagerPath(`/${filePath}`),
        parentPath: normalizeManagerPath(path),
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        modifiedAt: (/* @__PURE__ */ new Date()).toISOString(),
        thumbnailUrl: this.getPreviewUrl(`/${filePath}`)
      });
    }
    if (onProgress) {
      onProgress(
        files.map((f) => ({
          file: f,
          progress: 100,
          status: "success"
        }))
      );
    }
    return uploadedItems;
  }
  async downloadFile(path) {
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    const { data, error } = await (await this.getClient()).storage.from(this.bucketName).download(normalizedPath);
    if (error || !data) {
      throw new Error(`Failed to download file: ${(error == null ? void 0 : error.message) || "Unknown error"}`);
    }
    return data;
  }
  async saveFileContent(path, content) {
    const storagePath = toStoragePath(path);
    let blob;
    if (typeof content === "string") {
      blob = new Blob([content], { type: "text/plain" });
    } else {
      blob = content;
    }
    await (await this.getClient()).storage.from(this.bucketName).remove([storagePath]);
    const { error } = await (await this.getClient()).storage.from(this.bucketName).upload(storagePath, blob, {
      contentType: blob.type || "application/octet-stream",
      upsert: false
    });
    if (error) {
      throw new Error(`Failed to save file: ${error.message}`);
    }
    const fileName = storagePath.split("/").pop() || "file";
    const parentPath = storagePath.substring(0, storagePath.lastIndexOf("/"));
    return {
      id: normalizeManagerPath(`/${storagePath}`),
      name: fileName,
      isDirectory: false,
      size: blob.size,
      mimeType: blob.type || "application/octet-stream",
      path: normalizeManagerPath(`/${storagePath}`),
      parentPath: parentPath ? normalizeManagerPath(`/${parentPath}`) : "/",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      modifiedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  getPreviewUrl(path) {
    const storagePath = toStoragePath(path);
    if (this.client) {
      const { data } = this.client.storage.from(this.bucketName).getPublicUrl(storagePath);
      return data.publicUrl;
    }
    return encodeURI(
      `${this.url.replace(/\/+$/, "")}/storage/v1/object/public/${this.bucketName}/${storagePath.replace(/^\/+/, "")}`
    );
  }
  getDownloadUrl(path) {
    return this.getPreviewUrl(path);
  }
  async search(path, query) {
    const storagePath = toStoragePath(path);
    const { data, error } = await (await this.getClient()).storage.from(this.bucketName).list(storagePath, {
      limit: 1e3,
      search: query
    });
    if (error) {
      throw new Error(`Failed to search: ${error.message}`);
    }
    const parentPath = normalizeManagerPath(path);
    return (data || []).map((item) => {
      var _a, _b;
      const fullPath = storagePath ? normalizeManagerPath(`${storagePath}/${item.name}`) : normalizeManagerPath(`/${item.name}`);
      return {
        id: item.id || fullPath,
        name: item.name,
        isDirectory: isStorageFolder(item),
        size: ((_a = item.metadata) == null ? void 0 : _a.size) || 0,
        mimeType: ((_b = item.metadata) == null ? void 0 : _b.mimetype) || "application/octet-stream",
        path: fullPath,
        parentPath,
        createdAt: item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
        modifiedAt: item.updated_at || item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
        thumbnailUrl: isStorageFolder(item) ? void 0 : this.getPreviewUrl(fullPath)
      };
    });
  }
};

exports.SupabaseAdapter = SupabaseAdapter;
//# sourceMappingURL=supabase.js.map
//# sourceMappingURL=supabase.js.map