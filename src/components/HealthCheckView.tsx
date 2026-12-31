import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { DsBadge, DsBadgeVariant } from './ds/DesignSystem';

interface HealthCheckViewProps {
  onNotify: (message: string) => void;
  onOpenRestartModal?: () => void;
  isRestarting?: boolean;
  restartRequired?: boolean;
  restartBanner?: React.ReactNode;
}

type ServiceStatus = 'healthy' | 'degraded' | 'down';

interface HealthService {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  status: ServiceStatus;
  latencyMs: number;
  baseLatencyMs: number;
  protocol: 'HTTP' | 'TCP';
  statusDetail: string;
  checkMessage: string;
  versionOrMeta: string;
  thresholdMs: number;
}

const INITIAL_SERVICES: HealthService[] = [
  {
    id: 'docservice',
    name: 'DocService',
    description: 'Core document editing & co-authoring backend',
    endpoint: 'localhost:8000/healthcheck',
    status: 'healthy',
    latencyMs: 12,
    baseLatencyMs: 12,
    protocol: 'HTTP',
    statusDetail: '200 OK',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'CoAuthoring worker pool: 4/4 active',
    thresholdMs: 250,
  },
  {
    id: 'converter',
    name: 'Converter',
    description: 'Document format conversion & rendering engine',
    endpoint: 'localhost:8000/converter',
    status: 'healthy',
    latencyMs: 28,
    baseLatencyMs: 28,
    protocol: 'HTTP',
    statusDetail: '200 OK',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'Queue depth: 0 pending tasks',
    thresholdMs: 500,
  },
  {
    id: 'spellchecker',
    name: 'SpellChecker',
    description: 'Real-time spellchecking service',
    endpoint: 'localhost:8080/spellchecker',
    status: 'healthy',
    latencyMs: 9,
    baseLatencyMs: 9,
    protocol: 'HTTP',
    statusDetail: '200 OK',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'Loaded dictionaries: 42 locales',
    thresholdMs: 200,
  },
  {
    id: 'database',
    name: 'Database (PostgreSQL)',
    description: 'Primary metadata and task storage',
    endpoint: 'localhost:5432',
    status: 'healthy',
    latencyMs: 6,
    baseLatencyMs: 6,
    protocol: 'TCP',
    statusDetail: 'Connected',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'PostgreSQL 16.4 — pool 6/50 connections',
    thresholdMs: 100,
  },
  {
    id: 'rabbitmq',
    name: 'Message Broker (RabbitMQ)',
    description: 'Asynchronous queue & worker messaging',
    endpoint: 'localhost:5672',
    status: 'healthy',
    latencyMs: 11,
    baseLatencyMs: 11,
    protocol: 'TCP',
    statusDetail: 'Connected',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'AMQP 0-9-1 — vhost /docserver ready',
    thresholdMs: 150,
  },
  {
    id: 'redis',
    name: 'Cache (Redis)',
    description: 'Active session locks and temporary cache',
    endpoint: 'localhost:6379',
    status: 'healthy',
    latencyMs: 4,
    baseLatencyMs: 4,
    protocol: 'TCP',
    statusDetail: 'Connected',
    checkMessage: 'Service responded within threshold',
    versionOrMeta: 'PONG received — memory 142 MB / 2 GB',
    thresholdMs: 50,
  },
];

const STATUS_BADGE_META: Record<
  ServiceStatus,
  { label: string; variant: DsBadgeVariant; dotClass: string }
> = {
  healthy: {
    label: 'Healthy',
    variant: 'positive',
    dotClass: 'bg-[#228047]',
  },
  degraded: {
    label: 'Degraded',
    variant: 'important',
    dotClass: 'bg-[#D97706]',
  },
  down: {
    label: 'Down',
    variant: 'negative',
    dotClass: 'bg-[#AB1C26]',
  },
};

function formatTimeStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function HealthCheckView({
  onNotify,
  restartBanner,
}: HealthCheckViewProps) {
  const [services, setServices] = useState<HealthService[]>(INITIAL_SERVICES);
  const [lastChecked, setLastChecked] = useState<string>('15:23:12');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['docservice']));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  const runHealthCheck = useCallback(() => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }

    refreshTimerRef.current = window.setTimeout(() => {
      setServices((prev) =>
        prev.map((svc) => {
          const jitter = Math.floor(Math.random() * 5) - 2; // -2 to +2 ms
          const nextLatency = Math.max(2, svc.baseLatencyMs + jitter);
          return {
            ...svc,
            latencyMs: nextLatency,
          };
        })
      );
      const now = formatTimeStamp(new Date());
      setLastChecked(now);
      setIsRefreshing(false);
      onNotify(`Health check completed at ${now} — all 6 services healthy`);
    }, 480);
  }, [isRefreshing, onNotify]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCopyDiagnostic = async (svc: HealthService) => {
    const payload = JSON.stringify(
      {
        service: svc.name,
        endpoint: svc.endpoint,
        protocol: svc.protocol,
        status: svc.status,
        result: svc.statusDetail,
        latencyMs: svc.latencyMs,
        thresholdMs: svc.thresholdMs,
        message: svc.checkMessage,
        diagnostics: svc.versionOrMeta,
        checkedAt: lastChecked,
      },
      null,
      2
    );

    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = payload;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopiedId(svc.id);
    onNotify(`Copied ${svc.name} diagnostics to clipboard`);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === svc.id ? null : prev));
    }, 1800);
  };

  const summary = useMemo(() => {
    const healthyCount = services.filter((s) => s.status === 'healthy').length;
    const downCount = services.filter((s) => s.status === 'down').length;
    const degradedCount = services.filter((s) => s.status === 'degraded').length;
    const avgLatency = Math.round(
      services.reduce((sum, s) => sum + s.latencyMs, 0) / services.length
    );

    let badgeLabel = 'Operational';
    let badgeVariant: DsBadgeVariant = 'positive';
    let dotClass = 'bg-[#228047]';

    if (downCount > 0) {
      badgeLabel = 'Disruption';
      badgeVariant = 'negative';
      dotClass = 'bg-[#AB1C26]';
    } else if (degradedCount > 0) {
      badgeLabel = 'Degraded';
      badgeVariant = 'important';
      dotClass = 'bg-[#D97706]';
    }

    return {
      healthyCount,
      total: services.length,
      avgLatency,
      badgeLabel,
      badgeVariant,
      dotClass,
    };
  }, [services]);

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header — Single-Line Subtitle + Single Primary Action */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
            Health Check
          </h1>
          <p className="mt-1 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-normal text-[#666666]">
            Monitor the real-time status and diagnostics of DocServer backend services
          </p>
        </div>

        <div className="w-full md:w-auto shrink-0">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={runHealthCheck}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] disabled:opacity-70 text-white text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            <RefreshCw
              className={`w-4 h-4 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={2}
            />
            <span>{isRefreshing ? 'Checking...' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      {restartBanner}

      <div className="space-y-6">
        {/* 3 Standalone Equal-Width KPI Summary Cards */}
        <section
          aria-label="System health overview"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* KPI 1: System Status */}
          <div className="bg-white border border-[#E2E2E2] rounded-[8px] p-4 md:p-6 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 min-h-[26px]">
              <span className="text-[14px] font-semibold leading-[1.5] text-[#666666]">
                System Status
              </span>
              <DsBadge variant={summary.badgeVariant}>
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${summary.dotClass}`}
                  aria-hidden="true"
                />
                <span>{summary.badgeLabel}</span>
              </DsBadge>
            </div>
            <div className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#333333] tabular-nums">
              {summary.healthyCount} / {summary.total}
            </div>
            <span className="text-[13px] md:text-[14px] font-normal leading-[1.5] text-[#666666]">
              Services healthy
            </span>
          </div>

          {/* KPI 2: Avg. Response */}
          <div className="bg-white border border-[#E2E2E2] rounded-[8px] p-4 md:p-6 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 min-h-[26px]">
              <span className="text-[14px] font-semibold leading-[1.5] text-[#666666]">
                Avg. Response
              </span>
            </div>
            <div className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#333333] tabular-nums">
              {isRefreshing ? '—' : `${summary.avgLatency} ms`}
            </div>
            <span className="text-[13px] md:text-[14px] font-normal leading-[1.5] text-[#666666]">
              Across all endpoints
            </span>
          </div>

          {/* KPI 3: Server Uptime */}
          <div className="bg-white border border-[#E2E2E2] rounded-[8px] p-4 md:p-6 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 min-h-[26px]">
              <span className="text-[14px] font-semibold leading-[1.5] text-[#666666]">
                Server Uptime
              </span>
            </div>
            <div className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#333333] tabular-nums">
              14d 6h 42m
            </div>
            <span className="text-[13px] md:text-[14px] font-normal leading-[1.5] text-[#666666]">
              Since last restart
            </span>
          </div>
        </section>

        {/* Tested Services Card (Flat, No Nested Card-in-Card Box) */}
        <section
          aria-label="Tested services breakdown"
          className="bg-white border border-[#E2E2E2] rounded-[8px] overflow-hidden"
        >
          <div className="px-4 py-4 md:px-6 md:py-5 border-b border-[#E2E2E2]">
            <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Tested Services
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-normal text-[#666666]">
              Click any service row to inspect protocol response details and troubleshooting data
            </p>
          </div>

          <div className="overflow-x-auto">
            <table
              style={{ tableLayout: 'fixed' }}
              className="table-fixed w-full text-left border-collapse min-w-[720px]"
            >
              <colgroup>
                <col className="w-[28%]" style={{ width: '28%' }} />
                <col className="w-[30%]" style={{ width: '30%' }} />
                <col className="w-[18%]" style={{ width: '18%' }} />
                <col className="w-[14%]" style={{ width: '14%' }} />
                <col className="w-[10%]" style={{ width: '10%' }} />
              </colgroup>
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-[#E2E2E2] text-[12px] font-semibold uppercase tracking-[0.03em] text-[#444444]">
                  <th className="py-3 px-6">Service</th>
                  <th className="py-3 px-6">Endpoint</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Latency</th>
                  <th className="py-3 px-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF] dark:divide-[#585A6D]">
                {services.map((svc) => {
                  const isExpanded = expandedIds.has(svc.id);
                  const badge = STATUS_BADGE_META[svc.status];
                  const isCopied = copiedId === svc.id;
                  const isErrorStatus = svc.status === 'down';

                  return (
                    <React.Fragment key={svc.id}>
                      <tr
                        onClick={() => toggleExpand(svc.id)}
                        className={`cursor-pointer transition-colors ${
                          isExpanded
                            ? 'bg-[#F5F5F5]/80 dark:bg-[#494B5B]'
                            : 'bg-white dark:bg-[#3A3C49] hover:bg-[#F5F5F5] dark:hover:bg-[#494B5B]'
                        }`}
                      >
                        <td className="py-3.5 px-6 align-middle">
                          <div className="text-[14px] font-semibold leading-[1.4] text-[#333333]">
                            {svc.name}
                          </div>
                          <div className="text-[13px] font-normal leading-[1.4] text-[#666666] mt-0.5">
                            {svc.description}
                          </div>
                        </td>

                        <td className="py-3.5 px-6 align-middle">
                          <code
                            className="block font-mono font-normal text-[13px] leading-[1.4] text-[#444444] truncate"
                            title={svc.endpoint}
                          >
                            {svc.endpoint}
                          </code>
                        </td>

                        <td className="py-3.5 px-6 align-middle">
                          {isRefreshing ? (
                            <DsBadge variant="neutral">
                              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                              <span>Checking</span>
                            </DsBadge>
                          ) : (
                            <DsBadge variant={badge.variant}>
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${badge.dotClass}`}
                                aria-hidden="true"
                              />
                              <span>{badge.label}</span>
                            </DsBadge>
                          )}
                        </td>

                        <td className="py-3.5 px-6 text-right align-middle">
                          {isRefreshing ? (
                            <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#9CA3AF]">
                              —
                            </span>
                          ) : (
                            <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums whitespace-nowrap">
                              {svc.latencyMs} ms
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-6 text-right align-middle">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(svc.id);
                            }}
                            aria-expanded={isExpanded}
                            aria-label={
                              isExpanded
                                ? `Collapse ${svc.name} diagnostics`
                                : `Expand ${svc.name} diagnostics`
                            }
                            className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#666666] dark:text-[#A6A8B8] hover:text-[#333333] dark:hover:text-[#F4F4F6] hover:bg-[#EBEBEB] dark:hover:bg-[#585A6D] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-150 ${
                                isExpanded ? 'rotate-180 text-[#333333] dark:text-[#F4F4F6]' : ''
                              }`}
                            />
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-[#F9F9F9] dark:bg-[#323440] border-b border-[#EFEFEF] dark:border-[#585A6D]">
                          <td
                            colSpan={5}
                            className="p-0 border-t border-[#EFEFEF] dark:border-[#585A6D]"
                          >
                            <div className="flex w-full items-stretch">
                              {/* Block 1 (28%): HTTP / TCP Status — aligns with SERVICE */}
                              <div className="w-[28%] shrink-0 px-6 py-4 min-w-0">
                                <div className="text-[12px] font-semibold uppercase tracking-[0.03em] text-[#666666] dark:text-[#A6A8B8]">
                                  {svc.protocol} Status
                                </div>
                                <div
                                  className={`mt-1 font-mono font-normal text-[14px] leading-[1.4] whitespace-nowrap ${
                                    isErrorStatus
                                      ? 'text-[#AB1C26]'
                                      : 'text-[#333333] dark:text-[#F4F4F6]'
                                  }`}
                                >
                                  {svc.statusDetail}
                                </div>
                              </div>

                              {/* Block 2 (30%): Check Message — aligns pixel-for-pixel with ENDPOINT */}
                              <div className="w-[30%] shrink-0 px-6 py-4 min-w-0">
                                <div className="text-[12px] font-semibold uppercase tracking-[0.03em] text-[#666666] dark:text-[#A6A8B8]">
                                  Check Message
                                </div>
                                <div className="mt-1 text-[14px] font-normal leading-[1.4] text-[#333333] dark:text-[#F4F4F6]">
                                  {svc.checkMessage}
                                </div>
                              </div>

                              {/* Block 3 (42%): Diagnostics + Copy button — aligns with STATUS + LATENCY + DETAILS */}
                              <div className="w-[42%] shrink-0 px-6 py-4 min-w-0 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                  <div className="text-[12px] font-semibold uppercase tracking-[0.03em] text-[#666666] dark:text-[#A6A8B8]">
                                    Diagnostics
                                  </div>
                                  <div className="mt-1 font-mono font-normal text-[14px] leading-[1.4] text-[#333333] dark:text-[#F4F4F6] break-words">
                                    {svc.versionOrMeta}
                                  </div>
                                </div>

                                <div className="relative shrink-0 flex items-center justify-end">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCopyDiagnostic(svc);
                                    }}
                                    aria-label={`Copy ${svc.name} diagnostics`}
                                    title={isCopied ? 'Copied!' : 'Copy diagnostics JSON'}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-[4px] text-[#666666] dark:text-[#A6A8B8] hover:text-[#FF6F3D] hover:bg-[#EFEFEF]/80 dark:hover:bg-[#494B5B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                                  >
                                    {isCopied ? (
                                      <Check className="w-4 h-4 text-[#228047]" strokeWidth={2.2} />
                                    ) : (
                                      <Copy className="w-4 h-4" strokeWidth={1.8} />
                                    )}
                                  </button>
                                  {isCopied && (
                                    <span className="pointer-events-none absolute -top-7 right-0 px-2 py-0.5 rounded-[4px] bg-[#1A1A1A] text-white text-[11px] font-medium whitespace-nowrap z-30">
                                      Copied!
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="px-4 md:px-6 py-3.5 border-t border-[#E2E2E2] dark:border-[#585A6D] bg-[#FAFAFA]/60 dark:bg-[#323440] flex items-center justify-between text-[13px] font-normal text-[#666666] dark:text-[#A6A8B8]">
            <span>
              Last checked:{' '}
              <span className="font-mono text-[#333333] dark:text-[#F4F4F6] tabular-nums">
                {lastChecked}
              </span>
              <span className="mx-2 text-[#AAAAAA] dark:text-[#666980]" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{services.length} endpoints checked</span>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
