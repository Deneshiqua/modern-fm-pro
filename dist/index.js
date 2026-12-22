'use strict';

var React2 = require('react');
var jsxRuntime = require('react/jsx-runtime');
var reactDom = require('react-dom');
var Editor = require('@monaco-editor/react');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var React2__default = /*#__PURE__*/_interopDefault(React2);
var Editor__default = /*#__PURE__*/_interopDefault(Editor);

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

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
function formatFileSize(bytes) {
  if (bytes === 0) return "\u2014";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = /* @__PURE__ */ new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1e3);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 7) {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "Just now";
}
function getFileExtension(filename) {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}
function getFileBaseName(filename) {
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex <= 0) return filename;
  return filename.substring(0, lastDotIndex);
}
function truncateFileName(filename, maxLength = 15) {
  if (filename.length <= maxLength) return filename;
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex <= 0) {
    return filename.substring(0, maxLength - 3) + "...";
  }
  const extension = filename.substring(lastDotIndex);
  const nameWithoutExt = filename.substring(0, lastDotIndex);
  if (extension.length >= maxLength - 3) {
    return filename.substring(0, maxLength - 3) + "...";
  }
  const availableLength = maxLength - extension.length - 3;
  if (availableLength <= 0) {
    return filename.substring(0, maxLength - 3) + "...";
  }
  return nameWithoutExt.substring(0, availableLength) + "..." + extension;
}
function isPreviewable(mimeType, name) {
  const ext = getFileExtension(name);
  if (mimeType.startsWith("image/")) return true;
  if (mimeType.startsWith("video/")) return true;
  if (mimeType.startsWith("audio/")) return true;
  if (mimeType === "application/pdf") return true;
  if (["txt", "md", "json", "xml", "csv", "log", "js", "ts", "jsx", "tsx", "css", "html", "py", "java", "cpp", "c", "h", "sh", "yml", "yaml"].includes(ext)) return true;
  return false;
}
var FILE_CATEGORIES = {
  documents: [
    "pdf",
    "doc",
    "docx",
    "txt",
    "rtf",
    "odt",
    "xls",
    "xlsx",
    "csv",
    "ods",
    "ppt",
    "pptx",
    "odp",
    "md",
    "json",
    "xml",
    "yaml",
    "yml"
  ],
  images: [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "bmp",
    "svg",
    "webp",
    "ico",
    "tiff",
    "tif",
    "heic",
    "heif"
  ],
  media: [
    "mp3",
    "wav",
    "ogg",
    "flac",
    "aac",
    "m4a",
    "mp4",
    "avi",
    "mkv",
    "mov",
    "wmv",
    "flv",
    "webm",
    "m4v"
  ]
};
function getFileCategory(file) {
  if (file.isDirectory) return "all";
  const ext = getFileExtension(file.name);
  if (FILE_CATEGORIES.documents.includes(ext)) return "documents";
  if (FILE_CATEGORIES.images.includes(ext)) return "images";
  if (FILE_CATEGORIES.media.includes(ext)) return "media";
  return "other";
}
function filterByCategory(files, category) {
  if (category === "all") return files;
  return files.filter((file) => {
    if (file.isDirectory) return true;
    return getFileCategory(file) === category;
  });
}
function getAcceptForCategory(category) {
  if (category === "all" || category === "other") return void 0;
  const extensions = FILE_CATEGORIES[category];
  return extensions.map((ext) => `.${ext}`).join(",");
}
function fileMatchesCategory(fileName, category) {
  if (category === "all") return true;
  if (category === "other") {
    const ext2 = getFileExtension(fileName);
    return !FILE_CATEGORIES.documents.includes(ext2) && !FILE_CATEGORIES.images.includes(ext2) && !FILE_CATEGORIES.media.includes(ext2);
  }
  const ext = getFileExtension(fileName);
  return FILE_CATEGORIES[category].includes(ext);
}
function sortFiles(files, config) {
  const sorted = [...files].sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;
    let comparison = 0;
    switch (config.field) {
      case "name":
        comparison = a.name.localeCompare(b.name, void 0, { sensitivity: "base" });
        break;
      case "size":
        comparison = a.size - b.size;
        break;
      case "type":
        comparison = getFileExtension(a.name).localeCompare(getFileExtension(b.name));
        break;
      case "modifiedAt":
        comparison = new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime();
        break;
    }
    return config.order === "asc" ? comparison : -comparison;
  });
  return sorted;
}
function filterFiles(files, query, hideSystemFiles = true) {
  let filtered = files;
  if (hideSystemFiles) {
    const systemFilePatterns = [".folderkeep", ".gitkeep", ".DS_Store", "Thumbs.db"];
    filtered = filtered.filter((f) => !systemFilePatterns.includes(f.name));
  }
  if (!query.trim()) return filtered;
  const q = query.toLowerCase();
  return filtered.filter(
    (f) => f.name.toLowerCase().includes(q) || getFileExtension(f.name).includes(q)
  );
}
var initialState = {
  currentPath: "/",
  files: [],
  selectedItems: [],
  viewMode: "grid",
  sortConfig: { field: "modifiedAt", order: "desc" },
  clipboard: { items: [], operation: null },
  searchQuery: "",
  activeCategory: "all",
  isLoading: false,
  error: null,
  activeModal: null,
  previewItem: null,
  renameItem: null,
  uploadProgress: [],
  navigationHistory: ["/"],
  historyIndex: 0,
  sidebarFolders: []
};
function fileManagerReducer(state, action) {
  switch (action.type) {
    case "SET_PATH":
      return __spreadProps(__spreadValues({}, state), { currentPath: action.payload });
    case "SET_FILES":
      return __spreadProps(__spreadValues({}, state), { files: action.payload });
    case "SET_LOADING":
      return __spreadProps(__spreadValues({}, state), { isLoading: action.payload });
    case "SET_ERROR":
      return __spreadProps(__spreadValues({}, state), { error: action.payload });
    case "SELECT_ITEM":
      return __spreadProps(__spreadValues({}, state), { selectedItems: [action.payload] });
    case "TOGGLE_SELECT": {
      const exists = state.selectedItems.find((i) => i.id === action.payload.id);
      return __spreadProps(__spreadValues({}, state), {
        selectedItems: exists ? state.selectedItems.filter((i) => i.id !== action.payload.id) : [...state.selectedItems, action.payload]
      });
    }
    case "SELECT_ALL":
      return __spreadProps(__spreadValues({}, state), { selectedItems: [...state.files] });
    case "CLEAR_SELECTION":
      return __spreadProps(__spreadValues({}, state), { selectedItems: [] });
    case "SET_VIEW_MODE":
      return __spreadProps(__spreadValues({}, state), { viewMode: action.payload });
    case "SET_SORT":
      return __spreadProps(__spreadValues({}, state), { sortConfig: action.payload });
    case "SET_SEARCH":
      return __spreadProps(__spreadValues({}, state), { searchQuery: action.payload });
    case "SET_CATEGORY":
      return __spreadProps(__spreadValues({}, state), { activeCategory: action.payload });
    case "SET_CLIPBOARD":
      return __spreadProps(__spreadValues({}, state), { clipboard: action.payload });
    case "CLEAR_CLIPBOARD":
      return __spreadProps(__spreadValues({}, state), { clipboard: { items: [], operation: null } });
    case "SET_MODAL":
      return __spreadProps(__spreadValues({}, state), { activeModal: action.payload });
    case "SET_PREVIEW_ITEM":
      return __spreadProps(__spreadValues({}, state), { previewItem: action.payload });
    case "SET_RENAME_ITEM":
      return __spreadProps(__spreadValues({}, state), { renameItem: action.payload });
    case "SET_UPLOAD_PROGRESS":
      return __spreadProps(__spreadValues({}, state), { uploadProgress: action.payload });
    case "NAVIGATE_TO": {
      const newHistory = [
        ...state.navigationHistory.slice(0, state.historyIndex + 1),
        action.payload
      ];
      return __spreadProps(__spreadValues({}, state), {
        currentPath: action.payload,
        navigationHistory: newHistory,
        historyIndex: newHistory.length - 1,
        selectedItems: [],
        searchQuery: ""
      });
    }
    case "GO_BACK": {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      return __spreadProps(__spreadValues({}, state), {
        currentPath: state.navigationHistory[newIndex],
        historyIndex: newIndex,
        selectedItems: [],
        searchQuery: ""
      });
    }
    case "GO_FORWARD": {
      if (state.historyIndex >= state.navigationHistory.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      return __spreadProps(__spreadValues({}, state), {
        currentPath: state.navigationHistory[newIndex],
        historyIndex: newIndex,
        selectedItems: [],
        searchQuery: ""
      });
    }
    case "SET_SIDEBAR_FOLDERS":
      return __spreadProps(__spreadValues({}, state), { sidebarFolders: action.payload });
    default:
      return state;
  }
}
var FileManagerContext = React2.createContext(null);
function FileManagerProvider({
  children,
  adapter,
  config = {}
}) {
  const mergedConfig = __spreadProps(__spreadValues({
    viewMode: "grid",
    theme: "dark",
    showSidebar: true,
    showStatusBar: true,
    showBreadcrumb: true,
    height: "700px",
    width: "100%"
  }, config), {
    rootPath: normalizeManagerPath(config.rootPath || "/")
  });
  const rootPath = mergedConfig.rootPath || "/";
  const [state, dispatch] = React2.useReducer(fileManagerReducer, __spreadProps(__spreadValues({}, initialState), {
    currentPath: rootPath,
    viewMode: mergedConfig.viewMode || "grid",
    activeCategory: mergedConfig.initialCategory || "all",
    navigationHistory: [rootPath]
  }));
  const adapterRef = React2.useRef(adapter);
  adapterRef.current = adapter;
  const isPathWithinRoot = React2.useCallback((path) => {
    const normalizedPath = normalizeManagerPath(path);
    const normalizedRoot = normalizeManagerPath(mergedConfig.rootPath || "/");
    if (normalizedRoot === "/") return true;
    return normalizedPath === normalizedRoot || normalizedPath.startsWith(`${normalizedRoot}/`);
  }, [mergedConfig.rootPath]);
  const loadFiles = React2.useCallback(async (path) => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const files = await adapterRef.current.listFiles(path);
      dispatch({ type: "SET_FILES", payload: files });
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        payload: err instanceof Error ? err.message : "Failed to load files"
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);
  const loadSidebarFolders = React2.useCallback(async () => {
    try {
      const rootFiles = await adapterRef.current.listFiles(mergedConfig.rootPath || "/");
      const folders = rootFiles.filter((f) => f.isDirectory);
      dispatch({ type: "SET_SIDEBAR_FOLDERS", payload: folders });
    } catch (e) {
    }
  }, [mergedConfig.rootPath]);
  const navigateTo = React2.useCallback(
    async (path) => {
      if (!isPathWithinRoot(path)) {
        console.warn(`Navigation to ${path} is blocked. Outside root path: ${mergedConfig.rootPath}`);
        return;
      }
      dispatch({ type: "NAVIGATE_TO", payload: path });
      await loadFiles(path);
      loadSidebarFolders();
    },
    [loadFiles, loadSidebarFolders, isPathWithinRoot, mergedConfig.rootPath]
  );
  const goBack = React2.useCallback(() => {
    if (state.historyIndex > 0) {
      dispatch({ type: "GO_BACK" });
      const prevPath = state.navigationHistory[state.historyIndex - 1];
      loadFiles(prevPath);
    }
  }, [state.historyIndex, state.navigationHistory, loadFiles]);
  const goForward = React2.useCallback(() => {
    if (state.historyIndex < state.navigationHistory.length - 1) {
      dispatch({ type: "GO_FORWARD" });
      const nextPath = state.navigationHistory[state.historyIndex + 1];
      loadFiles(nextPath);
    }
  }, [state.historyIndex, state.navigationHistory, loadFiles]);
  const goUp = React2.useCallback(() => {
    const rootPath2 = mergedConfig.rootPath;
    if (state.currentPath === rootPath2) {
      return;
    }
    const parentPath = normalizeManagerPath(
      state.currentPath.split("/").slice(0, -1).join("/") || "/"
    );
    if (!isPathWithinRoot(parentPath)) {
      return;
    }
    if (parentPath !== state.currentPath) {
      navigateTo(parentPath);
    }
  }, [state.currentPath, navigateTo, mergedConfig.rootPath, isPathWithinRoot]);
  const refreshFiles = React2.useCallback(async () => {
    await loadFiles(state.currentPath);
    loadSidebarFolders();
  }, [state.currentPath, loadFiles, loadSidebarFolders]);
  const createFolder = React2.useCallback(
    async (name) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        await adapterRef.current.createFolder(state.currentPath, name);
        await refreshFiles();
        dispatch({ type: "SET_MODAL", payload: null });
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Failed to create folder"
        });
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    [state.currentPath, refreshFiles]
  );
  const deleteItems = React2.useCallback(
    async (items) => {
      const toDelete = items || state.selectedItems;
      if (toDelete.length === 0) return;
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        await adapterRef.current.deleteItems(
          toDelete.map((i) => ({ path: i.path, isDirectory: i.isDirectory }))
        );
        dispatch({ type: "CLEAR_SELECTION" });
        dispatch({ type: "SET_MODAL", payload: null });
        await refreshFiles();
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Failed to delete items"
        });
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    [state.selectedItems, refreshFiles]
  );
  const renameItemFn = React2.useCallback(
    async (item, newName) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        await adapterRef.current.renameItem(item.path, newName);
        dispatch({ type: "SET_MODAL", payload: null });
        dispatch({ type: "SET_RENAME_ITEM", payload: null });
        await refreshFiles();
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Failed to rename item"
        });
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    [refreshFiles]
  );
  const cutItems = React2.useCallback(
    (items) => {
      const toCut = items || state.selectedItems;
      dispatch({
        type: "SET_CLIPBOARD",
        payload: { items: toCut, operation: "cut" }
      });
    },
    [state.selectedItems]
  );
  const copyItemsFn = React2.useCallback(
    (items) => {
      const toCopy = items || state.selectedItems;
      dispatch({
        type: "SET_CLIPBOARD",
        payload: { items: toCopy, operation: "copy" }
      });
    },
    [state.selectedItems]
  );
  const pasteItems = React2.useCallback(async () => {
    if (!state.clipboard.operation || state.clipboard.items.length === 0) return;
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const sourcePaths = state.clipboard.items.map((i) => i.path);
      const targetPath = state.currentPath;
      if (state.clipboard.operation === "cut") {
        await adapterRef.current.moveItems(sourcePaths, targetPath);
      } else {
        await adapterRef.current.copyItems(sourcePaths, targetPath);
      }
      dispatch({ type: "CLEAR_CLIPBOARD" });
      await refreshFiles();
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        payload: err instanceof Error ? err.message : "Failed to paste items"
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [state.clipboard, state.currentPath, refreshFiles]);
  const uploadFilesFn = React2.useCallback(
    async (files) => {
      const progress = files.map((file) => ({
        file,
        progress: 0,
        status: "pending"
      }));
      dispatch({ type: "SET_UPLOAD_PROGRESS", payload: progress });
      try {
        await adapterRef.current.uploadFiles(state.currentPath, files, (p) => {
          dispatch({ type: "SET_UPLOAD_PROGRESS", payload: p });
        });
        await refreshFiles();
        setTimeout(() => {
          dispatch({ type: "SET_MODAL", payload: null });
          dispatch({ type: "SET_UPLOAD_PROGRESS", payload: [] });
        }, 1500);
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Failed to upload files"
        });
      }
    },
    [state.currentPath, refreshFiles]
  );
  const downloadFile = React2.useCallback((item) => {
    const url = adapterRef.current.getDownloadUrl(item.path);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);
  const saveFileContentFn = React2.useCallback(
    async (path, content) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const item = await adapterRef.current.saveFileContent(path, content);
        await refreshFiles();
        return item;
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Failed to save file"
        });
        throw err;
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    [refreshFiles]
  );
  const selectItem = React2.useCallback((item) => {
    dispatch({ type: "SELECT_ITEM", payload: item });
  }, []);
  const toggleSelect = React2.useCallback((item) => {
    dispatch({ type: "TOGGLE_SELECT", payload: item });
  }, []);
  const selectAll = React2.useCallback(() => {
    dispatch({ type: "SELECT_ALL" });
  }, []);
  const clearSelection = React2.useCallback(() => {
    dispatch({ type: "CLEAR_SELECTION" });
  }, []);
  const setViewMode = React2.useCallback((mode) => {
    dispatch({ type: "SET_VIEW_MODE", payload: mode });
  }, []);
  const setSort = React2.useCallback((config2) => {
    dispatch({ type: "SET_SORT", payload: config2 });
  }, []);
  const setSearch = React2.useCallback((query) => {
    dispatch({ type: "SET_SEARCH", payload: query });
  }, []);
  const setCategory = React2.useCallback((category) => {
    dispatch({ type: "SET_CATEGORY", payload: category });
  }, []);
  const openModal = React2.useCallback((modal) => {
    if (modal === "upload") {
      dispatch({ type: "SET_UPLOAD_PROGRESS", payload: [] });
    }
    dispatch({ type: "SET_MODAL", payload: modal });
  }, []);
  const closeModal = React2.useCallback(() => {
    dispatch({ type: "SET_MODAL", payload: null });
    dispatch({ type: "SET_PREVIEW_ITEM", payload: null });
    dispatch({ type: "SET_RENAME_ITEM", payload: null });
    dispatch({ type: "SET_UPLOAD_PROGRESS", payload: [] });
  }, []);
  const clearUploadProgress = React2.useCallback(() => {
    dispatch({ type: "SET_UPLOAD_PROGRESS", payload: [] });
  }, []);
  const openPreview = React2.useCallback((item) => {
    dispatch({ type: "SET_PREVIEW_ITEM", payload: item });
    dispatch({ type: "SET_MODAL", payload: "preview" });
  }, []);
  const openRename = React2.useCallback((item) => {
    dispatch({ type: "SET_RENAME_ITEM", payload: item });
    dispatch({ type: "SET_MODAL", payload: "rename" });
  }, []);
  const value = {
    state,
    dispatch,
    adapter,
    config: mergedConfig,
    navigateTo,
    goBack,
    goForward,
    goUp,
    refreshFiles,
    createFolder,
    deleteItems,
    renameItem: renameItemFn,
    cutItems,
    copyItems: copyItemsFn,
    pasteItems,
    uploadFiles: uploadFilesFn,
    downloadFile,
    selectItem,
    toggleSelect,
    selectAll,
    setCategory,
    clearSelection,
    setViewMode,
    setSort,
    setSearch,
    openModal,
    closeModal,
    clearUploadProgress,
    openPreview,
    openRename,
    saveFileContent: saveFileContentFn
  };
  return /* @__PURE__ */ jsxRuntime.jsx(FileManagerContext.Provider, { value, children });
}
function useFileManager() {
  const context = React2.useContext(FileManagerContext);
  if (!context) {
    throw new Error("useFileManager must be used within a FileManagerProvider");
  }
  return context;
}

