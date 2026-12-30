import React, { useState } from 'react';
import { GripVertical, ShieldCheck } from 'lucide-react';
import { FormFooter, ToggleSwitch } from './settings/SettingsShared';
import {
  DS_DANGER_OUTLINE_CLASS,
  DsBadge,
  DsCallout,
  DsInputErrorTip,
  DsSelect,
  dsInputClass,
} from './ds/DesignSystem';
import { RestartServicesButton } from './ServiceRestartModal';

interface RequestFilteringViewProps {
  onNotify: (message: string) => void;
  onOpenRestartModal?: () => void;
  onMarkRestartRequired?: () => void;
  isRestarting?: boolean;
  restartRequired?: boolean;
  restartBanner?: React.ReactNode;
}

type RuleAction = 'Allow' | 'Deny';

interface ExceptionRule {
  id: string;
  type: RuleAction;
  value: string;
}

interface RequestFilteringState {
  enabled: boolean;
  blockPrivateIp: boolean;
  blockCloudMetadata: boolean;
  timeoutMs: string;
  rules: ExceptionRule[];
}

interface UrlTestResult {
  allowed: boolean;
  badgeLabel: string;
  host: string;
  reason: string;
}

const INITIAL_STATE: RequestFilteringState = {
  enabled: true,
  blockPrivateIp: true,
  blockCloudMetadata: true,
  timeoutMs: '30000',
  rules: [
    { id: 'rf-rule-1', type: 'Allow', value: 'docs-storage.company.local' },
    { id: 'rf-rule-2', type: 'Allow', value: '10.20.0.0/16' },
    { id: 'rf-rule-3', type: 'Deny', value: '169.254.169.254' },
  ],
};

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] rounded-[4px] px-1.5 py-0.5">
      {children}
    </code>
  );
}

function parseIpv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const num = Number(part);
    if (num < 0 || num > 255) return null;
    result = (result << 8) | num;
  }
  return result >>> 0;
}

function ipv4MatchesCidr(ip: string, cidr: string): boolean {
  const [networkStr, prefixStr] = cidr.split('/');
  if (!networkStr || prefixStr === undefined) return false;
  if (!/^(0|[1-9]\d{0,2})$/.test(prefixStr)) return false;
  const prefix = Number(prefixStr);
  if (prefix < 0 || prefix > 32) return false;

  const ipInt = parseIpv4ToInt(ip);
  const netInt = parseIpv4ToInt(networkStr);
  if (ipInt === null || netInt === null) return false;

  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return (ipInt & mask) === (netInt & mask);
}

function isCloudMetadataHost(host: string): boolean {
  const lower = host.toLowerCase();
  return (
    lower === '169.254.169.254' ||
    lower === '169.254.170.2' ||
    lower === '100.100.100.200' ||
    lower === 'metadata.google.internal' ||
    lower === 'metadata.goog' ||
    lower === 'fd00:ec2::254'
  );
}

function isPrivateOrLoopbackHost(host: string): boolean {
  const lower = host.toLowerCase();
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80:')
  ) {
    return true;
  }

  if (parseIpv4ToInt(lower) !== null) {
    return (
      ipv4MatchesCidr(lower, '127.0.0.0/8') ||
      ipv4MatchesCidr(lower, '10.0.0.0/8') ||
      ipv4MatchesCidr(lower, '172.16.0.0/12') ||
      ipv4MatchesCidr(lower, '192.168.0.0/16') ||
      ipv4MatchesCidr(lower, '169.254.0.0/16') ||
      ipv4MatchesCidr(lower, '0.0.0.0/8')
    );
  }

  return false;
}

function hostMatchesRule(host: string, fullUrl: string, ruleValue: string): boolean {
  const cleanHost = host.toLowerCase();
  const cleanRule = ruleValue.trim().toLowerCase();
  if (!cleanRule) return false;
  if (cleanRule === '*') return true;

  // Full URL prefix rule
  if (cleanRule.startsWith('http://') || cleanRule.startsWith('https://')) {
    return fullUrl.toLowerCase().startsWith(cleanRule);
  }

  // IPv4 CIDR rule
  if (cleanRule.includes('/')) {
    return ipv4MatchesCidr(cleanHost, cleanRule);
  }

  // Wildcard domain rule (*.example.com)
  if (cleanRule.startsWith('*.')) {
    const suffix = cleanRule.slice(1);
    return cleanHost.endsWith(suffix) && cleanHost.length > suffix.length;
  }

  return cleanHost === cleanRule;
}

