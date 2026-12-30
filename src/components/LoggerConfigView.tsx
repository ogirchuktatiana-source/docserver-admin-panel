import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Download,
  Loader2,
} from 'lucide-react';
import {
  DsCallout,
  DsSegmentedControl,
  DsSelect,
  DsTabs,
  dsInputClass,
} from './ds/DesignSystem';

interface LoggerConfigViewProps {
  onNotify: (message: string) => void;
}

type LoggerTabId = 'settings' | 'export';

type LogLevelId = 'ALL' | 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' | 'OFF';

interface LogLevelOption {
  id: LogLevelId;
  description: string;
  verbose?: boolean;
}

const LOG_LEVEL_OPTIONS: LogLevelOption[] = [
  { id: 'ALL', description: 'All log messages', verbose: true },
  { id: 'TRACE', description: 'Trace level messages', verbose: true },
  { id: 'DEBUG', description: 'Debug level messages', verbose: true },
  { id: 'INFO', description: 'Information level messages' },
  { id: 'WARN', description: 'Warning level messages' },
  { id: 'ERROR', description: 'Error level messages' },
  { id: 'FATAL', description: 'Fatal level messages' },
  { id: 'OFF', description: 'No log messages' },
];

type TimePresetId = '1h' | '24h' | '7d' | 'custom';

const TIME_PRESETS: Array<{ id: TimePresetId; label: string }> = [
  { id: '1h', label: 'Last 1 hour' },
  { id: '24h', label: 'Last 24 hours' },
  { id: '7d', label: 'Last 7 days' },
  { id: 'custom', label: 'Custom' },
];

const SERVICE_OPTIONS = [
  'All Services',
  'DocService',
  'Converter',
  'SpellChecker',
  'Admin Panel',
] as const;

const EXPORT_LEVEL_OPTIONS = [
  'All Levels',
  'ERROR & FATAL only',
  'WARN and above',
  'INFO and above',
] as const;

function formatDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function getPresetRange(preset: Exclude<TimePresetId, 'custom'>): { from: string; to: string } {
  const now = new Date();
  const fromDate = new Date(now.getTime());
  if (preset === '1h') {
    fromDate.setHours(fromDate.getHours() - 1);
  } else if (preset === '24h') {
    fromDate.setHours(fromDate.getHours() - 24);
  } else {
    fromDate.setDate(fromDate.getDate() - 7);
  }
  return {
    from: formatDateTimeLocal(fromDate),
    to: formatDateTimeLocal(now),
  };
}

