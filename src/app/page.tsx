'use client';

import type { FileManagerAdapter, ThemeMode } from '@/types';
import React, { useMemo, useState } from 'react';

import { ApiAdapter } from '@/adapters/ApiAdapter';
import { DemoNav } from '@/components/DemoNav/DemoNav';
import { FileManager } from '@/components/FileManager/FileManager';
import { PagedStorageAdapter } from '@/adapters/PagedStorageAdapter';
import { RestAdapter } from '@/adapters/RestAdapter';
import { SupabaseAdapter } from '@/adapters/SupabaseAdapter';

function getCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1')}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Reads the auth token from wherever the host app that embeds FileManager
 * already keeps it, instead of a value baked in at build time. Called on
 * every request, so it always reflects the host app's current session
 * (login/refresh/logout). Configure the source/key via env vars:
 *
 *   NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SOURCE = localStorage | sessionStorage | cookie | window
 *   NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_KEY    = storage/cookie key, or window.<key> path (default: 'token')
 */
function resolveHostToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;

  const source = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SOURCE || 'localStorage';
  const key = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_KEY || 'token';

  try {
    switch (source) {
      case 'sessionStorage':
        return sessionStorage.getItem(key) ?? undefined;
      case 'cookie':
        return getCookie(key);
      case 'window':
        return key.split('.').reduce<unknown>((obj, part) => (obj as Record<string, unknown> | undefined)?.[part], window) as string | undefined;
      case 'localStorage':
      default:
        return localStorage.getItem(key) ?? undefined;
    }
  } catch {
    return undefined;
  }
}

export default function Home() {
  const [theme, setTheme] = useState<ThemeMode>('dark');

  const adapter: FileManagerAdapter = useMemo(() => {
    const adapterType = process.env.NEXT_PUBLIC_FILE_MANAGER_TYPE || 'local';

    if (adapterType === 'supabase') {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const bucketName = process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME || 'file-manager';

      if (!supabaseUrl || !supabaseKey) {
        console.error('Supabase credentials missing! Falling back to local adapter.');
        return new RestAdapter('/api/files');
      }

      return new SupabaseAdapter({
        url: supabaseUrl,
        anonKey: supabaseKey,
        bucketName: bucketName,
      });
    }

    if (adapterType === 'api') {
      const apiBaseUrl = process.env.NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL;

      if (!apiBaseUrl) {
        console.error('API base URL missing (NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL)! Falling back to local adapter.');
        return new RestAdapter('/api/files');
      }

      // Endpoints and how the token is obtained are both parametric - see
      // NEXT_PUBLIC_FILE_MANAGER_API_* env vars in .env.local / README.
      const apiTokenHeader = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_HEADER || 'Authorization';
      const apiTokenScheme = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SCHEME ?? 'Bearer';
      const staticToken = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN;

      return new ApiAdapter({
        baseUrl: apiBaseUrl,
        auth: {
          headerName: apiTokenHeader,
          scheme: apiTokenScheme,
          // The token comes from the app this component is running inside of,
          // not from a static value baked in at build time. resolveHostToken()
          // is called on every request, so it always picks up the host app's
          // current token (including after login/refresh/logout).
          token: staticToken || resolveHostToken,
        },
      });
    }

    if (adapterType === 'paged-api') {
      // Directory+file (paged, id-based) backend, e.g. the octane360 Storage API:
      //   POST {baseUrl}/directories/paged  { page, pageSize, organizationId, isActive, deleted, parentDirectoryId }
      //   POST {baseUrl}/files/paged        { page, pageSize, organizationId, isActive, deleted, directoryId }
      const apiBaseUrl = process.env.NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL;
      const organizationId = process.env.NEXT_PUBLIC_FILE_MANAGER_API_ORGANIZATION_ID;

      if (!apiBaseUrl || !organizationId) {
        console.error(
          'API base URL or organization id missing (NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL / NEXT_PUBLIC_FILE_MANAGER_API_ORGANIZATION_ID)! Falling back to local adapter.'
        );
        return new RestAdapter('/api/files');
      }

      const apiTokenHeader = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_HEADER || 'Authorization';
      const apiTokenScheme = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SCHEME ?? 'Bearer';
      const staticToken = process.env.NEXT_PUBLIC_FILE_MANAGER_API_TOKEN;

      return new PagedStorageAdapter({
        baseUrl: apiBaseUrl,
        auth: {
          headerName: apiTokenHeader,
          scheme: apiTokenScheme,
          token: staticToken || resolveHostToken,
        },
        staticFilters: { organizationId },
      });
    }

    return new RestAdapter('/api/files');
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const adapterType = process.env.NEXT_PUBLIC_FILE_MANAGER_TYPE || 'local';
  const adapterLabel =
    adapterType === 'supabase'
      ? 'Supabase'
      : adapterType === 'paged-api'
        ? 'Paged API'
        : adapterType === 'api'
          ? 'API'
          : 'Local';

  return (
    <div className="demo-container">
      <DemoNav theme={theme} onToggleTheme={toggleTheme} adapterLabel={adapterLabel} />

      <main className="demo-main">
        <FileManager
          adapter={adapter}
          config={{
            theme,
            viewMode: 'grid',
            showSidebar: true,
            showStatusBar: true,
            showBreadcrumb: true,
            height: '100%',
            hideSystemFiles: true,
          }}
        />
      </main>
    </div>
  );
}
