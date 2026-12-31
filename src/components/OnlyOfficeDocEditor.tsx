import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Plug,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import { DsCallout, DsSegmentedControl, dsInputClass } from './ds/DesignSystem';

export interface DocsApiEditorInstance {
  destroyEditor?: () => void;
}

export type DocsDocumentType = 'word' | 'cell' | 'slide' | 'pdf';
export type DocServerSource = 'this-server' | 'custom';

export interface DocsApiConfig {
  documentType: DocsDocumentType;
  width: string;
  height: string;
  document: {
    fileType: string;
    key: string;
    title: string;
    url: string;
  };
  editorConfig: {
    mode: 'edit' | 'view';
    user: {
      id: string;
      name: string;
    };
  };
  token?: string;
}

declare global {
  interface Window {
    DocsAPI?: {
      DocEditor: new (
        placeholderId: string,
        config: DocsApiConfig
      ) => DocsApiEditorInstance;
    };
  }
}

export function getAutoDetectedServerUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:8080';
}

export const DEFAULT_CUSTOM_DOCSERVER_URL = 'http://localhost:8080';
export const DEFAULT_SAMPLE_DOCX_URL =
  'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.docx';

const DOCKER_RUN_CMD =
  'docker run -i -t -d -p 8080:80 -e JWT_ENABLED=false onlyoffice/documentserver';

const SCRIPT_ATTR = 'data-oo-docs-api-script';

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, '');
}

function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signConfigJwt(payload: object, secret: string): Promise<string | undefined> {
  const trimmedSecret = secret.trim();
  if (!trimmedSecret || typeof crypto === 'undefined' || !crypto.subtle) {
    return undefined;
  }

  try {
    const headerSegment = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payloadSegment = base64UrlEncode(JSON.stringify(payload));
    const signingInput = `${headerSegment}.${payloadSegment}`;

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(trimmedSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(signingInput)
    );
    const signatureSegment = base64UrlEncode(new Uint8Array(signature));
    return `${signingInput}.${signatureSegment}`;
  } catch {
    return undefined;
  }
}