export function LoggerConfigView({ onNotify }: LoggerConfigViewProps) {
  const [activeTab, setActiveTab] = useState<LoggerTabId>('settings');

  // Tab 1: Logger Settings state
  const [savedLevel, setSavedLevel] = useState<LogLevelId>('WARN');
  const [selectedLevel, setSelectedLevel] = useState<LogLevelId>('WARN');

  // Tab 2: Log Export state
  const initialRange = getPresetRange('24h');
  const [timePreset, setTimePreset] = useState<TimePresetId>('24h');
  const [fromDate, setFromDate] = useState<string>(initialRange.from);
  const [toDate, setToDate] = useState<string>(initialRange.to);
  const [documentKey, setDocumentKey] = useState<string>('');
  const [serviceFilter, setServiceFilter] = useState<string>('All Services');
  const [exportLevelFilter, setExportLevelFilter] = useState<string>('All Levels');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const currentLevelOption =
    LOG_LEVEL_OPTIONS.find((opt) => opt.id === selectedLevel) ?? LOG_LEVEL_OPTIONS[4];
  const isVerboseSelected = Boolean(currentLevelOption.verbose);
  const isSettingsDirty = selectedLevel !== savedLevel;

  const handleSaveLoggerSettings = () => {
    setSavedLevel(selectedLevel);
    onNotify(`Logger level updated to ${selectedLevel}`);
  };

  const handleResetLoggerSettings = () => {
    setSelectedLevel(savedLevel);
    onNotify(`Logger level restored to ${savedLevel}`);
  };

  const handleSelectPreset = (preset: TimePresetId) => {
    setTimePreset(preset);
    if (preset !== 'custom') {
      const range = getPresetRange(preset);
      setFromDate(range.from);
      setToDate(range.to);
    }
  };

  const handleResetExportFilters = () => {
    const range = getPresetRange('24h');
    setTimePreset('24h');
    setFromDate(range.from);
    setToDate(range.to);
    setDocumentKey('');
    setServiceFilter('All Services');
    setExportLevelFilter('All Levels');
    onNotify('Log export filters reset to defaults');
  };

  const handleExportLogs = () => {
    if (isExporting) return;
    setIsExporting(true);

    exportTimerRef.current = window.setTimeout(() => {
      setIsExporting(false);
      const safeService = serviceFilter.toLowerCase().replace(/\s+/g, '-');
      const keySuffix = documentKey.trim() ? `-key-${documentKey.trim()}` : '';
      const filename = `docserver-logs-${safeService}${keySuffix}.zip`;
      onNotify(`Export ready: ${filename}`);
    }, 650);
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          Logger Configuration
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure application logging levels and export filtered server logs
        </p>
      </header>

      {/* Tab Navigation Bar */}
      <DsTabs
        ariaLabel="Logger configuration tabs"
        idPrefix="logger"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        tabs={[
          { id: 'settings', label: 'LOGGER SETTINGS' },
          { id: 'export', label: 'LOG EXPORT' },
        ]}
      />

      {/* Tab 1: LOGGER SETTINGS */}
      {activeTab === 'settings' && (
        <div
          role="tabpanel"
          id="logger-panel-settings"
          aria-labelledby="logger-tab-settings"
        >
          <section className="w-full max-w-[540px] bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
            <div className="mb-5">
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                Logger Settings
              </h2>
              <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Select the minimum severity level recorded in DocServer logs.
              </p>
            </div>

            {/* Log Level Select Dropdown */}
            <div className="w-full">
              <label
                htmlFor="logger-level-select"
                className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
              >
                Log Level
              </label>

              <DsSelect<LogLevelId>
                id="logger-level-select"
                ariaLabel="Log Level"
                value={selectedLevel}
                onChange={setSelectedLevel}
                className="w-full"
                options={LOG_LEVEL_OPTIONS.map((opt) => ({
                  value: opt.id,
                  label: `${opt.id} — ${opt.description}`,
                }))}
              />
            </div>

            {/* Contextual Warning Callout when ALL, TRACE, or DEBUG is selected */}
            {isVerboseSelected && (
              <DsCallout variant="warning" title="Warning" className="mt-4">
                Verbose logging (
                <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#EFEFEF] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                  ALL
                </code>
                ,{' '}
                <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#EFEFEF] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                  TRACE
                </code>
                ,{' '}
                <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#EFEFEF] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                  DEBUG
                </code>
                ) can significantly increase disk usage and impact performance in production
                environments.
              </DsCallout>
            )}

            {/* Inline Card Actions (24px top spacing) */}
            <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
              <button
                type="button"
                disabled={!isSettingsDirty}
                onClick={handleSaveLoggerSettings}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                  isSettingsDirty
                    ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                    : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                }`}
              >
                Save Changes
              </button>

              <button
                type="button"
                disabled={!isSettingsDirty}
                onClick={handleResetLoggerSettings}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D1D5DB] ${
                  isSettingsDirty
                    ? 'hover:bg-[#F9FAFB] hover:border-[#9CA3AF] cursor-pointer'
                    : 'opacity-55 cursor-not-allowed'
                }`}
              >
                Reset
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: LOG EXPORT */}
      {activeTab === 'export' && (
        <div
          role="tabpanel"
          id="logger-panel-export"
          aria-labelledby="logger-tab-export"
        >
          <section className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
            <div className="mb-6">
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                Export Server Logs
              </h2>
              <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Filter and download server logs by time range, document key, or service.
              </p>
            </div>

            <div className="space-y-6">
              {/* 1. Time Range */}
              <div>
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2.5">
                  Time Range
                </div>

                {/* Time Range Segmented Control */}
                <div className="mb-4 overflow-x-auto">
                  <DsSegmentedControl<TimePresetId>
                    ariaLabel="Time range presets"
                    value={timePreset}
                    onChange={handleSelectPreset}
                    options={TIME_PRESETS}
                  />
                </div>

                {/* Two-column From / To Date & Time Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="log-export-from"
                      className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                    >
                      From
                    </label>
                    <input
                      id="log-export-from"
                      type="datetime-local"
                      value={fromDate}
                      onChange={(e) => {
                        setFromDate(e.target.value);
                        setTimePreset('custom');
                      }}
                      className={`${dsInputClass({ mono: true })} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="log-export-to"
                      className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                    >
                      To
                    </label>
                    <input
                      id="log-export-to"
                      type="datetime-local"
                      value={toDate}
                      onChange={(e) => {
                        setToDate(e.target.value);
                        setTimePreset('custom');
                      }}
                      className={`${dsInputClass({ mono: true })} tabular-nums`}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Document Key Filter */}
              <div>
                <label
                  htmlFor="log-export-doc-key"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Document Key <span className="font-normal text-[#666666]">(Optional)</span>
                </label>
                <input
                  id="log-export-doc-key"
                  type="text"
                  value={documentKey}
                  onChange={(e) => setDocumentKey(e.target.value)}
                  placeholder="e.g., 1795499304143"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  Filter log entries associated with a specific{' '}
                  <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1 py-0.5 rounded-[4px]">
                    document.key
                  </code>{' '}
                  session.
                </p>
              </div>

              {/* 3. Additional Filters (2-Column Grid) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="log-export-service"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Service
                  </label>
                  <DsSelect
                    id="log-export-service"
                    ariaLabel="Service"
                    value={serviceFilter}
                    onChange={setServiceFilter}
                    options={SERVICE_OPTIONS.map((service) => ({
                      value: service,
                      label: service,
                    }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="log-export-level"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Log Level
                  </label>
                  <DsSelect
                    id="log-export-level"
                    ariaLabel="Log Level"
                    value={exportLevelFilter}
                    onChange={setExportLevelFilter}
                    options={EXPORT_LEVEL_OPTIONS.map((lvl) => ({
                      value: lvl,
                      label: lvl,
                    }))}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Card Actions + Archive Note */}
            <div className="mt-6 pt-5 border-t border-[#F3F4F6] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="grid grid-cols-2 gap-3 w-full md:w-auto md:flex md:items-center md:gap-3">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleExportLogs}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] disabled:opacity-70 text-white text-[14px] font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span>Export Logs</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleResetExportFilters}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] disabled:opacity-55 text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D1D5DB]"
                >
                  Reset Filters
                </button>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                <Archive className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span>
                  Logs are exported as a compressed{' '}
                  <code className="font-mono font-normal text-[14px] leading-[1.2] text-[#333333]">
                    .zip
                  </code>{' '}
                  archive.
                </span>
              </span>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
