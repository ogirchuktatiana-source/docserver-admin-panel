import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Server,
  X,
} from 'lucide-react';
import { NavSectionId } from '../types';
import { SettingsTabId } from './settings/SettingsShared';
import { DsBadge, DsCallout, DsFileIcon } from './ds/DesignSystem';

interface DashboardViewProps {
  onNotify: (message: string) => void;
  onManageLicense: () => void;
  onNavigate: (section: NavSectionId, settingsTab?: SettingsTabId) => void;
  onOpenRestartModal?: () => void;
  isRestarting?: boolean;
  restartRequired?: boolean;
  restartBanner?: React.ReactNode;
}

const JWT_HEADER_VALUE = 'AuthorizationJwt';
const JWT_SECRET_VALUE = 'oo_ds_9f4b2c8e1d7a6h3k5m2p';

const EDITORS_ACTIVE = 24;
const EDITORS_LIMIT = 1000;
const LIVE_VIEWER_ACTIVE = 12;
const LIVE_VIEWER_LIMIT = 1000;
const ACTIVE_DOCUMENT_KEYS = 18;

const CORE_SERVICES = ['DocService', 'Converter', 'SpellChecker'];
const INFRA_SERVICES = ['PostgreSQL', 'RabbitMQ', 'Redis'];

interface KeyValueRowProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  tabular?: boolean;
  boldValue?: boolean;
  isLast?: boolean;
  alignTop?: boolean;
}

function KeyValueRow({
  label,
  value,
  mono = false,
  tabular = false,
  boldValue = false,
  isLast = false,
  alignTop = false,
}: KeyValueRowProps) {
  const isPrimitive = typeof value === 'string' || typeof value === 'number';

  return (
    <div
      className={`flex ${alignTop ? 'items-start' : 'items-center'} justify-between gap-3 py-3 ${
        isLast ? 'pb-0' : 'border-b border-[#EFEFEF]'
      }`}
    >
      <span className="text-[14px] font-normal leading-[1.5] text-[#666666] whitespace-nowrap shrink-0">
        {label}
      </span>
      {isPrimitive ? (
        <span
          className={`text-right truncate ${
            mono
              ? 'font-mono font-normal text-[14px] leading-[1.4] text-[#333333]'
              : boldValue
                ? 'text-[16px] font-bold leading-[1.5] text-[#333333]'
                : 'text-[14px] font-semibold leading-[1.5] text-[#333333]'
          } ${tabular ? 'tabular-nums' : ''}`}
        >
          {value}
        </span>
      ) : (
        <div className="flex items-center justify-end min-w-0">{value}</div>
      )}
    </div>
  );
}

interface ServiceStatusPillProps {
  name: string;
}

function ServiceStatusPill({ name }: ServiceStatusPillProps) {
  return (
    <span className="inline-flex items-center gap-[6px] px-[8px] py-[3px] bg-[#F5F5F5] border border-[#E2E2E2] rounded-[4px] font-mono font-normal text-[12px] leading-[1.3] text-[#333333] whitespace-nowrap">
      <span className="w-[6px] h-[6px] rounded-full bg-[#228047] shrink-0" aria-hidden="true" />
      <span>{name}</span>
    </span>
  );
}

