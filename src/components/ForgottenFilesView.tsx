import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  Download,
  Eye,
  FolderCheck,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  DS_DANGER_OUTLINE_CLASS,
  DsBadge,
  DsBadgeVariant,
  DsCheckbox,
  DsFileIcon,
  DsSelect,
  dsInputClass,
} from './ds/DesignSystem';

interface ForgottenFilesViewProps {
  onNotify: (message: string) => void;
}

type FileFormat = 'DOCX' | 'XLSX' | 'PPTX' | 'PDF' | 'FILE';

interface ForgottenFileRecord {
  id: string;
  key: string;
  displayName: string;
  format: FileFormat;
  size: string;
  created: string;
  pagesOrSheets: string;
  previewSummary: string[];
}

const INITIAL_FILES: ForgottenFileRecord[] = [
  {
    id: 'ff-1',
    key: '18.211.114.105Contributor_license_agreement.docx1793345435681',
    displayName: 'Contributor_license_agreement.docx',
    format: 'DOCX',
    size: '184 KB',
    created: '25/12/2026 09:41',
    pagesOrSheets: '4 pages',
    previewSummary: [
      'ONLYOFFICE Enterprise Contributor License Agreement (v2.4)',
      'Section 1. Definitions & Grant of Copyright License',
      'Last autosaved revision recovered from CoAuthoring cache prior to callback timeout.',
    ],
  },
  {
    id: 'ff-2',
    key: '18.211.114.105blank-1795499304143.pptx1795499303972',
    displayName: 'blank-1795499304143.pptx',
    format: 'PPTX',
    size: '62 KB',
    created: '25/12/2026 09:18',
    pagesOrSheets: '6 slides',
    previewSummary: [
      'Product Roadmap — Quarterly Review Deck',
      'Slide 1: Executive Summary & Release Milestones',
      'Slide 2–6: Infrastructure Scaling & Kubernetes Cluster Architecture',
    ],
  },
  {
    id: 'ff-3',
    key: '18.211.114.105blank-1795502976509.xlsx1795502976111',
    displayName: 'blank-1795502976509.xlsx',
    format: 'XLSX',
    size: '45 KB',
    created: '24/12/2026 17:05',
    pagesOrSheets: '3 sheets',
    previewSummary: [
      'Sheet1: Regional Licensing Forecast (248 rows)',
      'Sheet2: Renewal Schedule & Seat Utilization',
      'Sheet3: Summary Pivot Totals',
    ],
  },
  {
    id: 'ff-4',
    key: 'Khirz6zTPdfd7_Q4_Report',
    displayName: 'Q4_Report.pdf',
    format: 'PDF',
    size: '2.3 MB',
    created: '24/12/2026 14:22',
    pagesOrSheets: '18 pages',
    previewSummary: [
      'Q4 Operational Performance & Compliance Report',
      'Annotated PDF form fields preserved from collaborative review session.',
      'Digital signature verification status: Pending final storage commit.',
    ],
  },
  {
    id: 'ff-5',
    key: '18.211.114.105blank-1795499419599.pptx1795499419335',
    displayName: 'blank-1795499419599.pptx',
    format: 'PPTX',
    size: '58 KB',
    created: '23/12/2026 11:30',
    pagesOrSheets: '5 slides',
    previewSummary: [
      'Customer Onboarding Walkthrough Slides',
      'Includes updated WOPI and JWT integration diagrams.',
    ],
  },
  {
    id: 'ff-6',
    key: '9f8e7d6c5b4a_contract_v2',
    displayName: 'contract_v2.docx',
    format: 'DOCX',
    size: '412 KB',
    created: '22/12/2026 16:48',
    pagesOrSheets: '11 pages',
    previewSummary: [
      'Master Services Agreement — Enterprise Tier (Rev 2)',
      'Track Changes active: 14 pending redlines from legal review.',
    ],
  },
  {
    id: 'ff-7',
    key: 'a1b2c3d4e5f6_unknown_blob',
    displayName: 'a1b2c3d4e5f6_unknown_blob',
    format: 'FILE',
    size: '128 KB',
    created: '21/12/2026 08:15',
    pagesOrSheets: 'Binary container',
    previewSummary: [
      'Unrecognized document container recovered from temporary conversion storage.',
      'Download the raw archive to inspect contents locally.',
    ],
  },
  {
    id: 'ff-8',
    key: '18.211.114.105Annual_Budget_2027.xlsx1795412098442',
    displayName: 'Annual_Budget_2027.xlsx',
    format: 'XLSX',
    size: '1.4 MB',
    created: '20/12/2026 15:09',
    pagesOrSheets: '7 sheets',
    previewSummary: [
      'FY 2027 Department Budget & Headcount Model',
      'Formulas recalculated cleanly prior to storage callback failure.',
    ],
  },
  {
    id: 'ff-9',
    key: '7c2b91e4f0a8_board_summary_final',
    displayName: 'board_summary_final.pdf',
    format: 'PDF',
    size: '892 KB',
    created: '19/12/2026 10:27',
    pagesOrSheets: '9 pages',
    previewSummary: [
      'Board of Directors Annual Summary — Confidential',
      'Embedded comments and highlights retained in temporary storage.',
    ],
  },
];