// src/components/StatusBar/StatusBar.module.css
var StatusBar_default = {};
var styles = Object.keys(StatusBar_default).length > 0 ? StatusBar_default : {
  statusBar: "statusBar",
  statusLeft: "statusLeft",
  statusRight: "statusRight",
  statusItem: "statusItem",
  errorBanner: "errorBanner",
  errorDismiss: "errorDismiss"
};
function StatusBar() {
  const { state } = useFileManager();
  const fileCount = state.files.filter((f) => !f.isDirectory).length;
  const folderCount = state.files.filter((f) => f.isDirectory).length;
  const selectedCount = state.selectedItems.length;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles.statusBar, children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles.statusLeft, children: [
      /* @__PURE__ */ jsxRuntime.jsxs("span", { className: styles.statusItem, children: [
        folderCount,
        " folder",
        folderCount !== 1 ? "s" : "",
        ", ",
        fileCount,
        " file",
        fileCount !== 1 ? "s" : ""
      ] }),
      selectedCount > 0 && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: styles.statusItem, children: [
        selectedCount,
        " selected"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles.statusRight, children: /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles.statusItem, children: state.currentPath }) })
  ] });
}
function ErrorBanner() {
  const { state, dispatch } = useFileManager();
  if (!state.error) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles.errorBanner, children: [
    /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
      "\u26A0 ",
      state.error
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        className: styles.errorDismiss,
        onClick: () => dispatch({ type: "SET_ERROR", payload: null }),
        children: "Dismiss"
      }
    )
  ] });
}
var defaultProps = {
  size: 20,
  color: "currentColor"
};
var FolderIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z", fill: "rgba(251, 191, 36, 0.2)", stroke: "rgb(251, 191, 36)" }) });
var FolderOpenIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M5 19a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v1", fill: "rgba(251, 191, 36, 0.2)", stroke: "rgb(251, 191, 36)" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M20 12H8l-4 8h16l4-8z", fill: "rgba(251, 191, 36, 0.15)", stroke: "rgb(251, 191, 36)" })
] });
var FileIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "14 2 14 8 20 8" })
] });
var ImageIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", ry: "2", stroke: "rgb(59, 130, 246)" }),
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "8.5", cy: "8.5", r: "1.5", stroke: "rgb(59, 130, 246)" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "21 15 16 10 5 21", stroke: "rgb(59, 130, 246)" })
] });
var VideoIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", stroke: "rgb(239, 68, 68)" }),
  /* @__PURE__ */ jsxRuntime.jsx("polygon", { points: "10 8 16 12 10 16 10 8", fill: "rgba(239, 68, 68, 0.3)", stroke: "rgb(239, 68, 68)" })
] });
var AudioIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M9 18V5l12-2v13", stroke: "rgb(168, 85, 247)" }),
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "6", cy: "18", r: "3", fill: "rgba(168, 85, 247, 0.3)", stroke: "rgb(168, 85, 247)" }),
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "18", cy: "16", r: "3", fill: "rgba(168, 85, 247, 0.3)", stroke: "rgb(168, 85, 247)" })
] });
var PdfIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", stroke: "rgb(239, 68, 68)" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "14 2 14 8 20 8", stroke: "rgb(239, 68, 68)" }),
  /* @__PURE__ */ jsxRuntime.jsx("text", { x: "8", y: "17", fontSize: "7", fontWeight: "bold", fill: "rgb(239, 68, 68)", fontFamily: "sans-serif", children: "PDF" })
] });
var CodeIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "16 18 22 12 16 6", stroke: "rgb(34, 197, 94)" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "8 6 2 12 8 18", stroke: "rgb(34, 197, 94)" })
] });
var ArchiveIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "21 8 21 21 3 21 3 8", stroke: "rgb(245, 158, 11)" }),
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "1", y: "3", width: "22", height: "5", rx: "1", fill: "rgba(245, 158, 11, 0.2)", stroke: "rgb(245, 158, 11)" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "10", y1: "12", x2: "14", y2: "12", stroke: "rgb(245, 158, 11)" })
] });
var ArrowBackIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "19", y1: "12", x2: "5", y2: "12" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "12 19 5 12 12 5" })
] });
var ArrowForwardIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "12 5 19 12 12 19" })
] });
var ArrowUpIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", y1: "19", x2: "12", y2: "5" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "5 12 12 5 19 12" })
] });
var GridViewIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "3", y: "3", width: "7", height: "7", rx: "1" }),
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "14", y: "3", width: "7", height: "7", rx: "1" }),
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "14", y: "14", width: "7", height: "7", rx: "1" }),
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "3", y: "14", width: "7", height: "7", rx: "1" })
] });
var ListViewIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8", y1: "6", x2: "21", y2: "6" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8", y1: "12", x2: "21", y2: "12" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8", y1: "18", x2: "21", y2: "18" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "3", y1: "6", x2: "3.01", y2: "6" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "3", y1: "12", x2: "3.01", y2: "12" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "3", y1: "18", x2: "3.01", y2: "18" })
] });
var UploadIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "17 8 12 3 7 8" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", y1: "3", x2: "12", y2: "15" })
] });
var DownloadIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "7 10 12 15 17 10" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
] });
var DeleteIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "3 6 5 6 21 6" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "10", y1: "11", x2: "10", y2: "17" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "14", y1: "11", x2: "14", y2: "17" })
] });
var RenameIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" })
] });
var CopyIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
] });
var CutIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "6", cy: "6", r: "3" }),
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "6", cy: "18", r: "3" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "20", y1: "4", x2: "8.12", y2: "15.88" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "14.47", y1: "14.48", x2: "20", y2: "20" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8.12", y1: "8.12", x2: "12", y2: "12" })
] });
var PasteIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }),
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", ry: "1" })
] });
var SearchIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
] });
var CloseIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })
] });
var ChevronRightIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "9 18 15 12 9 6" }) });
var NewFolderIcon = ({ size = defaultProps.size, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z", fill: "rgba(251, 191, 36, 0.2)", stroke: "rgb(251, 191, 36)" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", y1: "11", x2: "12", y2: "17", stroke: "rgb(251, 191, 36)" }),
  /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "9", y1: "14", x2: "15", y2: "14", stroke: "rgb(251, 191, 36)" })
] });
var RefreshIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "23 4 23 10 17 10" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M20.49 15a9 9 0 1 1-2.12-9.36L23 10" })
] });
var HomeIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
  /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "9 22 9 12 15 12 15 22" })
] });
var CheckIcon = ({ size = defaultProps.size, color = defaultProps.color, className }) => /* @__PURE__ */ jsxRuntime.jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className, children: /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "20 6 9 17 4 12" }) });
var EmptyIcon = ({ size = 80, className }) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { width: size, height: size, viewBox: "0 0 80 80", fill: "none", className, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "15", y: "10", width: "50", height: "60", rx: "4", stroke: "currentColor", strokeWidth: "2", strokeDasharray: "4 4", opacity: "0.3" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M35 35 L45 45 M45 35 L35 45", stroke: "currentColor", strokeWidth: "2", opacity: "0.3" }),
  /* @__PURE__ */ jsxRuntime.jsx("text", { x: "40", y: "65", textAnchor: "middle", fontSize: "8", fill: "currentColor", opacity: "0.4", children: "Empty" })
] });
function getFileIcon(item, size = 20) {
  var _a;
  if (item.isDirectory) return /* @__PURE__ */ jsxRuntime.jsx(FolderIcon, { size });
  const mime = item.mimeType || "";
  const ext = ((_a = item.name.split(".").pop()) == null ? void 0 : _a.toLowerCase()) || "";
  if (mime.startsWith("image/")) return /* @__PURE__ */ jsxRuntime.jsx(ImageIcon, { size });
  if (mime.startsWith("video/")) return /* @__PURE__ */ jsxRuntime.jsx(VideoIcon, { size });
  if (mime.startsWith("audio/")) return /* @__PURE__ */ jsxRuntime.jsx(AudioIcon, { size });
  if (mime === "application/pdf" || ext === "pdf") return /* @__PURE__ */ jsxRuntime.jsx(PdfIcon, { size });
  if (["js", "ts", "jsx", "tsx", "py", "java", "cpp", "c", "h", "css", "html", "json", "xml", "yml", "yaml", "md", "sh", "bat", "ps1"].includes(ext)) return /* @__PURE__ */ jsxRuntime.jsx(CodeIcon, { size });
  if (["zip", "rar", "7z", "tar", "gz", "bz2"].includes(ext)) return /* @__PURE__ */ jsxRuntime.jsx(ArchiveIcon, { size });
  return /* @__PURE__ */ jsxRuntime.jsx(FileIcon, { size });
}

// src/components/Breadcrumb/Breadcrumb.module.css
var Breadcrumb_default = {};
var styles2 = Object.keys(Breadcrumb_default).length > 0 ? Breadcrumb_default : {
  breadcrumb: "breadcrumb",
  crumb: "crumb",
  crumbActive: "crumbActive",
  separator: "separator"
};
function Breadcrumb() {
  const { state, config, navigateTo } = useFileManager();
  const rootPath = config.rootPath || "/";
  const parts = state.currentPath.split("/").filter(Boolean);
  const rootParts = rootPath.split("/").filter(Boolean);
  const crumbs = [
    { label: rootPath === "/" ? "Root" : rootParts[rootParts.length - 1] || "Root", path: rootPath },
    ...parts.slice(rootParts.length).map((part, i) => {
      const pathIndex = rootParts.length + i;
      return {
        label: part,
        path: "/" + parts.slice(0, pathIndex + 1).join("/")
      };
    })
  ];
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles2.breadcrumb, children: crumbs.map((crumb, idx) => {
    const isLast = idx === crumbs.length - 1;
    return /* @__PURE__ */ jsxRuntime.jsxs(React2__default.default.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          className: isLast ? styles2.crumbActive : styles2.crumb,
          onClick: () => !isLast && navigateTo(crumb.path),
          children: [
            idx === 0 && /* @__PURE__ */ jsxRuntime.jsx(HomeIcon, { size: 14 }),
            crumb.label
          ]
        }
      ),
      !isLast && /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles2.separator, children: /* @__PURE__ */ jsxRuntime.jsx(ChevronRightIcon, { size: 12 }) })
    ] }, crumb.path);
  }) });
}