export function DashboardView({
  onNotify,
  onManageLicense,
  onNavigate,
  restartBanner,
}: DashboardViewProps) {
  const [showSecret, setShowSecret] = useState(false);
  const [copiedField, setCopiedField] = useState<'header' | 'secret' | null>(null);
  const [exampleRunning, setExampleRunning] = useState(true);
  const [isTogglingExample, setIsTogglingExample] = useState(false);
  const [exampleModalOpen, setExampleModalOpen] = useState(false);

  const handleCopy = async (field: 'header' | 'secret', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedField(field);
    onNotify(field === 'header' ? 'JWT Header copied to clipboard' : 'JWT Secret copied to clipboard');
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1800);
  };

  const handleToggleExampleService = () => {
    setIsTogglingExample(true);
    window.setTimeout(() => {
      setExampleRunning((prev) => {
        const next = !prev;
        onNotify(next ? 'Test Example service started' : 'Test Example service stopped');
        return next;
      });
      setIsTogglingExample(false);
    }, 220);
  };

  const editorsAvailable = Math.max(0, EDITORS_LIMIT - EDITORS_ACTIVE);
  const editorsRatio = EDITORS_ACTIVE / EDITORS_LIMIT;
  const editorsNearLimit = editorsRatio >= 0.85;

  const liveViewerAvailable = Math.max(0, LIVE_VIEWER_LIMIT - LIVE_VIEWER_ACTIVE);
  const liveViewerRatio = LIVE_VIEWER_ACTIVE / LIVE_VIEWER_LIMIT;
  const liveViewerNearLimit = liveViewerRatio >= 0.85;

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
          Dashboard
        </h1>
        <p className="mt-1 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-normal text-[#666666]">
          Overview of your DocServer Admin Panel
        </p>
      </header>

      {restartBanner}

      {/* License Expiration Alert Banner — DS Warning Callout (bg #F9F9F9, 2px radius, left border #CB0000 only) */}
      <DsCallout
        variant="warning"
        title="License expiring soon"
        className="mb-6"
        action={
          <button
            type="button"
            onClick={onManageLicense}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            Manage License
          </button>
        }
      >
        Your Enterprise Edition license will expire in 14 days (19/12/2027). Upload a new license
        file to avoid service interruption.
      </DsCallout>

      {/* Unified 3x3 Equal-Width Card Grid */}
      <section
        aria-label="DocServer overview cards"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
      >
        {/* Row 1, Col 1: Build */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Build
            </h2>
          </div>
          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow label="Type" value="Enterprise Edition" />
            <KeyValueRow label="Version" value="10.0.2.5" mono tabular />
            <KeyValueRow label="Release date" value="27/10/2026" tabular />
            <KeyValueRow
              label="Deployment"
              isLast
              value={
                <DsBadge variant="neutral">
                  <Server className="w-3.5 h-3.5 text-[#444444] shrink-0" strokeWidth={1.8} />
                  <span>Cluster (Kubernetes)</span>
                </DsBadge>
              }
            />
          </div>
        </div>

        {/* Row 1, Col 2: License */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              License
            </h2>
            <DsBadge variant="important">Expiring soon</DsBadge>
          </div>
          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow label="Start date" value="18/12/2026" tabular />
            <KeyValueRow label="Valid" value="19/12/2027" tabular />
            <KeyValueRow label="Mode" value="Limited" isLast />
          </div>
        </div>

        {/* Row 1, Col 3: Connections (Matches Statistics Current Connections Style) */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-4">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Connections
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('statistics')}
              className="inline-flex items-center gap-1 text-[14px] font-normal text-[#FF6F3D] hover:text-[#E85E2E] hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:underline"
            >
              <span>View details</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Editors */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-bold leading-[1.3] tracking-[-0.02em] text-[#444444]">
                    Editors
                  </span>
                  <span className="text-[16px] font-bold leading-[1.3] text-[#333333] tabular-nums">
                    {EDITORS_ACTIVE} / {EDITORS_LIMIT}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Active editor connections"
                  aria-valuenow={EDITORS_ACTIVE}
                  aria-valuemin={0}
                  aria-valuemax={EDITORS_LIMIT}
                  className="w-full h-[8px] bg-[#F5F5F5] dark:bg-[#323440] ring-1 ring-inset ring-[#E2E2E2] dark:ring-[#585A6D] rounded-[12px] overflow-hidden"
                >
                  <div
                    className={`h-[8px] rounded-[12px] w-[2.4%] min-w-[10px] ${
                      editorsNearLimit
                        ? 'bg-[#CB0000] dark:bg-[#EF4444]'
                        : 'bg-[#007B14] dark:bg-[#11AA7A]'
                    }`}
                  />
                </div>
                <span className="text-[13px] font-normal leading-[1.4] text-[#666666] tabular-nums">
                  {EDITORS_ACTIVE} active · {editorsAvailable} available
                </span>
              </div>

              {/* Live Viewer */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-bold leading-[1.3] tracking-[-0.02em] text-[#444444]">
                    Live Viewer
                  </span>
                  <span className="text-[16px] font-bold leading-[1.3] text-[#333333] tabular-nums">
                    {LIVE_VIEWER_ACTIVE} / {LIVE_VIEWER_LIMIT}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Active live viewer connections"
                  aria-valuenow={LIVE_VIEWER_ACTIVE}
                  aria-valuemin={0}
                  aria-valuemax={LIVE_VIEWER_LIMIT}
                  className="w-full h-[8px] bg-[#F5F5F5] dark:bg-[#323440] ring-1 ring-inset ring-[#E2E2E2] dark:ring-[#585A6D] rounded-[12px] overflow-hidden"
                >
                  <div
                    className={`h-[8px] rounded-[12px] w-[1.2%] min-w-[8px] ${
                      liveViewerNearLimit
                        ? 'bg-[#CB0000] dark:bg-[#EF4444]'
                        : 'bg-[#007B14] dark:bg-[#11AA7A]'
                    }`}
                  />
                </div>
                <span className="text-[13px] font-normal leading-[1.4] text-[#666666] tabular-nums">
                  {LIVE_VIEWER_ACTIVE} active · {liveViewerAvailable} available
                </span>
              </div>
            </div>

            {/* Active Documents bottom summary row */}
            <div className="pt-3 border-t border-[#EFEFEF] flex items-center justify-between gap-3">
              <span className="text-[14px] font-normal leading-[1.5] text-[#666666]">
                Active Documents
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#333333] tabular-nums">
                  {ACTIVE_DOCUMENT_KEYS}
                </span>
                <span className="font-mono font-normal text-[13px] leading-[1.2] text-[#666666]">
                  document.keys
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2, Col 1: System Health */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              System Health
            </h2>
            <DsBadge variant="positive">6 / 6 Healthy</DsBadge>
          </div>

          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow label="Avg. Latency" value="14 ms" mono tabular />

            {/* Core Services Pills */}
            <div className="py-3 border-b border-[#EFEFEF]">
              <div className="text-[13px] font-normal leading-[1.4] text-[#666666] mb-2">
                Core Services
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CORE_SERVICES.map((svc) => (
                  <ServiceStatusPill key={svc} name={svc} />
                ))}
              </div>
            </div>

            {/* Infrastructure Pills */}
            <div className="pt-3">
              <div className="text-[13px] font-normal leading-[1.4] text-[#666666] mb-2">
                Infrastructure
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {INFRA_SERVICES.map((svc) => (
                  <ServiceStatusPill key={svc} name={svc} />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFEFEF]">
            <button
              type="button"
              onClick={() => onNavigate('health-check')}
              className="inline-flex items-center gap-1 text-[14px] font-normal text-[#FF6F3D] hover:text-[#E85E2E] hover:underline transition-colors cursor-pointer focus:outline-none focus-visible:underline"
            >
              <span>Open Health Check</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Row 2, Col 2: Files & Logs */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Files &amp; Logs
            </h2>
          </div>

          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow
              label="Forgotten Files"
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('forgotten-files')}
                  className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[4px]"
                >
                  <DsBadge variant="important" className="hover:brightness-95 transition">
                    7 pending
                  </DsBadge>
                </button>
              }
            />
            <KeyValueRow
              label="Log Level"
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('logger-config')}
                  className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[4px]"
                >
                  <DsBadge variant="neutral" className="hover:brightness-95 transition">
                    INFO
                  </DsBadge>
                </button>
              }
            />
            <KeyValueRow
              label="Config (*.json)"
              isLast
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('settings', 'configuration')}
                  className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[4px]"
                >
                  <DsBadge variant="positive" className="hover:brightness-95 transition">
                    Config Valid
                  </DsBadge>
                </button>
              }
            />
          </div>
        </div>

        {/* Row 2, Col 3: Integrations & Security */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Integrations &amp; Security
            </h2>
          </div>

          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow
              label="HTTPS / SSL"
              alignTop
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('settings', 'https-ssl')}
                  className="flex flex-col items-end gap-1 group cursor-pointer focus:outline-none"
                >
                  <DsBadge variant="positive" className="group-hover:brightness-95 transition">
                    Enabled
                  </DsBadge>
                  <span className="text-[12px] font-normal text-[#666666] whitespace-nowrap">
                    Exp. 30 Jan 2027
                  </span>
                </button>
              }
            />
            <KeyValueRow
              label="WOPI"
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('wopi-settings')}
                  className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[4px]"
                >
                  <DsBadge variant="positive" className="hover:brightness-95 transition">
                    Enabled
                  </DsBadge>
                </button>
              }
            />
            <KeyValueRow
              label="IP Filtering"
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('ip-filtering')}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#333333] hover:text-[#FF6F3D] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:text-[#FF6F3D]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#228047] shrink-0" aria-hidden="true" />
                  <span>Active</span>
                  <span className="font-mono font-normal text-[13px] text-[#666666]">(5 rules)</span>
                </button>
              }
            />
            <KeyValueRow
              label="AI Integration"
              isLast
              value={
                <button
                  type="button"
                  onClick={() => onNavigate('ai-integration')}
                  className="text-[14px] font-semibold text-[#333333] hover:text-[#FF6F3D] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:text-[#FF6F3D]"
                >
                  2 Active Models
                </button>
              }
            />
          </div>
        </div>

        {/* Row 3, Col 1: Database */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Database
            </h2>
          </div>
          <div className="flex-1 flex flex-col justify-start">
            <KeyValueRow label="Type" value="postgres" />
            <KeyValueRow label="Host" value="localhost" mono />
            <KeyValueRow label="Port" value="5432" mono tabular />
            <KeyValueRow label="Name" value="onlyoffice" mono isLast />
          </div>
        </div>

        {/* Row 3, Col 2: JWT */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-4">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              JWT
            </h2>
            <DsBadge variant="positive">Enabled</DsBadge>
          </div>

          <div className="flex-1 flex flex-col gap-3.5">
            {/* JWT Header Field */}
            <div>
              <div className="text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5">
                Header
              </div>
              <div className="flex items-center justify-between gap-2 h-[44px] bg-[#F5F5F5] dark:bg-[#494B5B] border border-[#E2E2E2] dark:border-[#666980] rounded-[4px] px-3">
                <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#333333] truncate select-all">
                  {JWT_HEADER_VALUE}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy('header', JWT_HEADER_VALUE)}
                  aria-label="Copy JWT header"
                  title={copiedField === 'header' ? 'Copied!' : 'Copy header'}
                  className="p-1.5 rounded-[4px] text-[#666666] hover:text-[#FF6F3D] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#585A6D] transition-colors duration-150 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                >
                  {copiedField === 'header' ? (
                    <Check className="w-4 h-4 text-[#228047]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* JWT Secret Field */}
            <div>
              <div className="text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5">
                Secret
              </div>
              <div className="flex items-center justify-between gap-2 h-[44px] bg-[#F5F5F5] dark:bg-[#494B5B] border border-[#E2E2E2] dark:border-[#666980] rounded-[4px] px-3">
                <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#333333] truncate select-all tracking-wide">
                  {showSecret ? JWT_SECRET_VALUE : '••••••••'}
                </code>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSecret((prev) => !prev)}
                    aria-label={showSecret ? 'Hide JWT secret' : 'Show JWT secret'}
                    title={showSecret ? 'Hide secret' : 'Show secret'}
                    className="p-1.5 rounded-[4px] text-[#666666] hover:text-[#FF6F3D] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#585A6D] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('secret', JWT_SECRET_VALUE)}
                    aria-label="Copy JWT secret"
                    title={copiedField === 'secret' ? 'Copied!' : 'Copy secret'}
                    className="p-1.5 rounded-[4px] text-[#666666] hover:text-[#FF6F3D] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#585A6D] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                  >
                    {copiedField === 'secret' ? (
                      <Check className="w-4 h-4 text-[#228047]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3, Col 3: Test Example */}
        <div className="bg-white border border-[#E2E2E2] rounded-[8px] shadow-none p-4 md:p-6 h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 min-h-[28px] mb-3">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Test Example
            </h2>
            <DsBadge variant={exampleRunning ? 'positive' : 'neutral'}>
              {exampleRunning ? 'Running' : 'Stopped'}
            </DsBadge>
          </div>

          <p className="text-[14px] font-normal leading-[1.5] text-[#666666] flex-1">
            {exampleRunning
              ? 'Built-in Document Server example is active and ready for testing editor integration.'
              : 'Test Example service is currently stopped. Start the service to launch sample documents.'}
          </p>

          <div className="mt-5 pt-4 border-t border-[#EFEFEF] grid grid-cols-2 gap-3 md:flex md:flex-wrap md:items-center md:gap-2.5">
            <button
              type="button"
              disabled={!exampleRunning}
              onClick={() => setExampleModalOpen(true)}
              className={`w-full md:w-auto md:flex-1 h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-3 md:px-4 rounded-[6px] text-[14px] font-medium transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                exampleRunning
                  ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] text-white cursor-pointer'
                  : 'bg-[#FF6F3D]/45 text-white cursor-not-allowed'
              }`}
            >
              <span>Open test example</span>
            </button>

            <button
              type="button"
              disabled={isTogglingExample}
              onClick={handleToggleExampleService}
              className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D1D5DB]"
            >
              {isTogglingExample
                ? exampleRunning
                  ? 'Stopping...'
                  : 'Starting...'
                : exampleRunning
                  ? 'Stop'
                  : 'Start'}
            </button>
          </div>
        </div>
      </section>

      {/* Test Example Interactive Preview Modal */}
      {exampleModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="test-example-modal-title"
          onClick={() => setExampleModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E2E2] rounded-[8px] w-full max-w-[540px] p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3
                    id="test-example-modal-title"
                    className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
                  >
                    ONLYOFFICE Test Example
                  </h3>
                  <DsBadge variant="positive">Running</DsBadge>
                </div>
                <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Local sandbox endpoint:{' '}
                  <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555]">
                    http://localhost/example/
                  </code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExampleModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-3">
              <p className="text-[14px] font-normal leading-[1.5] text-[#666666]">
                Select a sample file type to verify Document Server rendering and JWT handshakes:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { label: 'Document', ext: 'sample.docx', format: 'DOCX' },
                    { label: 'Spreadsheet', ext: 'budget.xlsx', format: 'XLSX' },
                    { label: 'Presentation', ext: 'deck.pptx', format: 'PPTX' },
                  ] as const
                ).map((doc) => (
                  <button
                    key={doc.ext}
                    type="button"
                    onClick={() => {
                      setExampleModalOpen(false);
                      onNotify(`Opened ${doc.ext} in Document Server sandbox`);
                    }}
                    className="flex flex-col items-start p-3.5 rounded-[8px] border border-[#E2E2E2] hover:border-[#FF6F3D] hover:bg-[#FFF9F7] text-left transition-colors cursor-pointer"
                  >
                    <DsFileIcon format={doc.format} className="mb-2" />
                    <span className="text-[15px] font-bold leading-[1.4] text-[#333333]">
                      {doc.label}
                    </span>
                    <span className="text-[13px] font-mono font-normal leading-[1.4] text-[#555555] mt-0.5">
                      {doc.ext}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFEFEF] grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
              <button
                type="button"
                onClick={() => setExampleModalOpen(false)}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setExampleModalOpen(false);
                  onNotify('Connected to http://localhost/example/ with AuthorizationJwt');
                }}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                <span>Launch sandbox</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