function loadDocsApiScript(scriptUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[${SCRIPT_ATTR}="true"]`
    );

    if (existing) {
      const existingSrc = existing.getAttribute('data-oo-src');
      if (existingSrc === scriptUrl && window.DocsAPI?.DocEditor) {
        resolve();
        return;
      }

      if (existingSrc === scriptUrl && existing.getAttribute('data-oo-state') === 'loading') {
        const onLoad = () => {
          cleanup();
          if (window.DocsAPI?.DocEditor) {
            resolve();
          } else {
            reject(new Error('DocsAPI script loaded but window.DocsAPI was not defined.'));
          }
        };
        const onError = () => {
          cleanup();
          reject(new Error(`Failed to load ${scriptUrl}`));
        };
        const cleanup = () => {
          existing.removeEventListener('load', onLoad);
          existing.removeEventListener('error', onError);
        };
        existing.addEventListener('load', onLoad);
        existing.addEventListener('error', onError);
        return;
      }

      // Server URL changed or previous load failed — remove old script tag
      existing.remove();
      if (existingSrc !== scriptUrl) {
        try {
          delete window.DocsAPI;
        } catch {
          window.DocsAPI = undefined;
        }
      }
    } else if (window.DocsAPI?.DocEditor) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.setAttribute(SCRIPT_ATTR, 'true');
    script.setAttribute('data-oo-src', scriptUrl);
    script.setAttribute('data-oo-state', 'loading');

    script.onload = () => {
      script.setAttribute('data-oo-state', 'loaded');
      if (window.DocsAPI?.DocEditor) {
        resolve();
      } else {
        reject(
          new Error(
            `Script loaded from ${scriptUrl}, but window.DocsAPI.DocEditor was not exposed.`
          )
        );
      }
    };

    script.onerror = () => {
      script.setAttribute('data-oo-state', 'error');
      reject(new Error(`Failed to fetch ${scriptUrl}`));
    };

    document.head.appendChild(script);
  });
}

interface OnlyOfficeConfigBarProps {
  serverSource: DocServerSource;
  autoDetectedUrl: string;
  customDocServerUrl: string;
  sampleUrl: string;
  sampleLabel: string;
  samplePlaceholder?: string;
  mode: 'edit' | 'view';
  jwtSecret: string;
  justReset?: boolean;
  onServerSourceChange: (source: DocServerSource) => void;
  onCustomDocServerUrlChange: (value: string) => void;
  onSampleUrlChange: (value: string) => void;
  onModeChange: (mode: 'edit' | 'view') => void;
  onJwtSecretChange: (value: string) => void;
  onResetSample: () => void;
  onConnect: () => void;
}

export function OnlyOfficeConfigBar({
  serverSource,
  autoDetectedUrl,
  customDocServerUrl,
  sampleUrl,
  sampleLabel,
  samplePlaceholder = DEFAULT_SAMPLE_DOCX_URL,
  mode,
  jwtSecret,
  justReset = false,
  onServerSourceChange,
  onCustomDocServerUrlChange,
  onSampleUrlChange,
  onModeChange,
  onJwtSecretChange,
  onResetSample,
  onConnect,
}: OnlyOfficeConfigBarProps) {
  const [showJwtSecret, setShowJwtSecret] = useState(false);

  const isThisServer = serverSource === 'this-server';
  const displayedServerUrl = isThisServer ? autoDetectedUrl : customDocServerUrl;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 bg-white border border-[#E2E2E2] rounded-[8px] px-6 py-5 space-y-4"
    >
      {/* Row 1: Target DocServer Switcher + DocServer URL + Sample URL */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* DocServer Source Segmented Control */}
        <div className="shrink-0">
          <span className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5">
            DocServer Source
          </span>
          <DsSegmentedControl<DocServerSource>
            ariaLabel="Target DocServer source"
            value={serverSource}
            onChange={onServerSourceChange}
            options={[
              { id: 'this-server', label: 'This Server' },
              { id: 'custom', label: 'Custom URL' },
            ]}
          />
        </div>

        {/* DocServer URL Input */}
        <div className="w-full lg:w-[270px] xl:w-[290px] shrink-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="oo-docserver-url"
              className="block text-[14px] font-semibold leading-[1.5] text-[#333333]"
            >
              DocServer URL
            </label>
            {isThisServer && (
              <span className="font-mono text-[12px] font-normal text-[#666666]">
                Auto-detected
              </span>
            )}
          </div>
          <input
            id="oo-docserver-url"
            type="url"
            readOnly={isThisServer}
            aria-readonly={isThisServer}
            value={displayedServerUrl}
            onChange={(e) => {
              if (!isThisServer) {
                onCustomDocServerUrlChange(e.target.value);
              }
            }}
            placeholder={DEFAULT_CUSTOM_DOCSERVER_URL}
            className={`${dsInputClass({ mono: true, disabled: isThisServer })} text-[14px] ${
              isThisServer ? 'cursor-default' : 'border-[#CCCCCC]'
            }`}
          />
        </div>

        {/* Sample [DOCX/XLSX/PPTX/PDF] URL + Inline Reset Link */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="oo-sample-file-url"
              className="block text-[14px] font-semibold leading-[1.5] text-[#333333]"
            >
              {sampleLabel}
            </label>
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1 text-[13px] font-normal text-[#666666] hover:text-[#FF6F3D] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:text-[#FF6F3D]"
            >
              {justReset ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#228047] shrink-0" strokeWidth={2.2} />
                  <span className="text-[#228047]">Reset</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3 shrink-0" strokeWidth={1.9} />
                  <span>Reset</span>
                </>
              )}
            </button>
          </div>
          <input
            id="oo-sample-file-url"
            type="url"
            value={sampleUrl}
            onChange={(e) => onSampleUrlChange(e.target.value)}
            placeholder={samplePlaceholder}
            className={`${dsInputClass({ mono: true })} text-[14px] border-[#CCCCCC]`}
          />
        </div>
      </div>

      {/* Row 2: Editor Mode + Optional JWT Secret + Primary Connect Button */}
      <div className="pt-4 border-t border-[#EFEFEF] flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Editor Mode Segmented Control */}
        <div className="shrink-0">
          <span className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5">
            Mode
          </span>
          <DsSegmentedControl<'edit' | 'view'>
            ariaLabel="Editor interaction mode"
            value={mode}
            onChange={onModeChange}
            options={[
              { id: 'edit', label: 'Edit' },
              { id: 'view', label: 'View' },
            ]}
          />
        </div>

        {/* Optional JWT Secret Input */}
        <div className="flex-1 min-w-0">
          <label
            htmlFor="oo-jwt-secret"
            className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5"
          >
            JWT Secret (Optional)
          </label>
          <div className="relative">
            <input
              id="oo-jwt-secret"
              type={showJwtSecret ? 'text' : 'password'}
              autoComplete="off"
              value={jwtSecret}
              onChange={(e) => onJwtSecretChange(e.target.value)}
              placeholder="Enter DocServer JWT secret to sign DocsAPI config"
              className={`${dsInputClass({ mono: true })} text-[14px] border-[#CCCCCC] pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowJwtSecret((prev) => !prev)}
              aria-label={showJwtSecret ? 'Hide JWT secret' : 'Show JWT secret'}
              title={showJwtSecret ? 'Hide JWT secret' : 'Show JWT secret'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[4px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
            >
              {showJwtSecret ? (
                <EyeOff className="w-4 h-4" strokeWidth={1.8} />
              ) : (
                <Eye className="w-4 h-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-[13px] font-normal leading-[1.5] text-[#666666]">
            Required if target DocServer has JWT enabled (default since v7.2)
          </p>
        </div>

        {/* Primary Orange Connect Button */}
        <div className="shrink-0 lg:pt-[27px]">
          <button
            type="submit"
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 h-[48px] px-6 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-[14px] font-semibold text-white transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            <Plug className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>Connect</span>
          </button>
        </div>
      </div>
    </form>
  );
}

interface OnlyOfficeDocEditorProps {
  docServerUrl: string;
  sampleUrl: string;
  documentType: DocsDocumentType;
  fileType: string;
  title: string;
  documentKey: string;
  mode: 'edit' | 'view';
  jwtSecret: string;
  connectTick: number;
  isExpanded?: boolean;
  onRetry: () => void;
  onNotify: (message: string) => void;
}

type EditorStatus = 'loading' | 'ready' | 'error';

export function OnlyOfficeDocEditor({
  docServerUrl,
  sampleUrl,
  documentType,
  fileType,
  title,
  documentKey,
  mode,
  jwtSecret,
  connectTick,
  isExpanded = false,
  onRetry,
  onNotify,
}: OnlyOfficeDocEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const editorInstanceRef = useRef<DocsApiEditorInstance | null>(null);
  const [status, setStatus] = useState<EditorStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const normalizedServerUrl = normalizeBaseUrl(docServerUrl);
  const apiScriptUrl = `${normalizedServerUrl}/web-apps/apps/api/documents/api.js`;

  useEffect(() => {
    let cancelled = false;

    const destroyExisting = () => {
      if (editorInstanceRef.current) {
        try {
          editorInstanceRef.current.destroyEditor?.();
        } catch {
          // Ignore cleanup errors if the iframe was already detached
        }
        editorInstanceRef.current = null;
      }
    };

    const mountEditor = async () => {
      destroyExisting();
      setStatus('loading');
      setErrorMessage('');

      if (!isValidHttpUrl(normalizedServerUrl)) {
        setStatus('error');
        setErrorMessage(
          'Invalid DocServer URL. Provide a full http:// or https:// address (e.g. https://docs.example.com or http://localhost:8080).'
        );
        return;
      }

      if (!isValidHttpUrl(sampleUrl.trim())) {
        setStatus('error');
        setErrorMessage(
          `Invalid Sample ${fileType.toUpperCase()} URL. Provide an accessible http:// or https:// URL to a .${fileType} file.`
        );
        return;
      }

      try {
        await loadDocsApiScript(apiScriptUrl);
        if (cancelled) return;

        const hostEl = hostRef.current;
        if (!hostEl || !window.DocsAPI?.DocEditor) {
          throw new Error('ONLYOFFICE DocsAPI.DocEditor could not be initialized.');
        }

        // Reset unmanaged host DOM with a fresh placeholder node before DocEditor replaces it with an iframe
        hostEl.innerHTML = '';
        const placeholder = document.createElement('div');
        placeholder.id = 'placeholder';
        placeholder.style.width = '100%';
        placeholder.style.height = '100%';
        hostEl.appendChild(placeholder);

        const config: DocsApiConfig = {
          documentType,
          width: '100%',
          height: '100%',
          document: {
            fileType,
            key: documentKey,
            title,
            url: sampleUrl.trim(),
          },
          editorConfig: {
            mode,
            user: {
              id: 'admin-1',
              name: 'Admin',
            },
          },
        };

        const signedToken = await signConfigJwt(config, jwtSecret);
        if (cancelled) return;
        if (signedToken) {
          config.token = signedToken;
        }

        editorInstanceRef.current = new window.DocsAPI.DocEditor('placeholder', config);
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : `Failed to load ${apiScriptUrl}`;
        setErrorMessage(message);
        setStatus('error');
      }
    };

    mountEditor();

    return () => {
      cancelled = true;
      destroyExisting();
      if (hostRef.current) {
        hostRef.current.innerHTML = '';
      }
    };
  }, [
    apiScriptUrl,
    normalizedServerUrl,
    sampleUrl,
    documentType,
    fileType,
    title,
    documentKey,
    mode,
    jwtSecret,
    connectTick,
  ]);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(DOCKER_RUN_CMD);
      setCopiedCmd(true);
      onNotify('Docker command copied to clipboard');
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      onNotify('Copy failed — please copy the command manually');
    }
  };

  return (
    <div
      className={`relative bg-white border border-[#E2E2E2] rounded-[8px] overflow-hidden shadow-none ${
        isExpanded
          ? 'h-full w-full'
          : 'min-h-[540px] h-[calc(100vh-340px)] max-h-[820px]'
      }`}
    >
      {/* Dedicated unmanaged container where #placeholder is mounted for DocsAPI.DocEditor */}
      <div
        ref={hostRef}
        className={`w-full h-full ${status === 'ready' ? 'block' : 'hidden'}`}
      />

      {/* Loading State */}
      {status === 'loading' && (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#FAFAFA]">
          <Loader2 className="w-7 h-7 text-[#FF6F3D] animate-spin mb-3" strokeWidth={2} />
          <p className="text-[16px] font-bold leading-[1.5] text-[#333333]">
            Connecting to ONLYOFFICE Document Server
          </p>
          <p className="mt-1 font-mono font-normal text-[14px] leading-[1.4] text-[#555555] break-all max-w-[560px]">
            {apiScriptUrl}
          </p>
        </div>
      )}

      {/* API-Accurate Connection Error Fallback */}
      {status === 'error' && (
        <div className="w-full h-full overflow-auto bg-[#FAFAFA] p-6 sm:p-8 flex items-center justify-center">
          <div className="w-full max-w-[680px] bg-white border border-[#E2E2E2] rounded-[8px] p-6 space-y-5">
            {/* Design System Error Callout (#F9F9F9 bg, 2px radius, border-left 2px solid #CB0000) */}
            <DsCallout variant="warning" title="Unable to load ONLYOFFICE Docs API">
              <p>
                Could not initialize{' '}
                <code className="font-mono text-[13px] text-[#333333] bg-[#EFEFEF] px-1.5 py-0.5 rounded-[4px] break-all">
                  {apiScriptUrl}
                </code>
                .
              </p>
              {errorMessage && (
                <p className="mt-1.5 font-mono text-[13px] leading-[1.4] text-[#AB1C26]">
                  {errorMessage}
                </p>
              )}
            </DsCallout>

            {/* 3-Point API Troubleshooting Checklist */}
            <div>
              <h3 className="text-[14px] font-bold uppercase tracking-[0.03em] text-[#444444] mb-3">
                Connection Troubleshooting Checklist
              </h3>
              <ol className="space-y-3 text-[14px] font-normal leading-[1.5] text-[#333333]">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[12px] font-semibold text-[#666666] bg-[#F5F5F5] border border-[#E2E2E2] rounded-[4px] w-5 h-5 inline-flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <span className="font-semibold text-[#333333]">Unreachable api.js:</span>{' '}
                    Verify <span className="font-semibold">DocServer URL</span> serves{' '}
                    <code className="font-mono text-[13px] text-[#333333] bg-[#F5F5F5] px-1.5 py-0.5 rounded-[4px]">
                      /web-apps/apps/api/documents/api.js
                    </code>{' '}
                    (and avoid{' '}
                    <code className="font-mono text-[13px] text-[#333333]">http://</code> when the
                    Admin Panel is served over{' '}
                    <code className="font-mono text-[13px] text-[#333333]">https://</code> due to
                    browser mixed-content blocking).
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[12px] font-semibold text-[#666666] bg-[#F5F5F5] border border-[#E2E2E2] rounded-[4px] w-5 h-5 inline-flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <span className="font-semibold text-[#333333]">JWT Authentication:</span> Since
                    ONLYOFFICE Docs v7.2+, JWT is enabled by default — provide a valid{' '}
                    <span className="font-semibold">JWT Secret</span> above or run test instances
                    with{' '}
                    <code className="font-mono text-[13px] text-[#333333] bg-[#F5F5F5] px-1.5 py-0.5 rounded-[4px]">
                      -e JWT_ENABLED=false
                    </code>
                    .
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[12px] font-semibold text-[#666666] bg-[#F5F5F5] border border-[#E2E2E2] rounded-[4px] w-5 h-5 inline-flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <span className="font-semibold text-[#333333]">
                      Document URL Reachability:
                    </span>{' '}
                    The target DocServer must be able to download the{' '}
                    <span className="font-semibold">Sample {fileType.toUpperCase()} URL</span>{' '}
                    directly from its own network.
                  </div>
                </li>
              </ol>
            </div>

            {/* Quick Local Docker Test Command */}
            <div className="pt-4 border-t border-[#EFEFEF]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#333333]">
                  <Terminal className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Start local ONLYOFFICE Docs with Docker (JWT disabled)</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[12px] font-medium text-[#333333] transition-colors cursor-pointer"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="w-3 h-3 text-[#228047]" />
                      <span className="text-[#228047]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#666666]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 rounded-[4px] bg-[#F9F9F9] border border-[#E2E2E2] font-mono font-normal text-[13px] leading-[1.4] text-[#333333] overflow-x-auto whitespace-pre-wrap break-all">
                {DOCKER_RUN_CMD}
              </pre>
            </div>

            {/* Retry Action & Active DocsAPI Config Summary */}
            <div className="pt-4 border-t border-[#EFEFEF] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-[14px] font-semibold text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={2} />
                <span>Retry Connection</span>
              </button>
              <span className="font-mono font-normal text-[12px] leading-[1.4] text-[#666666]">
                documentType: &quot;{documentType}&quot; · fileType: &quot;{fileType}&quot; · mode:{' '}
                &quot;{mode}&quot; · jwt: {jwtSecret.trim() ? 'HS256' : 'none'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