// src/components/ContextMenu/ContextMenu.module.css
var ContextMenu_default = {};
var styles3 = Object.keys(ContextMenu_default).length > 0 ? ContextMenu_default : {
  contextMenuPortal: "contextMenuPortal",
  contextMenuBackdrop: "contextMenuBackdrop",
  menu: "menu",
  menuItem: "menuItem",
  menuItemDanger: "menuItemDanger",
  menuItemIcon: "menuItemIcon",
  menuItemLabel: "menuItemLabel",
  menuItemShortcut: "menuItemShortcut",
  menuSeparator: "menuSeparator"
};
function ContextMenu({ position, item, onClose }) {
  var _a;
  const menuRef = React2.useRef(null);
  const {
    config,
    state,
    navigateTo,
    openPreview,
    openRename,
    openModal,
    cutItems,
    copyItems,
    pasteItems,
    downloadFile,
    selectItem,
    refreshFiles
  } = useFileManager();
  const hasClipboard = state.clipboard.items.length > 0;
  const isSelectionMode = config.selectionMode === true;
  const theme = config.theme || "dark";
  const selectCount = item && state.selectedItems.some((selected) => selected.id === item.id) ? state.selectedItems.length : item ? 1 : state.selectedItems.length;
  const [mounted, setMounted] = React2.useState(false);
  React2.useEffect(() => {
    setMounted(true);
  }, []);
  React2.useEffect(() => {
    const handlePointerDown = (event) => {
      var _a2;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if ((_a2 = menuRef.current) == null ? void 0 : _a2.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [onClose]);
  React2.useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (rect.right > vw) {
        menuRef.current.style.left = `${position.x - rect.width}px`;
      }
      if (rect.bottom > vh) {
        menuRef.current.style.top = `${position.y - rect.height}px`;
      }
    }
  }, [position]);
  const handleAction = (action) => {
    action();
    onClose();
  };
  const selectAndDelete = () => {
    if (!item) return;
    selectItem(item);
    onClose();
    openModal("delete");
  };
  const handleSelect = () => {
    if (!config.onFileSelect) return;
    const items = item && state.selectedItems.some((selected) => selected.id === item.id) ? state.selectedItems : item ? [item] : state.selectedItems;
    if (items.length > 0) {
      config.onFileSelect(items);
    }
  };
  const actionItems = item && state.selectedItems.some((selected) => selected.id === item.id) ? state.selectedItems : item ? [item] : state.selectedItems;
  const actionContext = {
    item,
    selectedItems: actionItems,
    currentPath: state.currentPath,
    refresh: refreshFiles
  };
  const customActions = ((_a = config.contextMenuActions) != null ? _a : []).filter((action) => {
    var _a2;
    const scope = (_a2 = action.scope) != null ? _a2 : "item";
    if (scope !== "both" && scope !== (item ? "item" : "background")) return false;
    return action.visible ? action.visible(actionContext) : true;
  });
  const topActions = customActions.filter((action) => action.position === "top");
  const bottomActions = customActions.filter((action) => action.position !== "top");
  const runCustomAction = (action) => {
    onClose();
    Promise.resolve().then(() => action.onClick(actionContext)).catch((error) => console.error(`[modern-fm-pro] Context menu action "${action.id}" failed:`, error));
  };
  const renderCustomActions = (actions) => actions.map((action) => {
    const isDisabled = typeof action.disabled === "function" ? action.disabled(actionContext) : action.disabled === true;
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        className: action.danger ? styles3.menuItemDanger : styles3.menuItem,
        disabled: isDisabled,
        style: isDisabled ? { opacity: 0.5, cursor: "not-allowed" } : void 0,
        onClick: () => runCustomAction(action),
        children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: action.icon }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: action.label }),
          action.shortcut && /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: action.shortcut })
        ]
      },
      action.id
    );
  });
  const menu = /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      "data-fm-root": "true",
      "data-fm-context-menu": "true",
      "data-fm-theme": theme,
      className: styles3.contextMenuPortal,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.contextMenuBackdrop, onClick: onClose, onContextMenu: (e) => {
          e.preventDefault();
          onClose();
        } }),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "div",
          {
            ref: menuRef,
            className: styles3.menu,
            style: { left: position.x, top: position.y },
            children: [
              topActions.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                renderCustomActions(topActions),
                /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.menuSeparator })
              ] }),
              item ? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                item.isDirectory && /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => navigateTo(item.path)),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(FolderOpenIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Open" })
                    ]
                  }
                ),
                !item.isDirectory && isSelectionMode && /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(handleSelect),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(CheckIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsxs("span", { className: styles3.menuItemLabel, children: [
                        "Select (",
                        selectCount,
                        ")"
                      ] })
                    ]
                  }
                ),
                !item.isDirectory && isPreviewable(item.mimeType, item.name) && /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => openPreview(item)),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(FolderOpenIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Preview" })
                    ]
                  }
                ),
                !item.isDirectory && /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => downloadFile(item)),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(DownloadIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Download" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.menuSeparator }),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => cutItems([item])),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(CutIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Cut" }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "Ctrl+X" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => copyItems([item])),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(CopyIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Copy" }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "Ctrl+C" })
                    ]
                  }
                ),
                hasClipboard && /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(pasteItems),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(PasteIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Paste" }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "Ctrl+V" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.menuSeparator }),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => openRename(item)),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(RenameIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Rename" }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "F2" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItemDanger,
                    onClick: () => {
                      selectAndDelete();
                    },
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(DeleteIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Delete" }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "Del" })
                    ]
                  }
                )
              ] }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => openModal("newFolder")),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(NewFolderIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "New Folder" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles3.menuItem,
                    onClick: () => handleAction(() => openModal("upload")),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(UploadIcon, { size: 16 }) }),
                      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Upload Files" })
                    ]
                  }
                ),
                hasClipboard && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.menuSeparator }),
                  /* @__PURE__ */ jsxRuntime.jsxs(
                    "button",
                    {
                      className: styles3.menuItem,
                      onClick: () => handleAction(pasteItems),
                      children: [
                        /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemIcon, children: /* @__PURE__ */ jsxRuntime.jsx(PasteIcon, { size: 16 }) }),
                        /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemLabel, children: "Paste" }),
                        /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles3.menuItemShortcut, children: "Ctrl+V" })
                      ]
                    }
                  )
                ] })
              ] }),
              bottomActions.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles3.menuSeparator }),
                renderCustomActions(bottomActions)
              ] })
            ]
          }
        )
      ]
    }
  );
  if (!mounted) {
    return null;
  }
  return reactDom.createPortal(menu, document.body);
}

// src/components/Modals/Modals.module.css
var Modals_default = {};

// src/components/Modals/modalClassNames.ts
var modalClassNames = {
  overlay: "overlay",
  modal: "modal",
  modalLarge: "modalLarge",
  modalEditor: "modalEditor",
  modalHeader: "modalHeader",
  modalTitle: "modalTitle",
  closeBtn: "closeBtn",
  modalBody: "modalBody",
  modalBodyEditor: "modalBodyEditor",
  modalFooter: "modalFooter",
  btn: "btn",
  btnPrimary: "btnPrimary",
  btnDanger: "btnDanger",
  inputGroup: "inputGroup",
  inputLabel: "inputLabel",
  input: "input",
  saveAsInputRow: "saveAsInputRow",
  saveAsExtension: "saveAsExtension",
  dropZone: "dropZone",
  dropZoneActive: "dropZoneActive",
  dropZoneIcon: "dropZoneIcon",
  dropZoneText: "dropZoneText",
  dropZoneSubtext: "dropZoneSubtext",
  dropZoneBrowse: "dropZoneBrowse",
  fileQueue: "fileQueue",
  fileQueueItem: "fileQueueItem",
  fileQueueInfo: "fileQueueInfo",
  fileQueueName: "fileQueueName",
  fileQueueSize: "fileQueueSize",
  fileQueueError: "fileQueueError",
  progressBar: "progressBar",
  progressFill: "progressFill",
  progressFillSuccess: "progressFillSuccess",
  progressFillError: "progressFillError",
  fileQueueRemove: "fileQueueRemove",
  statusIcon: "statusIcon",
  previewContainer: "previewContainer",
  previewContainerEditor: "previewContainerEditor",
  filerobotEditorHost: "filerobotEditorHost",
  previewImage: "previewImage",
  previewVideo: "previewVideo",
  previewAudio: "previewAudio",
  previewIframe: "previewIframe",
  previewInfo: "previewInfo",
  previewInfoLabel: "previewInfoLabel",
  previewInfoValue: "previewInfoValue",
  deleteMessage: "deleteMessage",
  deleteList: "deleteList",
  deleteListItem: "deleteListItem",
  imagePreviewWrapper: "imagePreviewWrapper",
  editorWrapper: "editorWrapper"
};
var styles4 = Object.keys(Modals_default).length > 0 ? Modals_default : modalClassNames;
function DeleteModal() {
  const { state, closeModal, deleteItems } = useFileManager();
  const items = state.selectedItems;
  if (items.length === 0) return null;
  const handleDelete = async () => {
    await deleteItems();
  };
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles4.overlay, onClick: closeModal, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.modal, onClick: (e) => e.stopPropagation(), children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.modalHeader, children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles4.modalTitle, children: "Delete Confirmation" }),
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles4.closeBtn, onClick: closeModal, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 18 }) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.modalBody, children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.deleteMessage, children: [
        "Are you sure you want to delete ",
        items.length === 1 ? "this item" : `these ${items.length} items`,
        "? This action cannot be undone."
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles4.deleteList, children: items.map((item) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.deleteListItem, children: [
        getFileIcon(item, 16),
        /* @__PURE__ */ jsxRuntime.jsx("span", { children: item.name })
      ] }, item.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles4.modalFooter, children: [
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles4.btn, onClick: closeModal, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntime.jsxs("button", { className: styles4.btnDanger, onClick: handleDelete, children: [
        /* @__PURE__ */ jsxRuntime.jsx(DeleteIcon, { size: 16 }),
        "Delete"
      ] })
    ] })
  ] }) });
}

// src/components/FileGrid/FileGrid.module.css
var FileGrid_default = {};
var styles5 = Object.keys(FileGrid_default).length > 0 ? FileGrid_default : {
  empty: "empty",
  emptyText: "emptyText",
  emptySubtext: "emptySubtext",
  grid: "grid",
  gridItem: "gridItem",
  gridItemSelected: "gridItemSelected",
  iconWrapper: "iconWrapper",
  thumbnail: "thumbnail",
  gridFileName: "gridFileName",
  fileMeta: "fileMeta"
};
function FileGrid({ files, onContextMenu }) {
  const {
    state,
    navigateTo,
    selectItem,
    toggleSelect,
    openPreview,
    clearSelection
  } = useFileManager();
  const handleClick = (e, item) => {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) {
      toggleSelect(item);
    } else {
      selectItem(item);
    }
  };
  const handleDoubleClick = (item) => {
    if (item.isDirectory) {
      navigateTo(item.path);
    } else {
      openPreview(item);
    }
  };
  const handleBackgroundClick = () => {
    clearSelection();
  };
  const handleBackgroundContextMenu = (e) => {
    e.preventDefault();
    onContextMenu(e);
  };
  if (files.length === 0) {
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        className: styles5.empty,
        onClick: handleBackgroundClick,
        onContextMenu: handleBackgroundContextMenu,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(EmptyIcon, {}),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles5.emptyText, children: "This folder is empty" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles5.emptySubtext, children: "Drop files here or use the Upload button" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      className: styles5.grid,
      onClick: handleBackgroundClick,
      onContextMenu: (e) => {
        if (e.target === e.currentTarget) {
          onContextMenu(e);
        }
      },
      children: files.map((item) => {
        var _a;
        const isSelected = state.selectedItems.some((s) => s.id === item.id);
        const isImage = (_a = item.mimeType) == null ? void 0 : _a.startsWith("image/");
        return /* @__PURE__ */ jsxRuntime.jsxs(
          "div",
          {
            className: isSelected ? styles5.gridItemSelected : styles5.gridItem,
            onClick: (e) => handleClick(e, item),
            onDoubleClick: () => handleDoubleClick(item),
            onContextMenu: (e) => {
              e.stopPropagation();
              if (!isSelected) {
                selectItem(item);
              }
              onContextMenu(e, item);
            },
            children: [
              /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles5.iconWrapper, children: isImage && item.thumbnailUrl ? /* @__PURE__ */ jsxRuntime.jsx(
                "img",
                {
                  src: item.thumbnailUrl,
                  alt: item.name,
                  className: styles5.thumbnail,
                  loading: "lazy"
                }
              ) : getFileIcon(item, 42) }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles5.gridFileName, title: item.name, children: truncateFileName(item.name, 15) }),
              !item.isDirectory && /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles5.fileMeta, children: formatFileSize(item.size) })
            ]
          },
          item.id
        );
      })
    }
  );
}

