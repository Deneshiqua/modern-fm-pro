'use client';

import React, { useEffect, useState } from 'react';

import { DemoNav } from '@/components/DemoNav/DemoNav';
import { PACKAGE_VERSION } from '@/demoVersion';
import styles from './docs.module.css';

const TOC = [
    { id: 'kurulum', label: 'Kurulum' },
    { id: 'hizli-baslangic', label: 'Hizli baslangic' },
    { id: 'filemanager', label: 'FileManager' },
    { id: 'config', label: 'FileManagerConfig' },
    { id: 'adapter', label: 'Adapter arayuzu' },
    { id: 'rest', label: 'RestAdapter' },
    { id: 'supabase', label: 'SupabaseAdapter' },
    { id: 'api', label: 'ApiAdapter' },
    { id: 'paged-api', label: 'PagedStorageAdapter' },
    { id: 'hook', label: 'useFileManager' },
    { id: 'helpers', label: 'Helpers' },
    { id: 'tipler', label: 'Tipler' },
    { id: 'guvenlik', label: 'Guvenlik' },
    { id: 'paket', label: 'Paket ciktilari' },
] as const;

function CodeBlock({ code, lang = 'tsx' }: { code: string; lang?: string }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            // sessizce gec
        }
    };

    return (
        <div className={styles.codeBlock}>
            <div className={styles.codeHeader}>
                <span className={styles.codeLang}>{lang}</span>
                <button type="button" className={styles.copyBtn} onClick={copy}>
                    {copied ? 'Kopyalandi' : 'Kopyala'}
                </button>
            </div>
            <pre>
                <code>{code}</code>
            </pre>
        </div>
    );
}

