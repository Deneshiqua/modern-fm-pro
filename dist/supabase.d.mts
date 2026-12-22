import { F as FileManagerAdapter, d as FileItem, D as DeleteItemTarget, U as UploadProgress } from './index-m04QW3sc.mjs';
import { SupabaseClient } from '@supabase/supabase-js';

interface SupabaseAdapterConfig {
    url: string;
    anonKey: string;
    bucketName: string;
    /** Use a session-aware client (e.g. createBrowserClient) when provided */
    supabase?: SupabaseClient;
}
declare class SupabaseAdapter implements FileManagerAdapter {
    private client;
    private clientPromise;
    private url;
    private anonKey;
    private bucketName;
    constructor(config: SupabaseAdapterConfig);
    private getClient;
    listFiles(path: string): Promise<FileItem[]>;
    createFolder(path: string, name: string): Promise<FileItem>;
    deleteItems(targets: DeleteItemTarget[]): Promise<void>;
    private deleteFolder;
    private collectFilePathsUnderPrefix;
    private normalizeObjectKey;
    private removeStorageObjects;
    renameItem(path: string, newName: string): Promise<FileItem>;
    moveItems(sourcePaths: string[], targetPath: string): Promise<void>;
    copyItems(sourcePaths: string[], targetPath: string): Promise<void>;
    uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]>;
    downloadFile(path: string): Promise<Blob>;
    saveFileContent(path: string, content: string | Blob): Promise<FileItem>;
    getPreviewUrl(path: string): string;
    getDownloadUrl(path: string): string;
    search(path: string, query: string): Promise<FileItem[]>;
}

export { SupabaseAdapter, type SupabaseAdapterConfig };