// src/components/FileList/FileList.module.css
var FileList_default = {};
var styles6 = Object.keys(FileList_default).length > 0 ? FileList_default : {
  sortIndicator: "sortIndicator",
  listEmpty: "listEmpty",
  listEmptyText: "listEmptyText",
  listEmptySubtext: "listEmptySubtext",
  fileListTable: "fileListTable",
  fileListHeader: "fileListHeader",
  fileListHeaderRow: "fileListHeaderRow",
  fileListBody: "fileListBody",
  fileListRow: "fileListRow",
  fileListRowSelected: "fileListRowSelected",
  checkbox: "checkbox",
  checkboxHeaderCell: "checkboxHeaderCell",
  headerCell: "headerCell",
  headerCellActive: "headerCellActive",
  listCheckboxCell: "listCheckboxCell",
  listNameCell: "listNameCell",
  listFileName: "listFileName",
  listSizeCell: "listSizeCell",
  listTypeCell: "listTypeCell",
  listDateCell: "listDateCell",
  listNameHeaderCell: "listNameHeaderCell",
  listSizeHeaderCell: "listSizeHeaderCell",
  listTypeHeaderCell: "listTypeHeaderCell",
  listDateHeaderCell: "listDateHeaderCell"
};
function FileList({ files, onContextMenu }) {
  const {
    state,
    navigateTo,
    selectItem,
    toggleSelect,
    openPreview,
    clearSelection,
    setSort
  } = useFileManager();
  const handleClick = (e, item) => {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) {
      toggleSelect(item);
    } else {
      selectItem(item);
    }
  };
  const handleDoubleClick = (item) => {
    if (item.isDirectory) {
      navigateTo(item.path);
    } else {
      openPreview(item);
    }
  };
  const handleSort = (field) => {
    const newOrder = state.sortConfig.field === field && state.sortConfig.order === "asc" ? "desc" : "asc";
    setSort({ field, order: newOrder });
  };
  const getSortIndicator = (field) => {
    if (state.sortConfig.field !== field) return null;
    return /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles6.sortIndicator, children: state.sortConfig.order === "asc" ? "\u25B2" : "\u25BC" });
  };
  const handleBackgroundContextMenu = (e) => {
    e.preventDefault();
    onContextMenu(e);
  };
  if (files.length === 0) {
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        className: styles6.listEmpty,
        onClick: () => clearSelection(),
        onContextMenu: handleBackgroundContextMenu,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(EmptyIcon, {}),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles6.listEmptyText, children: "This folder is empty" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles6.listEmptySubtext, children: "Drop files here or use the Upload button" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles6.fileListTable, role: "table", children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.fileListHeader, role: "rowgroup", children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles6.fileListHeaderRow, role: "row", children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.checkboxHeaderCell, role: "columnheader", children: /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          type: "checkbox",
          className: styles6.checkbox,
          checked: state.selectedItems.length === files.length && files.length > 0,
          onChange: (e) => {
            if (e.target.checked) {
              files.forEach((f) => toggleSelect(f));
            } else {
              clearSelection();
            }
          }
        }
      ) }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listNameHeaderCell, role: "columnheader", children: /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          className: state.sortConfig.field === "name" ? styles6.headerCellActive : styles6.headerCell,
          onClick: () => handleSort("name"),
          children: [
            "Name ",
            getSortIndicator("name")
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listSizeHeaderCell, role: "columnheader", children: /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          className: state.sortConfig.field === "size" ? styles6.headerCellActive : styles6.headerCell,
          onClick: () => handleSort("size"),
          children: [
            "Size ",
            getSortIndicator("size")
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listTypeHeaderCell, role: "columnheader", children: /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          className: state.sortConfig.field === "type" ? styles6.headerCellActive : styles6.headerCell,
          onClick: () => handleSort("type"),
          children: [
            "Type ",
            getSortIndicator("type")
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listDateHeaderCell, role: "columnheader", children: /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          className: state.sortConfig.field === "modifiedAt" ? styles6.headerCellActive : styles6.headerCell,
          onClick: () => handleSort("modifiedAt"),
          children: [
            "Modified ",
            getSortIndicator("modifiedAt")
          ]
        }
      ) })
    ] }) }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.fileListBody, role: "rowgroup", children: files.map((item) => {
      const isSelected = state.selectedItems.some((s) => s.id === item.id);
      const rowClassName = isSelected ? `${styles6.fileListRow} ${styles6.fileListRowSelected}` : styles6.fileListRow;
      return /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          className: rowClassName,
          role: "row",
          onClick: (e) => handleClick(e, item),
          onDoubleClick: () => handleDoubleClick(item),
          onContextMenu: (e) => {
            e.stopPropagation();
            if (!isSelected) selectItem(item);
            onContextMenu(e, item);
          },
          children: [
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listCheckboxCell, role: "cell", children: /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "checkbox",
                className: styles6.checkbox,
                checked: isSelected,
                onChange: () => toggleSelect(item),
                onClick: (e) => e.stopPropagation()
              }
            ) }),
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles6.listNameCell, role: "cell", children: [
              getFileIcon(item, 18),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles6.listFileName, children: item.name })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listSizeCell, role: "cell", children: item.isDirectory ? "\u2014" : formatFileSize(item.size) }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listTypeCell, role: "cell", children: item.isDirectory ? "Folder" : getFileExtension(item.name).toUpperCase() || "\u2014" }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles6.listDateCell, role: "cell", children: formatDate(item.modifiedAt) })
          ]
        },
        item.id
      );
    }) })
  ] });
}
var styles7 = Object.keys(Modals_default).length > 0 ? Modals_default : modalClassNames;
function InputModal() {
  const { state, closeModal, createFolder, renameItem } = useFileManager();
  const isRename = state.activeModal === "rename";
  const item = state.renameItem;
  const [value, setValue] = React2.useState("");
  const [error, setError] = React2.useState("");
  const inputRef = React2.useRef(null);
  React2.useEffect(() => {
    if (isRename && item) {
      setValue(item.name);
    } else {
      setValue("");
    }
    setTimeout(() => {
      var _a, _b;
      (_a = inputRef.current) == null ? void 0 : _a.focus();
      (_b = inputRef.current) == null ? void 0 : _b.select();
    }, 100);
  }, [isRename, item]);
  const validate = (name) => {
    if (!name.trim()) return "Name cannot be empty";
    if (/[<>:"/\\|?*]/.test(name)) return "Name contains invalid characters";
    return "";
  };
  const handleSubmit = async () => {
    const err = validate(value);
    if (err) {
      setError(err);
      return;
    }
    if (isRename && item) {
      await renameItem(item, value.trim());
    } else {
      await createFolder(value.trim());
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "Escape") {
      closeModal();
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles7.overlay, onClick: closeModal, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles7.modal, onClick: (e) => e.stopPropagation(), children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles7.modalHeader, children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles7.modalTitle, children: isRename ? "Rename" : "New Folder" }),
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles7.closeBtn, onClick: closeModal, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 18 }) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles7.modalBody, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles7.inputGroup, children: [
      /* @__PURE__ */ jsxRuntime.jsx("label", { className: styles7.inputLabel, children: isRename ? "New name" : "Folder name" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          ref: inputRef,
          type: "text",
          className: styles7.input,
          value,
          onChange: (e) => {
            setValue(e.target.value);
            setError("");
          },
          onKeyDown: handleKeyDown,
          placeholder: isRename ? "Enter new name" : "Enter folder name"
        }
      ),
      error && /* @__PURE__ */ jsxRuntime.jsx("span", { style: { color: "var(--fm-danger)", fontSize: "var(--fm-font-size-xs)" }, children: error })
    ] }) }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles7.modalFooter, children: [
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles7.btn, onClick: closeModal, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: styles7.btnPrimary,
          onClick: handleSubmit,
          disabled: !value.trim(),
          children: isRename ? "Rename" : "Create"
        }
      )
    ] })
  ] }) });
}
var styles8 = Object.keys(Modals_default).length > 0 ? Modals_default : modalClassNames;
var filerobotGlobalScope = globalThis;
filerobotGlobalScope.React = React2__default.default;
var FilerobotImageEditor = React2.lazy(
  () => typeof window === "undefined" ? Promise.resolve({ default: (() => null) }) : import('react-filerobot-image-editor')
);
function ClientOnly({ children }) {
  const [mounted, setMounted] = React2.useState(false);
  React2.useEffect(() => setMounted(true), []);
  return mounted ? /* @__PURE__ */ jsxRuntime.jsx(jsxRuntime.Fragment, { children }) : null;
}
function getMonacoLanguage(ext) {
  const map = {
    "js": "javascript",
    "jsx": "javascript",
    "ts": "typescript",
    "tsx": "typescript",
    "json": "json",
    "html": "html",
    "css": "css",
    "md": "markdown",
    "xml": "xml",
    "yaml": "yaml",
    "yml": "yaml",
    "py": "python",
    "java": "java",
    "c": "c",
    "cpp": "cpp",
    "h": "cpp",
    "sh": "shell",
    "sql": "sql",
    "php": "php",
    "rb": "ruby",
    "go": "go"
  };
  return map[ext.toLowerCase()] || "plaintext";
}
function formatXml(xml) {
  const PAD = "  ";
  let pad = 0;
  let out = "";
  const nodes = xml.replace(/>\s*</g, "><").replace(/></g, ">\n<").split("\n");
  for (const raw of nodes) {
    const node = raw.trim();
    if (!node) continue;
    const isClosingTag = /^<\//.test(node);
    const isVoidLike = /\/>$/.test(node) || /^<\?/.test(node) || /^<!--[\s\S]*-->$/.test(node) || /^<!DOCTYPE/i.test(node);
    const isOpeningTag = /^<[^/!?]/.test(node) && !isVoidLike;
    const closesOnSameLine = isOpeningTag && /<\/[^>]+>$/.test(node);
    if (isClosingTag) {
      pad = Math.max(pad - 1, 0);
    }
    out += PAD.repeat(pad) + node + "\n";
    if (isOpeningTag && !closesOnSameLine) {
      pad += 1;
    }
  }
  return out.trim();
}
function formatMarkdown(markdown) {
  const normalized = markdown.replace(/\r\n?/g, "\n").split("\n").map((line) => line.replace(/[ \t]+$/, "")).join("\n").replace(/\n{3,}/g, "\n\n");
  return normalized.replace(/\s+$/, "") + "\n";
}
var textFormattersRegistered = false;
var registerTextFormatters = (monaco) => {
  if (textFormattersRegistered) return;
  textFormattersRegistered = true;
  monaco.languages.registerDocumentFormattingEditProvider("xml", {
    provideDocumentFormattingEdits(model) {
      return [{ range: model.getFullModelRange(), text: formatXml(model.getValue()) }];
    }
  });
  monaco.languages.registerDocumentFormattingEditProvider("markdown", {
    provideDocumentFormattingEdits(model) {
      return [{ range: model.getFullModelRange(), text: formatMarkdown(model.getValue()) }];
    }
  });
};
function PreviewModal() {
  var _a, _b, _c;
  const { state, dispatch, closeModal, adapter, config, downloadFile, saveFileContent } = useFileManager();
  const item = state.previewItem;
  const [textContent, setTextContent] = React2.useState(null);
  const [originalText, setOriginalText] = React2.useState(null);
  const [isSaving, setIsSaving] = React2.useState(false);
  const [isImageEditorOpen, setIsImageEditorOpen] = React2.useState(false);
  const [isSaveAs, setIsSaveAs] = React2.useState(false);
  const [saveAsBaseName, setSaveAsBaseName] = React2.useState("");
  const [previewVersion, setPreviewVersion] = React2.useState(0);
  React2.useEffect(() => {
    if (!isImageEditorOpen) {
      return;
    }
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args.map((arg) => {
        if (typeof arg === "string") {
          return arg;
        }
        return String(arg);
      }).join(" ");
      const isInvalidPropWarning = message.includes("React does not recognize the") || message.includes("non-boolean attribute");
      if (isInvalidPropWarning) {
        return;
      }
      originalConsoleError(...args);
    };
    return () => {
      console.error = originalConsoleError;
    };
  }, [isImageEditorOpen]);
  React2.useEffect(() => {
    if (!item) return;
    const ext2 = getFileExtension(item.name);
    const textExts = ["txt", "md", "json", "xml", "csv", "log", "js", "ts", "jsx", "tsx", "css", "html", "py", "java", "cpp", "c", "h", "sh", "yml", "yaml"];
    if (textExts.includes(ext2)) {
      adapter.downloadFile(item.path).then((blob) => blob.text()).then((text) => {
        setTextContent(text);
        setOriginalText(text);
      }).catch(() => setTextContent("Failed to load file content"));
    }
    setSaveAsBaseName(getFileBaseName(item.name));
  }, [item, adapter]);
  const [blobPreview, setBlobPreview] = React2.useState(null);
  React2.useEffect(() => {
    var _a2, _b2, _c2;
    if (!item || !adapter.getPreviewBlob) return;
    const ext2 = getFileExtension(item.name);
    const needsBlob = ((_a2 = item.mimeType) == null ? void 0 : _a2.startsWith("image/")) || ((_b2 = item.mimeType) == null ? void 0 : _b2.startsWith("video/")) || ((_c2 = item.mimeType) == null ? void 0 : _c2.startsWith("audio/")) || item.mimeType === "application/pdf" || ext2 === "pdf";
    if (!needsBlob) return;
    let objectUrl = null;
    let cancelled = false;
    const path = item.path;
    adapter.getPreviewBlob(path).then((blob) => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setBlobPreview({ path, url: objectUrl });
    }).catch(() => {
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item, adapter, previewVersion]);
  if (!item) return null;
  const blobPreviewUrl = blobPreview && blobPreview.path === item.path ? blobPreview.url : null;
  const saveAsExtension = getFileExtension(item.name);
  const getSaveAsFullName = (baseName) => saveAsExtension ? `${baseName}.${saveAsExtension}` : baseName;
  const saveAsFullName = getSaveAsFullName(saveAsBaseName.trim());
  const openSaveAs = () => {
    setSaveAsBaseName(getFileBaseName(item.name));
    setIsSaveAs(true);
  };
  const handleSaveAsBaseNameChange = (value) => {
    let next = value.replace(/[/\\]/g, "");
    if (saveAsExtension && next.toLowerCase().endsWith(`.${saveAsExtension}`)) {
      next = next.slice(0, -(saveAsExtension.length + 1));
    }
    setSaveAsBaseName(next);
  };
  const editorTheme = config.theme === "light" ? {
    palette: {
      "bg-primary": "#ffffff",
      "bg-secondary": "#f8fafc",
      "bg-hover": "#f1f5f9",
      "bg-primary-light": "#eef2ff",
      "bg-primary-hover": "#eef2ff",
      "bg-primary-active": "#e8f0ff",
      "bg-primary-stateless": "#cbd5e1",
      "bg-stateless": "#ffffff",
      "bg-active": "#eef2ff",
      "bg-tooltip": "#0f172a",
      "txt-primary": "#111827",
      "txt-placeholder": "#64748b",
      "txt-secondary": "#475569",
      "icon-primary": "#334155",
      "icons-primary-hover": "#4f46e5",
      "icons-secondary": "#64748b",
      "icons-secondary-hover": "#475569",
      "icons-muted": "#94a3b8",
      "icons-invert": "#ffffff",
      "btn-primary-text": "#ffffff",
      "btn-disabled-text": "#94a3b8",
      "link-stateless": "#4f46e5",
      "link-hover": "#4338ca",
      "link-active": "#3730a3",
      "borders-primary": "#dbe3ef",
      "borders-primary-hover": "#94a3b8",
      "borders-secondary": "#dbe3ef",
      "borders-button": "#cbd5e1",
      "borders-item": "#cbd5e1",
      "borders-base-light": "#e0e7ff",
      "borders-base-medium": "#c7d2fe",
      "border-primary-stateless": "#cbd5e1",
      "accent-primary": "#4f46e5",
      "accent-primary-hover": "#4338ca",
      "accent-primary-active": "#4338ca",
      "accent-primary-disabled": "#a5b4fc",
      "accent-stateless": "#4f46e5",
      "active-secondary": "#ffffff",
      "active-secondary-hover": "rgba(79, 70, 229, 0.08)",
      "light-shadow": "rgba(15, 23, 42, 0.12)",
      "medium-shadow": "rgba(15, 23, 42, 0.18)",
      "large-shadow": "rgba(15, 23, 42, 0.24)",
      "x-large-shadow": "rgba(15, 23, 42, 0.35)"
    },
    typography: {
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    }
  } : {
    palette: {
      "bg-primary": "#0f172a",
      "bg-secondary": "#111827",
      "bg-hover": "#1f2937",
      "bg-primary-light": "#1e293b",
      "bg-primary-hover": "#253044",
      "bg-primary-active": "#1e293b",
      "bg-primary-stateless": "#334155",
      "bg-stateless": "#1f2937",
      "bg-active": "#312e81",
      "bg-tooltip": "#020617",
      "txt-primary": "#e5e7eb",
      "txt-placeholder": "#94a3b8",
      "txt-secondary": "#cbd5e1",
      "icon-primary": "#e2e8f0",
      "icons-primary-hover": "#c7d2fe",
      "icons-secondary": "#94a3b8",
      "icons-secondary-hover": "#e2e8f0",
      "icons-muted": "#64748b",
      "icons-invert": "#ffffff",
      "btn-primary-text": "#ffffff",
      "btn-disabled-text": "#64748b",
      "link-stateless": "#a5b4fc",
      "link-hover": "#c7d2fe",
      "link-active": "#e0e7ff",
      "borders-primary": "#334155",
      "borders-primary-hover": "#475569",
      "borders-secondary": "#243041",
      "borders-button": "#475569",
      "borders-item": "#334155",
      "borders-base-light": "#312e81",
      "borders-base-medium": "#4338ca",
      "border-primary-stateless": "#334155",
      "accent-primary": "#818cf8",
      "accent-primary-hover": "#6366f1",
      "accent-primary-active": "#a5b4fc",
      "accent-primary-disabled": "#4f46e5",
      "accent-stateless": "#818cf8",
      "active-secondary": "#ffffff",
      "active-secondary-hover": "rgba(165, 180, 252, 0.08)",
      "light-shadow": "rgba(0, 0, 0, 0.45)",
      "medium-shadow": "rgba(0, 0, 0, 0.55)",
      "large-shadow": "rgba(0, 0, 0, 0.65)",
      "x-large-shadow": "rgba(0, 0, 0, 0.78)"
    },
    typography: {
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    }
  };
  const rawPreviewUrl = adapter.getPreviewUrl(item.path);
  const previewUrl = adapter.getPreviewBlob ? blobPreviewUrl != null ? blobPreviewUrl : "" : `${rawPreviewUrl}${rawPreviewUrl.includes("?") ? "&" : "?"}v=${previewVersion}`;
  const ext = getFileExtension(item.name);
  const isImage = (_a = item.mimeType) == null ? void 0 : _a.startsWith("image/");
  const isVideo = (_b = item.mimeType) == null ? void 0 : _b.startsWith("video/");
  const isAudio = (_c = item.mimeType) == null ? void 0 : _c.startsWith("audio/");
  const isPdf = item.mimeType === "application/pdf" || ext === "pdf";
  const isText = textContent !== null;
  const isDirty = originalText !== null && textContent !== originalText;
  const handleSaveText = async () => {
    if (!textContent || isSaving) return;
    const confirmed = window.confirm(
      `Are you sure you want to save changes to "${item.name}"?

This will overwrite the existing file.`
    );
    if (!confirmed) return;
    setIsSaving(true);
    try {
      await saveFileContent(item.path, textContent);
      setOriginalText(textContent);
      setIsSaveAs(false);
    } catch (error) {
      console.error("Save failed", error);
      alert("Failed to save file. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };
  const handleSaveAsText = async () => {
    if (!textContent || isSaving || !saveAsBaseName.trim()) return;
    setIsSaving(true);
    try {
      const parentPath = item.path.substring(0, item.path.lastIndexOf(item.name));
      const newPath = parentPath + saveAsFullName;
      await saveFileContent(newPath, textContent);
      setIsSaveAs(false);
      closeModal();
    } catch (error) {
      console.error("Save As failed", error);
      alert("Failed to save file. Please try again.");
      setIsSaving(false);
    }
  };
  const handleSaveAsImage = async () => {
    if (isSaving || !saveAsBaseName.trim()) return;
    setIsSaving(true);
    try {
      const blob = await adapter.downloadFile(item.path);
      const parentPath = item.path.substring(0, item.path.lastIndexOf(item.name));
      const newPath = parentPath + saveAsFullName;
      await saveFileContent(newPath, blob);
      setIsSaveAs(false);
      closeModal();
    } catch (error) {
      console.error("Save As failed", error);
      alert("Failed to save file. Please try again.");
      setIsSaving(false);
    }
  };
  const handleSaveImage = async (editedImageObject) => {
    if (!isSaveAs) {
      const confirmed = window.confirm(
        `Are you sure you want to save changes to "${item.name}"?

This will overwrite the existing image.`
      );
      if (!confirmed) {
        setIsImageEditorOpen(false);
        return;
      }
    }
    setIsSaving(true);
    try {
      const { imageBase64, imageCanvas, mimeType } = editedImageObject != null ? editedImageObject : {};
      let blob;
      if (imageBase64) {
        const res = await fetch(imageBase64);
        blob = await res.blob();
      } else if (imageCanvas instanceof HTMLCanvasElement) {
        blob = await new Promise((resolve, reject) => {
          imageCanvas.toBlob(
            (canvasBlob) => {
              if (canvasBlob) {
                resolve(canvasBlob);
                return;
              }
              reject(new Error("Failed to generate image blob from canvas"));
            },
            mimeType || item.mimeType || "image/png"
          );
        });
      } else {
        throw new Error("No editable image data returned from the editor");
      }
      if (isSaveAs && saveAsBaseName.trim()) {
        const parentPath = item.path.substring(0, item.path.lastIndexOf(item.name));
        const newPath = parentPath + saveAsFullName;
        await saveFileContent(newPath, blob);
        setIsSaveAs(false);
        closeModal();
      } else {
        const savedItem = await saveFileContent(item.path, blob);
        dispatch({ type: "SET_PREVIEW_ITEM", payload: savedItem });
        setPreviewVersion((prev) => prev + 1);
        setIsSaveAs(false);
        setIsImageEditorOpen(false);
      }
    } catch (error) {
      console.error("Failed to save image", error);
      alert("Failed to save image. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      className: styles8.overlay,
      style: isImageEditorOpen ? { pointerEvents: "none" } : void 0,
      onMouseDown: (e) => {
        if (e.target === e.currentTarget && !isImageEditorOpen) closeModal();
      },
      children: /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          className: `${styles8.modalLarge} ${isImageEditorOpen ? styles8.modalEditor : ""}`,
          style: isImageEditorOpen ? { pointerEvents: "none" } : void 0,
          onClick: (e) => e.stopPropagation(),
          children: [
            !isImageEditorOpen && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles8.modalHeader, children: [
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.modalTitle, children: isSaveAs ? "Save As Name" : `${item.name} ${isDirty ? "*" : ""}` }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "button",
                {
                  className: styles8.closeBtn,
                  onClick: closeModal,
                  title: "Close",
                  children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 18 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(
              "div",
              {
                className: `${styles8.modalBody} ${isImageEditorOpen ? styles8.modalBodyEditor : ""}`,
                style: { display: "flex", flexDirection: "column" },
                children: [
                  isSaveAs && !isImageEditorOpen && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles8.saveAsInputRow, children: [
                    /* @__PURE__ */ jsxRuntime.jsx(
                      "input",
                      {
                        autoFocus: true,
                        "aria-label": "Save As Name",
                        className: styles8.input,
                        value: saveAsBaseName,
                        onChange: (e) => handleSaveAsBaseNameChange(e.target.value)
                      }
                    ),
                    saveAsExtension && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: styles8.saveAsExtension, children: [
                      ".",
                      saveAsExtension
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntime.jsxs(
                    "div",
                    {
                      className: `${styles8.previewContainer} ${isImageEditorOpen ? styles8.previewContainerEditor : ""}`,
                      style: {
                        flex: isSaveAs && isImage && !isImageEditorOpen ? "0 0 auto" : isImageEditorOpen ? "1 1 auto" : 1,
                        minHeight: isImageEditorOpen ? 0 : isSaveAs && isImage ? 0 : 400,
                        display: isSaveAs && isImage && !isImageEditorOpen ? "none" : void 0
                      },
                      children: [
                        isImage && !isImageEditorOpen && !isSaveAs && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles8.imagePreviewWrapper, children: previewUrl ? /* @__PURE__ */ jsxRuntime.jsx(
                          "img",
                          {
                            src: previewUrl,
                            alt: item.name,
                            className: styles8.previewImage
                          }
                        ) : /* @__PURE__ */ jsxRuntime.jsx("div", { style: { padding: 24, textAlign: "center", opacity: 0.7 }, children: "Yukleniyor..." }) }),
                        isImageEditorOpen && /* @__PURE__ */ jsxRuntime.jsx(
                          "div",
                          {
                            className: styles8.filerobotEditorHost,
                            "data-fm-filerobot-editor": "true",
                            style: { pointerEvents: "auto" },
                            children: /* @__PURE__ */ jsxRuntime.jsx(ClientOnly, { children: /* @__PURE__ */ jsxRuntime.jsx(React2.Suspense, { fallback: /* @__PURE__ */ jsxRuntime.jsx("div", { style: { padding: 24, textAlign: "center", opacity: 0.7 }, children: "Yukleniyor..." }), children: /* @__PURE__ */ jsxRuntime.jsx(
                              FilerobotImageEditor,
                              {
                                source: previewUrl,
                                theme: editorTheme,
                                observePluginContainerSize: true,
                                onSave: handleSaveImage,
                                onClose: () => {
                                  setIsImageEditorOpen(false);
                                  setIsSaveAs(false);
                                },
                                closeAfterSave: true,
                                annotationsCommon: {
                                  fill: "#ff0000"
                                },
                                Text: { text: "Add Text" },
                                savingPixelRatio: 1,
                                previewPixelRatio: 1,
                                defaultSavedImageName: isSaveAs ? saveAsFullName : item.name
                              }
                            ) }) })
                          }
                        ),
                        isVideo && (previewUrl ? /* @__PURE__ */ jsxRuntime.jsx("video", { src: previewUrl, controls: true, className: styles8.previewVideo }) : /* @__PURE__ */ jsxRuntime.jsx("div", { style: { padding: 24, textAlign: "center", opacity: 0.7 }, children: "Yukleniyor..." })),
                        isAudio && (previewUrl ? /* @__PURE__ */ jsxRuntime.jsx("audio", { src: previewUrl, controls: true, className: styles8.previewAudio }) : /* @__PURE__ */ jsxRuntime.jsx("div", { style: { padding: 24, textAlign: "center", opacity: 0.7 }, children: "Yukleniyor..." })),
                        isPdf && (previewUrl ? /* @__PURE__ */ jsxRuntime.jsx("iframe", { src: previewUrl, className: styles8.previewIframe, title: item.name }) : /* @__PURE__ */ jsxRuntime.jsx("div", { style: { padding: 24, textAlign: "center", opacity: 0.7 }, children: "Yukleniyor..." })),
                        isText && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles8.editorWrapper, style: { width: "100%", height: "500px", border: "1px solid var(--fm-border)" }, children: /* @__PURE__ */ jsxRuntime.jsx(
                          Editor__default.default,
                          {
                            height: "100%",
                            defaultLanguage: getMonacoLanguage(ext),
                            theme: "vs-dark",
                            value: textContent,
                            onChange: (val) => setTextContent(val || ""),
                            beforeMount: registerTextFormatters,
                            options: {
                              minimap: { enabled: false },
                              fontSize: 14,
                              wordWrap: "on",
                              // Avoid the "Rendering paused for long line" notice on minified/long-line files.
                              stopRenderingLineAfter: -1
                            }
                          }
                        ) })
                      ]
                    }
                  ),
                  !isImageEditorOpen && !isSaveAs && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles8.previewInfo, style: { marginTop: 16 }, children: [
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoLabel, children: "Size" }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoValue, children: formatFileSize(item.size) }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoLabel, children: "Path" }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoValue, children: item.path }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoLabel, children: "Modified" }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles8.previewInfoValue, children: formatDate(item.modifiedAt) })
                  ] })
                ]
              }
            ),
            !isImageEditorOpen && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles8.modalFooter, children: [
              isText && !isSaveAs && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  "button",
                  {
                    className: styles8.btnPrimary,
                    onClick: handleSaveText,
                    disabled: !isDirty || isSaving,
                    children: isSaving ? "Saving..." : "Save"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles8.btn, onClick: openSaveAs, children: "Save As..." })
              ] }),
              isImage && !isSaveAs && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles8.btnPrimary, onClick: () => setIsImageEditorOpen(true), children: "Edit Image" }),
                /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles8.btn, onClick: openSaveAs, children: "Save As..." })
              ] }),
              isSaveAs && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles8.btn, onClick: () => setIsSaveAs(false), children: "Cancel" }),
                /* @__PURE__ */ jsxRuntime.jsx("div", { style: { flex: 1 } }),
                /* @__PURE__ */ jsxRuntime.jsx(
                  "button",
                  {
                    className: styles8.btnPrimary,
                    onClick: isText ? handleSaveAsText : handleSaveAsImage,
                    disabled: isSaving || !saveAsBaseName.trim(),
                    children: isSaving ? "Saving..." : "Save As"
                  }
                )
              ] }),
              !isSaveAs && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
                /* @__PURE__ */ jsxRuntime.jsx("div", { style: { flex: 1 } }),
                /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles8.btn, onClick: closeModal, children: "Close" }),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    className: styles8.btnPrimary,
                    onClick: () => downloadFile(item),
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx(DownloadIcon, { size: 16 }),
                      "Download"
                    ]
                  }
                )
              ] })
            ] })
          ]
        }
      )
    }
  );
}

