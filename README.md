# Modern File Manager Pro

Modern File Manager Pro is a React file manager component (Next.js, Vite and other React 19 setups) with preview, upload, download, rename, move, copy, text editing, image editing, grid and list views, and pluggable storage adapters.

## What's New in 0.2.0

- **Breaking: `SupabaseAdapter` is no longer exported from the root entry.** Import it from `'modern-fm-pro/supabase'`. The root entry no longer references `@supabase/supabase-js` at all, so apps that don't use Supabase build without it in every bundler, including Next.js/Turbopack.
- **Demo/docs**: the version shown on the demo site is read from `package.json`.

### Migrating from 0.1.x

```diff
- import { FileManager, SupabaseAdapter } from 'modern-fm-pro';
+ import { FileManager } from 'modern-fm-pro';
+ import { SupabaseAdapter } from 'modern-fm-pro/supabase';
```

`SupabaseAdapterConfig` moved the same way. Nothing else changed - if you don't use `SupabaseAdapter`, no code changes are needed.

## What's New in 0.1.9

- **Framework-agnostic**: the package no longer depends on Next.js. The image editor is loaded with `React.lazy` + a client-only mount guard instead of `next/dynamic`, so it works in Vite (and other non-Next React apps) while keeping the same no-SSR behaviour in Next.js.
- **`next` removed from `peerDependencies`**: existing Next.js apps are unaffected; non-Next apps no longer get a missing peer warning.
- **New `modern-fm-pro/supabase` entry**: import `SupabaseAdapter` from `'modern-fm-pro/supabase'`. The root export still works in 0.1.x but is deprecated and was **removed in 0.2.0**.
- **Lazy Supabase client**: `@supabase/supabase-js` is loaded on first use inside `SupabaseAdapter`, so Vite apps that don't use it no longer need it installed. (Next.js/Turbopack still resolves it while it is exported from the root entry - this is fully fixed in 0.2.0.)
- **Custom context menu actions**: add your own right-click entries with `config.contextMenuActions` - see [Custom Context Menu Actions](#custom-context-menu-actions).

## What's New in 0.1.8

- **`ApiAdapter`**: a third built-in adapter for any REST/OpenAPI backend (local, Supabase, and now a generic API). Endpoint URLs/methods and how the auth token is obtained are fully parametric — see [Adapters](#adapters) below.

## What's New in 0.1.7

- **Demo / Vercel build**: `@supabase/supabase-js` is now installed as a `devDependency` so `next build` (including Turbopack on Vercel) can resolve `SupabaseAdapter` imports
- **Package manager**: Repo builds with **pnpm** (`packageManager` + `vercel.json`). The stale `yarn.lock` was removed so Vercel no longer runs `yarn run build`
- **Upload modal types**: Added missing `fileQueueError` to `modalClassNames` fallback so TypeScript accepts the error message class
- **Filerobot peers**: Added `styled-components`, `react-konva`, and `konva` as `devDependencies` for the demo / Vercel build
- **Peer dependency unchanged**: Host apps that use `SupabaseAdapter` must still install `@supabase/supabase-js` themselves; it remains an optional peer dependency of the published package

## What's New in 0.1.6

- **List view overhaul**: CSS Grid columns (name, size, type, modified), default sort by modified descending, unique class names to prevent CSS collisions in bundled `dist/index.css`
- **Supabase storage fixes**: Path normalization for nested folders, recursive folder delete (including `.folderkeep` markers), image-only bucket support for empty folders (`image/svg+xml`), filename sanitization on upload
- **Save & overwrite**: `saveFileContent` uses remove-then-upload for RLS-friendly overwrites; optional `supabase` client in `SupabaseAdapterConfig` for session-aware auth
- **Save As UI**: Simplified modal — filename only (extension locked), Cancel left / Save As right, no image preview in Save As mode
- **Image editor (Filerobot)**: Portaled modals (Save, Warning) receive correct `pointer-events` and z-index; duplicate preview header hidden in edit mode; canvas padding trimmed
- **Upload modal**: Progress state resets when the modal closes or reopens after errors
- **Context menu**: Portaled to `document.body` with backdrop; works in nested Radix/shadcn dialogs
- **Toolbar**: Close (`X`) button added
- **Keyboard & empty areas**: Delete key handled in capture phase (avoids host app conflicts); right-click paste on empty folder views
- **Helpers**: `normalizeManagerPath`, `toStoragePath`, `sanitizeStorageFileName`, `getFileBaseName`

### Host app integration notes

When embedding FileManager inside a **Radix Dialog** (`modal={true}`), Filerobot portaled modals may not receive clicks. Use `modal={false}` with a manual backdrop on the host dialog (same pattern as TinyMCE / Slider Pro in shopon360).

For Supabase image overwrite from the browser, ensure storage RLS includes **UPDATE** (or rely on remove+upload with INSERT/DELETE policies).

```tsx
import { createBrowserClient } from '@supabase/ssr';

const adapter = new SupabaseAdapter({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  bucketName: 'media',
  supabase: createBrowserClient(url, anonKey), // optional: reuse authenticated session
});
```

## What's New in 0.1.5

- **Category Filtering**: Built-in file type filtering (All, Documents, Images, Media, Other)
- **Initial Category**: Open FileManager with a specific category pre-selected using `initialCategory` config option
- **Upload Restrictions**: When opened with a specific category, uploads are automatically restricted to matching file types
- **Root Path Boundary**: FileManager now respects `rootPath` configuration and prevents navigation above it for security and isolation
- **Grid View Truncation**: Long file/folder names are truncated to 15 characters in grid view with full name shown on hover
- **Dark Theme Improvements**: Fixed hover effects in context menus for better visual feedback

## What's New in 0.1.4

- Fixed the published package so component class names resolve correctly in consuming apps.
- FileManager styles continue to stay scoped under the FileManager root without relying on broken runtime CSS module maps.
- Filerobot editor overrides remain active only while the FileManager image editor is open.
- This release is intended to fix broken package rendering in host applications.

## Features

- File browsing with grid and list modes
- Text editing with Monaco Editor
- Image editing with Filerobot Image Editor
- Preview support for images, videos, audio, PDF, and text files
- Clipboard operations: cut, copy, paste
- Optional Supabase Storage integration
- Selection mode for file-picker workflows

## Installation

```bash
npm install modern-fm-pro
```

If you want Supabase support, install the client library as well (optional peer dependency):

```bash
npm install modern-fm-pro @supabase/supabase-js
```

`@supabase/supabase-js` is **not** bundled with the package. Without it, `RestAdapter` and the rest of the UI still work; only `SupabaseAdapter` requires the peer package. Import it from the dedicated entry:

```tsx
import { SupabaseAdapter } from 'modern-fm-pro/supabase';
```

## Quick Start

```tsx
import { FileManager, RestAdapter } from 'modern-fm-pro';
import 'modern-fm-pro/styles.css';

const adapter = new RestAdapter('/api/files');

export default function Page() {
  return (
    <FileManager
      adapter={adapter}
      config={{
        theme: 'dark',
        viewMode: 'grid',
        hideSystemFiles: true,
        rootPath: '/uploads', // Prevent navigation above this path
        initialCategory: 'images', // Optional: Start with images filter
      }}
    />
  );
}
```

## Custom Context Menu Actions

Add host-specific entries to the right-click menu. The built-in entries are unchanged; custom ones are added at the bottom (default) or top.

```tsx
<FileManager
  adapter={adapter}
  config={{
    contextMenuActions: [
      {
        id: 'share',
        label: 'Share link',
        icon: <ShareIcon size={16} />,
        scope: 'item',                                  // 'item' | 'background' | 'both' (default 'item')
        visible: ({ item }) => !!item && !item.isDirectory,
        onClick: async ({ item }) => {
          await navigator.clipboard.writeText(myShareUrl(item!.id));
        },
      },
      {
        id: 'sync',
        label: 'Sync folder',
        scope: 'background',
        position: 'top',
        onClick: async ({ currentPath, refresh }) => {
          await mySync(currentPath);
          await refresh();
        },
      },
    ],
  }}
/>
```

Each handler receives `{ item, selectedItems, currentPath, refresh }`: `item` is the right-clicked entry (`undefined` for the empty-area menu) and `selectedItems` is the selection the action should apply to. Other options: `shortcut` (display only), `danger`, `disabled` (boolean or function).

## Adapters

### RestAdapter

`RestAdapter` expects a backend that implements the same HTTP contract as this repository's demo routes under `/api/files`.

Use it when:

- you control the backend
- you want local or custom server-side storage
- you can expose compatible file CRUD endpoints

It is not a hosted storage layer by itself.

### SupabaseAdapter

```tsx
import { FileManager } from 'modern-fm-pro';
import { SupabaseAdapter } from 'modern-fm-pro/supabase';
import 'modern-fm-pro/styles.css';

const adapter = new SupabaseAdapter({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  bucketName: 'file-manager',
});

export default function Page() {
  return <FileManager adapter={adapter} config={{ theme: 'dark' }} />;
}
```

Detailed setup: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

### ApiAdapter

A generic adapter for any REST/OpenAPI backend (a custom Swagger service, a BFF, ...). Endpoint URLs/methods and how the auth token is obtained are fully configurable — nothing about the target API is hardcoded.

```tsx
import { FileManager, ApiAdapter } from 'modern-fm-pro';
import 'modern-fm-pro/styles.css';

// Zero-config: reproduces the same HTTP contract as RestAdapter
const adapter = new ApiAdapter({ baseUrl: '/api/files' });

export default function Page() {
  return <FileManager adapter={adapter} config={{ theme: 'dark' }} />;
}
```

Point it at a different-shaped backend by overriding `endpoints` (per-operation URL template + HTTP method) and `auth` (how the token is fetched and attached):

```tsx
const adapter = new ApiAdapter({
  baseUrl: 'https://storage.example.com/api/storages',
  auth: {
    type: 'header',              // or 'query'
    headerName: 'Authorization', // default
    scheme: 'Bearer',            // default; '' for a raw token
    token: async () => {
      // static string, sync fn, or async fn — however your app obtains a token
      const res = await fetch('/api/auth/storage-token');
      return (await res.json()).token;
    },
  },
  endpoints: {
    list: { url: '/files', method: 'GET' },
    createFolder: { url: '/directories', method: 'POST' },
    delete: { url: '/files/{id}/delete', method: 'DELETE' }, // {id}/{path} -> one request per item
    upload: { url: '/files/upload', method: 'POST' },
    download: { url: '/files/{id}/download', method: 'GET' },
  },
  // Reshape a differently-shaped item (and unwrap `{ items: [...] }` / `{ data: [...] }` list responses)
  mapItem: (raw: any) => ({
    id: String(raw.id),
    name: raw.name,
    isDirectory: raw.type === 'directory',
    size: raw.size ?? 0,
    mimeType: raw.contentType ?? 'application/octet-stream',
    path: raw.fullPath ?? String(raw.id),
    parentPath: raw.parentPath ?? '/',
    createdAt: raw.createdAt,
    modifiedAt: raw.updatedAt ?? raw.createdAt,
  }),
});
```

Any `{param}` placeholder in an `endpoints.*.url` template is substituted into the path; any call parameter without a matching placeholder is appended to the query string automatically — so both path-style (`/files/{path}`) and query-style (`/files?path=...`) APIs work without extra config. For `delete`/`move`/`copy`, a template containing `{path}`/`{id}` sends one request per item; otherwise one batched request is sent (matching `RestAdapter`'s contract).

`getPreviewUrl`/`getDownloadUrl` are synchronous (used for e.g. `<img src>`), so an async token function cannot be embedded there — use `auth.type: 'query'` with a static string token, or make those specific endpoints public/pre-signed on the backend.

Full reference: [`/docs`](http://localhost:3001/docs) (ApiAdapter section) in the local demo app.

## Security Notes

- Do not expose Supabase service role keys in the browser. Use only the public anon key on the client.
- If you use `RestAdapter`, validate paths and permissions on the server. The UI is not a security boundary.
- Publish only built artifacts. This package is configured to ship `dist`, not demo code, uploads, `.env`, or `.next` output.
- Review upload limits, allowed MIME types, and authorization rules in your backend or Supabase bucket policies.

## Package Outputs

The published package exposes:

- `modern-fm-pro`
- `modern-fm-pro/styles.css`

Current publish payload is limited to:

- `dist`
- `README.md`
- `SUPABASE_SETUP.md`

## Local Development

Run the demo application locally:

```bash
npm install
npm run dev
```

Open `http://localhost:3001` (default demo port).

Demo routes:

- `/` — live FileManager
- `/demo/form` — selection-mode form picker
- `/docs` — full API / config documentation (Turkish)

The demo app imports `SupabaseAdapter`, so `@supabase/supabase-js` is listed under `devDependencies` and is installed with this repository. That keeps Vercel / `next build` working without forcing Supabase onto every npm consumer.

The demo's `/` route picks its adapter from `NEXT_PUBLIC_FILE_MANAGER_TYPE` (`.env.local`):

```env
# local (default) — RestAdapter against /api/files
NEXT_PUBLIC_FILE_MANAGER_TYPE=local

# supabase — see SUPABASE_SETUP.md for the other required vars
NEXT_PUBLIC_FILE_MANAGER_TYPE=supabase

# api — ApiAdapter against any backend
NEXT_PUBLIC_FILE_MANAGER_TYPE=api
NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL=https://your-api.example.com
NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_HEADER=Authorization # optional, default shown
NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SCHEME=Bearer        # optional, default shown

# Only set this if you want a fixed token baked into the build (rare).
# NEXT_PUBLIC_FILE_MANAGER_API_TOKEN=your-token

# Otherwise the demo reads the token, on every request, from wherever the
# HOST APP (the app embedding FileManager) already keeps it — no separate
# login. Pick where it lives:
NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_SOURCE=localStorage   # localStorage | sessionStorage | cookie | window
NEXT_PUBLIC_FILE_MANAGER_API_TOKEN_KEY=token              # storage/cookie key, or dotted window.* path
```

This demo wiring (`src/app/page.tsx`) only covers "read a token string from storage/cookie/`window`". For anything beyond that (e.g. an async refresh call, a React context/auth provider, a non-`RestAdapter`-shaped backend), construct `ApiAdapter` directly in your own app and pass `auth.token` as your own function instead — see [ApiAdapter](#apiadapter) above.

## Publishing

Validate the package before publishing:

```bash
npm run build:package
npm run pack:check
```

Publish publicly to npm:

```bash
npm publish --access public
```

## Repository

Source repository: https://github.com/deneshiqua/modern-fm-pro
