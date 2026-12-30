import React, { useState } from 'react';
import {
  Check,
  Copy,
  RefreshCw,
} from 'lucide-react';
import {
  ConfirmModal,
  FormFooter,
  SettingsCard,
  StatusBadge,
  ToggleSwitch,
} from './settings/SettingsShared';
import { DsCallout, DsCheckbox, DsSelect, dsInputClass } from './ds/DesignSystem';

interface WopiSettingsViewProps {
  onNotify: (message: string) => void;
  onNavigateIpFiltering?: () => void;
  onMarkRestartRequired?: () => void;
  restartBanner?: React.ReactNode;
}

type WopiZone = 'external-https' | 'internal-https' | 'external-http' | 'internal-http';

interface WopiFormState {
  enabled: boolean;
  requireTrustedHosts: boolean;
  wopiZone: WopiZone;
  sendAuthHeader: boolean;
  refreshLockInterval: string;
}

const INITIAL_WOPI_STATE: WopiFormState = {
  enabled: true,
  requireTrustedHosts: true,
  wopiZone: 'external-https',
  sendAuthHeader: true,
  refreshLockInterval: '10m',
};

const INITIAL_PUBLIC_KEY =
  'BgIAAACkAABSU0ExAAQAAAEAAQDN8v9kR4mQ7pX2wL1cH6tF3zY0uB5nM8vK2qW4jE9rT1xP6sD3hN5gV8mC0aL4fJ7yR2uX9kQ1pB6wZ3vM8nT5cH0jWG77OtkKp';

function generateSimulatedPublicKey(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let body = '';
  for (let i = 0; i < 86; i++) {
    body += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `BgIAAACkAABSU0ExAAQAAAEAAQ${body}`;
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] rounded-[4px] px-1.5 py-0.5">
      {children}
    </code>
  );
}