function evaluateOutboundUrl(
  rawInput: string,
  state: RequestFilteringState
): { result: UrlTestResult } | { error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { error: 'Enter a target URL or hostname to test.' };
  }

  let parsed: URL;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    parsed = new URL(candidate);
  } catch {
    return {
      error: 'Enter a valid HTTP or HTTPS URL (e.g., http://192.168.1.10/doc.docx).',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { error: 'Only http:// and https:// outbound URLs are supported.' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!host) {
    return { error: 'URL must include a valid host or IP address.' };
  }

  if (!state.enabled) {
    return {
      result: {
        allowed: true,
        badgeLabel: 'Allowed',
        host,
        reason: 'Request Filtering is currently disabled; all outbound requests are permitted.',
      },
    };
  }

  // 1. Evaluate URL & Host Exceptions top-to-bottom (first match wins)
  for (let i = 0; i < state.rules.length; i++) {
    const rule = state.rules[i];
    if (hostMatchesRule(host, parsed.href, rule.value)) {
      if (rule.type === 'Allow') {
        return {
          result: {
            allowed: true,
            badgeLabel: 'Allowed',
            host,
            reason: `Matched exception rule #${i + 1}: Allow ${rule.value}`,
          },
        };
      }
      return {
        result: {
          allowed: false,
          badgeLabel: isCloudMetadataHost(host)
            ? 'Blocked: Cloud Metadata'
            : 'Blocked: Denied Rule',
          host,
          reason: `Matched exception rule #${i + 1}: Deny ${rule.value}`,
        },
      };
    }
  }

  // 2. Check Cloud Metadata protection
  if (state.blockCloudMetadata && isCloudMetadataHost(host)) {
    return {
      result: {
        allowed: false,
        badgeLabel: 'Blocked: Cloud Metadata',
        host,
        reason: 'Blocked by Cloud Metadata Endpoints protection policy.',
      },
    };
  }

  // 3. Check Private / Loopback IP protection
  if (state.blockPrivateIp && isPrivateOrLoopbackHost(host)) {
    return {
      result: {
        allowed: false,
        badgeLabel: 'Blocked: Private IP',
        host,
        reason: 'Target resolves to a private or loopback IP range blocked by policy.',
      },
    };
  }

  return {
    result: {
      allowed: true,
      badgeLabel: 'Allowed',
      host,
      reason: 'Destination passed all outbound request filtering rules.',
    },
  };
}

export function RequestFilteringView({
  onNotify,
  onOpenRestartModal,
  onMarkRestartRequired,
  isRestarting,
  restartRequired,
  restartBanner,
}: RequestFilteringViewProps) {
  const [savedState, setSavedState] = useState<RequestFilteringState>(INITIAL_STATE);
  const [formState, setFormState] = useState<RequestFilteringState>(INITIAL_STATE);

  // Add Exception Rule form state
  const [newRuleType, setNewRuleType] = useState<RuleAction>('Allow');
  const [newRuleValue, setNewRuleValue] = useState('');

  // Drag-and-drop state
  const [draggedRuleId, setDraggedRuleId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    index: number;
    position: 'above' | 'below';
  } | null>(null);

  // Diagnostic URL tester state
  const [testUrl, setTestUrl] = useState('');
  const [testError, setTestError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<UrlTestResult | null>(null);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);
  const isDisabled = !formState.enabled;
  const canAddRule = formState.enabled && newRuleValue.trim().length > 0;

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.enabled) return;
    const trimmed = newRuleValue.trim();
    if (!trimmed) return;

    const newEntry: ExceptionRule = {
      id: `rf-rule-${Date.now()}`,
      type: newRuleType,
      value: trimmed,
    };

    setFormState((prev) => ({
      ...prev,
      rules: [...prev.rules, newEntry],
    }));

    setNewRuleValue('');
    onNotify(`Added ${newRuleType} exception rule for ${trimmed}`);
  };

  const handleRemoveRule = (rule: ExceptionRule) => {
    if (!formState.enabled) return;
    setFormState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== rule.id),
    }));
    onNotify(`Removed ${rule.type} rule for ${rule.value}`);
  };

  const handleMoveRule = (sourceIndex: number, targetIndex: number) => {
    if (
      !formState.enabled ||
      sourceIndex < 0 ||
      targetIndex < 0 ||
      sourceIndex >= formState.rules.length ||
      targetIndex >= formState.rules.length ||
      sourceIndex === targetIndex
    ) {
      return;
    }

    setFormState((prev) => {
      const nextRules = [...prev.rules];
      const [moved] = nextRules.splice(sourceIndex, 1);
      if (!moved) return prev;
      nextRules.splice(targetIndex, 0, moved);
      return { ...prev, rules: nextRules };
    });
  };

  const getDropInsertIndex = (
    sourceIndex: number,
    targetIndex: number,
    position: 'above' | 'below'
  ): number => {
    const rawInsertIndex = position === 'above' ? targetIndex : targetIndex + 1;
    return sourceIndex < rawInsertIndex ? rawInsertIndex - 1 : rawInsertIndex;
  };

  const handleRuleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    ruleId: string
  ) => {
    if (
      !formState.enabled ||
      (e.target as HTMLElement).closest('button[data-no-drag="true"]')
    ) {
      e.preventDefault();
      return;
    }
    setDraggedRuleId(ruleId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', ruleId);
  };

  const handleRuleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number
  ) => {
    if (!formState.enabled) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'above' | 'below' =
      e.clientY < rect.top + rect.height / 2 ? 'above' : 'below';

    setDropTarget((prev) =>
      prev && prev.index === index && prev.position === position
        ? prev
        : { index, position }
    );
  };

  const handleRuleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetIndex: number
  ) => {
    if (!formState.enabled) return;
    e.preventDefault();
    const activeId = draggedRuleId || e.dataTransfer.getData('text/plain');
    if (!activeId) {
      setDraggedRuleId(null);
      setDropTarget(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'above' | 'below' =
      dropTarget?.index === targetIndex
        ? dropTarget.position
        : e.clientY < rect.top + rect.height / 2
          ? 'above'
          : 'below';

    setFormState((prev) => {
      const sourceIndex = prev.rules.findIndex((r) => r.id === activeId);
      if (sourceIndex === -1) return prev;
      const insertIndex = getDropInsertIndex(sourceIndex, targetIndex, position);
      if (insertIndex === sourceIndex) return prev;

      const nextRules = [...prev.rules];
      const [moved] = nextRules.splice(sourceIndex, 1);
      if (!moved) return prev;
      nextRules.splice(insertIndex, 0, moved);
      return { ...prev, rules: nextRules };
    });

    setDraggedRuleId(null);
    setDropTarget(null);
  };

  const handleRuleDragEnd = () => {
    setDraggedRuleId(null);
    setDropTarget(null);
  };

  const handleTestUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const outcome = evaluateOutboundUrl(testUrl, formState);
    if ('error' in outcome) {
      setTestError(outcome.error);
      setTestResult(null);
    } else {
      setTestError(null);
      setTestResult(outcome.result);
    }
  };

  const handleSave = () => {
    setSavedState(formState);
    onMarkRestartRequired?.();
    onNotify('Request Filtering policy and exception rules saved');
  };

  const handleReset = () => {
    setFormState(savedState);
    setNewRuleValue('');
    onNotify('Request Filtering settings restored to last saved values');
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
            Request Filtering
          </h1>
          <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
            Configure outbound request validation and private IP protection rules
          </p>
        </div>
        {onOpenRestartModal && (
          <RestartServicesButton
            onClick={onOpenRestartModal}
            isRestarting={isRestarting}
            restartRequired={restartRequired}
          />
        )}
      </header>

      {restartBanner}

      <div className="space-y-6">
        {/* Top Callout (Note) */}
        <DsCallout variant="note" title="Note">
          Request Filtering validates outbound HTTP/HTTPS requests made by DocServer (such as
          downloading documents from storage or calling callbacks) to prevent SSRF attacks against
          internal networks.
        </DsCallout>

        {/* 2-Column Desktop Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: Outbound Protection Policy */}
          <section
            aria-label="Outbound protection policy"
            className="min-w-0 bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
          >
            <div className="mb-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Outbound Protection Policy
                </h2>
                <DsBadge variant={formState.enabled ? 'positive' : 'neutral'}>
                  {formState.enabled ? 'Active' : 'Disabled'}
                </DsBadge>
              </div>
              <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Manage outbound HTTP/HTTPS request guardrails and connection timeouts
              </p>
            </div>

            <div className="divide-y divide-[#EFEFEF]">
              {/* Toggle Row 1: Enable Request Filtering */}
              <div className="py-4 first:pt-2 flex items-start sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <label
                    htmlFor="toggle-enable-request-filtering"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] cursor-pointer"
                  >
                    Enable Request Filtering
                  </label>
                  <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Validate all outbound DocServer network requests against protection rules
                  </p>
                </div>
                <div className="pt-0.5 sm:pt-0 shrink-0">
                  <ToggleSwitch
                    id="toggle-enable-request-filtering"
                    checked={formState.enabled}
                    onChange={(checked) =>
                      setFormState((prev) => ({ ...prev, enabled: checked }))
                    }
                    ariaLabel="Enable Request Filtering"
                  />
                </div>
              </div>

              {/* Toggle Row 2: Block Private IP Addresses */}
              <div
                className={`py-4 flex items-start sm:items-center justify-between gap-4 transition-opacity ${
                  isDisabled ? 'opacity-60' : ''
                }`}
              >
                <div className="min-w-0">
                  <label
                    htmlFor="toggle-block-private-ip"
                    className={`block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] ${
                      isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    Block Private IP Addresses
                  </label>
                  <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Deny requests resolving to private/loopback ranges (
                    <InlineCode>127.0.0.0/8</InlineCode>, <InlineCode>10.0.0.0/8</InlineCode>,{' '}
                    <InlineCode>172.16.0.0/12</InlineCode>,{' '}
                    <InlineCode>192.168.0.0/16</InlineCode>, <InlineCode>::1</InlineCode>)
                  </p>
                </div>
                <div className="pt-0.5 sm:pt-0 shrink-0">
                  <ToggleSwitch
                    id="toggle-block-private-ip"
                    checked={formState.blockPrivateIp}
                    disabled={isDisabled}
                    onChange={(checked) =>
                      setFormState((prev) => ({ ...prev, blockPrivateIp: checked }))
                    }
                    ariaLabel="Block Private IP Addresses"
                  />
                </div>
              </div>

              {/* Toggle Row 3: Block Cloud Metadata Endpoints */}
              <div
                className={`py-4 flex items-start sm:items-center justify-between gap-4 transition-opacity ${
                  isDisabled ? 'opacity-60' : ''
                }`}
              >
                <div className="min-w-0">
                  <label
                    htmlFor="toggle-block-cloud-metadata"
                    className={`block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] ${
                      isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    Block Cloud Metadata Endpoints
                  </label>
                  <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Block access to cloud instance metadata services (e.g.,{' '}
                    <InlineCode>169.254.169.254</InlineCode>)
                  </p>
                </div>
                <div className="pt-0.5 sm:pt-0 shrink-0">
                  <ToggleSwitch
                    id="toggle-block-cloud-metadata"
                    checked={formState.blockCloudMetadata}
                    disabled={isDisabled}
                    onChange={(checked) =>
                      setFormState((prev) => ({ ...prev, blockCloudMetadata: checked }))
                    }
                    ariaLabel="Block Cloud Metadata Endpoints"
                  />
                </div>
              </div>

              {/* Timeout Input Row */}
              <div className="pt-5">
                <label
                  htmlFor="outbound-request-timeout"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Outbound Request Timeout (ms)
                </label>
                <input
                  id="outbound-request-timeout"
                  type="number"
                  min={1000}
                  step={1000}
                  disabled={isDisabled}
                  value={formState.timeoutMs}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, timeoutMs: e.target.value }))
                  }
                  placeholder="30000"
                  className={`${dsInputClass({ mono: true, disabled: isDisabled })} w-full tabular-nums`}
                />
                <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Maximum time in milliseconds DocServer waits for outbound storage or callback
                  responses
                </p>
              </div>
            </div>
          </section>

          {/* Right Column: URL & Host Exceptions + Test Outbound URL */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* Card 2: URL & Host Exceptions */}
            <section
              aria-label="URL and host exceptions"
              className={`min-w-0 bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none transition-opacity duration-150 ${
                isDisabled ? 'opacity-60' : ''
              }`}
            >
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  URL &amp; Host Exceptions
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Allow or explicitly deny specific internal hosts, domains, or CIDR ranges (evaluated
                  top to bottom)
                </p>
              </div>

              {/* Add Rule Row */}
              <form
                onSubmit={handleAddRule}
                className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 mb-6"
              >
                <div className="md:w-[110px] shrink-0">
                  <DsSelect<RuleAction>
                    ariaLabel="Exception rule action"
                    value={newRuleType}
                    disabled={isDisabled}
                    onChange={setNewRuleType}
                    options={[
                      { value: 'Allow', label: 'Allow' },
                      { value: 'Deny', label: 'Deny' },
                    ]}
                  />
                </div>

                <input
                  type="text"
                  disabled={isDisabled}
                  value={newRuleValue}
                  onChange={(e) => setNewRuleValue(e.target.value)}
                  placeholder="Host, URL, or CIDR (e.g., 10.20.0.0/16)"
                  aria-label="Host, URL, or CIDR range"
                  className={`${dsInputClass({ mono: true, disabled: isDisabled })} flex-1 min-w-0 placeholder:font-sans`}
                />

                <button
                  type="submit"
                  disabled={!canAddRule}
                  className={`w-full md:w-auto inline-flex items-center justify-center h-[56px] md:h-[48px] px-4 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                    canAddRule
                      ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                      : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                  }`}
                >
                  Add Rule
                </button>
              </form>

              {/* Reorderable Exceptions List (Drag-and-Drop) */}
              {formState.rules.length > 0 ? (
                <div
                  className="divide-y divide-[#EFEFEF] border-t border-b border-[#E2E2E2]"
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDropTarget(null);
                    }
                  }}
                >
                  {formState.rules.map((rule, index) => {
                    const isDragging = draggedRuleId === rule.id;
                    const draggedIndex = draggedRuleId
                      ? formState.rules.findIndex((r) => r.id === draggedRuleId)
                      : -1;
                    const willMove =
                      draggedIndex !== -1 &&
                      dropTarget !== null &&
                      dropTarget.index === index &&
                      getDropInsertIndex(draggedIndex, index, dropTarget.position) !==
                        draggedIndex;
                    const showIndicatorAbove =
                      willMove && dropTarget?.position === 'above';
                    const showIndicatorBelow =
                      willMove && dropTarget?.position === 'below';

                    return (
                      <div
                        key={rule.id}
                        draggable={!isDisabled}
                        onDragStart={(e) => handleRuleDragStart(e, rule.id)}
                        onDragOver={(e) => handleRuleDragOver(e, index)}
                        onDrop={(e) => handleRuleDrop(e, index)}
                        onDragEnd={handleRuleDragEnd}
                        className={`relative py-3.5 px-2 -mx-2 flex items-center justify-between gap-3 transition-colors select-none ${
                          isDisabled
                            ? 'cursor-not-allowed'
                            : isDragging
                              ? 'opacity-50 bg-[#F5F5F5] cursor-grabbing'
                              : 'hover:bg-[#F5F5F5] cursor-grab'
                        }`}
                      >
                        {showIndicatorAbove && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 right-0 -top-[1px] h-[2px] bg-[#FF6F3D] rounded-full z-10"
                          />
                        )}
                        {showIndicatorBelow && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#FF6F3D] rounded-full z-10"
                          />
                        )}

                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* 6-Dot Drag Handle */}
                          <span
                            role="button"
                            tabIndex={isDisabled ? -1 : 0}
                            aria-disabled={isDisabled}
                            aria-label={`Drag to reorder ${rule.type} exception ${rule.value}. Use Up or Down arrow keys to move.`}
                            title="Drag to reorder"
                            onKeyDown={(e) => {
                              if (isDisabled) return;
                              if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                handleMoveRule(index, index - 1);
                              } else if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                handleMoveRule(index, index + 1);
                              }
                            }}
                            className={`inline-flex items-center justify-center w-6 h-6 shrink-0 text-[#AAAAAA] transition-colors rounded-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
                              isDisabled
                                ? 'cursor-not-allowed opacity-50'
                                : isDragging
                                  ? 'cursor-grabbing text-[#444444]'
                                  : 'hover:text-[#444444] cursor-grab'
                            }`}
                          >
                            <GripVertical
                              className="w-5 h-5"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </span>

                          {/* Allow / Deny Badge */}
                          <DsBadge
                            variant={rule.type === 'Allow' ? 'positive' : 'negative'}
                            className="min-w-[60px] justify-center"
                          >
                            {rule.type}
                          </DsBadge>

                          {/* Host / CIDR Value */}
                          <code
                            title={rule.value}
                            className="font-mono font-normal text-[14px] md:text-[15px] leading-[1.4] text-[#555555] truncate"
                          >
                            {rule.value}
                          </code>
                        </div>

                        {/* Remove Action */}
                        <button
                          type="button"
                          data-no-drag="true"
                          disabled={isDisabled}
                          onClick={() => handleRemoveRule(rule)}
                          className={`px-3.5 py-1.5 rounded-[6px] text-[13px] transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[8px] border border-dashed border-[#D1D5DB] bg-[#FAFAFA] py-8 px-4 text-center text-[14px] font-normal leading-[1.5] text-[#666666]">
                  No URL or host exception rules configured. Add an{' '}
                  <strong className="font-bold text-[#333333]">Allow</strong> or{' '}
                  <strong className="font-bold text-[#333333]">Deny</strong> rule above.
                </div>
              )}
            </section>

            {/* Card 3: Test Outbound URL (Compact Diagnostic Tool) */}
            <section
              aria-label="Test outbound URL"
              className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
            >
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Test Outbound URL
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Verify whether a target URL is allowed or blocked under the current rules
                </p>
              </div>

              <form onSubmit={handleTestUrl}>
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                  <input
                    type="text"
                    value={testUrl}
                    onChange={(e) => {
                      setTestUrl(e.target.value);
                      if (testError) setTestError(null);
                    }}
                    placeholder="http://192.168.1.10/doc.docx"
                    aria-label="URL to test against outbound request filtering rules"
                    aria-invalid={Boolean(testError)}
                    className={`${dsInputClass({
                      mono: true,
                      error: Boolean(testError),
                    })} flex-1 min-w-0 placeholder:font-sans`}
                  />

                  <button
                    type="submit"
                    className="w-full md:w-auto h-[56px] md:h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.9} />
                    <span>Test Request</span>
                  </button>
                </div>

                {testError && <DsInputErrorTip>{testError}</DsInputErrorTip>}
              </form>

              {testResult && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 pt-4 border-t border-[#EFEFEF] flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <DsBadge variant={testResult.allowed ? 'positive' : 'negative'}>
                    {testResult.badgeLabel}
                  </DsBadge>
                  <div className="text-[14px] font-normal leading-[1.5] text-[#333333] min-w-0">
                    <span className="font-mono text-[#555555] mr-1.5">{testResult.host}</span>
                    <span className="text-[#666666]">&mdash; {testResult.reason}</span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Bottom Footer */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>
    </div>
  );
}