// src/components/Sidebar/Sidebar.module.css
var Sidebar_default = {};
var styles9 = Object.keys(Sidebar_default).length > 0 ? Sidebar_default : {
  treeItem: "treeItem",
  treeItemActive: "treeItemActive",
  toggleIcon: "toggleIcon",
  toggleIconExpanded: "toggleIconExpanded",
  treeItemName: "treeItemName",
  childrenContainer: "childrenContainer",
  sidebar: "sidebar",
  sidebarHeader: "sidebarHeader",
  treeContainer: "treeContainer",
  rootItem: "rootItem"
};
function TreeNode({ folder, level }) {
  const { state, navigateTo, adapter } = useFileManager();
  const [expanded, setExpanded] = React2.useState(false);
  const [children, setChildren] = React2.useState([]);
  const [loaded, setLoaded] = React2.useState(false);
  const isActive = state.currentPath === folder.path;
  const isInPath = state.currentPath.startsWith(folder.path + "/");
  React2.useEffect(() => {
    if (isInPath && !expanded) {
      setExpanded(true);
    }
  }, [isInPath, expanded]);
  const loadChildren = React2.useCallback(async () => {
    if (!loaded) {
      try {
        const files = await adapter.listFiles(folder.path);
        setChildren(files.filter((f) => f.isDirectory));
        setLoaded(true);
      } catch (e) {
      }
    }
  }, [loaded, adapter, folder.path]);
  const handleToggle = async (e) => {
    e.stopPropagation();
    if (!expanded) {
      await loadChildren();
    }
    setExpanded(!expanded);
  };
  const handleClick = () => {
    navigateTo(folder.path);
    if (!expanded) {
      loadChildren();
      setExpanded(true);
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        className: isActive ? styles9.treeItemActive : styles9.treeItem,
        style: { paddingLeft: `${8 + level * 8}px` },
        onClick: handleClick,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "span",
            {
              className: expanded ? styles9.toggleIconExpanded : styles9.toggleIcon,
              onClick: handleToggle,
              children: /* @__PURE__ */ jsxRuntime.jsx(ChevronRightIcon, { size: 12 })
            }
          ),
          expanded ? /* @__PURE__ */ jsxRuntime.jsx(FolderOpenIcon, { size: 16 }) : /* @__PURE__ */ jsxRuntime.jsx(FolderIcon, { size: 16 }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles9.treeItemName, children: folder.name })
        ]
      }
    ),
    expanded && children.length > 0 && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles9.childrenContainer, children: children.map((child) => /* @__PURE__ */ jsxRuntime.jsx(TreeNode, { folder: child, level: level + 1 }, child.id)) })
  ] });
}
function Sidebar() {
  const { state, navigateTo } = useFileManager();
  const isRootActive = state.currentPath === "/";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles9.sidebar, children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles9.sidebarHeader, children: "Explorer" }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles9.treeContainer, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          className: isRootActive ? styles9.treeItemActive : styles9.rootItem,
          onClick: () => navigateTo("/"),
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(HomeIcon, { size: 16 }),
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles9.treeItemName, children: "Root" })
          ]
        }
      ),
      state.sidebarFolders.map((folder) => /* @__PURE__ */ jsxRuntime.jsx(TreeNode, { folder, level: 0 }, folder.id))
    ] })
  ] });
}

