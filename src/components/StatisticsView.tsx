import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DsBadge, DsFileIcon, DsSelect, DsTabs, dsInputClass } from './ds/DesignSystem';

interface StatisticsViewProps {
  onNotify: (message: string) => void;
  onReturnToDashboard?: () => void;
}

type DocFormat = 'DOCX' | 'XLSX' | 'PPTX' | 'PDF';
type SessionMode = 'Edit' | 'View' | 'Co-editing';
type ModeFilter = 'all' | SessionMode;

interface ConnectedUser {
  id: string;
  name: string;
  ip: string;
  role: 'Editor' | 'Viewer';
}

interface ActiveConnectionSession {
  id: string;
  documentKey: string;
  format: DocFormat;
  mode: SessionMode;
  users: ConnectedUser[];
  durationSeconds: number;
}

const INITIAL_SESSIONS: ActiveConnectionSession[] = [
  {
    id: 'sess-1',
    documentKey: '18.211.114.105_Q4_Budget_2026.xlsx1793345',
    format: 'XLSX',
    mode: 'Co-editing',
    durationSeconds: 4462, // 01:14:22
    users: [
      { id: 'user_1042', name: 'Elena K.', ip: '10.24.18.42', role: 'Editor' },
      { id: 'user_1089', name: 'Dmitry S.', ip: '10.24.18.67', role: 'Editor' },
      { id: 'user_1124', name: 'Olga R.', ip: '10.24.19.14', role: 'Editor' },
    ],
  },
  {
    id: 'sess-2',
    documentKey: 'Khirz6zTPdfd7_Contract_Draft',
    format: 'DOCX',
    mode: 'Edit',
    durationSeconds: 1690, // 00:28:10
    users: [
      { id: 'user_2015', name: 'Alexey M.', ip: '10.24.22.105', role: 'Editor' },
    ],
  },
  {
    id: 'sess-3',
    documentKey: '9f8e7d6c5b4a_Product_Deck_v3',
    format: 'PPTX',
    mode: 'Co-editing',
    durationSeconds: 2703, // 00:45:03
    users: [
      { id: 'user_3108', name: 'Maria V.', ip: '172.16.4.88', role: 'Editor' },
      { id: 'user_3194', name: 'Igor T.', ip: '172.16.4.91', role: 'Editor' },
    ],
  },
  {
    id: 'sess-4',
    documentKey: 'doc_7741_Invoice_Template',
    format: 'PDF',
    mode: 'View',
    durationSeconds: 581, // 00:09:41
    users: [
      { id: 'viewer_guest_12', name: 'viewer_guest_12', ip: '192.168.14.203', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-5',
    documentKey: '18.211.114.105_API_Spec.docx1795502',
    format: 'DOCX',
    mode: 'Edit',
    durationSeconds: 1195, // 00:19:55
    users: [
      { id: 'user_4021', name: 'Sergey N.', ip: '10.24.15.73', role: 'Editor' },
    ],
  },
  {
    id: 'sess-6',
    documentKey: 'doc_8820_Architecture_RFC.docx',
    format: 'DOCX',
    mode: 'Co-editing',
    durationSeconds: 3214, // 00:53:34
    users: [
      { id: 'user_4821', name: 'Natalia B.', ip: '10.24.11.29', role: 'Editor' },
      { id: 'user_4830', name: 'Pavel K.', ip: '10.24.11.54', role: 'Editor' },
      { id: 'user_4899', name: 'Victor L.', ip: '10.24.11.77', role: 'Editor' },
    ],
  },
  {
    id: 'sess-7',
    documentKey: '10.14.0.88_Sales_Forecast_EMEA.xlsx',
    format: 'XLSX',
    mode: 'Co-editing',
    durationSeconds: 2145, // 00:35:45
    users: [
      { id: 'user_5102', name: 'Hannah G.', ip: '172.16.8.19', role: 'Editor' },
      { id: 'user_5119', name: 'Lukas W.', ip: '172.16.8.44', role: 'Editor' },
      { id: 'viewer_exec_04', name: 'viewer_exec_04', ip: '172.16.8.12', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-8',
    documentKey: 'wopi_3a91c4_Board_Slides_Q4.pptx',
    format: 'PPTX',
    mode: 'View',
    durationSeconds: 912, // 00:15:12
    users: [
      { id: 'viewer_board_01', name: 'Claire D.', ip: '192.168.40.18', role: 'Viewer' },
      { id: 'viewer_board_02', name: 'Martin P.', ip: '192.168.40.25', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-9',
    documentKey: '18.211.114.105_Security_Audit.docx1796011',
    format: 'DOCX',
    mode: 'Co-editing',
    durationSeconds: 4890, // 01:21:30
    users: [
      { id: 'user_6014', name: 'Andrey Z.', ip: '10.24.30.16', role: 'Editor' },
      { id: 'user_6045', name: 'Ksenia F.', ip: '10.24.30.42', role: 'Editor' },
    ],
  },
  {
    id: 'sess-10',
    documentKey: 'pdf_form_9012_NDA_Standard.pdf',
    format: 'PDF',
    mode: 'View',
    durationSeconds: 428, // 00:07:08
    users: [
      { id: 'viewer_legal_08', name: 'viewer_legal_08', ip: '192.168.22.90', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-11',
    documentKey: 'Khirz8pLMn9q2_Release_Notes_10_0',
    format: 'DOCX',
    mode: 'Co-editing',
    durationSeconds: 1844, // 00:30:44
    users: [
      { id: 'user_7003', name: 'Tatiana O.', ip: '10.24.14.61', role: 'Editor' },
      { id: 'user_7018', name: 'Maxim R.', ip: '10.24.14.88', role: 'Editor' },
    ],
  },
  {
    id: 'sess-12',
    documentKey: '10.14.2.41_Payroll_Summary.xlsx1796290',
    format: 'XLSX',
    mode: 'Edit',
    durationSeconds: 1320, // 00:22:00
    users: [
      { id: 'user_7311', name: 'Irina S.', ip: '10.24.51.10', role: 'Editor' },
    ],
  },
  {
    id: 'sess-13',
    documentKey: 'wopi_7f22e9_Customer_Onboarding.pptx',
    format: 'PPTX',
    mode: 'Co-editing',
    durationSeconds: 2498, // 00:41:38
    users: [
      { id: 'user_7504', name: 'David H.', ip: '172.16.12.33', role: 'Editor' },
      { id: 'user_7522', name: 'Sofia M.', ip: '172.16.12.71', role: 'Editor' },
    ],
  },
  {
    id: 'sess-14',
    documentKey: 'doc_4410_Compliance_Checklist.pdf',
    format: 'PDF',
    mode: 'View',
    durationSeconds: 740, // 00:12:20
    users: [
      { id: 'viewer_audit_01', name: 'viewer_audit_01', ip: '192.168.8.114', role: 'Viewer' },
      { id: 'viewer_audit_02', name: 'viewer_audit_02', ip: '192.168.8.119', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-15',
    documentKey: '18.211.114.105_Infra_Runbook.docx1796814',
    format: 'DOCX',
    mode: 'Co-editing',
    durationSeconds: 3672, // 01:01:12
    users: [
      { id: 'user_8102', name: 'Artem V.', ip: '10.24.9.104', role: 'Editor' },
      { id: 'user_8129', name: 'Roman E.', ip: '10.24.9.118', role: 'Editor' },
    ],
  },
  {
    id: 'sess-16',
    documentKey: 'sheet_3198_Capacity_Plan.xlsx',
    format: 'XLSX',
    mode: 'Edit',
    durationSeconds: 1506, // 00:25:06
    users: [
      { id: 'user_8410', name: 'Denis K.', ip: '10.24.16.52', role: 'Editor' },
      { id: 'viewer_ops_09', name: 'viewer_ops_09', ip: '10.24.16.64', role: 'Viewer' },
      { id: 'viewer_ops_11', name: 'viewer_ops_11', ip: '10.24.16.70', role: 'Viewer' },
    ],
  },
  {
    id: 'sess-17',
    documentKey: 'deck_6025_Partner_Enablement.pptx',
    format: 'PPTX',
    mode: 'Co-editing',
    durationSeconds: 2059, // 00:34:19
    users: [
      { id: 'user_9012', name: 'Julia P.', ip: '172.16.21.15', role: 'Editor' },
      { id: 'user_9044', name: 'Oleg D.', ip: '172.16.21.48', role: 'Editor' },
    ],
  },
  {
    id: 'sess-18',
    documentKey: 'pdf_5512_Quarterly_Report_2026.pdf',
    format: 'PDF',
    mode: 'View',
    durationSeconds: 1125, // 00:18:45
    users: [
      { id: 'viewer_fin_03', name: 'Anna B.', ip: '192.168.31.44', role: 'Viewer' },
      { id: 'viewer_fin_07', name: 'Michael C.', ip: '192.168.31.59', role: 'Viewer' },
      { id: 'viewer_fin_14', name: 'viewer_fin_14', ip: '192.168.31.82', role: 'Viewer' },
    ],
  },
];

const PAGE_SIZE = 5;

interface ConnectionCardMetrics {
  id: 'editors' | 'live-viewer';
  title: string;
  subtitle: string;
  usageLabel: string;
  active: number;
  limit: number;
  progressWidthClass: string;
  activeDescription: string;
  remainingDescription: string;
}

const CURRENT_CONNECTION_METRICS: Record<'editors' | 'live-viewer', ConnectionCardMetrics> = {
  editors: {
    id: 'editors',
    title: 'Editors',
    subtitle: 'Active editing sessions and availability',
    usageLabel: 'Editor Usage',
    active: 24,
    limit: 100,
    progressWidthClass: 'w-[24%]',
    activeDescription: 'Users currently editing documents',
    remainingDescription: 'Editor sessions before limit',
  },
  'live-viewer': {
    id: 'live-viewer',
    title: 'Live Viewer',
    subtitle: 'Active read-only sessions and availability',
    usageLabel: 'Viewer Usage',
    active: 156,
    limit: 500,
    progressWidthClass: 'w-[31.2%]',
    activeDescription: 'Users currently viewing documents',
    remainingDescription: 'Viewer sessions before limit',
  },
};

const CONCURRENT_SESSION_PANELS = [
  {
    title: 'Peak Concurrent Sessions',
    subtitle: 'Maximum concurrent connections during different time periods',
    editorsStats: [
      { val: '12', lbl: 'Last Hour' },
      { val: '18', lbl: '24 Hours' },
      { val: '20', lbl: 'Week' },
      { val: '24', lbl: 'Month' },
    ],
    viewerStats: [
      { val: '23', lbl: 'Last Hour' },
      { val: '42', lbl: '24 Hours' },
      { val: '49', lbl: 'Week' },
      { val: '56', lbl: 'Month' },
    ],
  },
  {
    title: 'Average Concurrent Sessions',
    subtitle: 'Average concurrent connections during different time periods',
    editorsStats: [
      { val: '12', lbl: 'Last Hour' },
      { val: '18', lbl: '24 Hours' },
      { val: '20', lbl: 'Week' },
      { val: '24', lbl: 'Month' },
    ],
    viewerStats: [
      { val: '23', lbl: 'Last Hour' },
      { val: '42', lbl: '24 Hours' },
      { val: '49', lbl: 'Week' },
      { val: '56', lbl: 'Month' },
    ],
  },
] as const;

function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

function ModePill({ mode }: { mode: SessionMode }) {
  if (mode === 'Edit') {
    return <DsBadge variant="positive">Edit</DsBadge>;
  }
  if (mode === 'Co-editing') {
    return <DsBadge variant="important">Co-editing</DsBadge>;
  }
  return <DsBadge variant="neutral">View</DsBadge>;
}

type StatisticsTabId = 'all' | 'editors' | 'live-viewer' | 'active-connections';

export function StatisticsView({ onNotify }: StatisticsViewProps) {
  const [activeTab, setActiveTab] = useState<StatisticsTabId>('all');
  const [sessions, setSessions] = useState<ActiveConnectionSession[]>(INITIAL_SESSIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [pinnedPopoverId, setPinnedPopoverId] = useState<string | null>(null);
  const [hoveredPopoverId, setHoveredPopoverId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!pinnedPopoverId) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-users-popover="true"]')) {
        setPinnedPopoverId(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedPopoverId(null);
        setHoveredPopoverId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [pinnedPopoverId]);

  const showEditors = activeTab === 'all' || activeTab === 'editors';
  const showViewer = activeTab === 'all' || activeTab === 'live-viewer';

  const summaryCounts = useMemo(() => {
    let editors = 0;
    let viewers = 0;
    for (const s of sessions) {
      for (const u of s.users) {
        if (u.role === 'Editor') editors += 1;
        else viewers += 1;
      }
    }
    return {
      documents: sessions.length,
      editors,
      viewers,
      totalUsers: editors + viewers,
    };
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sessions.filter((session) => {
      // Respect toolbar mode filter
      if (modeFilter !== 'all' && session.mode !== modeFilter) return false;

      // Respect search input
      if (!query) return true;
      const matchesKey = session.documentKey.toLowerCase().includes(query);
      const matchesFormat = session.format.toLowerCase().includes(query);
      const matchesUser = session.users.some(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.id.toLowerCase().includes(query) ||
          u.ip.toLowerCase().includes(query)
      );
      return matchesKey || matchesFormat || matchesUser;
    });
  }, [sessions, modeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredSessions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSessions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSessions.slice(start, start + PAGE_SIZE);
  }, [filteredSessions, safePage]);

  const rangeStart = filteredSessions.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredSessions.length);
  const filteredUsersCount = useMemo(
    () => filteredSessions.reduce((sum, s) => sum + s.users.length, 0),
    [filteredSessions]
  );
  const hasActiveFilters = searchQuery.trim().length > 0 || modeFilter !== 'all';

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setSessions((prev) =>
        prev.map((s) => ({
          ...s,
          durationSeconds: s.durationSeconds + 15,
        }))
      );
      setIsRefreshing(false);
      onNotify('Active connections refreshed');
    }, 320);
  };

  const handleCopyKey = async (session: ActiveConnectionSession) => {
    try {
      await navigator.clipboard.writeText(session.documentKey);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = session.documentKey;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKeyId(session.id);
    onNotify(`Copied document.key: ${session.documentKey}`);
    window.setTimeout(() => {
      setCopiedKeyId((prev) => (prev === session.id ? null : prev));
    }, 1800);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setModeFilter('all');
    setCurrentPage(1);
    setPinnedPopoverId(null);
  };

  const visibleConnectionCards = [
    ...(showEditors ? [CURRENT_CONNECTION_METRICS.editors] : []),
    ...(showViewer ? [CURRENT_CONNECTION_METRICS['live-viewer']] : []),
  ];

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
          Statistics
        </h1>
        <p className="mt-1.5 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
          Real-time connection and session metrics
        </p>
      </header>

      {/* Tabs — Strict Order: ALL, EDITORS, LIVE VIEWER, ACTIVE CONNECTIONS */}
      <DsTabs<StatisticsTabId>
        ariaLabel="Statistics sections"
        idPrefix="stats"
        activeTab={activeTab}
        onChange={(id) => {
          setActiveTab(id);
          setCurrentPage(1);
        }}
        className="mb-8"
        tabs={[
          { id: 'all', label: 'ALL' },
          { id: 'editors', label: 'EDITORS' },
          { id: 'live-viewer', label: 'LIVE VIEWER' },
          {
            id: 'active-connections',
            label: 'ACTIVE CONNECTIONS',
            badge: summaryCounts.documents,
          },
        ]}
      />

      {/* Tab 1 (ALL), Tab 2 (EDITORS), Tab 3 (LIVE VIEWER) — Exact Variant 1 Layout */}
      {activeTab !== 'active-connections' && (
        <div
          role="tabpanel"
          id={`stats-panel-${activeTab}`}
          aria-labelledby={`stats-tab-${activeTab}`}
          className="flex flex-col gap-8 md:gap-[56px]"
        >
          {/* Section 1: Current connections (2-Column Grid — NO 3rd Card) */}
          <section aria-labelledby="stats-current-connections-heading">
            <div className="flex flex-col gap-[4px] mb-5 md:mb-[32px]">
              <h2
                id="stats-current-connections-heading"
                className="text-[18px] leading-[1.35] md:text-[22px] md:leading-[1.5] font-bold tracking-[-0.02em] text-[#333333]"
              >
                Current connections
              </h2>
              <p className="text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
                Real-time active sessions and remaining capacity before limit.
              </p>
            </div>

            <div
              className={`grid grid-cols-1 ${
                showEditors && showViewer ? 'lg:grid-cols-2' : ''
              } gap-6 md:gap-[56px] items-stretch`}
            >
              {visibleConnectionCards.map((metric) => {
                const remaining = Math.max(0, metric.limit - metric.active);
                const usageRatio = metric.limit > 0 ? metric.active / metric.limit : 0;
                const isNearLimit = usageRatio >= 0.85;

                return (
                  <div
                    key={metric.id}
                    className="bg-[#FFFFFF] border border-[#E2E2E2] rounded-[8px] p-4 md:p-[32px] flex flex-col gap-6 md:gap-[32px]"
                  >
                    {/* Card Header */}
                    <div className="flex flex-col gap-[4px]">
                      <h3 className="text-[18px] leading-[1.35] md:text-[22px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                        {metric.title}
                      </h3>
                      <p className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                        {metric.subtitle}
                      </p>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-col gap-5 md:gap-[24px]">
                      {/* 1. Usage Progress Row */}
                      <div className="flex flex-col gap-[12px]">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#444444]">
                            {metric.usageLabel}
                          </span>
                          <span className="text-[18px] md:text-[20px] font-bold leading-[1.3] text-[#333333] tabular-nums">
                            {metric.active} / {metric.limit}
                          </span>
                        </div>

                        <div className="w-full h-[8px] bg-[#F5F5F5] dark:bg-[#323440] ring-1 ring-inset ring-[#E2E2E2] dark:ring-[#585A6D] rounded-[12px] overflow-hidden">
                          <div
                            className={`h-[8px] rounded-[12px] ${metric.progressWidthClass} ${
                              isNearLimit
                                ? 'bg-[#CB0000] dark:bg-[#EF4444]'
                                : 'bg-[#007B14] dark:bg-[#11AA7A]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* 2. Active Row (Full-width horizontal row) */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-[4px] min-w-0">
                          <span className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#444444]">
                            Active
                          </span>
                          <span className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-normal text-[#666666]">
                            {metric.activeDescription}
                          </span>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#444444] tabular-nums">
                            {metric.active}
                          </span>
                          <span className="text-[13px] md:text-[14px] font-normal leading-[1.5] text-[#666666]">
                            Sessions
                          </span>
                        </div>
                      </div>

                      {/* 3. Remaining Row (Full-width horizontal row stacked below Active) */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-[4px] min-w-0">
                          <span className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#444444]">
                            Remaining
                          </span>
                          <span className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-normal text-[#666666]">
                            {metric.remainingDescription}
                          </span>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span
                            className={`text-[20px] leading-[1.3] md:text-[24px] font-bold tabular-nums ${
                              isNearLimit ? 'text-[#CB0000]' : 'text-[#228047]'
                            }`}
                          >
                            {remaining}
                          </span>
                          <span className="text-[13px] md:text-[14px] font-normal leading-[1.5] text-[#666666]">
                            Available
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: Peak Concurrent Sessions & Average Concurrent Sessions */}
          <section
            aria-label="Historical concurrent sessions"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-[56px] items-stretch"
          >
            {CONCURRENT_SESSION_PANELS.map((panel) => (
              <div
                key={panel.title}
                className="bg-[#FFFFFF] border border-[#E2E2E2] rounded-[8px] p-4 md:p-[32px] flex flex-col gap-6 md:gap-[32px]"
              >
                {/* Card Header */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="text-[18px] leading-[1.35] md:text-[22px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                    {panel.title}
                  </h3>
                  <p className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                    {panel.subtitle}
                  </p>
                </div>

                {/* Sub-blocks (Editors & Live Viewer) */}
                <div className="flex flex-col gap-5 md:gap-[24px]">
                  {showEditors && (
                    <div className="flex flex-col gap-4 md:gap-[20px]">
                      <div className="flex flex-col gap-[4px]">
                        <div className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#444444]">
                          Editors
                        </div>
                        <div className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                          Active editing sessions and availability
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 md:gap-[24px]">
                        {panel.editorsStats.map((stat) => (
                          <div key={stat.lbl} className="flex flex-col items-end">
                            <span className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#444444] text-right tabular-nums">
                              {stat.val}
                            </span>
                            <span className="text-[12px] md:text-[13px] font-normal leading-[1.5] text-[#666666] text-right whitespace-nowrap">
                              {stat.lbl}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {showEditors && showViewer && (
                    <div className="border-t border-[#E2E2E2]" />
                  )}

                  {showViewer && (
                    <div className="flex flex-col gap-4 md:gap-[20px]">
                      <div className="flex flex-col gap-[4px]">
                        <div className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#444444]">
                          Live Viewer
                        </div>
                        <div className="text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                          Active read-only sessions and availability
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 md:gap-[24px]">
                        {panel.viewerStats.map((stat) => (
                          <div key={stat.lbl} className="flex flex-col items-end">
                            <span className="text-[20px] leading-[1.3] md:text-[24px] font-bold text-[#444444] text-right tabular-nums">
                              {stat.val}
                            </span>
                            <span className="text-[12px] md:text-[13px] font-normal leading-[1.5] text-[#666666] text-right whitespace-nowrap">
                              {stat.lbl}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </section>

          {/* Section 3: Bottom Button */}
          <div>
            <button
              type="button"
              onClick={() => onNotify('Statistics report downloaded (docserver-stats.csv)')}
              className="w-full md:w-[183px] h-[56px] md:h-[48px] px-[24px] py-[13px] inline-flex items-center justify-center rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-[#FFFFFF] text-[16px] font-semibold leading-none whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
            >
              Download Report
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Dedicated ACTIVE CONNECTIONS Tab */}
      {activeTab === 'active-connections' && (
        <section
          role="tabpanel"
          id="stats-panel-active-connections"
          aria-labelledby="stats-tab-active-connections"
          aria-label="Active Connections"
          className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-none"
        >
        {/* Card Header & Toolbar */}
        <div className="px-4 py-4 md:px-6 md:py-5 border-b border-[#E5E7EB] rounded-t-[12px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Active Connections
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Live editing and viewing sessions grouped by{' '}
              <code className="font-mono font-normal text-[13px] md:text-[14px] leading-[1.2] bg-[#F5F5F5] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                document.key
              </code>
            </p>
          </div>

          {/* Right Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 shrink-0">
            <div className="relative md:min-w-[270px]">
              <Search
                className="w-4 h-4 text-[#808080] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by document.key, IP, or user..."
                aria-label="Search by document.key, IP, or user"
                className={`${dsInputClass({ compact: true })} pl-9 pr-8`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="p-0.5 rounded-[4px] text-[#808080] hover:text-[#333333] absolute right-2.5 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <DsSelect<ModeFilter>
              compact
              ariaLabel="Filter by session mode"
              value={modeFilter}
              onChange={(val) => {
                setModeFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: 'All Modes' },
                { value: 'Edit', label: 'Edit' },
                { value: 'View', label: 'View' },
                { value: 'Co-editing', label: 'Co-editing' },
              ]}
              className="md:w-[160px] shrink-0"
            />

            <button
              type="button"
              disabled={isRefreshing}
              onClick={handleRefresh}
              className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#666666] ${isRefreshing ? 'animate-spin' : ''}`}
                strokeWidth={2}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Table or Empty State */}
        {paginatedSessions.length > 0 ? (
          <>
            {/* Mobile (< 768px) 2-Line Stacked Active Connection Rows */}
            <div className="md:hidden divide-y divide-[#EFEFEF]">
              {paginatedSessions.map((session) => {
                const isCopied = copiedKeyId === session.id;
                const primaryIp = session.users[0]?.ip ?? '—';
                const extraConnections = Math.max(0, session.users.length - 1);

                return (
                  <div
                    key={session.id}
                    className="px-4 py-3 flex items-start gap-2.5 bg-white"
                  >
                    <DsFileIcon format={session.format} />

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      {/* Line 1: Truncated key + Copy button | Mode Badge */}
                      <div className="flex items-center justify-between gap-2 min-h-[24px]">
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <code
                            title={session.documentKey}
                            className="font-mono font-semibold text-[15px] leading-[1.35] text-[#333333] truncate"
                          >
                            {session.documentKey}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyKey(session)}
                            aria-label={`Copy document key ${session.documentKey}`}
                            title={isCopied ? 'Copied!' : 'Copy document.key'}
                            className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] text-[#666666] hover:text-[#FF6F3D] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-[#228047]" strokeWidth={2.3} />
                            ) : (
                              <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                            )}
                          </button>
                        </div>

                        <div className="shrink-0">
                          <ModePill mode={session.mode} />
                        </div>
                      </div>

                      {/* Line 2: Strictly aligned under left edge of document.key */}
                      <div className="font-mono font-normal text-[13px] leading-[1.4] text-[#666666] tabular-nums truncate">
                        {primaryIp}
                        {extraConnections > 0 ? ` (+${extraConnections})` : ''} · {session.users.length} conn. ·{' '}
                        {formatDuration(session.durationSeconds)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop (>= 768px) 5-Column Table */}
            <div className="hidden md:block overflow-x-auto lg:overflow-visible">
              <table className="w-full border-collapse text-left min-w-[760px]">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-[#E2E2E2] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#444444]">
                  <th className="py-3 pl-6 pr-4 w-[42%]">Document Key</th>
                  <th className="py-3 px-4 w-[24%]">Connected Users</th>
                  <th className="py-3 px-4 w-[12%]">Mode</th>
                  <th className="py-3 px-4 w-[11%] text-right">Connections</th>
                  <th className="py-3 pl-4 pr-6 w-[11%] text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF] dark:divide-[#585A6D] text-[14px] font-normal leading-[1.5]">
                {paginatedSessions.map((session, rowIndex) => {
                  const isCopied = copiedKeyId === session.id;
                  const primaryIp = session.users[0]?.ip ?? '—';
                  const extraConnections = Math.max(0, session.users.length - 1);
                  const isPopoverOpen =
                    pinnedPopoverId === session.id || hoveredPopoverId === session.id;
                  const openUpward =
                    paginatedSessions.length > 2 && rowIndex >= paginatedSessions.length - 2;

                  return (
                    <tr
                      key={session.id}
                      className="bg-white dark:bg-[#3A3C49] hover:bg-[#F5F5F5] dark:hover:bg-[#494B5B] transition-colors align-middle"
                    >
                      {/* Col 1: Document Key (Single Line: 24x24 Icon + key + copy) */}
                      <td className="py-3 pl-6 pr-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <DsFileIcon format={session.format} />
                          <div className="flex items-center gap-1.5 min-w-0 flex-1">
                            <code
                              title={session.documentKey}
                              className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] truncate max-w-[270px] xl:max-w-[330px]"
                            >
                              {session.documentKey}
                            </code>
                            <button
                              type="button"
                              onClick={() => handleCopyKey(session)}
                              aria-label={`Copy document key ${session.documentKey}`}
                              title="Copy document.key"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[5px] text-[#444444] hover:text-[#333333] hover:bg-[#EBEBEB] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                                  <span className="text-[12px] font-semibold text-[#15803D]">
                                    Copied
                                  </span>
                                </>
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Col 2: Connected Users (Single Line: Primary IP [+N] + Info Popover) */}
                      <td className="py-3 px-4">
                        <div
                          data-users-popover="true"
                          className="relative inline-flex items-center gap-1.5 whitespace-nowrap"
                          onMouseEnter={() => setHoveredPopoverId(session.id)}
                          onMouseLeave={() =>
                            setHoveredPopoverId((prev) => (prev === session.id ? null : prev))
                          }
                        >
                          <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums">
                            {primaryIp}
                            {extraConnections > 0 && (
                              <span className="ml-1.5 text-[#666666]">
                                +{extraConnections}
                              </span>
                            )}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setPinnedPopoverId((prev) =>
                                prev === session.id ? null : session.id
                              )
                            }
                            aria-label={`View connected sessions for ${session.documentKey}`}
                            aria-expanded={isPopoverOpen}
                            className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
                              isPopoverOpen
                                ? 'text-[#FF6F3D]'
                                : 'text-[#666666] hover:text-[#FF6F3D]'
                            }`}
                          >
                            <Info className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                          </button>

                          {isPopoverOpen && (
                            <div
                              role="dialog"
                              aria-label="Connected sessions"
                              className={`absolute left-0 z-40 w-[330px] bg-white border border-[#CCCCCC] rounded-[6px] shadow-[0px_7px_25px_rgba(85,85,85,0.15)] p-3 whitespace-normal ${
                                openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#EFEFEF]">
                                <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#444444]">
                                  Connected Sessions ({session.users.length})
                                </span>
                                {pinnedPopoverId === session.id && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPinnedPopoverId(null);
                                      setHoveredPopoverId(null);
                                    }}
                                    aria-label="Close sessions popover"
                                    className="p-0.5 rounded-[4px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5]"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                                {session.users.map((u) => (
                                  <div
                                    key={u.id}
                                    className="flex items-center justify-between gap-2.5 text-[13px] py-1 border-b border-[#F5F5F5] last:border-b-0 last:pb-0"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="font-semibold text-[#333333] truncate">
                                          {u.name}
                                        </span>
                                        <span className="font-mono font-normal text-[12px] text-[#666666] truncate">
                                          / {u.id}
                                        </span>
                                      </div>
                                      <div className="font-mono font-normal text-[12px] text-[#555555] tabular-nums mt-0.5">
                                        {u.ip}
                                      </div>
                                    </div>
                                    <DsBadge
                                      variant={u.role === 'Editor' ? 'positive' : 'neutral'}
                                      className="text-[12px] px-2 py-0.5"
                                    >
                                      Mode: {u.role === 'Editor' ? 'Edit' : 'View'}
                                    </DsBadge>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Col 3: Mode */}
                      <td className="py-3 px-4">
                        <ModePill mode={session.mode} />
                      </td>

                      {/* Col 4: Connections */}
                      <td className="py-3 px-4 text-right">
                        <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums">
                          {session.users.length}
                        </span>
                      </td>

                      {/* Col 5: Session Duration */}
                      <td className="py-3 pl-4 pr-6 text-right">
                        <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums whitespace-nowrap">
                          {formatDuration(session.durationSeconds)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="py-12 px-6 text-center bg-[#FAFAFA]/60 dark:bg-[#323440]">
            <div className="w-10 h-10 rounded-[10px] bg-white border border-[#E5E7EB] flex items-center justify-center mx-auto mb-3">
              <Users className="w-5 h-5 text-[#9CA3AF]" strokeWidth={1.8} />
            </div>
            <h3 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              {hasActiveFilters
                ? 'No active connections match your filter'
                : 'No active connections'}
            </h3>
            <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666] max-w-[380px] mx-auto">
              {hasActiveFilters
                ? 'Try adjusting your document.key, IP, or user search query or switching the session mode filter.'
                : 'There are currently no open document editing or viewing sessions on this DocServer.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* Card Footer: Pagination & Combined Summary */}
        <div className="px-4 md:px-6 py-3.5 bg-[#FAFAFA] dark:bg-[#323440] border-t border-[#E5E7EB] dark:border-[#585A6D] rounded-b-[12px] flex flex-wrap items-center justify-between gap-3">
          <div className="text-[14px] font-normal leading-[1.5] text-[#666666] dark:text-[#A6A8B8] tabular-nums">
            {filteredSessions.length === 0 ? (
              <span>Showing 0 active documents &middot; 0 users</span>
            ) : (
              <span>
                Showing{' '}
                <span className="font-mono font-normal text-[#333333] dark:text-[#F4F4F6]">
                  {rangeStart}–{rangeEnd}
                </span>{' '}
                of{' '}
                <span className="font-mono font-normal text-[#333333] dark:text-[#F4F4F6]">
                  {filteredSessions.length}
                </span>{' '}
                active documents &middot;{' '}
                <span className="font-mono font-normal text-[#333333] dark:text-[#F4F4F6]">
                  {filteredUsersCount}
                </span>{' '}
                {filteredUsersCount === 1 ? 'user' : 'users'}
              </span>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-white border border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                const isCurrent = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex items-center justify-center min-w-[32px] h-8 px-2 rounded-[6px] font-mono text-[12.5px] font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#FF6F3D] text-white border border-[#FF6F3D]'
                        : 'bg-white border border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-white border border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
      )}
    </div>
  );
}
