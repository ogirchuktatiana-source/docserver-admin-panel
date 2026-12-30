import React, { useState } from 'react';
import { GripVertical } from 'lucide-react';
import { FormFooter, ToggleSwitch } from './settings/SettingsShared';
import {
  DS_DANGER_OUTLINE_CLASS,
  DsBadge,
  DsCallout,
  DsInputErrorTip,
  DsSelect,
  DsTabs,
  dsInputClass,
} from './ds/DesignSystem';
import { RestartServicesButton } from './ServiceRestartModal';

interface IpFilteringViewProps {
  onNotify: (message: string) => void;
  onOpenRestartModal?: () => void;
  onMarkRestartRequired?: () => void;
  isRestarting?: boolean;
  restartRequired?: boolean;
  restartBanner?: React.ReactNode;
}

type IpFilteringTabId = 'ip-rules' | 'network-requests' | 'wopi-convert-to';
type RuleAction = 'Allow' | 'Deny';

interface IpRule {
  id: string;
  type: RuleAction;
  value: string;
}

interface NetworkRequestSettings {
  useIpFilteringForRequests: boolean;
  allowPrivateIp: boolean;
  allowMetaIp: boolean;
}

interface WopiConvertToSettings {
  enabled: boolean;
  allowedAddresses: string[];
}

interface IpFilteringState {
  rules: IpRule[];
  network: NetworkRequestSettings;
  wopiConvertTo: WopiConvertToSettings;
}

const INITIAL_STATE: IpFilteringState = {
  rules: [
    { id: 'rule-1', type: 'Allow', value: 'kim.teamlab.info' },
    { id: 'rule-2', type: 'Allow', value: 'oo-ocis.qa-onlyoffice.net' },
    { id: 'rule-3', type: 'Allow', value: 'oo-wopiserver.qa-onlyoffice.net' },
    { id: 'rule-4', type: 'Allow', value: 'sp-se.div.qa-onlyoffice.net' },
    { id: 'rule-5', type: 'Allow', value: '*' },
  ],
  network: {
    useIpFilteringForRequests: true,
    allowPrivateIp: false,
    allowMetaIp: false,
  },
  wopiConvertTo: {
    enabled: true,
    allowedAddresses: [
      '127.0.0.1',
      '::1',
      '10.0.0.0/8',
      '172.16.0.0/12',
      '192.168.0.0/16',
      'fc00::/7',
    ],
  },
};

function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function isValidIpv6(ip: string): boolean {
  if (!ip || ip.includes(':::')) return false;
  const doubleColonParts = ip.split('::');
  if (doubleColonParts.length > 2) return false;

  const parseGroups = (segment: string): string[] | null => {
    if (segment === '') return [];
    const groups = segment.split(':');
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g) return null;
      // Allow embedded IPv4 only in the final position
      if (g.includes('.')) {
        if (i !== groups.length - 1 || !isValidIpv4(g)) return null;
        return [...groups.slice(0, i), '0', '0'];
      }
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
    }
    return groups;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseGroups(doubleColonParts[0]);
    return groups !== null && groups.length === 8;
  }

  const left = parseGroups(doubleColonParts[0]);
  const right = parseGroups(doubleColonParts[1]);
  if (left === null || right === null) return false;
  return left.length + right.length < 8;
}

function isValidIpOrCidr(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;

  const slashIdx = trimmed.indexOf('/');
  if (slashIdx === -1) {
    return isValidIpv4(trimmed) || isValidIpv6(trimmed);
  }

  // Reject multiple slashes
  if (trimmed.indexOf('/', slashIdx + 1) !== -1) return false;

  const addressPart = trimmed.slice(0, slashIdx);
  const prefixPart = trimmed.slice(slashIdx + 1);
  if (!/^(0|[1-9]\d{0,2})$/.test(prefixPart)) return false;
  const prefix = Number(prefixPart);

  if (isValidIpv4(addressPart)) {
    return prefix >= 0 && prefix <= 32;
  }
  if (isValidIpv6(addressPart)) {
    return prefix >= 0 && prefix <= 128;
  }
  return false;
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] rounded-[4px] px-1.5 py-0.5">
      {children}
    </code>
  );
}