// src/components/Toolbar/Toolbar.module.css
var Toolbar_default = {};
var styles10 = Object.keys(Toolbar_default).length > 0 ? Toolbar_default : {
  toolbar: "toolbar",
  navButtons: "navButtons",
  iconBtn: "iconBtn",
  separator: "separator",
  actions: "actions",
  actionBtn: "actionBtn",
  actionBtnPrimary: "actionBtnPrimary",
  actionBtnDanger: "actionBtnDanger",
  searchWrapper: "searchWrapper",
  searchIcon: "searchIcon",
  searchInput: "searchInput",
  viewToggle: "viewToggle",
  viewToggleBtn: "viewToggleBtn",
  viewToggleBtnActive: "viewToggleBtnActive",
  toolbarCloseBtn: "toolbarCloseBtn",
  categoryFilter: "categoryFilter",
  categoryBtn: "categoryBtn",
  categoryBtnActive: "categoryBtnActive"
};
function Toolbar() {
  const {
    state,
    config,
    goBack,
    goForward,
    goUp,
    refreshFiles,
    openModal,
    deleteItems,
    downloadFile,
    setViewMode,
    setSearch,
    setCategory
  } = useFileManager();
  const canGoBack = state.historyIndex > 0;
  const canGoForward = state.historyIndex < state.navigationHistory.length - 1;
  const rootPath = config.rootPath || "/";
  const canGoUp = state.currentPath !== rootPath && state.currentPath !== "/";
  const hasSelection = state.selectedItems.length > 0;
  const singleFileSelected = state.selectedItems.length === 1 && !state.selectedItems[0].isDirectory;
  const isSelectionMode = config.selectionMode === true;
  const showCategoryFilter = config.showCategoryFilter !== false;
  const hasInitialCategory = config.initialCategory && config.initialCategory !== "all";
  const categories = [
    { id: "all", label: "All", icon: "\u{1F4C1}" },
    { id: "documents", label: "Documents", icon: "\u{1F4C4}" },
    { id: "images", label: "Images", icon: "\u{1F5BC}\uFE0F" },
    { id: "media", label: "Media", icon: "\u{1F3B5}" },
    { id: "other", label: "Other", icon: "\u{1F4E6}" }
  ];
  const handleSelect = () => {
    if (config.onFileSelect && hasSelection) {
      config.onFileSelect(state.selectedItems);
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles10.toolbar, children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles10.navButtons, children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: styles10.iconBtn,
          onClick: goBack,
          disabled: !canGoBack,
          title: "Back",
          children: /* @__PURE__ */ jsxRuntime.jsx(ArrowBackIcon, { size: 18 })
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: styles10.iconBtn,
          onClick: goForward,
          disabled: !canGoForward,
          title: "Forward",
          children: /* @__PURE__ */ jsxRuntime.jsx(ArrowForwardIcon, { size: 18 })
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: styles10.iconBtn,
          onClick: goUp,
          disabled: !canGoUp,
          title: "Go up",
          children: /* @__PURE__ */ jsxRuntime.jsx(ArrowUpIcon, { size: 18 })
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: styles10.iconBtn,
          onClick: refreshFiles,
          title: "Refresh",
          children: /* @__PURE__ */ jsxRuntime.jsx(RefreshIcon, { size: 18 })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles10.separator }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles10.actions, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          className: styles10.actionBtnPrimary,
          onClick: () => openModal("upload"),
          title: "Upload files",
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(UploadIcon, { size: 16 }),
            /* @__PURE__ */ jsxRuntime.jsx("span", { children: "Upload" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          className: styles10.actionBtn,
          onClick: () => openModal("newFolder"),
          title: "New folder",
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(NewFolderIcon, { size: 16 }),
            /* @__PURE__ */ jsxRuntime.jsx("span", { children: "New Folder" })
          ]
        }
      ),
      isSelectionMode && hasSelection && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles10.separator }),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            className: styles10.actionBtnPrimary,
            onClick: handleSelect,
            title: `Select ${state.selectedItems.length} file(s)`,
            children: [
              "\u2713 Select (",
              state.selectedItems.length,
              ")"
            ]
          }
        )
      ] }),
      !isSelectionMode && hasSelection && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles10.separator }),
        singleFileSelected && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            className: styles10.actionBtn,
            onClick: () => downloadFile(state.selectedItems[0]),
            title: "Download",
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(DownloadIcon, { size: 16 }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { children: "Download" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            className: `${styles10.actionBtn} ${styles10.actionBtnDanger}`,
            onClick: () => openModal("delete"),
            title: "Delete selected",
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(DeleteIcon, { size: 16 }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { children: "Delete" })
            ]
          }
        )
      ] })
    ] }),
    showCategoryFilter && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles10.separator }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles10.categoryFilter, children: categories.map((cat) => /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          className: state.activeCategory === cat.id ? styles10.categoryBtnActive : styles10.categoryBtn,
          onClick: () => setCategory(cat.id),
          disabled: hasInitialCategory,
          title: hasInitialCategory ? "Category filter is locked" : cat.label,
          children: [
            /* @__PURE__ */ jsxRuntime.jsx("span", { children: cat.icon }),
            /* @__PURE__ */ jsxRuntime.jsx("span", { children: cat.label })
          ]
        },
        cat.id
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles10.searchWrapper, children: [
      /* @__PURE__ */ jsxRuntime.jsx(SearchIcon, { size: 15, className: styles10.searchIcon }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          type: "text",
          className: styles10.searchInput,
          placeholder: "Search files...",
          value: state.searchQuery,
          onChange: (e) => setSearch(e.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles10.viewToggle, children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: state.viewMode === "grid" ? styles10.viewToggleBtnActive : styles10.viewToggleBtn,
          onClick: () => setViewMode("grid"),
          title: "Grid view",
          children: /* @__PURE__ */ jsxRuntime.jsx(GridViewIcon, { size: 16 })
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          className: state.viewMode === "list" ? styles10.viewToggleBtnActive : styles10.viewToggleBtn,
          onClick: () => setViewMode("list"),
          title: "List view",
          children: /* @__PURE__ */ jsxRuntime.jsx(ListViewIcon, { size: 16 })
        }
      )
    ] }),
    config.onClose && /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        className: styles10.toolbarCloseBtn,
        onClick: config.onClose,
        title: "Close",
        "aria-label": "Close",
        children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 16 })
      }
    )
  ] });
}
var styles11 = Object.keys(Modals_default).length > 0 ? Modals_default : modalClassNames;
function UploadModal() {
  const { state, config, uploadFiles, closeModal, clearUploadProgress } = useFileManager();
  const [files, setFiles] = React2.useState([]);
  const [isDragOver, setIsDragOver] = React2.useState(false);
  const [rejectedFiles, setRejectedFiles] = React2.useState([]);
  const fileInputRef = React2.useRef(null);
  const isUploading = state.uploadProgress.some((p) => p.status === "uploading");
  const hasUploadError = state.uploadProgress.some((p) => p.status === "error");
  React2.useEffect(() => {
    return () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
  }, []);
  const handleClose = () => {
    setFiles([]);
    setRejectedFiles([]);
    setIsDragOver(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    closeModal();
  };
  const category = config.initialCategory || "all";
  const acceptAttribute = getAcceptForCategory(category);
  const hasRestriction = category !== "all";
  const filterFilesByCategory = (fileList) => {
    if (!hasRestriction) return fileList;
    const accepted = [];
    const rejected = [];
    fileList.forEach((file) => {
      if (fileMatchesCategory(file.name, category)) {
        accepted.push(file);
      } else {
        rejected.push(file.name);
      }
    });
    if (rejected.length > 0) {
      setRejectedFiles((prev) => [...prev, ...rejected]);
      setTimeout(() => setRejectedFiles([]), 5e3);
    }
    return accepted;
  };
  const handleDrop = React2.useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    clearUploadProgress();
    const droppedFiles = Array.from(e.dataTransfer.files);
    const filteredFiles = filterFilesByCategory(droppedFiles);
    setFiles((prev) => [...prev, ...filteredFiles]);
  }, [hasRestriction, category, clearUploadProgress]);
  const handleFileSelect = (e) => {
    clearUploadProgress();
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const filteredFiles = filterFilesByCategory(selectedFiles);
      setFiles((prev) => [...prev, ...filteredFiles]);
    }
  };
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };
  const handleUpload = async () => {
    if (files.length === 0 || hasUploadError) return;
    await uploadFiles(files);
    setFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.overlay, onClick: handleClose, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.modalLarge, onClick: (e) => e.stopPropagation(), children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.modalHeader, children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles11.modalTitle, children: "Upload Files" }),
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles11.closeBtn, onClick: handleClose, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 18 }) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.modalBody, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          className: isDragOver ? styles11.dropZoneActive : styles11.dropZone,
          onDragOver: (e) => {
            e.preventDefault();
            setIsDragOver(true);
          },
          onDragLeave: () => setIsDragOver(false),
          onDrop: handleDrop,
          onClick: () => {
            var _a;
            return (_a = fileInputRef.current) == null ? void 0 : _a.click();
          },
          children: [
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.dropZoneIcon, children: /* @__PURE__ */ jsxRuntime.jsx(UploadIcon, { size: 40 }) }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.dropZoneText, children: "Drag & drop files here" }),
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.dropZoneSubtext, children: [
              "or ",
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles11.dropZoneBrowse, children: "browse" }),
              " to select files",
              hasRestriction && /* @__PURE__ */ jsxRuntime.jsxs("div", { style: { marginTop: "8px", fontSize: "0.85em", color: "#fbbf24" }, children: [
                "Only ",
                category,
                " files allowed"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                ref: fileInputRef,
                type: "file",
                multiple: true,
                accept: acceptAttribute,
                style: { display: "none" },
                onChange: handleFileSelect
              }
            )
          ]
        }
      ),
      rejectedFiles.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs("div", { style: {
        padding: "12px",
        background: "rgba(239, 68, 68, 0.1)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        borderRadius: "8px",
        marginTop: "12px",
        fontSize: "0.875rem",
        color: "#fca5a5"
      }, children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { style: { fontWeight: "600", marginBottom: "6px" }, children: "\u274C Rejected files (invalid type):" }),
        /* @__PURE__ */ jsxRuntime.jsx("ul", { style: { margin: 0, paddingLeft: "20px" }, children: rejectedFiles.map((fileName, idx) => /* @__PURE__ */ jsxRuntime.jsx("li", { children: fileName }, idx)) })
      ] }),
      (files.length > 0 || state.uploadProgress.length > 0) && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueue, children: state.uploadProgress.length > 0 ? state.uploadProgress.map((p, idx) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.fileQueueItem, children: [
        getFileIcon({ isDirectory: false, mimeType: p.file.type, name: p.file.name }, 20),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.fileQueueInfo, children: [
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueueName, children: p.file.name }),
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueueSize, children: formatFileSize(p.file.size) }),
          p.status === "error" && p.error && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueueError, children: p.error }),
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.progressBar, children: /* @__PURE__ */ jsxRuntime.jsx(
            "div",
            {
              className: p.status === "success" ? styles11.progressFillSuccess : p.status === "error" ? styles11.progressFillError : styles11.progressFill,
              style: { width: `${p.progress}%` }
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: styles11.statusIcon, children: p.status === "success" ? "\u2713" : p.status === "error" ? "\u2715" : "" }),
        p.status === "error" && /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            className: styles11.fileQueueRemove,
            onClick: clearUploadProgress,
            title: "Dismiss error",
            children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 14 })
          }
        )
      ] }, idx)) : files.map((file, idx) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.fileQueueItem, children: [
        getFileIcon({ isDirectory: false, mimeType: file.type, name: file.name }, 20),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.fileQueueInfo, children: [
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueueName, children: file.name }),
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles11.fileQueueSize, children: formatFileSize(file.size) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            className: styles11.fileQueueRemove,
            onClick: () => removeFile(idx),
            children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, { size: 14 })
          }
        )
      ] }, idx)) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles11.modalFooter, children: [
      /* @__PURE__ */ jsxRuntime.jsx("button", { className: styles11.btn, onClick: handleClose, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          className: styles11.btnPrimary,
          onClick: handleUpload,
          disabled: files.length === 0 || isUploading || hasUploadError,
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(UploadIcon, { size: 16 }),
            isUploading ? "Uploading..." : `Upload ${files.length > 0 ? `(${files.length})` : ""}`
          ]
        }
      )
    ] })
  ] }) });
}

// src/components/FileManager/FileManager.module.css
var FileManager_default = {};
var styles12 = Object.keys(FileManager_default).length > 0 ? FileManager_default : {
  fileManager: "fileManager",
  body: "body",
  content: "content",
  contentArea: "contentArea",
  loadingOverlay: "loadingOverlay",
  spinner: "spinner"
};
function FileManagerInner() {
  var _a;
  const {
    state,
    config,
    navigateTo,
    cutItems,
    copyItems,
    pasteItems,
    deleteItems,
    openModal,
    selectAll,
    refreshFiles
  } = useFileManager();
  const [contextMenu, setContextMenu] = React2.useState(null);
  React2.useEffect(() => {
    navigateTo(state.currentPath);
  }, []);
  React2.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "a":
            e.preventDefault();
            selectAll();
            break;
          case "c":
            e.preventDefault();
            copyItems();
            break;
          case "x":
            e.preventDefault();
            cutItems();
            break;
          case "v":
            e.preventDefault();
            pasteItems();
            break;
        }
      }
      if (e.key === "Delete" && state.selectedItems.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        openModal("delete");
        return;
      }
      if (e.key === "F2" && state.selectedItems.length === 1) {
        e.preventDefault();
        e.stopPropagation();
        openModal("rename");
        return;
      }
      if (e.key === "F5") {
        e.preventDefault();
        e.stopPropagation();
        refreshFiles();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [state.selectedItems, selectAll, copyItems, cutItems, pasteItems, openModal, refreshFiles, deleteItems]);
  const hideSystemFiles = (_a = config.hideSystemFiles) != null ? _a : true;
  const sortedFiles = sortFiles(state.files, state.sortConfig);
  const searchFiltered = filterFiles(sortedFiles, state.searchQuery, hideSystemFiles);
  const processedFiles = filterByCategory(searchFiltered, state.activeCategory);
  const handleContextMenu = React2.useCallback(
    (e, item) => {
      e.preventDefault();
      setContextMenu({
        position: { x: e.clientX, y: e.clientY },
        item
      });
    },
    []
  );
  const closeContextMenu = React2.useCallback(() => {
    setContextMenu(null);
  }, []);
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      className: styles12.fileManager,
      "data-fm-root": "true",
      "data-fm-theme": config.theme || "dark",
      style: {
        height: config.height || "700px",
        width: config.width || "100%"
      },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(Toolbar, {}),
        /* @__PURE__ */ jsxRuntime.jsx(ErrorBanner, {}),
        config.showBreadcrumb !== false && /* @__PURE__ */ jsxRuntime.jsx(Breadcrumb, {}),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: styles12.body, children: [
          config.showSidebar !== false && /* @__PURE__ */ jsxRuntime.jsx(Sidebar, {}),
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles12.content, children: /* @__PURE__ */ jsxRuntime.jsx(
            "div",
            {
              className: styles12.contentArea,
              onContextMenu: (e) => {
                if (e.target !== e.currentTarget) return;
                e.preventDefault();
                handleContextMenu(e);
              },
              children: state.viewMode === "grid" ? /* @__PURE__ */ jsxRuntime.jsx(FileGrid, { files: processedFiles, onContextMenu: handleContextMenu }) : /* @__PURE__ */ jsxRuntime.jsx(FileList, { files: processedFiles, onContextMenu: handleContextMenu })
            }
          ) })
        ] }),
        config.showStatusBar !== false && /* @__PURE__ */ jsxRuntime.jsx(StatusBar, {}),
        contextMenu && /* @__PURE__ */ jsxRuntime.jsx(
          ContextMenu,
          {
            position: contextMenu.position,
            item: contextMenu.item,
            onClose: closeContextMenu
          }
        ),
        state.activeModal === "upload" && /* @__PURE__ */ jsxRuntime.jsx(UploadModal, {}),
        state.activeModal === "preview" && /* @__PURE__ */ jsxRuntime.jsx(PreviewModal, {}),
        (state.activeModal === "newFolder" || state.activeModal === "rename") && /* @__PURE__ */ jsxRuntime.jsx(InputModal, {}),
        state.activeModal === "delete" && /* @__PURE__ */ jsxRuntime.jsx(DeleteModal, {}),
        state.isLoading && /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles12.loadingOverlay, children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: styles12.spinner }) })
      ]
    }
  );
}
function FileManager({ adapter, config = {} }) {
  return /* @__PURE__ */ jsxRuntime.jsx(FileManagerProvider, { adapter, config, children: /* @__PURE__ */ jsxRuntime.jsx(FileManagerInner, {}) });
}