function PropTable({
    rows,
}: {
    rows: Array<{ prop: string; type: string; defaultValue?: string; desc: string }>;
}) {
    return (
        <div className={styles.tableWrap}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Parametre</th>
                        <th>Tip</th>
                        <th>Varsayilan</th>
                        <th>Aciklama</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.prop}>
                            <td className={styles.prop}>{row.prop}</td>
                            <td className={styles.type}>{row.type}</td>
                            <td className={styles.default}>{row.defaultValue ?? '—'}</td>
                            <td className={styles.desc}>{row.desc}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function DocsPage() {
    const [active, setActive] = useState<string>(TOC[0].id);

    useEffect(() => {
        const nodes = TOC.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
        if (nodes.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible[0]?.target?.id) {
                    setActive(visible[0].target.id);
                }
            },
            { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.35, 0.6] }
        );

        nodes.forEach((node) => observer.observe(node));
        return () => observer.disconnect();
    }, []);

    return (
        <div className={styles.page}>
            <DemoNav />

            <div className={styles.shell}>
                <aside className={styles.toc}>
                    <div className={styles.tocLabel}>Icerik</div>
                    <ul className={styles.tocList}>
                        {TOC.map((item) => (
                            <li key={item.id}>
                                <a
                                    href={`#${item.id}`}
                                    className={active === item.id ? styles.tocActive : undefined}
                                >
                                    {item.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </aside>

                <main className={styles.content}>
                    <header className={styles.hero}>
                        <span className={styles.heroEyebrow}>Dokumantasyon · modern-fm-pro@{PACKAGE_VERSION}</span>
                        <h2>Modern File Manager Pro</h2>
                        <p>
                            React icin (Next.js, Vite...) dosya yoneticisi bileseni. Preview, upload, rename, move, copy,
                            metin/gorsel duzenleme ve pluggable storage adapter&apos;lari destekler.
                        </p>
                    </header>

                    <section id="kurulum" className={styles.section}>
                        <h3>Kurulum</h3>
                        <p className={styles.sectionLead}>
                            Paketi kurun ve stilleri import edin. Supabase kullanacaksaniz peer paketini
                            ayri ekleyin.
                        </p>
                        <CodeBlock
                            lang="bash"
                            code={`npm install modern-fm-pro@${PACKAGE_VERSION}

# Supabase destekli kullanim icin:
npm install modern-fm-pro@${PACKAGE_VERSION} @supabase/supabase-js`}
                        />
                        <div className={styles.note}>
                            <code>@supabase/supabase-js</code> paketle birlikte gelmez. Yalnizca{' '}
                            <code>SupabaseAdapter</code> icin gerekir ve <code>modern-fm-pro/supabase</code>{' '}
                            alt yolundan import edilir; <code>RestAdapter</code> ve UI tek basina calisir.
                        </div>
                    </section>

                    <section id="hizli-baslangic" className={styles.section}>
                        <h3>Hizli baslangic</h3>
                        <p className={styles.sectionLead}>
                            En az bir adapter ve stil import&apos;u yeterlidir.
                        </p>
                        <CodeBlock
                            code={`import { FileManager, RestAdapter } from 'modern-fm-pro';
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
        rootPath: '/uploads',
        initialCategory: 'images',
      }}
    />
  );
}`}
                        />
                    </section>

                    <section id="filemanager" className={styles.section}>
                        <h3>FileManager</h3>
                        <p className={styles.sectionLead}>
                            Ana bilesen. Iceride <code>FileManagerProvider</code> olusturur; harici provider
                            zorunlu degildir.
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'adapter',
                                    type: 'FileManagerAdapter',
                                    defaultValue: 'zorunlu',
                                    desc: 'Depolama backend sozlesmesini uygulayan adapter ornegi.',
                                },
                                {
                                    prop: 'config',
                                    type: 'FileManagerConfig',
                                    defaultValue: '{}',
                                    desc: 'Tema, gorunum, secim modu ve UI secenekleri.',
                                },
                            ]}
                        />
                    </section>

                    <section id="config" className={styles.section}>
                        <h3>FileManagerConfig</h3>
                        <p className={styles.sectionLead}>
                            Tum yapilandirma alanlari opsiyoneldir. Asagidaki tabloda varsayilan davranislar
                            listelenir.
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'rootPath',
                                    type: 'string',
                                    defaultValue: "'/'",
                                    desc: 'Navigasyon siniri. Kullanici bu yolun ustune cikamaz.',
                                },
                                {
                                    prop: 'allowedExtensions',
                                    type: 'string[]',
                                    desc: 'Izin verilen uzantilar (ornek: [".png", ".jpg"]).',
                                },
                                {
                                    prop: 'maxFileSize',
                                    type: 'number',
                                    desc: 'Maksimum dosya boyutu (byte).',
                                },
                                {
                                    prop: 'maxUploadFiles',
                                    type: 'number',
                                    desc: 'Tek seferde yuklenebilecek dosya sayisi ust limiti.',
                                },
                                {
                                    prop: 'viewMode',
                                    type: "'grid' | 'list'",
                                    defaultValue: "'grid'",
                                    desc: 'Baslangic gorunum modu.',
                                },
                                {
                                    prop: 'theme',
                                    type: "'light' | 'dark'",
                                    defaultValue: "'dark'",
                                    desc: 'Bilesen temasi. [data-fm-theme] uzerinden uygulanir.',
                                },
                                {
                                    prop: 'showSidebar',
                                    type: 'boolean',
                                    defaultValue: 'true',
                                    desc: 'Sol klasor sidebar\'ini gosterir.',
                                },
                                {
                                    prop: 'showStatusBar',
                                    type: 'boolean',
                                    defaultValue: 'true',
                                    desc: 'Alt durum cubugunu gosterir.',
                                },
                                {
                                    prop: 'showBreadcrumb',
                                    type: 'boolean',
                                    defaultValue: 'true',
                                    desc: 'Ust breadcrumb yolunu gosterir.',
                                },
                                {
                                    prop: 'showCategoryFilter',
                                    type: 'boolean',
                                    desc: 'Kategori filtre butonlarini gosterir.',
                                },
                                {
                                    prop: 'initialCategory',
                                    type: "'all' | 'documents' | 'images' | 'media' | 'other'",
                                    defaultValue: "'all'",
                                    desc: 'Baslangic kategori filtresi. Secili kategoride upload da kisitlanir.',
                                },
                                {
                                    prop: 'height',
                                    type: 'string',
                                    defaultValue: "'700px'",
                                    desc: 'Kok konteyner yuksekligi (CSS degeri).',
                                },
                                {
                                    prop: 'width',
                                    type: 'string',
                                    defaultValue: "'100%'",
                                    desc: 'Kok konteyner genisligi (CSS degeri).',
                                },
                                {
                                    prop: 'locale',
                                    type: 'string',
                                    desc: 'Tarih/formatlama icin locale ipucu.',
                                },
                                {
                                    prop: 'selectionMode',
                                    type: 'boolean',
                                    defaultValue: 'false',
                                    desc: 'File-picker akisi. Secim sonrasi onFileSelect tetiklenir.',
                                },
                                {
                                    prop: 'multiSelect',
                                    type: 'boolean',
                                    defaultValue: 'false',
                                    desc: 'Coklu dosya secimine izin verir.',
                                },
                                {
                                    prop: 'onFileSelect',
                                    type: '(files: FileItem[]) => void',
                                    desc: 'selectionMode acikken secilen dosyalar.',
                                },
                                {
                                    prop: 'onClose',
                                    type: '() => void',
                                    desc: 'Toolbar Close (X) dugmesi callback\'i.',
                                },
                                {
                                    prop: 'hideSystemFiles',
                                    type: 'boolean',
                                    defaultValue: 'true',
                                    desc: '.folderkeep, .gitkeep gibi sistem dosyalarini gizler.',
                                },
                                {
                                    prop: 'supabase',
                                    type: '{ url, anonKey, bucketName }',
                                    desc: 'Opsiyonel config alani. Asil Supabase kullanimi adapter uzerinden yapilir.',
                                },
                            ]}
                        />
                        <div className={styles.note}>
                            Radix Dialog icinde (<code>modal={'{true}'}</code>) Filerobot portal
                            modallari tiklanamayabilir. Host dialog&apos;da <code>modal={'{false}'}</code> ve
                            manuel backdrop kullanin.
                        </div>
                    </section>

                    <section id="adapter" className={styles.section}>
                        <h3>Adapter arayuzu</h3>
                        <p className={styles.sectionLead}>
                            Ozel depolama icin <code>FileManagerAdapter</code> sozlesmesini uygulayin.
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'listFiles',
                                    type: '(path: string) => Promise<FileItem[]>',
                                    desc: 'Verilen yoldaki dosya/klasor listesi.',
                                },
                                {
                                    prop: 'createFolder',
                                    type: '(path, name) => Promise<FileItem>',
                                    desc: 'Yeni klasor olusturur.',
                                },
                                {
                                    prop: 'deleteItems',
                                    type: '(targets: DeleteItemTarget[]) => Promise<void>',
                                    desc: 'Dosya veya klasor siler. Klasorde recursive davranis adapter\'a baglidir.',
                                },
                                {
                                    prop: 'renameItem',
                                    type: '(path, newName) => Promise<FileItem>',
                                    desc: 'Yeniden adlandirir.',
                                },
                                {
                                    prop: 'moveItems',
                                    type: '(sourcePaths, targetPath) => Promise<void>',
                                    desc: 'Ogeleri tasir.',
                                },
                                {
                                    prop: 'copyItems',
                                    type: '(sourcePaths, targetPath) => Promise<void>',
                                    desc: 'Ogeleri kopyalar.',
                                },
                                {
                                    prop: 'uploadFiles',
                                    type: '(path, files, onProgress?) => Promise<FileItem[]>',
                                    desc: 'Yukleme. onProgress ile yuzde/durum guncellenir.',
                                },
                                {
                                    prop: 'downloadFile',
                                    type: '(path) => Promise<Blob>',
                                    desc: 'Dosya icerigini Blob olarak indirir.',
                                },
                                {
                                    prop: 'saveFileContent',
                                    type: '(path, content: string | Blob) => Promise<FileItem>',
                                    desc: 'Metin/gorsel kaydetme ve overwrite.',
                                },
                                {
                                    prop: 'getPreviewUrl',
                                    type: '(path) => string',
                                    desc: 'Onizleme URL\'i.',
                                },
                                {
                                    prop: 'getDownloadUrl',
                                    type: '(path) => string',
                                    desc: 'Indirme URL\'i.',
                                },
                                {
                                    prop: 'search?',
                                    type: '(path, query) => Promise<FileItem[]>',
                                    desc: 'Opsiyonel arama. Yoksa istemci tarafinda filtre kullanilir.',
                                },
                            ]}
                        />
                        <CodeBlock
                            lang="ts"
                            code={`type DeleteItemTarget = {
  path: string;
  isDirectory: boolean;
};`}
                        />
                    </section>

                    <section id="rest" className={styles.section}>
                        <h3>RestAdapter</h3>
                        <p className={styles.sectionLead}>
                            Bu repodaki <code>/api/files</code> demo sozlesmesine uyumlu HTTP adapter.
                            Kendi backend&apos;inizi kontrol ettiginizde kullanin.
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'constructor(baseUrl)',
                                    type: 'string',
                                    defaultValue: "'/api/files'",
                                    desc: 'API kok URL\'i.',
                                },
                            ]}
                        />
                        <CodeBlock
                            code={`import { FileManager, RestAdapter } from 'modern-fm-pro';

const adapter = new RestAdapter('/api/files');
return <FileManager adapter={adapter} />;`}
                        />
                        <p className={styles.sectionLead}>Beklenen HTTP sozlesmesi (demo rotalari):</p>
                        <ul className={styles.list}>
                            <li>
                                <span className={styles.method}>GET</span>{' '}
                                <span className={styles.endpoint}>/api/files?path=</span> — listele
                            </li>
                            <li>
                                <span className={styles.method}>DELETE</span>{' '}
                                <span className={styles.endpoint}>/api/files</span> — sil
                            </li>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/api/files/folder</span> — klasor
                            </li>
                            <li>
                                <span className={styles.method}>PATCH</span>{' '}
                                <span className={styles.endpoint}>/api/files/rename</span> — rename
                            </li>
                            <li>
                                <span className={styles.method}>PATCH</span>{' '}
                                <span className={styles.endpoint}>/api/files/move</span> — tasi
                            </li>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/api/files/copy</span> — kopyala
                            </li>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/api/files/upload</span> — yukle
                            </li>
                            <li>
                                <span className={styles.method}>GET</span>{' '}
                                <span className={styles.endpoint}>/api/files/download</span> — indir
                            </li>
                            <li>
                                <span className={styles.method}>GET</span>{' '}
                                <span className={styles.endpoint}>/api/files/preview</span> — onizle
                            </li>
                            <li>
                                <span className={styles.method}>PUT</span>{' '}
                                <span className={styles.endpoint}>/api/files/save</span> — kaydet
                            </li>
                        </ul>
                    </section>

                    <section id="supabase" className={styles.section}>
                        <h3>SupabaseAdapter</h3>
                        <p className={styles.sectionLead}>
                            Supabase Storage uzerinde calisir. Bos klasorler icin{' '}
                            <code>.folderkeep</code> marker kullanir (image-only bucket uyumlu MIME).
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'url',
                                    type: 'string',
                                    defaultValue: 'zorunlu',
                                    desc: 'Supabase project URL.',
                                },
                                {
                                    prop: 'anonKey',
                                    type: 'string',
                                    defaultValue: 'zorunlu',
                                    desc: 'Public anon key. Service role asla istemciye konmaz.',
                                },
                                {
                                    prop: 'bucketName',
                                    type: 'string',
                                    defaultValue: 'zorunlu',
                                    desc: 'Storage bucket adi.',
                                },
                                {
                                    prop: 'supabase',
                                    type: 'SupabaseClient',
                                    desc: 'Opsiyonel. createBrowserClient ile oturum paylasimi icin.',
                                },
                            ]}
                        />
                        <CodeBlock
                            code={`import { FileManager } from 'modern-fm-pro';
import { SupabaseAdapter } from 'modern-fm-pro/supabase';
import 'modern-fm-pro/styles.css';

const adapter = new SupabaseAdapter({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  bucketName: 'file-manager',
  // supabase: createBrowserClient(url, anonKey), // opsiyonel
});

export default function Page() {
  return <FileManager adapter={adapter} config={{ theme: 'dark' }} />;
}`}
                        />
                        <div className={styles.warn}>
                            Tarayicidan overwrite icin storage RLS&apos;te UPDATE (veya remove+upload icin
                            INSERT/DELETE) politikasi gerekir. Service role key istemciye vermeyin.
                        </div>
                    </section>

                    <section id="api" className={styles.section}>
                        <h3>ApiAdapter</h3>
                        <p className={styles.sectionLead}>
                            Herhangi bir REST/OpenAPI backend&apos;ine baglanan genel adapter (orn. kendi
                            hazirladiginiz bir Swagger servisi). Endpoint URL&apos;leri/method&apos;lari ve
                            token&apos;in nasil alinacagi tamamen parametriktir. Config vermeden sadece{' '}
                            <code>baseUrl</code> ile kullanirsaniz, <code>RestAdapter</code> ile ayni HTTP
                            sozlesmesini uretir; <code>endpoints</code> ve <code>auth</code> ile farkli
                            sekilli bir backend&apos;e (id tabanli CRUD, sarmalanmis liste yaniti,
                            ProblemDetails hata govdesi vb.) uyarlayabilirsiniz.
                        </p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'baseUrl',
                                    type: 'string',
                                    defaultValue: 'zorunlu',
                                    desc: 'API kok URL\'i.',
                                },
                                {
                                    prop: 'auth',
                                    type: 'ApiAdapterAuthConfig',
                                    desc: "Token nasil alinir (string | () => token | async () => token), nereye eklenir (header/query), header adi, scheme (Bearer vb.).",
                                },
                                {
                                    prop: 'endpoints',
                                    type: 'Partial<ApiAdapterEndpoints>',
                                    desc: "Operasyon basina { url, method } sablonu. {path}/{id}/{name}/{newName}/{targetPath}/{q} placeholder’lari desteklenir; eslesmeyen parametreler otomatik query string olur.",
                                },
                                {
                                    prop: 'headers',
                                    type: 'Record<string,string> | () => ...',
                                    desc: 'Her istege eklenecek sabit/dinamik ek header (orn. tenant id).',
                                },
                                {
                                    prop: 'mapItem / mapList',
                                    type: '(raw) => FileItem / (raw) => raw[]',
                                    desc: 'Backend yanitini FileItem sekline donusturur; sarmalanmis liste yanitlarini ({ items | data | results }) otomatik cozer.',
                                },
                                {
                                    prop: 'transformBody',
                                    type: 'Partial<Record<ApiOperation, (body) => unknown>>',
                                    desc: 'Giden JSON govdesini operasyon bazinda yeniden sekillendirir (alan adlarini backend’e uydurmak icin).',
                                },
                            ]}
                        />
                        <CodeBlock
                            code={`import { FileManager, ApiAdapter } from 'modern-fm-pro';
import 'modern-fm-pro/styles.css';

// Zero-config: RestAdapter ile ayni sozlesme
const adapter = new ApiAdapter({ baseUrl: '/api/files' });

// Parametrik endpoint + token ornegi (kendi Swagger/REST servisiniz)
const apiAdapter = new ApiAdapter({
  baseUrl: 'https://storage.example.com/api/storages',
  auth: {
    type: 'header',
    headerName: 'Authorization',
    scheme: 'Bearer',
    // token nasil alinir: sabit string, sync fn veya async fn
    token: async () => {
      const cached = sessionStorage.getItem('storage_token');
      if (cached) return cached;
      const res = await fetch('/api/auth/storage-token');
      const { token } = await res.json();
      sessionStorage.setItem('storage_token', token);
      return token;
    },
  },
  endpoints: {
    list: { url: '/files', method: 'GET' },
    createFolder: { url: '/directories', method: 'POST' },
    delete: { url: '/files/{id}/delete', method: 'DELETE' }, // {id} -> tek tek silinir
    upload: { url: '/files/upload', method: 'POST' },
    download: { url: '/files/{id}/download', method: 'GET' },
  },
  // Backend yaniti { items: [...], totalCount } seklindeyse otomatik cozulur;
  // alan adlari farkliysa mapItem ile FileItem'a donusturun:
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

export default function Page() {
  return <FileManager adapter={apiAdapter} config={{ theme: 'dark' }} />;
}`}
                        />
                        <p className={styles.sectionLead}>
                            <code>delete</code>/<code>move</code>/<code>copy</code> icin sablonda{' '}
                            <code>{'{path}'}</code> veya <code>{'{id}'}</code> varsa istekler ogeler icin
                            tek tek, yoksa toplu (tek istek) gonderilir — id tabanli CRUD servisleri ile
                            path tabanli toplu servisler ayni adaptorle desteklenir.
                        </p>
                        <div className={styles.warn}>
                            <code>getPreviewUrl</code>/<code>getDownloadUrl</code> senkron doner (ornegin{' '}
                            <code>{'<img src>'}</code> icin); async token fonksiyonlari bu URL&apos;lere
                            eklenemez. Bu URL&apos;lerde token gerekiyorsa <code>{"auth.type: 'query'"}</code>{' '}
                            ile sabit bir string token kullanin, ya da o endpoint&apos;leri backend
                            tarafinda public/imzali (pre-signed) yapin.
                        </div>
                    </section>

                    <section id="paged-api" className={styles.section}>
                        <h3>PagedStorageAdapter</h3>
                        <p className={styles.sectionLead}>
                            <strong>Referans/ornek adapter.</strong> Klasor ve dosyayi ayri,{' '}
                            <code>id</code> ile adreslenen iki varlik olarak modelleyen ve bunlari
                            &quot;paged&quot; (sayfali, POST govdeli filtre) uc noktalariyla listeleyen
                            backend&apos;ler icindir. Kendi servisinizi <code>ApiAdapter</code>&apos;in
                            duz REST sozlesmesine degil, boyle bir id-tabanli/paged yapiya gore
                            kuracaksaniz — yani <strong>&quot;API kullanmak istiyorum&quot; dediginizde
                            kendi backend&apos;inizi bu adaptorun bekledigi sekle getirmek
                            istiyorsaniz</strong> — asagidaki sozlesmeyi rehber alin:
                        </p>
                        <ul className={styles.list}>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/directories/paged</span> ve{' '}
                                <span className={styles.endpoint}>/files/paged</span> — govdede{' '}
                                <code>page</code>, <code>pageSize</code>, klasor icin{' '}
                                <code>parentDirectoryId</code>, dosya icin <code>directoryId</code>{' '}
                                filtresiyle; yanit <code>{'{ totalItems, items: [...] }'}</code> seklinde
                            </li>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/directories</span> — yeni klasor,
                                tam varlik (DTO) govdesiyle
                            </li>
                            <li>
                                <span className={styles.method}>PUT</span>{' '}
                                <span className={styles.endpoint}>/directories/{'{id}'}</span> /{' '}
                                <span className={styles.endpoint}>/files/{'{id}'}</span> — yeniden
                                adlandirma dahil guncellemeler (tam varlik govdesiyle degisir)
                            </li>
                            <li>
                                <span className={styles.method}>DELETE</span>{' '}
                                <span className={styles.endpoint}>/directories/{'{id}'}/delete</span> /{' '}
                                <span className={styles.endpoint}>/files/{'{id}'}/delete</span>
                            </li>
                            <li>
                                <span className={styles.method}>POST</span>{' '}
                                <span className={styles.endpoint}>/files/upload</span> — yeni dosya
                                (multipart)
                            </li>
                            <li>
                                <span className={styles.method}>PUT</span>{' '}
                                <span className={styles.endpoint}>/files/{'{id}'}/upload</span> —
                                var olan dosyanin icerigini degistirir, id/URL&apos;ler ayni kalir
                            </li>
                            <li>
                                <span className={styles.method}>GET</span>{' '}
                                <span className={styles.endpoint}>/files/{'{id}'}/view</span> —
                                onizleme/indirme, header ile auth
                            </li>
                        </ul>
                        <PropTable
                            rows={[
                                {
                                    prop: 'baseUrl',
                                    type: 'string',
                                    defaultValue: 'zorunlu',
                                    desc: 'API kok URL\'i.',
                                },
                                {
                                    prop: 'auth',
                                    type: 'ApiAuthConfig',
                                    desc: 'ApiAdapter ile ayni auth sozlesmesi (token fonksiyonu, header/query).',
                                },
                                {
                                    prop: 'staticFilters',
                                    type: 'Record<string, unknown>',
                                    desc: 'Her list/create/upload istegine oldugu gibi eklenir. Kendi backend’inizin ekstra zorunlu alanlari varsa (orn. bir kiracı/organizasyon kimligi) buraya ekleyin.',
                                },
                                {
                                    prop: 'rootDirectoryId',
                                    type: 'string',
                                    defaultValue: "'00000000-0000-0000-0000-000000000000'",
                                    desc: 'Kok dizini temsil eden sentinel id.',
                                },
                                {
                                    prop: 'endpoints',
                                    type: 'Partial<PagedStorageEndpoints>',
                                    desc: 'Her operasyon icin { url, method } sablonu. {id} placeholder’i desteklenir.',
                                },
                                {
                                    prop: 'mapDirectory / mapFile',
                                    type: '(raw, parentPath) => FileItem',
                                    desc: 'Backend’inizin DTO alan adlari farkliysa donusumu ozellestirin.',
                                },
                                {
                                    prop: 'buildListDirectoriesBody / buildListFilesBody / buildCreateDirectoryBody / buildUploadForm',
                                    type: 'fonksiyon',
                                    desc: 'Giden istek govdesini/form alanlarini tamamen ozellestirir.',
                                },
                            ]}
                        />
                        <CodeBlock
                            code={`import { FileManager, PagedStorageAdapter } from 'modern-fm-pro';
import 'modern-fm-pro/styles.css';

const adapter = new PagedStorageAdapter({
  baseUrl: 'https://api.sizin-servisiniz.com/storages',
  auth: {
    token: async () => (await fetch('/api/auth/storage-token')).text(),
  },
  // Backend'iniz her istekte ekstra bir alan bekliyorsa (orn. bir kiraci/hesap
  // kimligi) burada tanimlayin - adaptor bunu list/create/upload govdesine ekler.
  staticFilters: { tenantId: 'sizin-tenant-id-iniz' },
});

export default function Page() {
  return <FileManager adapter={adapter} config={{ theme: 'dark' }} />;
}`}
                        />
                        <div className={styles.note}>
                            Bu adaptor, paketi kendi projenizde kullanmak icin backend&apos;inizi nasil
                            sekillendirmeniz gerektigini gosteren bir <strong>referans</strong>&apos;tir.
                            Yukaridaki uc nokta/govde sekli zorunlu bir standart degil — <code>endpoints</code>,{' '}
                            <code>mapDirectory</code>/<code>mapFile</code> ve <code>buildXBody</code>{' '}
                            hook&apos;lariyla kendi API&apos;nizin gercek sekline (farkli alan adlari,
                            farkli zorunlu alanlar) tamamen uyarlayabilirsiniz.
                        </div>
                    </section>

                    <section id="hook" className={styles.section}>
                        <h3>useFileManager</h3>
                        <p className={styles.sectionLead}>
                            Provider cocuklarinda state ve aksiyonlara erisim. <code>FileManager</code>{' '}
                            kendi provider&apos;ini acar; ozel UI sarmak icin{' '}
                            <code>FileManagerProvider</code> da export edilir.
                        </p>
                        <CodeBlock
                            code={`import { FileManagerProvider, useFileManager, RestAdapter } from 'modern-fm-pro';

function CustomToolbar() {
  const { state, navigateTo, uploadFiles, setViewMode } = useFileManager();
  return (
    <div>
      <span>{state.currentPath}</span>
      <button onClick={() => setViewMode('list')}>List</button>
    </div>
  );
}`}
                        />
                        <p className={styles.sectionLead}>Baglanan baslica alanlar:</p>
                        <ul className={styles.list}>
                            <li>
                                <code>state</code> — path, files, selection, sort, clipboard, modals, upload
                                progress
                            </li>
                            <li>
                                Navigasyon: <code>navigateTo</code>, <code>goBack</code>,{' '}
                                <code>goForward</code>, <code>goUp</code>, <code>refreshFiles</code>
                            </li>
                            <li>
                                CRUD: <code>createFolder</code>, <code>deleteItems</code>,{' '}
                                <code>renameItem</code>, <code>cutItems</code>, <code>copyItems</code>,{' '}
                                <code>pasteItems</code>
                            </li>
                            <li>
                                Transfer: <code>uploadFiles</code>, <code>downloadFile</code>,{' '}
                                <code>saveFileContent</code>
                            </li>
                            <li>
                                UI: <code>setViewMode</code>, <code>setSort</code>, <code>setSearch</code>,{' '}
                                <code>setCategory</code>, <code>openModal</code>, <code>openPreview</code>
                            </li>
                        </ul>
                    </section>

                    <section id="helpers" className={styles.section}>
                        <h3>Helpers</h3>
                        <p className={styles.sectionLead}>Paketten export edilen yardimci fonksiyonlar.</p>
                        <PropTable
                            rows={[
                                {
                                    prop: 'formatFileSize',
                                    type: '(bytes: number) => string',
                                    desc: 'Insan okunur boyut (KB/MB...).',
                                },
                                {
                                    prop: 'formatDate',
                                    type: '(dateString: string) => string',
                                    desc: 'Tarih formatlama.',
                                },
                                {
                                    prop: 'getFileExtension',
                                    type: '(filename: string) => string',
                                    desc: 'Uzanti cikarir.',
                                },
                                {
                                    prop: 'isPreviewable',
                                    type: '(mimeType, name) => boolean',
                                    desc: 'Onizlenebilir mi kontrolu.',
                                },
                                {
                                    prop: 'sortFiles',
                                    type: '(files, SortConfig) => FileItem[]',
                                    desc: 'Siralamaya gore dosyalari duzenler.',
                                },
                                {
                                    prop: 'filterFiles',
                                    type: '(files, query, hideSystemFiles?) => FileItem[]',
                                    desc: 'Arama ve sistem dosyasi filtreleme.',
                                },
                                {
                                    prop: 'getFileIcon',
                                    type: '(item, size?) => ReactNode',
                                    desc: 'Dosya/klasor ikonu bileseni.',
                                },
                            ]}
                        />
                    </section>

                    <section id="tipler" className={styles.section}>
                        <h3>Tipler</h3>
                        <p className={styles.sectionLead}>Public type export&apos;lari.</p>
                        <CodeBlock
                            lang="ts"
                            code={`import type {
  FileItem,
  FileManagerConfig,
  FileManagerAdapter,
  ViewMode,
  SortField,
  SortOrder,
  SortConfig,
  ThemeMode,
  ClipboardState,
  UploadProgress,
  ContextMenuPosition,
  ContextMenuItem,
  ModalType,
  SupabaseAdapterConfig,
  ApiAdapterConfig,
  ApiAdapterAuthConfig,
  ApiAdapterEndpoints,
  ApiEndpointDef,
  ApiOperation,
  ApiToken,
  HttpMethod,
  PagedStorageAdapterConfig,
  PagedStorageEndpoints,
  PagedStorageEndpointDef,
  RawDTO,
} from 'modern-fm-pro';`}
                        />
                        <CodeBlock
                            lang="ts"
                            code={`interface FileItem {
  id: string;
  name: string;
  isDirectory: boolean;
  size: number;
  mimeType: string;
  path: string;
  parentPath: string;
  thumbnailUrl?: string;
  createdAt: string;
  modifiedAt: string;
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}`}
                        />
                    </section>

                    <section id="guvenlik" className={styles.section}>
                        <h3>Guvenlik</h3>
                        <ul className={styles.list}>
                            <li>
                                Supabase <strong>service role</strong> key&apos;ini tarayiciya koymayin; sadece
                                anon key kullanin.
                            </li>
                            <li>
                                <code>RestAdapter</code> kullaniyorsaniz path ve yetki kontrollerini sunucu
                                tarafinda yapin. UI guvenlik siniri degildir.
                            </li>
                            <li>
                                <code>rootPath</code> yalnizca UI navigasyonunu sinirlar; backend&apos;de de
                                ayni siniri uygulayin.
                            </li>
                            <li>
                                Upload limitleri, MIME allowlist ve bucket RLS politikalarini gozden gecirin.
                            </li>
                            <li>
                                <code>ApiAdapter</code> ile statik bir token&apos;i asla kaynak koduna
                                gommeyin; <code>auth.token</code>&apos;i sunucu tarafinda alinan, kisa omurlu
                                bir token doduren fonksiyon olarak verin. <code>{"auth.type: 'query'"}</code>{' '}
                                token&apos;i URL&apos;e (ve dolayisiyla tarayici gecmisine/loglara) yazar —
                                mumkunse header tabanli auth tercih edin.
                            </li>
                        </ul>
                    </section>

                    <section id="paket" className={styles.section}>
                        <h3>Paket ciktilari</h3>
                        <ul className={styles.list}>
                            <li>
                                <code>modern-fm-pro</code> — JS/TS entry
                            </li>
                            <li>
                                <code>modern-fm-pro/styles.css</code> — zorunlu stiller
                            </li>
                            <li>
                                Yayinlanan dosyalar: <code>dist</code>, <code>README.md</code>,{' '}
                                <code>SUPABASE_SETUP.md</code>
                            </li>
                        </ul>
                        <CodeBlock
                            lang="bash"
                            code={`npm run build:package
npm run pack:check
npm publish --access public`}
                        />
                        <p className={styles.sectionLead}>
                            Canli ornekler: <a href="/">Demo</a> · <a href="/demo/form">Form picker</a>
                        </p>
                    </section>
                </main>
            </div>
        </div>
    );
}