export function WopiSettingsView({
  onNotify,
  onNavigateIpFiltering,
  onMarkRestartRequired,
  restartBanner,
}: WopiSettingsViewProps) {
  const [savedState, setSavedState] = useState<WopiFormState>(INITIAL_WOPI_STATE);
  const [formState, setFormState] = useState<WopiFormState>(INITIAL_WOPI_STATE);
  const [publicKey, setPublicKey] = useState<string>(INITIAL_PUBLIC_KEY);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [rotateModalOpen, setRotateModalOpen] = useState<boolean>(false);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);
  const isDisabled = !formState.enabled;

  const handleSave = () => {
    setSavedState(formState);
    onMarkRestartRequired?.();
    onNotify('WOPI configuration saved successfully');
  };

  const handleReset = () => {
    setFormState(savedState);
    onNotify('WOPI settings restored to last saved values');
  };

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(publicKey);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = publicKey;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(true);
    onNotify('Current WOPI public key copied to clipboard');
    window.setTimeout(() => setCopiedKey(false), 1800);
  };

  const handleConfirmRotation = () => {
    setRotateModalOpen(false);
    setPublicKey(generateSimulatedPublicKey());
    setCopiedKey(false);
    onNotify('WOPI encryption keys rotated — previous key moved to Old');
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          WOPI Settings
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure WOPI (Web Application Open Platform Interface) support for document editing
        </p>
      </header>

      {restartBanner}

      <div className="space-y-6">
        {/* Top Card: Master WOPI Toggle */}
        <SettingsCard>
          <div className="flex items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">WOPI</h2>
                <StatusBadge variant={formState.enabled ? 'green' : 'gray'}>
                  {formState.enabled ? 'Enabled' : 'Disabled'}
                </StatusBadge>
              </div>
              <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                Enable or disable WOPI protocol support for integrating ONLYOFFICE DocServer with
                external document storage systems.
              </p>
            </div>

            <div className="shrink-0">
              <ToggleSwitch
                id="wopi-master-toggle"
                checked={formState.enabled}
                onChange={(enabled) => setFormState((prev) => ({ ...prev, enabled }))}
                ariaLabel="Enable WOPI protocol support"
              />
            </div>
          </div>
        </SettingsCard>

        {/* Configuration Cards 2-Column Grid — dimmed & disabled when WOPI is OFF */}
        <div
          aria-disabled={isDisabled}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 items-start transition-opacity duration-150 ${
            isDisabled ? 'opacity-55 pointer-events-none select-none' : ''
          }`}
        >
          {/* Left Column: Compatibility + Lock Settings */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* Card 1: Compatibility */}
            <SettingsCard>
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Compatibility
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Configure WOPI discovery and request compatibility settings.
                </p>
              </div>

              <div className="space-y-6">
                {/* Field 1: WOPI Zone */}
                <div className="w-full">
                  <label
                    htmlFor="wopi-zone-select"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    WOPI Zone
                  </label>
                  <div className="w-full">
                    <DsSelect<WopiZone>
                      id="wopi-zone-select"
                      ariaLabel="WOPI Zone"
                      mono
                      disabled={isDisabled}
                      value={formState.wopiZone}
                      onChange={(wopiZone) =>
                        setFormState((prev) => ({
                          ...prev,
                          wopiZone,
                        }))
                      }
                      options={[
                        { value: 'external-https', label: 'external-https' },
                        { value: 'internal-https', label: 'internal-https' },
                        { value: 'external-http', label: 'external-http' },
                        { value: 'internal-http', label: 'internal-http' },
                      ]}
                    />
                  </div>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Specifies the discovery zone advertised by the document server. For SharePoint
                    integrations, this value should match the zone configured with{' '}
                    <InlineCode>Set-SPWOPIZone</InlineCode>.
                  </p>
                </div>

                {/* Divider */}
                <div className="border-t border-[#F3F4F6]" />

                {/* Control 2: Send Authorization Header */}
                <DsCheckbox
                  checked={formState.sendAuthHeader}
                  disabled={isDisabled}
                  alignTop
                  onChange={(checked) =>
                    setFormState((prev) => ({
                      ...prev,
                      sendAuthHeader: checked,
                    }))
                  }
                >
                  <div className="min-w-0">
                    <span className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                      Send Authorization Header
                    </span>
                    <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                      Adds the <InlineCode>Authorization: Bearer &lt;token&gt;</InlineCode> header to
                      WOPI requests. Optional by specification, but may be needed for older
                      SharePoint integrations.
                    </p>
                  </div>
                </DsCheckbox>
              </div>
            </SettingsCard>

            {/* Card 2: Lock Settings */}
            <SettingsCard>
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Lock Settings
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Configure document lock refresh interval for WOPI sessions.
                </p>
              </div>

              <div className="w-full">
                <label
                  htmlFor="wopi-lock-interval"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Refresh Lock Interval
                </label>
                <input
                  id="wopi-lock-interval"
                  type="text"
                  disabled={isDisabled}
                  value={formState.refreshLockInterval}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      refreshLockInterval: e.target.value,
                    }))
                  }
                  placeholder="10m"
                  className={`${dsInputClass({ mono: true, disabled: isDisabled })} w-full`}
                />
                <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Time interval for refreshing document locks (e.g., &apos;10m&apos;, &apos;1h&apos;,
                  &apos;30s&apos;)
                </p>
              </div>
            </SettingsCard>
          </div>

          {/* Right Column: Trusted WOPI Hosts + Key Management */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* Card 3: Trusted WOPI Hosts */}
            <SettingsCard>
              <div className="mb-4">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Trusted WOPI Hosts
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Decide which document storage hosts this server is allowed to contact. The list
                  itself lives in{' '}
                  {onNavigateIpFiltering && !isDisabled ? (
                    <button
                      type="button"
                      onClick={onNavigateIpFiltering}
                      className="font-normal text-[#FF6F3D] hover:underline hover:text-[#E85E2E] cursor-pointer"
                    >
                      IP Filtering
                    </button>
                  ) : (
                    <span className="font-semibold text-[#333333]">IP Filtering</span>
                  )}
                  .
                </p>
              </div>

              <DsCheckbox
                checked={formState.requireTrustedHosts}
                disabled={isDisabled}
                alignTop
                onChange={(checked) =>
                  setFormState((prev) => ({
                    ...prev,
                    requireTrustedHosts: checked,
                  }))
                }
                className="pt-1"
              >
                <div className="min-w-0">
                  <span className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                    Require trusted WOPI hosts
                  </span>
                  <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Contact only the storage hosts named by an IP Filtering rule. The catch-all{' '}
                    <InlineCode>*</InlineCode> rule does not name a host, so it does not make one
                    trusted.
                  </p>
                </div>
              </DsCheckbox>
            </SettingsCard>

            {/* Card 4: Key Management */}
            <SettingsCard>
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Key Management
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Rotate WOPI encryption keys. Current keys will be moved to &ldquo;Old&rdquo; and
                  new keys will be generated.
                </p>
              </div>

              {/* Warning Callout */}
              <DsCallout variant="warning" title="Warning" className="mb-5">
                Do not rotate keys more than once per 24 hours; storage may not refresh in time and
                authentication can fail.
              </DsCallout>

              {/* Current Public Key (Read-only input + inline Copy button) */}
              <div>
                <label
                  htmlFor="wopi-current-public-key"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Current Public Key
                </label>
                <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                  <input
                    id="wopi-current-public-key"
                    type="text"
                    readOnly
                    disabled={isDisabled}
                    value={publicKey}
                    className={`${dsInputClass({ mono: true, disabled: true })} flex-1 min-w-0 select-all`}
                  />
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={handleCopyKey}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 h-[56px] md:h-[48px] px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] disabled:opacity-55 text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
                  >
                    {copiedKey ? (
                      <>
                        <Check className="w-4 h-4 text-[#15803D] shrink-0" strokeWidth={2.2} />
                        <span className="text-[#15803D]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.8} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Dedicated Rotate Keys Action Row */}
              <div className="mt-5 pt-5 border-t border-[#F3F4F6] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                    Rotate Keys
                  </div>
                  <p className="mt-0.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Generate new encryption keys. Current keys will be moved to &apos;Old&apos;.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => setRotateModalOpen(true)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#FEF2F2] hover:border-[#FCA5A5] hover:text-[#B91C1C] disabled:opacity-55 text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#DC2626]"
                >
                  <RefreshCw className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                  <span>Rotate Keys</span>
                </button>
              </div>
            </SettingsCard>
          </div>
        </div>

        {/* Bottom Footer */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>

      {/* Rotate Keys Confirmation Modal */}
      <ConfirmModal
        open={rotateModalOpen}
        title="Rotate WOPI Encryption Keys?"
        description='Current keys will be moved to "Old" and new encryption keys will be generated immediately. Do not rotate keys more than once per 24 hours, as storage may not refresh in time and authentication can fail.'
        confirmLabel="Confirm Rotation"
        confirmVariant="danger"
        onConfirm={handleConfirmRotation}
        onCancel={() => setRotateModalOpen(false)}
      />
    </div>
  );
}