// src/adapters/RestAdapter.ts
var RestAdapter = class {
  constructor(baseUrl = "/api/files") {
    this.baseUrl = baseUrl;
  }
  async listFiles(path) {
    const res = await fetch(
      `${this.baseUrl}?path=${encodeURIComponent(path)}`
    );
    if (!res.ok) throw new Error("Failed to list files");
    return res.json();
  }
  async createFolder(path, name) {
    const res = await fetch(`${this.baseUrl}/folder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, name })
    });
    if (!res.ok) throw new Error("Failed to create folder");
    return res.json();
  }
  async deleteItems(targets) {
    const res = await fetch(this.baseUrl, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths: targets.map((t) => t.path) })
    });
    if (!res.ok) throw new Error("Failed to delete items");
  }
  async renameItem(path, newName) {
    const res = await fetch(`${this.baseUrl}/rename`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, newName })
    });
    if (!res.ok) throw new Error("Failed to rename item");
    return res.json();
  }
  async moveItems(sourcePaths, targetPath) {
    const res = await fetch(`${this.baseUrl}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourcePaths, targetPath })
    });
    if (!res.ok) throw new Error("Failed to move items");
  }
  async copyItems(sourcePaths, targetPath) {
    const res = await fetch(`${this.baseUrl}/copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourcePaths, targetPath })
    });
    if (!res.ok) throw new Error("Failed to copy items");
  }
  async uploadFiles(path, files, onProgress) {
    const formData = new FormData();
    formData.append("path", path);
    files.forEach((file) => formData.append("files", file));
    if (onProgress) {
      onProgress(
        files.map((file) => ({
          file,
          progress: 0,
          status: "uploading"
        }))
      );
    }
    const res = await fetch(`${this.baseUrl}/upload`, {
      method: "POST",
      body: formData
    });
    if (!res.ok) throw new Error("Failed to upload files");
    if (onProgress) {
      onProgress(
        files.map((file) => ({
          file,
          progress: 100,
          status: "success"
        }))
      );
    }
    return res.json();
  }
  async downloadFile(path) {
    const response = await fetch(`${this.baseUrl}/download?path=${encodeURIComponent(path)}`);
    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`);
    }
    return response.blob();
  }
  async saveFileContent(path, content) {
    const formData = new FormData();
    formData.append("path", path);
    if (content instanceof Blob) {
      formData.append("content", content);
    } else {
      formData.append("content", new Blob([content], { type: "text/plain" }));
    }
    const response = await fetch(`${this.baseUrl}/save`, {
      method: "PUT",
      body: formData
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `Save failed: ${response.statusText}`);
    }
    return response.json();
  }
  getPreviewUrl(path) {
    return `${this.baseUrl}/preview?path=${encodeURIComponent(path)}`;
  }
  getDownloadUrl(path) {
    return `${this.baseUrl}/download?path=${encodeURIComponent(path)}`;
  }
  async search(path, query) {
    const res = await fetch(
      `${this.baseUrl}/search?path=${encodeURIComponent(path)}&q=${encodeURIComponent(query)}`
    );
    if (!res.ok) throw new Error("Failed to search files");
    return res.json();
  }
};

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

// src/adapters/shared/apiAuth.ts
async function resolveApiToken(auth) {
  const token = auth.token;
  if (typeof token === "function") return token();
  return token;
}
async function buildAuthHeaders(auth, extra) {
  var _a, _b;
  const headers = __spreadValues({}, extra);
  if (auth.type !== "query") {
    const token = await resolveApiToken(auth);
    if (token) {
      const headerName = (_a = auth.headerName) != null ? _a : "Authorization";
      const scheme = (_b = auth.scheme) != null ? _b : "Bearer";
      headers[headerName] = scheme ? `${scheme} ${token}` : token;
    }
  }
  return headers;
}
async function applyQueryAuth(auth, url) {
  var _a;
  if (auth.type !== "query") return url;
  const token = await resolveApiToken(auth);
  if (!token) return url;
  const param = (_a = auth.queryParam) != null ? _a : "access_token";
  return `${url}${url.includes("?") ? "&" : "?"}${param}=${encodeURIComponent(token)}`;
}
function applyQueryAuthSync(auth, url) {
  var _a;
  if (auth.type !== "query") return url;
  const token = auth.token;
  if (typeof token !== "string" || !token) return url;
  const param = (_a = auth.queryParam) != null ? _a : "access_token";
  return `${url}${url.includes("?") ? "&" : "?"}${param}=${encodeURIComponent(token)}`;
}
function shouldRetryOnUnauthorized(auth, status, attempt) {
  var _a;
  return status === 401 && attempt === 0 && ((_a = auth.retryOnUnauthorized) != null ? _a : true) && typeof auth.token === "function";
}
async function defaultParseErrorMessage(response, fallback) {
  try {
    const data = await response.clone().json();
    if (typeof (data == null ? void 0 : data.error) === "string") return data.error;
    if (typeof (data == null ? void 0 : data.message) === "string") return data.message;
    if (typeof (data == null ? void 0 : data.title) === "string") return data.detail ? `${data.title}: ${data.detail}` : data.title;
  } catch (e) {
  }
  return `${fallback}: ${response.status} ${response.statusText}`;
}