const PAGE_SIZE = 7;

const FORMAT_BADGE_VARIANT: Record<FileFormat, DsBadgeVariant> = {
  DOCX: 'neutral',
  XLSX: 'positive',
  PPTX: 'important',
  PDF: 'negative',
  FILE: 'neutral',
};

type SortField = 'size' | 'created';
type SortDirection = 'asc' | 'desc';

function parseSizeToBytes(sizeStr: string): number {
  const match = sizeStr.trim().match(/^([\d.]+)\s*(B|KB|MB|GB)$/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  if (unit === 'GB') return val * 1024 * 1024 * 1024;
  if (unit === 'MB') return val * 1024 * 1024;
  if (unit === 'KB') return val * 1024;
  return val;
}

function parseCreatedTimestamp(createdStr: string): number {
  // Format: DD/MM/YYYY HH:mm
  const match = createdStr.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})$/);
  if (!match) return 0;
  const [, dd, mm, yyyy, hh, min] = match;
  return new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    Number(hh),
    Number(min)
  ).getTime();
}

export function ForgottenFilesView({ onNotify }: ForgottenFilesViewProps) {
  const [files, setFiles] = useState<ForgottenFileRecord[]>(INITIAL_FILES);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'ALL' | FileFormat>('ALL');
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<ForgottenFileRecord | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<ForgottenFileRecord[] | null>(null);

  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleToggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'created' ? 'desc' : 'asc');
    }
    setCurrentPage(1);
  };

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = files.filter((file) => {
      if (formatFilter !== 'ALL' && file.format !== formatFilter) return false;
      if (q) {
        const matchesKey = file.key.toLowerCase().includes(q);
        const matchesName = file.displayName.toLowerCase().includes(q);
        const matchesFormat = file.format.toLowerCase().includes(q);
        if (!matchesKey && !matchesName && !matchesFormat) return false;
      }
      return true;
    });

    if (!sortField) return filtered;

    return [...filtered].sort((a, b) => {
      const diff =
        sortField === 'size'
          ? parseSizeToBytes(a.size) - parseSizeToBytes(b.size)
          : parseCreatedTimestamp(a.created) - parseCreatedTimestamp(b.created);
      return sortDirection === 'asc' ? diff : -diff;
    });
  }, [files, searchQuery, formatFilter, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredFiles.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedFiles = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredFiles.slice(start, start + PAGE_SIZE);
  }, [filteredFiles, safePage]);

  const allOnPageSelected =
    paginatedFiles.length > 0 && paginatedFiles.every((f) => selectedIds.has(f.id));
  const someOnPageSelected =
    paginatedFiles.some((f) => selectedIds.has(f.id)) && !allOnPageSelected;

  const hasActiveFilters = searchQuery.trim().length > 0 || formatFilter !== 'ALL';

  const handleToggleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const file of paginatedFiles) {
        if (checked) {
          next.add(file.id);
        } else {
          next.delete(file.id);
        }
      }
      return next;
    });
  };

  const handleToggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCopyKey = async (file: ForgottenFileRecord) => {
    try {
      await navigator.clipboard.writeText(file.key);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = file.key;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(file.id);
    onNotify('Document key copied to clipboard');
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === file.id ? null : prev));
    }, 1800);
  };

  const handleDownload = (file: ForgottenFileRecord) => {
    onNotify(`Downloading ${file.displayName} (${file.size})`);
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
      onNotify(`Forgotten files list refreshed (${files.length} files stored)`);
    }, 420);
  };

  const handleConfirmDelete = () => {
    if (!deleteTargets || deleteTargets.length === 0) return;
    const idsToRemove = new Set(deleteTargets.map((f) => f.id));
    setFiles((prev) => prev.filter((f) => !idsToRemove.has(f.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of idsToRemove) {
        next.delete(id);
      }
      return next;
    });
    const count = deleteTargets.length;
    setDeleteTargets(null);
    onNotify(
      count === 1
        ? 'Forgotten file permanently deleted from server'
        : `${count} forgotten files permanently deleted from server`
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFormatFilter('ALL');
    setCurrentPage(1);
  };

  const showingStart = filteredFiles.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showingEnd = Math.min(safePage * PAGE_SIZE, filteredFiles.length);

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
            Forgotten Files
          </h1>
          <p className="mt-1.5 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
            Files that failed to save back to storage and are temporarily stored on the server
          </p>
        </div>

        <button
          type="button"
          disabled={isRefreshing}
          onClick={handleRefresh}
          className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] disabled:opacity-65 text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
        >
          <RefreshCw
            className={`w-4 h-4 text-[#666666] shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
            strokeWidth={1.9}
          />
          <span>Refresh</span>
        </button>
      </header>

      {/* Main Card — Toolbar + Table + Pagination */}
      <section
        aria-label="Forgotten files management"
        className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-none"
      >
        {/* Card Toolbar */}
        <div className="px-4 py-4 md:px-6 md:py-5 border-b border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Left: Search + Format Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0 sm:min-w-[280px] sm:max-w-[400px]">
              <Search
                className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by key or file name"
                aria-label="Search by key or file name"
                className={`${dsInputClass({ compact: true })} pl-9 pr-3 truncate`}
              />
            </div>

            <div className="sm:w-[205px] shrink-0">
              <DsSelect<'ALL' | FileFormat>
                compact
                ariaLabel="Filter by file format"
                value={formatFilter}
                onChange={(val) => {
                  setFormatFilter(val);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'All Formats' },
                  { value: 'DOCX', label: 'Documents (.docx)' },
                  { value: 'XLSX', label: 'Spreadsheets (.xlsx)' },
                  { value: 'PPTX', label: 'Presentations (.pptx)' },
                  { value: 'PDF', label: 'PDF (.pdf)' },
                ]}
              />
            </div>
          </div>

          {/* Right (Desktop): Contextual Bulk Actions or File Total Counter */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {selectedIds.size > 0 ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[14px] font-normal leading-[1.5] text-[#333333] tabular-nums">
                  {selectedIds.size} selected
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const targets = files.filter((f) => selectedIds.has(f.id));
                    setDeleteTargets(targets);
                  }}
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[6px] text-[13px] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>Delete Selected ({selectedIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-[14px] font-normal leading-[1.5] text-[#666666] hover:text-[#333333] transition-colors px-1"
                >
                  Clear
                </button>
              </div>
            ) : (
              <span className="text-[14px] font-normal leading-[1.5] text-[#666666] tabular-nums whitespace-nowrap">
                {files.length} {files.length === 1 ? 'file' : 'files'} total
              </span>
            )}
          </div>
        </div>

        {/* Table Body or Empty State */}
        {filteredFiles.length > 0 ? (
          <>
            {/* Mobile (< 768px) Compact Selection Bar + 2-Row Stacked List */}
            <div className="md:hidden">
              <div className="px-4 py-2.5 bg-[#FAFAFA] border-b border-[#E2E2E2] flex items-center justify-between gap-2">
                <DsCheckbox
                  checked={allOnPageSelected}
                  indeterminate={someOnPageSelected}
                  onChange={handleToggleSelectAll}
                  ariaLabel="Select all files on this page"
                >
                  <span className="text-[13px] font-semibold text-[#333333] leading-none">
                    Select all
                  </span>
                </DsCheckbox>

                {selectedIds.size > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const targets = files.filter((f) => selectedIds.has(f.id));
                      setDeleteTargets(targets);
                    }}
                    className={`inline-flex items-center justify-center gap-2.5 h-[44px] w-[156px] pt-[5.25px] pb-1.5 px-[12px] rounded-[6px] text-[12px] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span className="font-bold">Delete Selected ({selectedIds.size})</span>
                  </button>
                ) : (
                  <span className="text-[13px] font-normal text-[#666666] tabular-nums whitespace-nowrap shrink-0">
                    {files.length} {files.length === 1 ? 'file' : 'files'} total
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#EFEFEF] dark:divide-[#585A6D]">
                {paginatedFiles.map((file) => {
                  const isSelected = selectedIds.has(file.id);
                  const isCopied = copiedId === file.id;

                  return (
                    <div
                      key={file.id}
                      className={`px-4 py-3 transition-colors ${
                        isSelected
                          ? 'bg-[#F9FEEF]/70 dark:bg-[#494B5B]'
                          : 'bg-white dark:bg-[#3A3C49]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Left: 24x24 Checkbox + 24x24 File Type Icon */}
                        <div className="flex items-center gap-2.5 shrink-0">
                          <DsCheckbox
                            checked={isSelected}
                            onChange={() => handleToggleRow(file.id)}
                            ariaLabel={`Select ${file.key}`}
                          />
                          <DsFileIcon
                            format={file.format === 'FILE' ? 'OTHER' : file.format}
                          />
                        </div>

                        {/* Right: Strictly left-aligned column */}
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          {/* Line 1: Full-width truncated document.key */}
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            title={file.key}
                            aria-label={`Preview ${file.displayName}`}
                            className="block w-full min-w-0 text-left font-mono font-semibold text-[15px] leading-[24px] text-[#333333] hover:text-[#FF6F3D] transition-colors truncate cursor-pointer focus:outline-none focus-visible:underline"
                          >
                            {file.key}
                          </button>

                          {/* Line 2 (Unselected): Metadata strictly aligned under document.key */}
                          {!isSelected && (
                            <div className="font-mono font-normal text-[13px] leading-[1.4] text-[#666666] tabular-nums truncate">
                              {file.size} · {file.created}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected Row Actions: 3 equal-width full-width text buttons */}
                      {isSelected && (
                        <div className="grid grid-cols-3 gap-2 w-full mt-2.5">
                          <button
                            type="button"
                            onClick={() => handleCopyKey(file)}
                            aria-label={`Copy full document key ${file.key}`}
                            className={`h-11 rounded-[6px] bg-white border text-[13px] font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
                              isCopied
                                ? 'border-[#228047] text-[#228047] bg-[#F9FEEF]'
                                : 'border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                            }`}
                          >
                            {isCopied ? 'Copied' : 'Copy'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownload(file)}
                            aria-label={`Download ${file.displayName}`}
                            className="h-11 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[13px] font-semibold text-[#333333] inline-flex items-center justify-center whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                          >
                            Download
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTargets([file])}
                            aria-label={`Delete ${file.displayName}`}
                            className={`h-11 rounded-[6px] text-[13px] inline-flex items-center justify-center whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop (>= 768px) 5-Column Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[740px] table-fixed">
                <thead>
                  <tr className="bg-[#FAFAFA] border-b border-[#E2E2E2] text-[12px] font-semibold uppercase tracking-[0.03em] text-[#444444]">
                    <th className="py-3 pl-6 pr-2 w-[56px]">
                      <DsCheckbox
                        checked={allOnPageSelected}
                        indeterminate={someOnPageSelected}
                        onChange={handleToggleSelectAll}
                        ariaLabel="Select all files on this page"
                      />
                    </th>
                    <th className="py-3 px-3">Document Key</th>
                    <th
                      className="py-3 px-3 w-[112px]"
                      aria-sort={
                        sortField === 'size'
                          ? sortDirection === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleSort('size')}
                        className={`inline-flex items-center gap-1 uppercase tracking-[0.03em] transition-colors cursor-pointer focus:outline-none focus-visible:text-[#FF6F3D] ${
                          sortField === 'size'
                            ? 'text-[#FF6F3D]'
                            : 'text-[#444444] hover:text-[#FF6F3D]'
                        }`}
                      >
                        <span>Size</span>
                        {sortField === 'size' ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 text-[#AAAAAA]" strokeWidth={1.9} />
                        )}
                      </button>
                    </th>
                    <th
                      className="py-3 px-3 w-[176px]"
                      aria-sort={
                        sortField === 'created'
                          ? sortDirection === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleSort('created')}
                        className={`inline-flex items-center gap-1 uppercase tracking-[0.03em] transition-colors cursor-pointer focus:outline-none focus-visible:text-[#FF6F3D] ${
                          sortField === 'created'
                            ? 'text-[#FF6F3D]'
                            : 'text-[#444444] hover:text-[#FF6F3D]'
                        }`}
                      >
                        <span>Created</span>
                        {sortField === 'created' ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 text-[#AAAAAA]" strokeWidth={1.9} />
                        )}
                      </button>
                    </th>
                    <th className="py-3 pl-3 pr-6 w-[136px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEF] dark:divide-[#585A6D]">
                  {paginatedFiles.map((file) => {
                    const isSelected = selectedIds.has(file.id);
                    const isCopied = copiedId === file.id;

                    return (
                      <tr
                        key={file.id}
                        className={`group/row transition-colors ${
                          isSelected
                            ? 'bg-[#F9FEEF]/70 dark:bg-[#494B5B]'
                            : 'bg-white dark:bg-[#3A3C49] hover:bg-[#F5F5F5] dark:hover:bg-[#494B5B]'
                        }`}
                      >
                        <td className="py-3.5 pl-6 pr-2 align-middle">
                          <DsCheckbox
                            checked={isSelected}
                            onChange={() => handleToggleRow(file.id)}
                            ariaLabel={`Select ${file.key}`}
                          />
                        </td>

                        {/* Document Key Column (Icon + Key + Inline Copy Button) */}
                        <td className="py-3.5 px-3 align-middle">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <DsFileIcon format={file.format === 'FILE' ? 'OTHER' : file.format} />

                            <div className="flex items-center gap-2 min-w-0">
                              <div className="relative group/key min-w-0">
                                <code className="block font-mono font-normal text-[14px] leading-[1.4] text-[#333333] truncate">
                                  {file.key}
                                </code>
                                {/* Clean Dark Hover Tooltip with Full Key */}
                                <div
                                  role="tooltip"
                                  className="pointer-events-none opacity-0 group-hover/key:opacity-100 transition-opacity duration-150 absolute left-0 bottom-full mb-2 z-30 max-w-[460px] break-all px-2.5 py-1.5 rounded-[6px] bg-[#1A1A1A] text-white font-mono font-normal text-[13px] leading-[1.3]"
                                >
                                  {file.key}
                                </div>
                              </div>

                              {/* Inline Copy Key Button immediately after key text */}
                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleCopyKey(file)}
                                  aria-label={`Copy document key ${file.key}`}
                                  title={isCopied ? 'Copied!' : 'Copy document key'}
                                  className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] text-[#666666] hover:text-[#FF6F3D] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                                >
                                  {isCopied ? (
                                    <Check className="w-3.5 h-3.5 text-[#228047]" strokeWidth={2.3} />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                                  )}
                                </button>
                                {isCopied && (
                                  <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-[4px] bg-[#1A1A1A] text-white text-[11px] font-medium whitespace-nowrap z-30">
                                    Copied!
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Size */}
                        <td className="py-3.5 px-3 align-middle">
                          <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums whitespace-nowrap">
                            {file.size}
                          </span>
                        </td>

                        {/* Created */}
                        <td className="py-3.5 px-3 align-middle">
                          <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums whitespace-nowrap">
                            {file.created}
                          </span>
                        </td>

                        {/* Actions: Preview, Download, Delete */}
                        <td className="py-3.5 pl-3 pr-6 align-middle">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewFile(file)}
                              title="Read-only preview"
                              aria-label={`Preview ${file.displayName}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#444444] hover:text-[#333333] hover:bg-[#EBEBEB] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                            >
                              <Eye className="w-4 h-4" strokeWidth={1.8} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownload(file)}
                              title="Download file"
                              aria-label={`Download ${file.displayName}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#444444] hover:text-[#333333] hover:bg-[#EBEBEB] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                            >
                              <Download className="w-4 h-4" strokeWidth={1.8} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTargets([file])}
                              title="Delete permanently"
                              aria-label={`Delete ${file.displayName}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#444444] hover:text-[#CB0000] hover:bg-[#F9D9DB] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CB0000]"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3.5 md:px-6 md:py-4 bg-[#FAFAFA] dark:bg-[#323440] border-t border-[#E5E7EB] dark:border-[#585A6D] rounded-b-[12px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-[13px] text-[#666666] dark:text-[#A6A8B8] tabular-nums">
                Showing{' '}
                <span className="font-mono text-[#333333] dark:text-[#F4F4F6]">
                  {showingStart}–{showingEnd}
                </span>{' '}
                of{' '}
                <span className="font-mono text-[#333333] dark:text-[#F4F4F6]">
                  {filteredFiles.length}
                </span>{' '}
                {filteredFiles.length === 1 ? 'file' : 'files'}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] disabled:opacity-45 disabled:cursor-not-allowed text-[13px] font-medium text-[#333333] transition-colors"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                  const isCurrent = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`min-w-[34px] px-2.5 py-1.5 rounded-[6px] border text-[13px] font-medium tabular-nums transition-colors ${
                        isCurrent
                          ? 'bg-[#FF6F3D] border-[#FF6F3D] text-white'
                          : 'bg-white border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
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
                  className="px-3 py-1.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] disabled:opacity-45 disabled:cursor-not-allowed text-[13px] font-medium text-[#333333] transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="px-6 py-16 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-[10px] bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center text-[#666666] mb-4">
              <FolderCheck className="w-6 h-6" strokeWidth={1.7} />
            </div>

            {files.length === 0 ? (
              <>
                <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                  No forgotten files
                </h2>
                <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666] max-w-[380px]">
                  All documents have been successfully saved back to storage.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                  No forgotten files
                </h2>
                <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666] max-w-[380px]">
                  No files match your current search or filter.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] whitespace-nowrap transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* Read-Only Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[600px] p-4 md:p-6 shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="flex items-start gap-3 min-w-0">
                <DsFileIcon
                  format={previewFile.format === 'FILE' ? 'OTHER' : previewFile.format}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      id="preview-modal-title"
                      className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
                    >
                      Read-Only Document Preview
                    </h3>
                    <DsBadge variant={FORMAT_BADGE_VARIANT[previewFile.format]}>
                      {previewFile.format}
                    </DsBadge>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 min-w-0">
                    <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] break-all">
                      {previewFile.key}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(previewFile)}
                      aria-label="Copy document key"
                      className="p-1 rounded-[5px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] shrink-0 transition-colors"
                    >
                      {copiedId === previewFile.id ? (
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Metadata Strip */}
            <div className="py-3.5 border-b border-[#F3F4F6] grid grid-cols-3 gap-4">
              <div>
                <div className="text-[14px] font-normal leading-[1.5] text-[#666666]">Size</div>
                <div className="mt-0.5 font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums">
                  {previewFile.size}
                </div>
              </div>
              <div>
                <div className="text-[14px] font-normal leading-[1.5] text-[#666666]">Created</div>
                <div className="mt-0.5 font-mono font-normal text-[14px] leading-[1.4] text-[#555555] tabular-nums">
                  {previewFile.created}
                </div>
              </div>
              <div>
                <div className="text-[14px] font-normal leading-[1.5] text-[#666666]">Structure</div>
                <div className="mt-0.5 text-[14px] font-normal leading-[1.5] text-[#333333]">
                  {previewFile.pagesOrSheets}
                </div>
              </div>
            </div>

            {/* Read-only Document Preview Surface */}
            <div className="py-5">
              <div className="bg-[#FAFAFA] border border-[#E5E7EB] rounded-[8px] p-5">
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E5E7EB]">
                  <span className="text-[16px] font-bold leading-[1.5] text-[#333333]">
                    {previewFile.displayName}
                  </span>
                  <DsBadge variant="neutral">Read-Only Mode</DsBadge>
                </div>
                <ul className="space-y-2 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  {previewFile.previewSummary.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#9CA3AF] select-none">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 pt-3 border-t border-[#E5E7EB] text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Editing is unavailable because the integrator storage callback is disconnected.
                  Download a local copy to restore or archive this document manually.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDownload(previewFile);
                  setPreviewFile(null);
                }}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium whitespace-nowrap transition-colors"
              >
                <Download className="w-4 h-4" strokeWidth={2} />
                <span>Download File</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargets && deleteTargets.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-files-modal-title"
          onClick={() => setDeleteTargets(null)}
        >
          <div
            className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[460px] p-4 md:p-6 shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[8px] bg-[#F9D9DB] text-[#CB0000] flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <h3
                    id="delete-files-modal-title"
                    className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
                  >
                    {deleteTargets.length === 1
                      ? 'Delete Forgotten File'
                      : `Delete Forgotten Files (${deleteTargets.length})`}
                  </h3>
                  <p className="mt-2 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Permanently deleted unsaved files cannot be recovered. This will permanently
                    remove the selected{' '}
                    {deleteTargets.length === 1 ? 'file' : `${deleteTargets.length} files`} from the
                    server.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTargets(null)}
                aria-label="Close confirmation"
                className="p-1 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Affected File Keys Preview */}
            <div className="mt-4 max-h-[120px] overflow-auto rounded-[8px] bg-[#FAFAFA] border border-[#E5E7EB] px-3 py-2.5 space-y-1.5">
              {deleteTargets.map((item) => (
                <div key={item.id} className="flex items-center gap-2 min-w-0">
                  <DsFileIcon format={item.format === 'FILE' ? 'OTHER' : item.format} />
                  <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] truncate">
                    {item.key}
                  </code>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargets(null)}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[14px] whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
