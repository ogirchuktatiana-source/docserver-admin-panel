import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Terminal,
} from 'lucide-react';
import {
  ConfirmModal,
  FormFooter,
  SettingsCard,
  ToggleSwitch,
} from '../SettingsShared';
import { DS_DANGER_OUTLINE_CLASS, DsBadge, DsCallout, DsCheckbox } from '../../ds/DesignSystem';

interface TabProps {
  onNotify: (message: string) => void;
  onMarkRestartRequired?: () => void;
}

const INITIAL_SERVICES = {
  conversionApi: true,
  docBuilderApi: true,
  aiFeatures: true,
};

export function ServicesTab({ onNotify, onMarkRestartRequired }: TabProps) {
  const [savedState, setSavedState] = useState(INITIAL_SERVICES);
  const [formState, setFormState] = useState(INITIAL_SERVICES);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const serviceRows: Array<{
    key: keyof typeof INITIAL_SERVICES;
    title: string;
    description: string;
    endpoints: string[];
  }> = [
    {
      key: 'conversionApi',
      title: 'Conversion public API',
      description: 'Allow external applications to convert documents between supported formats via',
      endpoints: ['/converter', '/converter/from-file', '/ConvertService.ashx'],
    },
    {
      key: 'docBuilderApi',
      title: 'Document Builder public API',
      description: 'Allow automated script-driven document generation via',
      endpoints: ['/docbuilder', '/docbuilder/from-file'],
    },
    {
      key: 'aiFeatures',
      title: 'AI features',
      description: 'Route editor AI plugin requests through the built-in proxy endpoint',
      endpoints: ['/ai-proxy'],
    },
  ];

  return (
    <div className="space-y-6">
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Public API &amp; Feature Services
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Enable or restrict Document Server public endpoints and optional service modules
          </p>
        </div>

        {/* Design System Warning Callout */}
        <DsCallout variant="warning" className="mb-5">
          Disabling any service immediately causes Document Server to reject incoming requests to
          those endpoints with{' '}
          <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
            HTTP 403 Forbidden
          </code>
          . Verify connected integrations before turning off public APIs.
        </DsCallout>

        {/* Toggle Switch Rows */}
        <div className="divide-y divide-[#F3F4F6]">
          {serviceRows.map((row) => {
            const enabled = formState[row.key];
            return (
              <div
                key={row.key}
                className="py-4 first:pt-2 last:pb-1 flex items-start sm:items-center justify-between gap-6"
              >
                <div className="min-w-0">
                  <label
                    htmlFor={`service-toggle-${row.key}`}
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] cursor-pointer"
                  >
                    {row.title}
                  </label>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666] flex flex-wrap items-center gap-1.5">
                    <span>{row.description}</span>
                    {row.endpoints.map((ep) => (
                      <code
                        key={ep}
                        className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px] border border-[#E5E7EB]"
                      >
                        {ep}
                      </code>
                    ))}
                  </p>
                </div>

                <div className="pt-0.5 sm:pt-0 shrink-0">
                  <ToggleSwitch
                    id={`service-toggle-${row.key}`}
                    checked={enabled}
                    onChange={(val) => setFormState((prev) => ({ ...prev, [row.key]: val }))}
                    ariaLabel={row.title}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </SettingsCard>

      <FormFooter
        isDirty={isDirty}
        onSave={() => {
          setSavedState(formState);
          onMarkRestartRequired?.();
          onNotify('Service endpoint permissions updated');
        }}
        onReset={() => {
          setFormState(savedState);
          onNotify('Service toggle changes discarded');
        }}
      />
    </div>
  );
}

export function ShutdownTab({ onNotify }: TabProps) {
  const [shutdownMode, setShutdownMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmShutdown = () => {
    setConfirmOpen(false);
    setShutdownMode(true);
    onNotify('Server entered Maintenance Mode — new connections are now blocked');
  };

  const handleResume = () => {
    setShutdownMode(false);
    onNotify('Normal Operation resumed — server is accepting new connections');
  };

  return (
    <div className="space-y-6">
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Server Shutdown
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Gracefully close active editing sessions, flush unsaved document changes to storage,
            and block incoming connections during scheduled maintenance.
          </p>
        </div>

        {/* Status Banner using Design System Callout */}
        {!shutdownMode ? (
          <DsCallout variant="tip" title="Normal Operation" className="mb-5">
            Server is operating normally and accepting new editing and API connections.
          </DsCallout>
        ) : (
          <DsCallout variant="warning" title="Maintenance Mode Active" className="mb-5">
            New connections are currently blocked while the server is in maintenance mode.
          </DsCallout>
        )}

        {/* Maintenance Message Field */}
        <div className="mb-6">
          <label
            htmlFor="maintenance-message"
            className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
          >
            Maintenance Message <span className="font-normal text-[#666666]">(Optional)</span>
          </label>
          <textarea
            id="maintenance-message"
            rows={3}
            value={maintenanceMessage}
            onChange={(e) => setMaintenanceMessage(e.target.value)}
            placeholder="Enter a message displayed to end users during maintenance..."
            className="w-full bg-[#FFFFFF] border border-[#D1D5DB] rounded-[4px] px-3 py-2.5 text-[16px] font-normal leading-[1.5] text-[#333333] placeholder:text-[#808080] focus:outline-none focus:border-[#CCCCCC] focus:ring-2 focus:ring-[#FF6F3D]/20 transition-colors resize-y"
          />
        </div>

        {/* Single Contextual Action Button */}
        <div>
          {!shutdownMode ? (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
            >
              Shutdown
            </button>
          ) : (
            <button
              type="button"
              onClick={handleResume}
              className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
            >
              Resume Normal Operation
            </button>
          )}
        </div>
      </SettingsCard>

      <ConfirmModal
        open={confirmOpen}
        title="Initiate graceful server shutdown?"
        description="All active document editing sessions will be notified to save and close, and all new editor or API connections will be blocked until you resume normal operation."
        confirmLabel="Confirm Shutdown"
        confirmVariant="danger"
        onConfirm={handleConfirmShutdown}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

const INITIAL_ADVANCED = {
  rejectUnauthorized: true,
  checksumVerification: true,
  assemblyFormatAsOrigin: false,
};

type ScriptId = 'securelink' | 'hash';

interface ScriptMeta {
  id: ScriptId;
  title: string;
  badge: string;
  description: string;
  confirmDescription: string;
  buildOutput: (timestamp: string) => string;
}

interface ScriptExecutionResult {
  scriptId: ScriptId;
  scriptTitle: string;
  badge: string;
  executedAt: string;
  exitCode: number;
  output: string;
}

const SYSTEM_SCRIPTS: ScriptMeta[] = [
  {
    id: 'securelink',
    title: 'Securelink Generator',
    badge: 'documentserver-generate-securelink',
    description:
      'Generate or update nginx secure link secret and configuration parameters on the server.',
    confirmDescription:
      'This will execute documentserver-generate-securelink on the DocServer backend, rotate the nginx secure link secret, and reload configuration. Existing unsigned or cached integration links may require refresh.',
    buildOutput: (timestamp) =>
      [
        `[${timestamp}] Executing /usr/bin/documentserver-generate-securelink`,
        'Generating 256-bit nginx secure_link_secret...',
        'Updated /etc/onlyoffice/documentserver/nginx/includes/ds-common.conf',
        'Updated /etc/onlyoffice/documentserver/local.json (services.CoAuthoring.secret.browser)',
        'Reloading nginx configuration... OK',
        'Process finished with exit code 0.',
      ].join('\n'),
  },
  {
    id: 'hash',
    title: 'Hash Generator',
    badge: 'hash',
    description:
      'Recalculate and update configuration/file integrity hashes on the backend.',
    confirmDescription:
      'This will execute the backend hash script to recalculate configuration and static asset integrity digests across DocServer services.',
    buildOutput: (timestamp) =>
      [
        `[${timestamp}] Executing /usr/bin/documentserver-update-hash`,
        'Scanning /etc/onlyoffice/documentserver/local.json ... OK',
        'SHA-256 (local.json): 9e4c7a1f3b8d205e6a41c89d2f7a0b3e5c14d9f2a8b6c7e1f0d3a5c8b2e4910a',
        'Updated web-apps static bundle integrity manifest (42 files verified)',
        'Process finished with exit code 0.',
      ].join('\n'),
  },
];

function formatExecutionTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function AdvancedOptionsTab({ onNotify, onMarkRestartRequired }: TabProps) {
  const [savedState, setSavedState] = useState(INITIAL_ADVANCED);
  const [formState, setFormState] = useState(INITIAL_ADVANCED);

  // System Scripts execution state
  const [pendingScript, setPendingScript] = useState<ScriptMeta | null>(null);
  const [runningScriptId, setRunningScriptId] = useState<ScriptId | null>(null);
  const [lastExecutedMap, setLastExecutedMap] = useState<Record<ScriptId, string | null>>({
    securelink: null,
    hash: null,
  });
  const [latestResult, setLatestResult] = useState<ScriptExecutionResult | null>(null);
  const [outputExpanded, setOutputExpanded] = useState(true);
  const [copiedOutput, setCopiedOutput] = useState(false);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const handleConfirmExecuteScript = () => {
    if (!pendingScript) return;
    const script = pendingScript;
    setPendingScript(null);
    setRunningScriptId(script.id);

    window.setTimeout(() => {
      const timestamp = formatExecutionTimestamp(new Date());
      const output = script.buildOutput(timestamp);
      setLastExecutedMap((prev) => ({ ...prev, [script.id]: timestamp }));
      setLatestResult({
        scriptId: script.id,
        scriptTitle: script.title,
        badge: script.badge,
        executedAt: timestamp,
        exitCode: 0,
        output,
      });
      setOutputExpanded(true);
      setRunningScriptId(null);
      onNotify(`${script.title} completed (exit code 0)`);
    }, 750);
  };

  const handleCopyOutput = async () => {
    if (!latestResult) return;
    try {
      await navigator.clipboard.writeText(latestResult.output);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = latestResult.output;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedOutput(true);
    onNotify('Script execution log copied to clipboard');
    window.setTimeout(() => setCopiedOutput(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Card 1: Security & Integrity Verification */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Security &amp; Integrity Verification
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Control outbound TLS validation and integrity verification when fetching remote files
          </p>
        </div>

        {/* Strict Design System Warning Callout */}
        <DsCallout variant="warning" className="mb-5">
          Disabling reduces security but can be used for debugging purposes.
        </DsCallout>

        <div className="divide-y divide-[#F3F4F6]">
          <div className="py-4 first:pt-1">
            <DsCheckbox
              id="adv-reject-unauthorized"
              checked={formState.rejectUnauthorized}
              onChange={(checked) =>
                setFormState((prev) => ({ ...prev, rejectUnauthorized: checked }))
              }
              alignTop
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                    Verify TLS/SSL certificates
                  </span>
                  <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                    rejectUnauthorized
                  </code>
                </div>
                <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Reject outbound HTTPS requests to storage hosts presenting untrusted or expired
                  SSL certificates.
                </p>
              </div>
            </DsCheckbox>
          </div>

          <div className="py-4 last:pb-1">
            <DsCheckbox
              id="adv-checksum-verification"
              checked={formState.checksumVerification}
              onChange={(checked) =>
                setFormState((prev) => ({ ...prev, checksumVerification: checked }))
              }
              alignTop
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                    Verify downloaded file integrity
                  </span>
                  <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                    checksumVerification
                  </code>
                </div>
                <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Validate cryptographic checksums after downloading documents and assets from
                  integrator storage.
                </p>
              </div>
            </DsCheckbox>
          </div>
        </div>
      </SettingsCard>

      {/* Card 2: Document Assembly */}
      <SettingsCard>
        <div className="mb-4">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Document Assembly
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Configure how Document Server saves and packages collaborative document changes
          </p>
        </div>

        <div className="pt-2">
          <DsCheckbox
            id="adv-assembly-format"
            checked={formState.assemblyFormatAsOrigin}
            onChange={(checked) =>
              setFormState((prev) => ({ ...prev, assemblyFormatAsOrigin: checked }))
            }
            alignTop
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                  Assemble document in original format
                </span>
                <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                  assemblyFormatAsOrigin
                </code>
              </div>
              <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                Preserve the original source file format during final document assembly instead of
                converting to OpenXML.
              </p>
            </div>
          </DsCheckbox>
        </div>
      </SettingsCard>

      {/* Card 3: System Scripts (Backend Script Execution) */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            System Scripts
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Execute server-side maintenance and security generation scripts directly from the admin
            panel
          </p>
        </div>

        {/* Strict Design System Note Callout */}
        <DsCallout variant="note" className="mb-5">
          Scripts run directly on the DocServer backend. Generating new Securelink or hash values
          may affect active integration links.
        </DsCallout>

        {/* Script Execution Rows */}
        <div className="divide-y divide-[#F3F4F6] border-t border-b border-[#F3F4F6]">
          {SYSTEM_SCRIPTS.map((script) => {
            const isRunning = runningScriptId === script.id;
            const anyRunning = runningScriptId !== null;
            const lastExecuted = lastExecutedMap[script.id];

            return (
              <div
                key={script.id}
                className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                      {script.title}
                    </span>
                    <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                      {script.badge}
                    </code>
                  </div>
                  <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    {script.description}
                  </p>
                  <div className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Last executed:{' '}
                    <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555]">
                      {lastExecuted ?? 'Never'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={anyRunning}
                  onClick={() => setPendingScript(script)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 text-[#FF6F3D] animate-spin" strokeWidth={2} />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Terminal className="w-3.5 h-3.5 text-[#666666]" strokeWidth={1.9} />
                      <span>Run Script</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Inline Execution Result Banner */}
        {latestResult && (
          <div
            role="status"
            className="mt-5 rounded-[8px] border border-[#E5E7EB] bg-[#FAFAFA] overflow-hidden"
          >
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white border-b border-[#E5E7EB]">
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <DsBadge variant="positive">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>Completed (exit code {latestResult.exitCode})</span>
                </DsBadge>
                <code className="font-mono font-normal text-[14px] leading-[1.2] text-[#333333] bg-[#F3F4F6] px-1.5 py-0.5 rounded-[4px] truncate">
                  {latestResult.badge}
                </code>
                <span className="font-mono font-normal text-[14px] leading-[1.2] text-[#555555] whitespace-nowrap">
                  {latestResult.executedAt}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 w-full md:w-auto md:flex md:items-center md:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyOutput}
                  className="w-full md:w-auto h-[56px] md:h-8 inline-flex items-center justify-center gap-1 px-2.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[12px] font-medium text-[#333333] whitespace-nowrap transition-colors"
                >
                  {copiedOutput ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#666666]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOutputExpanded((prev) => !prev)}
                  className="w-full md:w-auto h-[56px] md:h-8 inline-flex items-center justify-center gap-1 px-2.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[12px] font-medium text-[#333333] whitespace-nowrap transition-colors"
                >
                  <span>{outputExpanded ? 'Hide log' : 'Show log'}</span>
                  {outputExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#666666]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#666666]" />
                  )}
                </button>
              </div>
            </div>

            {outputExpanded && (
              <pre className="p-4 font-mono font-normal text-[14px] leading-[1.4] text-[#555555] overflow-x-auto whitespace-pre-wrap break-words">
                {latestResult.output}
              </pre>
            )}
          </div>
        )}
      </SettingsCard>

      {/* Bottom Footer (Applies to Cards 1 & 2 settings) */}
      <FormFooter
        isDirty={isDirty}
        onSave={() => {
          setSavedState(formState);
          onMarkRestartRequired?.();
          onNotify('Advanced DocServer options saved');
        }}
        onReset={() => {
          setFormState(savedState);
          onNotify('Advanced option changes discarded');
        }}
      />

      {/* Confirmation Modal for Backend Script Execution */}
      <ConfirmModal
        open={Boolean(pendingScript)}
        title={pendingScript ? `Execute ${pendingScript.title}?` : ''}
        description={pendingScript ? pendingScript.confirmDescription : ''}
        confirmLabel="Execute"
        confirmVariant="primary"
        onConfirm={handleConfirmExecuteScript}
        onCancel={() => setPendingScript(null)}
      />
    </div>
  );
}