// src/adapters/ApiAdapter.ts
var DEFAULT_ENDPOINTS = {
  list: { url: "", method: "GET" },
  createFolder: { url: "/folder", method: "POST" },
  delete: { url: "", method: "DELETE" },
  rename: { url: "/rename", method: "PATCH" },
  move: { url: "/move", method: "PATCH" },
  copy: { url: "/copy", method: "POST" },
  upload: { url: "/upload", method: "POST" },
  download: { url: "/download", method: "GET" },
  save: { url: "/save", method: "PUT" },
  preview: { url: "/preview", method: "GET" },
  search: { url: "/search", method: "GET" }
};
function isPerItem(endpoint) {
  return endpoint.url.includes("{path}") || endpoint.url.includes("{id}");
}
function buildUrl(baseUrl, template, params) {
  let resolved = template;
  const leftover = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === void 0) continue;
    const placeholder = `{${key}}`;
    if (resolved.includes(placeholder)) {
      resolved = resolved.split(placeholder).join(encodeURIComponent(value));
    } else {
      leftover[key] = value;
    }
  }
  const isAbsolute = /^https?:\/\//i.test(resolved);
  const path = isAbsolute ? resolved : `${baseUrl}${resolved === "" || resolved.startsWith("/") ? resolved : `/${resolved}`}`;
  const search = new URLSearchParams(leftover).toString();
  if (!search) return path;
  return `${path}${path.includes("?") ? "&" : "?"}${search}`;
}
function defaultMapList(raw) {
  if (Array.isArray(raw)) return raw;
  const obj = raw;
  if (Array.isArray(obj == null ? void 0 : obj.items)) return obj.items;
  if (Array.isArray(obj == null ? void 0 : obj.data)) return obj.data;
  if (Array.isArray(obj == null ? void 0 : obj.results)) return obj.results;
  return [];
}
var ApiAdapter = class {
  constructor(config) {
    var _a, _b, _c, _d, _e;
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.auth = (_a = config.auth) != null ? _a : {};
    this.endpoints = __spreadValues(__spreadValues({}, DEFAULT_ENDPOINTS), config.endpoints);
    this.headersConfig = config.headers;
    this.credentials = config.credentials;
    this.mapItemFn = (_b = config.mapItem) != null ? _b : ((raw) => raw);
    this.mapListFn = (_c = config.mapList) != null ? _c : defaultMapList;
    this.transformBody = (_d = config.transformBody) != null ? _d : {};
    this.parseErrorMessage = (_e = config.parseErrorMessage) != null ? _e : defaultParseErrorMessage;
  }
  async buildHeaders(extra) {
    var _a;
    const staticHeaders = typeof this.headersConfig === "function" ? await this.headersConfig() : (_a = this.headersConfig) != null ? _a : {};
    return buildAuthHeaders(this.auth, __spreadValues(__spreadValues({}, staticHeaders), extra));
  }
  async request(operation, urlParams, options) {
    var _a, _b, _c;
    const endpoint = (_a = options.endpointOverride) != null ? _a : this.endpoints[operation];
    const method = (_b = endpoint.method) != null ? _b : "GET";
    const url = await applyQueryAuth(this.auth, buildUrl(this.baseUrl, endpoint.url, urlParams));
    const init = { method, credentials: this.credentials };
    if (options.body !== void 0) {
      if (options.isForm) {
        init.body = options.body;
        init.headers = await this.buildHeaders();
      } else {
        const transform = this.transformBody[operation];
        const finalBody = transform ? transform(options.body) : options.body;
        init.body = JSON.stringify(finalBody);
        init.headers = await this.buildHeaders({ "Content-Type": "application/json" });
      }
    } else {
      init.headers = await this.buildHeaders();
    }
    const res = await fetch(url, init);
    if (shouldRetryOnUnauthorized(this.auth, res.status, (_c = options.attempt) != null ? _c : 0)) {
      return this.request(operation, urlParams, __spreadProps(__spreadValues({}, options), { attempt: 1 }));
    }
    if (!res.ok) {
      throw new Error(await this.parseErrorMessage(res, options.fallbackError));
    }
    if (options.responseType === "blob") return res.blob();
    if (options.responseType === "none") return void 0;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  async listFiles(path) {
    const json = await this.request("list", { path }, { responseType: "json", fallbackError: "Failed to list files" });
    return this.mapListFn(json).map((item) => this.mapItemFn(item));
  }
  async createFolder(path, name) {
    const json = await this.request(
      "createFolder",
      {},
      { body: { path, name }, responseType: "json", fallbackError: "Failed to create folder" }
    );
    return this.mapItemFn(json);
  }
  async deleteItems(targets) {
    const endpoint = this.endpoints.delete;
    if (isPerItem(endpoint)) {
      for (const target of targets) {
        await this.request(
          "delete",
          { path: target.path, id: target.path },
          { responseType: "none", fallbackError: `Failed to delete ${target.path}` }
        );
      }
      return;
    }
    await this.request(
      "delete",
      {},
      {
        body: { paths: targets.map((t) => t.path), targets },
        responseType: "none",
        fallbackError: "Failed to delete items"
      }
    );
  }
  async renameItem(path, newName) {
    const json = await this.request(
      "rename",
      {},
      { body: { path, newName }, responseType: "json", fallbackError: "Failed to rename item" }
    );
    return this.mapItemFn(json);
  }
  async moveItems(sourcePaths, targetPath) {
    const endpoint = this.endpoints.move;
    if (isPerItem(endpoint)) {
      for (const sourcePath of sourcePaths) {
        await this.request(
          "move",
          { path: sourcePath, id: sourcePath },
          { body: { path: sourcePath, targetPath }, responseType: "none", fallbackError: `Failed to move ${sourcePath}` }
        );
      }
      return;
    }
    await this.request(
      "move",
      {},
      { body: { sourcePaths, targetPath }, responseType: "none", fallbackError: "Failed to move items" }
    );
  }
  async copyItems(sourcePaths, targetPath) {
    const endpoint = this.endpoints.copy;
    if (isPerItem(endpoint)) {
      for (const sourcePath of sourcePaths) {
        await this.request(
          "copy",
          { path: sourcePath, id: sourcePath },
          { body: { path: sourcePath, targetPath }, responseType: "none", fallbackError: `Failed to copy ${sourcePath}` }
        );
      }
      return;
    }
    await this.request(
      "copy",
      {},
      { body: { sourcePaths, targetPath }, responseType: "none", fallbackError: "Failed to copy items" }
    );
  }
  async uploadFiles(path, files, onProgress) {
    const formData = new FormData();
    formData.append("path", path);
    files.forEach((file) => formData.append("files", file));
    if (onProgress) {
      onProgress(files.map((file) => ({ file, progress: 0, status: "uploading" })));
    }
    try {
      const json = await this.request(
        "upload",
        {},
        { body: formData, isForm: true, responseType: "json", fallbackError: "Failed to upload files" }
      );
      if (onProgress) {
        onProgress(files.map((file) => ({ file, progress: 100, status: "success" })));
      }
      return this.mapListFn(json).map((item) => this.mapItemFn(item));
    } catch (err) {
      if (onProgress) {
        const message = err instanceof Error ? err.message : "Upload failed";
        onProgress(files.map((file) => ({ file, progress: 0, status: "error", error: message })));
      }
      throw err;
    }
  }
  async downloadFile(path) {
    return this.request("download", { path }, { responseType: "blob", fallbackError: "Failed to download file" });
  }
  async saveFileContent(path, content) {
    const formData = new FormData();
    formData.append("path", path);
    formData.append("content", content instanceof Blob ? content : new Blob([content], { type: "text/plain" }));
    const json = await this.request(
      "save",
      {},
      { body: formData, isForm: true, responseType: "json", fallbackError: "Failed to save file" }
    );
    return this.mapItemFn(json);
  }
  getPreviewUrl(path) {
    return applyQueryAuthSync(this.auth, buildUrl(this.baseUrl, this.endpoints.preview.url, { path }));
  }
  getDownloadUrl(path) {
    return applyQueryAuthSync(this.auth, buildUrl(this.baseUrl, this.endpoints.download.url, { path }));
  }
  async search(path, query) {
    const json = await this.request("search", { path, q: query }, { responseType: "json", fallbackError: "Failed to search files" });
    return this.mapListFn(json).map((item) => this.mapItemFn(item));
  }
};

// src/adapters/PagedStorageAdapter.ts
var ROOT_DIRECTORY_ID = "00000000-0000-0000-0000-000000000000";
var DEFAULT_ENDPOINTS2 = {
  listDirectories: { url: "/directories/paged", method: "POST" },
  listFiles: { url: "/files/paged", method: "POST" },
  createDirectory: { url: "/directories", method: "POST" },
  updateDirectory: { url: "/directories/{id}", method: "PUT" },
  deleteDirectory: { url: "/directories/{id}/delete?organizationId={organizationId}", method: "DELETE" },
  updateFile: { url: "/files/{id}", method: "PUT" },
  deleteFile: { url: "/files/{id}/delete?organizationId={organizationId}", method: "DELETE" },
  uploadFile: { url: "/files/upload", method: "POST" },
  updateFileContent: { url: "/files/{id}/upload", method: "PUT" },
  viewFile: { url: "/files/{id}/view", method: "GET" }
};
function toUrl(baseUrl, template, params) {
  let resolved = template;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      resolved = resolved.split(`{${key}}`).join(encodeURIComponent(value));
    }
  }
  if (/^https?:\/\//i.test(resolved)) return resolved;
  return `${baseUrl}${resolved.startsWith("/") ? resolved : `/${resolved}`}`;
}
function extractItems(raw) {
  const obj = raw;
  if (Array.isArray(obj == null ? void 0 : obj.items)) return obj.items;
  if (Array.isArray(raw)) return raw;
  return [];
}
function str(value) {
  return typeof value === "string" ? value : void 0;
}
function toApiParentId(directoryId, rootDirectoryId) {
  return directoryId === rootDirectoryId ? null : directoryId;
}
function joinPath(parentPath, name) {
  const safeName = name || "(isimsiz)";
  return parentPath === "/" ? `/${safeName}` : `${parentPath}/${safeName}`;
}
function defaultMapDirectory(raw, parentPath) {
  var _a, _b, _c, _d;
  const id = (_a = str(raw.id)) != null ? _a : "";
  const name = (_b = str(raw.name)) != null ? _b : "(isimsiz klasor)";
  const createdAt = (_c = str(raw.createdDateTime)) != null ? _c : (/* @__PURE__ */ new Date()).toISOString();
  return {
    id,
    name,
    isDirectory: true,
    size: 0,
    mimeType: "application/folder",
    path: joinPath(parentPath, name),
    parentPath,
    createdAt,
    modifiedAt: (_d = str(raw.updatedDateTime)) != null ? _d : createdAt
  };
}
function defaultMapFile(raw, parentPath) {
  var _a, _b, _c;
  const id = (_a = str(raw.id)) != null ? _a : "";
  const originalFileName = str(raw.originalFileName);
  const name = originalFileName && originalFileName.trim() || str(raw.fileName) || "(isimsiz dosya)";
  const createdAt = (_b = str(raw.createdDateTime)) != null ? _b : (/* @__PURE__ */ new Date()).toISOString();
  return {
    id,
    name,
    isDirectory: false,
    size: typeof raw.size === "number" ? raw.size : 0,
    mimeType: str(raw.contentType) || "application/octet-stream",
    path: joinPath(parentPath, name),
    parentPath,
    createdAt,
    modifiedAt: (_c = str(raw.updatedDateTime)) != null ? _c : createdAt
  };
}
var NOT_CONFIGURED = (op) => () => {
  throw new Error(
    `PagedStorageAdapter: '${op}' endpoint henuz yapilandirilmadi. Bu adapter su an sadece listeleme (listFiles) destekliyor - once bu islemin endpoint sozlesmesini paylasin.`
  );
};
var PagedStorageAdapter = class {
  constructor(config) {
    /** Last-listed raw DTO per id, needed to PUT a full entity back on rename (see {@link renameItem}). */
    this.itemCache = /* @__PURE__ */ new Map();
    /**
     * FileItem.path (a readable name hierarchy, e.g. `/Turpak.FileTransfer/Versions`)
     * is what Breadcrumb/Sidebar display and what `listFiles`/`deleteItems`/`renameItem`
     * receive back from the UI - but every request to this backend needs the real
     * directory/file id. These two maps translate between them; seeded with the root.
     * Populated as items are listed/created/uploaded, so an id can only be resolved
     * for a path the UI has already seen (matches normal navigate-then-act usage).
     */
    this.idByPath = /* @__PURE__ */ new Map();
    this.pathById = /* @__PURE__ */ new Map();
    this.moveItems = NOT_CONFIGURED("moveItems");
    this.copyItems = NOT_CONFIGURED("copyItems");
    this.getDownloadUrl = () => "";
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.auth = (_a = config.auth) != null ? _a : {};
    this.staticFilters = (_b = config.staticFilters) != null ? _b : {};
    this.rootDirectoryId = (_c = config.rootDirectoryId) != null ? _c : ROOT_DIRECTORY_ID;
    this.idByPath.set("/", this.rootDirectoryId);
    this.pathById.set(this.rootDirectoryId, "/");
    this.pageSize = (_d = config.pageSize) != null ? _d : 200;
    this.endpoints = __spreadValues(__spreadValues({}, DEFAULT_ENDPOINTS2), config.endpoints);
    this.headersConfig = config.headers;
    this.credentials = config.credentials;
    this.mapDirectory = (_e = config.mapDirectory) != null ? _e : defaultMapDirectory;
    this.mapFile = (_f = config.mapFile) != null ? _f : defaultMapFile;
    this.buildListDirectoriesBody = (_g = config.buildListDirectoriesBody) != null ? _g : ((directoryId, { pageSize, staticFilters }) => __spreadValues(__spreadProps(__spreadValues({
      page: 1,
      pageSize
    }, staticFilters), {
      isActive: true,
      deleted: false
    }), directoryId !== null ? { parentDirectoryId: directoryId } : {}));
    this.buildListFilesBody = (_h = config.buildListFilesBody) != null ? _h : ((directoryId, { pageSize, staticFilters }) => __spreadValues(__spreadProps(__spreadValues({
      page: 1,
      pageSize
    }, staticFilters), {
      isActive: true,
      deleted: false
    }), directoryId !== null ? { directoryId } : {}));
    this.defaultVisibilityType = (_i = config.defaultVisibilityType) != null ? _i : 0;
    this.buildCreateDirectoryBody = (_j = config.buildCreateDirectoryBody) != null ? _j : ((name, parentDirectoryId, { staticFilters, path }) => __spreadProps(__spreadValues({}, staticFilters), {
      name,
      path,
      parentDirectoryId,
      isActive: true,
      deleted: false,
      id: ROOT_DIRECTORY_ID
    }));
    this.buildUploadForm = (_k = config.buildUploadForm) != null ? _k : ((file, directoryId, { defaultVisibilityType, staticFilters }) => {
      const form = new FormData();
      for (const [key, value] of Object.entries(staticFilters)) {
        form.append(key, String(value));
      }
      form.append("directoryId", directoryId);
      form.append("file", file);
      form.append("visibilityType", String(defaultVisibilityType));
      return form;
    });
    this.parseErrorMessage = (_l = config.parseErrorMessage) != null ? _l : defaultParseErrorMessage;
  }
  /** `organizationId` from `staticFilters`, for endpoints (delete) that need it as a query param rather than in the body. */
  get organizationIdParam() {
    var _a;
    return (_a = str(this.staticFilters.organizationId)) != null ? _a : "";
  }
  async request(endpoint, urlParams, options) {
    var _a, _b, _c;
    const staticHeaders = typeof this.headersConfig === "function" ? await this.headersConfig() : (_a = this.headersConfig) != null ? _a : {};
    const extraHeaders = options.body !== void 0 && !options.isForm ? __spreadProps(__spreadValues({}, staticHeaders), { "Content-Type": "application/json" }) : staticHeaders;
    const headers = await buildAuthHeaders(this.auth, extraHeaders);
    const url = await applyQueryAuth(this.auth, toUrl(this.baseUrl, endpoint.url, urlParams));
    const res = await fetch(url, {
      method: (_b = endpoint.method) != null ? _b : "POST",
      headers,
      credentials: this.credentials,
      body: options.body === void 0 ? void 0 : options.isForm ? options.body : JSON.stringify(options.body)
    });
    if (shouldRetryOnUnauthorized(this.auth, res.status, (_c = options.attempt) != null ? _c : 0)) {
      return this.request(endpoint, urlParams, __spreadProps(__spreadValues({}, options), { attempt: 1 }));
    }
    if (!res.ok) {
      throw new Error(await this.parseErrorMessage(res, options.fallbackError));
    }
    if (options.responseType === "none") return void 0;
    if (options.responseType === "blob") return res.blob();
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  /** Resolves a displayed name-path (from the UI) back to the backend's real id. */
  resolveId(path) {
    const id = this.idByPath.get(path);
    if (!id) {
      throw new Error(`PagedStorageAdapter: '${path}' icin id onbellekte yok (once klasoru listeleyip tekrar deneyin).`);
    }
    return id;
  }
  /** Records the id<->path mapping for an item just returned by the backend, so later operations on it (navigate/delete/rename) can resolve its id from the path the UI shows. */
  registerItem(kind, id, raw, item) {
    this.itemCache.set(id, { kind, raw });
    this.idByPath.set(item.path, id);
    this.pathById.set(id, item.path);
    return item;
  }
  async listFiles(path) {
    const directoryId = this.resolveId(path);
    const ctx = { pageSize: this.pageSize, staticFilters: this.staticFilters };
    const apiDirectoryId = toApiParentId(directoryId, this.rootDirectoryId);
    const [directoriesRaw, filesRaw] = await Promise.all([
      this.request(this.endpoints.listDirectories, void 0, {
        body: this.buildListDirectoriesBody(apiDirectoryId, ctx),
        responseType: "json",
        fallbackError: "Klasorler listelenemedi"
      }),
      this.request(this.endpoints.listFiles, void 0, {
        body: this.buildListFilesBody(apiDirectoryId, ctx),
        responseType: "json",
        fallbackError: "Dosyalar listelenemedi"
      })
    ]);
    const directories = extractItems(directoriesRaw).filter((d) => {
      var _a;
      return ((_a = d.parentDirectoryId) != null ? _a : this.rootDirectoryId) === directoryId;
    });
    const files = extractItems(filesRaw).filter((f) => {
      var _a;
      return ((_a = f.directoryId) != null ? _a : this.rootDirectoryId) === directoryId;
    });
    return [
      ...directories.map((raw) => {
        var _a;
        return this.registerItem("directory", (_a = str(raw.id)) != null ? _a : "", raw, this.mapDirectory(raw, path));
      }),
      ...files.map((raw) => {
        var _a;
        return this.registerItem("file", (_a = str(raw.id)) != null ? _a : "", raw, this.mapFile(raw, path));
      })
    ];
  }
  async createFolder(path, name) {
    var _a;
    const parentDirectoryId = this.resolveId(path);
    const backendPath = joinPath(path, name).replace(/^\/+/, "");
    const body = this.buildCreateDirectoryBody(name, parentDirectoryId, {
      defaultVisibilityType: this.defaultVisibilityType,
      staticFilters: this.staticFilters,
      path: backendPath
    });
    const raw = await this.request(this.endpoints.createDirectory, void 0, {
      body,
      responseType: "json",
      fallbackError: "Klasor olusturulamadi"
    });
    return this.registerItem("directory", (_a = str(raw.id)) != null ? _a : "", raw, this.mapDirectory(raw, path));
  }
  async deleteItems(targets) {
    for (const target of targets) {
      const id = this.resolveId(target.path);
      const endpoint = target.isDirectory ? this.endpoints.deleteDirectory : this.endpoints.deleteFile;
      await this.request(endpoint, { id, organizationId: this.organizationIdParam }, {
        responseType: "none",
        fallbackError: `Silinemedi: ${target.path}`
      });
      this.itemCache.delete(id);
      this.idByPath.delete(target.path);
      this.pathById.delete(id);
    }
  }
  async renameItem(path, newName) {
    const id = this.resolveId(path);
    const cached = this.itemCache.get(id);
    if (!cached) {
      throw new Error(
        "Bu oge yeniden adlandirilamadi: guncel veri onbellekte yok (klasoru yenileyip tekrar deneyin)."
      );
    }
    const parentPath = path.slice(0, path.lastIndexOf("/")) || "/";
    this.idByPath.delete(path);
    if (cached.kind === "directory") {
      const body2 = __spreadProps(__spreadValues({}, cached.raw), { name: newName });
      const raw2 = await this.request(
        this.endpoints.updateDirectory,
        { id },
        { body: body2, responseType: "json", fallbackError: "Klasor guncellenemedi" }
      );
      return this.registerItem("directory", id, __spreadProps(__spreadValues({}, raw2), { name: newName }), this.mapDirectory(__spreadProps(__spreadValues({}, raw2), { name: newName }), parentPath));
    }
    const body = __spreadProps(__spreadValues({}, cached.raw), { fileName: newName, originalFileName: newName });
    const raw = await this.request(
      this.endpoints.updateFile,
      { id },
      { body, responseType: "json", fallbackError: "Dosya guncellenemedi" }
    );
    const patchedRaw = __spreadProps(__spreadValues({}, raw), { fileName: newName, originalFileName: newName });
    return this.registerItem("file", id, patchedRaw, this.mapFile(patchedRaw, parentPath));
  }
  async uploadFiles(path, files, onProgress) {
    var _a;
    const directoryId = this.resolveId(path);
    const uploaded = [];
    if (onProgress) {
      onProgress(files.map((file) => ({ file, progress: 0, status: "uploading" })));
    }
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const form = this.buildUploadForm(file, directoryId, {
          defaultVisibilityType: this.defaultVisibilityType,
          staticFilters: this.staticFilters
        });
        const raw = await this.request(this.endpoints.uploadFile, void 0, {
          body: form,
          isForm: true,
          responseType: "json",
          fallbackError: `Yuklenemedi: ${file.name}`
        });
        uploaded.push(this.registerItem("file", (_a = str(raw.id)) != null ? _a : "", raw, this.mapFile(raw, path)));
        if (onProgress) {
          onProgress(
            files.map((f, idx) => ({ file: f, progress: idx <= i ? 100 : 0, status: idx <= i ? "success" : "pending" }))
          );
        }
      } catch (err) {
        if (onProgress) {
          const message = err instanceof Error ? err.message : "Upload failed";
          onProgress(
            files.map((f, idx) => ({
              file: f,
              progress: idx < i ? 100 : 0,
              status: idx < i ? "success" : idx === i ? "error" : "pending",
              error: idx === i ? message : void 0
            }))
          );
        }
        throw err;
      }
    }
    return uploaded;
  }
  /**
   * Satisfies the required interface, but this backend needs a header-based
   * token that a plain `<img>`/`<video>`/`<iframe> src` can't carry - the
   * preview modal uses `getPreviewBlob()` instead and never reads this URL.
   * No token is embedded here, so treat this as informational only.
   */
  getPreviewUrl(path) {
    const id = this.idByPath.get(path);
    return id ? toUrl(this.baseUrl, this.endpoints.viewFile.url, { id }) : "";
  }
  async downloadFile(path) {
    const id = this.resolveId(path);
    return this.request(this.endpoints.viewFile, { id }, {
      responseType: "blob",
      fallbackError: `Dosya alinamadi: ${path}`
    });
  }
  /** Preview modal uses this (Authorization header) instead of getPreviewUrl() as <img>/<video>/<iframe> src. */
  getPreviewBlob(path) {
    return this.downloadFile(path);
  }
  /**
   * Existing file at `path`: PUT its content via `updateFileContent` (keeps
   * the same id/directory/URLs). New file (e.g. "Save As" to a path that
   * doesn't exist yet): POST via `uploadFile`, same as `uploadFiles`.
   */
  async saveFileContent(path, content) {
    var _a, _b;
    const lastSlash = path.lastIndexOf("/");
    const parentPath = lastSlash <= 0 ? "/" : path.slice(0, lastSlash);
    const fileName = path.slice(lastSlash + 1);
    const directoryId = this.resolveId(parentPath);
    const existingId = this.idByPath.get(path);
    const file = content instanceof Blob ? new File([content], fileName, { type: content.type || "application/octet-stream" }) : new File([content], fileName, { type: "text/plain" });
    const form = this.buildUploadForm(file, directoryId, {
      defaultVisibilityType: this.defaultVisibilityType,
      staticFilters: this.staticFilters
    });
    if (existingId) {
      const cached = this.itemCache.get(existingId);
      const raw2 = await this.request(this.endpoints.updateFileContent, { id: existingId }, {
        body: form,
        isForm: true,
        responseType: "json",
        fallbackError: `Dosya guncellenemedi: ${path}`
      });
      const effectiveRaw = raw2 != null ? raw2 : __spreadProps(__spreadValues({}, (_a = cached == null ? void 0 : cached.raw) != null ? _a : {}), {
        id: existingId,
        size: file.size,
        contentType: file.type,
        updatedDateTime: (/* @__PURE__ */ new Date()).toISOString()
      });
      return this.registerItem("file", existingId, effectiveRaw, this.mapFile(effectiveRaw, parentPath));
    }
    const raw = await this.request(this.endpoints.uploadFile, void 0, {
      body: form,
      isForm: true,
      responseType: "json",
      fallbackError: `Dosya kaydedilemedi: ${path}`
    });
    return this.registerItem("file", (_b = str(raw.id)) != null ? _b : "", raw, this.mapFile(raw, parentPath));
  }
};

exports.ApiAdapter = ApiAdapter;
exports.FileManager = FileManager;
exports.FileManagerProvider = FileManagerProvider;
exports.PagedStorageAdapter = PagedStorageAdapter;
exports.ROOT_DIRECTORY_ID = ROOT_DIRECTORY_ID;
exports.RestAdapter = RestAdapter;
exports.SupabaseAdapter = SupabaseAdapter;
exports.filterFiles = filterFiles;
exports.formatDate = formatDate;
exports.formatFileSize = formatFileSize;
exports.getFileExtension = getFileExtension;
exports.getFileIcon = getFileIcon;
exports.isPreviewable = isPreviewable;
exports.sortFiles = sortFiles;
exports.useFileManager = useFileManager;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map