export function IpFilteringView({
  onNotify,
  onOpenRestartModal,
  onMarkRestartRequired,
  isRestarting,
  restartRequired,
  restartBanner,
}: IpFilteringViewProps) {
  const [activeTab, setActiveTab] = useState<IpFilteringTabId>('ip-rules');
  const [savedState, setSavedState] = useState<IpFilteringState>(INITIAL_STATE);
  const [formState, setFormState] = useState<IpFilteringState>(INITIAL_STATE);

  // Tab 1: IP Rules form & drag-and-drop state
  const [newRuleType, setNewRuleType] = useState<RuleAction>('Allow');
  const [newRuleValue, setNewRuleValue] = useState('');
  const [draggedRuleId, setDraggedRuleId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    index: number;
    position: 'above' | 'below';
  } | null>(null);

  // Tab 3: WOPI Convert-to form state
  const [newAddress, setNewAddress] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);
  const canAddRule = newRuleValue.trim().length > 0;
  const convertToEnabled = formState.wopiConvertTo.enabled;
  const canAddAddress = convertToEnabled && newAddress.trim().length > 0;

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRuleValue.trim();
    if (!trimmed) return;

    const newEntry: IpRule = {
      id: `rule-${Date.now()}`,
      type: newRuleType,
      value: trimmed,
    };

    const hasCatchAll =
      trimmed !== '*' && formState.rules.some((r) => r.value.trim() === '*');

    setFormState((prev) => {
      const nextRules = [...prev.rules];
      const catchAllIndex = nextRules.findIndex((r) => r.value.trim() === '*');

      if (trimmed !== '*' && catchAllIndex !== -1) {
        nextRules.splice(catchAllIndex, 0, newEntry);
      } else {
        nextRules.push(newEntry);
      }

      return { ...prev, rules: nextRules };
    });

    setNewRuleValue('');
    onNotify(
      hasCatchAll
        ? `Added ${newRuleType} rule for ${trimmed} above catch-all *`
        : `Added ${newRuleType} rule for ${trimmed}`
    );
  };

  const handleMoveRule = (sourceIndex: number, targetIndex: number) => {
    if (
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
    if ((e.target as HTMLElement).closest('button[data-no-drag="true"]')) {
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

  const handleRemoveRule = (rule: IpRule) => {
    setFormState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== rule.id),
    }));
    onNotify(`Removed ${rule.type} rule for ${rule.value}`);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertToEnabled) return;

    const trimmed = newAddress.trim();
    if (!trimmed) return;

    if (!isValidIpOrCidr(trimmed)) {
      setAddressError(
        'Enter a valid IPv4/IPv6 address or CIDR range (e.g., 10.0.0.0/8, 192.168.1.10, or fc00::/7).'
      );
      return;
    }

    const normalizedCandidate = trimmed.toLowerCase();
    const isDuplicate = formState.wopiConvertTo.allowedAddresses.some(
      (addr) => addr.toLowerCase() === normalizedCandidate
    );

    if (isDuplicate) {
      setAddressError(`Address "${trimmed}" is already in the allowed list.`);
      return;
    }

    setFormState((prev) => ({
      ...prev,
      wopiConvertTo: {
        ...prev.wopiConvertTo,
        allowedAddresses: [...prev.wopiConvertTo.allowedAddresses, trimmed],
      },
    }));

    setNewAddress('');
    setAddressError(null);
    onNotify(`Added allowed convert-to address ${trimmed}`);
  };

  const handleRemoveAddress = (address: string) => {
    if (!convertToEnabled) return;
    setFormState((prev) => ({
      ...prev,
      wopiConvertTo: {
        ...prev.wopiConvertTo,
        allowedAddresses: prev.wopiConvertTo.allowedAddresses.filter(
          (item) => item !== address
        ),
      },
    }));
    setAddressError(null);
    onNotify(`Removed allowed convert-to address ${address}`);
  };

  const handleSave = () => {
    setSavedState(formState);
    setAddressError(null);
    onMarkRestartRequired?.();
    onNotify('IP filtering, network request, and WOPI convert-to settings saved');
  };

  const handleReset = () => {
    setFormState(savedState);
    setNewRuleValue('');
    setNewAddress('');
    setAddressError(null);
    onNotify('IP filtering settings restored to last saved values');
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
            IP Filtering
          </h1>
          <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
            Configure IP filtering rules and request behavior to protect your deployment.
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

      {/* Tab Navigation Bar */}
      <DsTabs
        ariaLabel="IP Filtering configuration tabs"
        idPrefix="ip"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        tabs={[
          { id: 'ip-rules', label: 'IP RULES' },
          { id: 'network-requests', label: 'NETWORK REQUESTS' },
          { id: 'wopi-convert-to', label: 'WOPI CONVERT-TO' },
        ]}
      />

      {restartBanner}

      <div className="space-y-6">
        {/* Tab 1: IP RULES */}
        {activeTab === 'ip-rules' && (
          <div
            role="tabpanel"
            id="ip-panel-ip-rules"
            aria-labelledby="ip-tab-ip-rules"
            className="space-y-6"
          >
            {/* Note Callout Banner */}
            <DsCallout variant="note" title="Note">
              These rules also decide which document storage hosts the server may contact for WOPI.
              They are evaluated from top to bottom and the first match wins, so a rule naming a
              host has to come before the catch-all <InlineCode>*</InlineCode>.
            </DsCallout>

            {/* Access Rules Card */}
            <section
              aria-label="Access rules"
              className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
            >
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Access Rules
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Configure nginx-style allow/deny rules for granular access control
                </p>
              </div>

              {/* Add Rule Row */}
              <form
                onSubmit={handleAddRule}
                className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-6"
              >
                <div className="md:w-[160px] shrink-0">
                  <DsSelect<RuleAction>
                    ariaLabel="Rule action"
                    value={newRuleType}
                    onChange={setNewRuleType}
                    options={[
                      { value: 'Allow', label: 'Allow' },
                      { value: 'Deny', label: 'Deny' },
                    ]}
                  />
                </div>

                <input
                  type="text"
                  value={newRuleValue}
                  onChange={(e) => setNewRuleValue(e.target.value)}
                  placeholder="Enter value (e.g., example.com or 192.168.1.0/24)"
                  aria-label="Host, IP address, or CIDR range"
                  className={`${dsInputClass({ mono: true })} flex-1 placeholder:font-sans`}
                />

                <button
                  type="submit"
                  disabled={!canAddRule}
                  className={`w-full md:w-auto inline-flex items-center justify-center h-[56px] md:h-[48px] px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                    canAddRule
                      ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                      : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                  }`}
                >
                  Add Rule
                </button>
              </form>

              {/* Reorderable Rules List (Drag-and-Drop) */}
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
                        draggable
                        onDragStart={(e) => handleRuleDragStart(e, rule.id)}
                        onDragOver={(e) => handleRuleDragOver(e, index)}
                        onDrop={(e) => handleRuleDrop(e, index)}
                        onDragEnd={handleRuleDragEnd}
                        className={`relative py-3.5 px-2 -mx-2 flex items-center justify-between gap-4 transition-colors select-none ${
                          isDragging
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

                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* 6-Dot Drag Handle */}
                          <span
                            role="button"
                            tabIndex={0}
                            aria-label={`Drag to reorder ${rule.type} rule ${rule.value}. Use Up or Down arrow keys to move.`}
                            title="Drag to reorder"
                            onKeyDown={(e) => {
                              if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                handleMoveRule(index, index - 1);
                              } else if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                handleMoveRule(index, index + 1);
                              }
                            }}
                            className={`inline-flex items-center justify-center w-6 h-6 shrink-0 text-[#AAAAAA] hover:text-[#444444] transition-colors rounded-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
                              isDragging ? 'cursor-grabbing text-[#444444]' : 'cursor-grab'
                            }`}
                          >
                            <GripVertical
                              className="w-5 h-5"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </span>

                          {/* Allow / Deny Rule Badge */}
                          <DsBadge
                            variant={rule.type === 'Allow' ? 'positive' : 'negative'}
                            className="min-w-[60px] justify-center"
                          >
                            {rule.type}
                          </DsBadge>

                          {/* Host / Pattern */}
                          <code className="font-mono font-normal text-[16px] leading-[1.4] text-[#555555] truncate">
                            {rule.value}
                          </code>
                        </div>

                        {/* Remove Action */}
                        <button
                          type="button"
                          data-no-drag="true"
                          onClick={() => handleRemoveRule(rule)}
                          className={`px-3.5 py-1.5 rounded-[6px] text-[13px] transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[8px] border border-dashed border-[#D1D5DB] bg-[#FAFAFA] py-8 px-4 text-center text-[14px] font-normal leading-[1.5] text-[#666666]">
                  No IP filtering rules configured. Add an{' '}
                  <strong className="font-bold text-[#333333]">Allow</strong> or{' '}
                  <strong className="font-bold text-[#333333]">Deny</strong> rule above.
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 2: NETWORK REQUESTS */}
        {activeTab === 'network-requests' && (
          <div
            role="tabpanel"
            id="ip-panel-network-requests"
            aria-labelledby="ip-tab-network-requests"
          >
            <section
              aria-label="Network requests"
              className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
            >
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Network Requests
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Control which callers may reach this server, and how outgoing connections are
                  filtered.
                </p>
              </div>

              <div className="divide-y divide-[#F3F4F6]">
                {/* Row 1 */}
                <div className="py-4 first:pt-2 flex items-start sm:items-center justify-between gap-6">
                  <div className="min-w-0">
                    <label
                      htmlFor="toggle-ip-filtering-requests"
                      className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] cursor-pointer"
                    >
                      Use IP filtering for requests
                    </label>
                    <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                      Apply the IP rules to incoming requests. When disabled, client addresses are
                      not checked; outgoing WOPI destinations are still authorized by the same
                      rules.
                    </p>
                  </div>
                  <div className="pt-0.5 sm:pt-0 shrink-0">
                    <ToggleSwitch
                      id="toggle-ip-filtering-requests"
                      checked={formState.network.useIpFilteringForRequests}
                      onChange={(checked) =>
                        setFormState((prev) => ({
                          ...prev,
                          network: { ...prev.network, useIpFilteringForRequests: checked },
                        }))
                      }
                      ariaLabel="Use IP filtering for requests"
                    />
                  </div>
                </div>

                {/* Row 2 */}
                <div className="py-4 flex items-start sm:items-center justify-between gap-6">
                  <div className="min-w-0">
                    <label
                      htmlFor="toggle-allow-private-ip"
                      className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] cursor-pointer"
                    >
                      Allow Private IP Addresses
                    </label>
                    <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                      Let outgoing requests reach private ranges (<InlineCode>10.0.0.0/8</InlineCode>
                      , <InlineCode>172.16.0.0/12</InlineCode>,{' '}
                      <InlineCode>192.168.0.0/16</InlineCode>, loopback). This is a blanket switch
                      and does not make a WOPI host trusted; that still needs a rule naming it.
                    </p>
                  </div>
                  <div className="pt-0.5 sm:pt-0 shrink-0">
                    <ToggleSwitch
                      id="toggle-allow-private-ip"
                      checked={formState.network.allowPrivateIp}
                      onChange={(checked) =>
                        setFormState((prev) => ({
                          ...prev,
                          network: { ...prev.network, allowPrivateIp: checked },
                        }))
                      }
                      ariaLabel="Allow Private IP Addresses"
                    />
                  </div>
                </div>

                {/* Row 3 */}
                <div className="py-4 last:pb-1 flex items-start sm:items-center justify-between gap-6">
                  <div className="min-w-0">
                    <label
                      htmlFor="toggle-allow-meta-ip"
                      className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] cursor-pointer"
                    >
                      Allow Meta IP Addresses
                    </label>
                    <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                      Let outgoing requests reach the unspecified addresses{' '}
                      <InlineCode>0.0.0.0</InlineCode> and <InlineCode>::</InlineCode>. Cloud
                      metadata and link-local addresses stay blocked for WOPI whatever this says.
                    </p>
                  </div>
                  <div className="pt-0.5 sm:pt-0 shrink-0">
                    <ToggleSwitch
                      id="toggle-allow-meta-ip"
                      checked={formState.network.allowMetaIp}
                      onChange={(checked) =>
                        setFormState((prev) => ({
                          ...prev,
                          network: { ...prev.network, allowMetaIp: checked },
                        }))
                      }
                      ariaLabel="Allow Meta IP Addresses"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: WOPI CONVERT-TO */}
        {activeTab === 'wopi-convert-to' && (
          <div
            role="tabpanel"
            id="ip-panel-wopi-convert-to"
            aria-labelledby="ip-tab-wopi-convert-to"
            className="space-y-6"
          >
            {/* Top Activation Card (Convert-to API) */}
            <section
              aria-label="Convert-to API activation"
              className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
            >
              <div className="flex items-start sm:items-center justify-between gap-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label
                      htmlFor="toggle-wopi-convert-to"
                      className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333] cursor-pointer"
                    >
                      Enable convert-to API
                    </label>
                    <DsBadge variant={convertToEnabled ? 'positive' : 'neutral'}>
                      {convertToEnabled ? 'Enabled' : 'Disabled'}
                    </DsBadge>
                  </div>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Accept files at <InlineCode>/hosting/convert-to</InlineCode> and its{' '}
                    <InlineCode>/lool</InlineCode> and <InlineCode>/cool</InlineCode> aliases. When
                    it is off, these requests are rejected with <InlineCode>403</InlineCode>.
                  </p>
                </div>

                <div className="pt-0.5 sm:pt-0 shrink-0">
                  <ToggleSwitch
                    id="toggle-wopi-convert-to"
                    checked={convertToEnabled}
                    onChange={(checked) => {
                      setFormState((prev) => ({
                        ...prev,
                        wopiConvertTo: { ...prev.wopiConvertTo, enabled: checked },
                      }));
                      if (!checked) {
                        setAddressError(null);
                      }
                    }}
                    ariaLabel="Enable convert-to API"
                  />
                </div>
              </div>
            </section>

            {/* Note Callout Banner */}
            <DsCallout variant="note" title="Note">
              The convert-to API accepts files without a JWT token, so only these callers may use
              it. The connection address and every <InlineCode>X-Forwarded-For</InlineCode> address
              must be listed, including reverse proxies.
            </DsCallout>

            {/* Allowed Addresses Card */}
            <section
              aria-label="Allowed addresses"
              aria-disabled={!convertToEnabled}
              className={`bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none transition-opacity duration-150 ${
                convertToEnabled ? 'opacity-100' : 'opacity-55'
              }`}
            >
              <div className="mb-5">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Allowed Addresses
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  IP addresses and CIDR ranges.
                </p>
              </div>

              {/* Add Address Row */}
              <form onSubmit={handleAddAddress} className="mb-6">
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                  <input
                    type="text"
                    disabled={!convertToEnabled}
                    value={newAddress}
                    onChange={(e) => {
                      setNewAddress(e.target.value);
                      if (addressError) setAddressError(null);
                    }}
                    placeholder="e.g., 10.0.0.0/8 or 192.168.1.10"
                    aria-label="IP address or CIDR range"
                    aria-invalid={Boolean(addressError)}
                    aria-describedby={addressError ? 'wopi-address-error' : undefined}
                    className={`${dsInputClass({
                      mono: true,
                      disabled: !convertToEnabled,
                      error: Boolean(addressError),
                    })} flex-1`}
                  />

                  <button
                    type="submit"
                    disabled={!canAddAddress}
                    className={`w-full md:w-auto inline-flex items-center justify-center h-[56px] md:h-[48px] px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                      canAddAddress
                        ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                        : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                    }`}
                  >
                    Add Address
                  </button>
                </div>

                {addressError && (
                  <div id="wopi-address-error">
                    <DsInputErrorTip>{addressError}</DsInputErrorTip>
                  </div>
                )}
              </form>

              {/* Allowed Addresses List or Empty Warning State */}
              {formState.wopiConvertTo.allowedAddresses.length > 0 ? (
                <div className="divide-y divide-[#EFEFEF] border-t border-b border-[#E2E2E2]">
                  {formState.wopiConvertTo.allowedAddresses.map((address) => (
                    <div
                      key={address}
                      className="py-3.5 px-2 -mx-2 flex items-center justify-between gap-4 hover:bg-[#F5F5F5] transition-colors"
                    >
                      <code className="font-mono font-normal text-[16px] leading-[1.4] text-[#555555] truncate">
                        {address}
                      </code>

                      <button
                        type="button"
                        disabled={!convertToEnabled}
                        onClick={() => handleRemoveAddress(address)}
                        className={`px-3.5 py-1.5 rounded-[6px] text-[13px] transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <DsCallout variant="warning" title="Empty whitelist">
                  With no allowed addresses configured, all requests to{' '}
                  <InlineCode>/hosting/convert-to</InlineCode> will be rejected with{' '}
                  <InlineCode>403</InlineCode>.
                </DsCallout>
              )}
            </section>
          </div>
        )}

        {/* Shared Bottom Footer */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>
    </div>
  );
}
