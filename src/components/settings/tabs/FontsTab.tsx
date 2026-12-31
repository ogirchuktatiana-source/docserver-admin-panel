import React, { useMemo, useState } from 'react';
import { Check, Minus, Search, Trash2 } from 'lucide-react';
import {
  ConfirmModal,
  FileDropZone,
  SettingsCard,
  StatusBadge,
} from '../SettingsShared';
import {
  DS_DANGER_OUTLINE_CLASS,
  DsCheckbox,
  DsSegmentedControl,
  dsInputClass,
} from '../../ds/DesignSystem';

interface TabProps {
  onNotify: (message: string) => void;
  onMarkRestartRequired?: () => void;
}

interface FontRecord {
  id: string;
  name: string;
  source: 'system' | 'custom';
  files: number;
  regular: boolean;
  bold: boolean;
  italic: boolean;
  boldItalic: boolean;
}

const INITIAL_FONTS: FontRecord[] = [
  {
    id: 'custom-1',
    name: 'Brand Sans Corporate',
    source: 'custom',
    files: 2,
    regular: true,
    bold: true,
    italic: false,
    boldItalic: false,
  },
  {
    id: 'custom-2',
    name: 'Inter Enterprise',
    source: 'custom',
    files: 1,
    regular: true,
    bold: false,
    italic: false,
    boldItalic: false,
  },
  {
    id: 'custom-3',
    name: 'Noto Serif Legal',
    source: 'custom',
    files: 1,
    regular: true,
    bold: false,
    italic: true,
    boldItalic: false,
  },
  {
    id: 'custom-4',
    name: 'JetBrains Mono Custom',
    source: 'custom',
    files: 1,
    regular: true,
    bold: false,
    italic: false,
    boldItalic: false,
  },
  {
    id: 'sys-1',
    name: 'Carlito',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-2',
    name: 'DejaVu Sans',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-3',
    name: 'Liberation Sans',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-4',
    name: 'Liberation Serif',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-5',
    name: 'Open Sans',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-6',
    name: 'Roboto',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-7',
    name: 'Times New Roman Metric',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: true,
  },
  {
    id: 'sys-8',
    name: 'Ubuntu',
    source: 'system',
    files: 4,
    regular: true,
    bold: true,
    italic: true,
    boldItalic: false,
  },
];

// Baseline system counts beyond the visible sample rows so total starts at 378 (610 files)
const HIDDEN_SYSTEM_FONTS = 366;
const HIDDEN_SYSTEM_FILES = 573;

function StyleCell({ available }: { available: boolean }) {
  return available ? (
    <span className="inline-flex items-center justify-center text-[#15803D]" aria-label="Available">
      <Check className="w-4 h-4" strokeWidth={2.2} />
    </span>
  ) : (
    <span className="inline-flex items-center justify-center text-[#9CA3AF]" aria-label="Not installed">
      <Minus className="w-4 h-4" strokeWidth={1.8} />
    </span>
  );
}

export function FontsTab({ onNotify, onMarkRestartRequired }: TabProps) {
  const [uploadMode, setUploadMode] = useState<'fonts' | 'themes'>('fonts');
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [fonts, setFonts] = useState<FontRecord[]>(INITIAL_FONTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomOnly, setShowCustomOnly] = useState(false);
  const [markedIds, setMarkedIds] = useState<Set<string>>(new Set());
  const [pendingDeleteFont, setPendingDeleteFont] = useState<FontRecord | null>(null);

  const customFonts = useMemo(() => fonts.filter((f) => f.source === 'custom'), [fonts]);
  const systemFonts = useMemo(() => fonts.filter((f) => f.source === 'system'), [fonts]);

  const customFontCount = customFonts.length;
  const customFileCount = customFonts.reduce((sum, f) => sum + f.files, 0);
  const totalFontCount = HIDDEN_SYSTEM_FONTS + systemFonts.length + customFontCount;
  const totalFileCount =
    HIDDEN_SYSTEM_FILES +
    systemFonts.reduce((sum, f) => sum + f.files, 0) +
    customFileCount;

  const allCustomMarked =
    customFonts.length > 0 && customFonts.every((font) => markedIds.has(font.id));

  const visibleFonts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fonts.filter((font) => {
      if (showCustomOnly && font.source !== 'custom') return false;
      if (q && !font.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [fonts, searchQuery, showCustomOnly]);

  const handleToggleMarkAllCustom = (checked: boolean) => {
    if (checked) {
      setMarkedIds(new Set(customFonts.map((f) => f.id)));
    } else {
      setMarkedIds(new Set());
    }
  };

  const handleGenerate = () => {
    if (uploadMode === 'themes') {
      const count = queuedFiles.length;
      setQueuedFiles([]);
      onNotify(
        count > 0
          ? `Uploaded ${count} custom theme ${count === 1 ? 'package' : 'packages'} and regenerated assets`
          : 'Document Server theme cache regenerated'
      );
      return;
    }

    let deletedCount = 0;
    let addedCount = 0;

    setFonts((prev) => {
      let next = prev;
      if (markedIds.size > 0) {
        deletedCount = markedIds.size;
        next = next.filter((f) => !markedIds.has(f.id));
      }
      if (queuedFiles.length > 0) {
        addedCount = queuedFiles.length;
        const additions: FontRecord[] = queuedFiles.map((file, idx) => ({
          id: `custom-upload-${Date.now()}-${idx}`,
          name: file.name.replace(/\.[^.]+$/, ''),
          source: 'custom',
          files: 1,
          regular: true,
          bold: false,
          italic: false,
          boldItalic: false,
        }));
        next = [...additions, ...next];
      }
      return next;
    });

    setQueuedFiles([]);
    setMarkedIds(new Set());
    onMarkRestartRequired?.();

    if (addedCount > 0 && deletedCount > 0) {
      onNotify(
        `Font cache generated: added ${addedCount}, removed ${deletedCount} custom fonts (restart required)`
      );
    } else if (addedCount > 0) {
      onNotify(
        `Added ${addedCount} custom ${addedCount === 1 ? 'font' : 'fonts'} and generated font cache (restart required)`
      );
    } else if (deletedCount > 0) {
      onNotify(
        `Removed ${deletedCount} marked custom ${deletedCount === 1 ? 'font' : 'fonts'} and regenerated cache`
      );
    } else {
      onNotify('AllFonts.js and font selection caches regenerated successfully');
    }
  };

  const handleConfirmSingleDelete = () => {
    if (!pendingDeleteFont) return;
    const deletedName = pendingDeleteFont.name;
    const deletedId = pendingDeleteFont.id;
    setFonts((prev) => prev.filter((f) => f.id !== deletedId));
    setMarkedIds((prev) => {
      const next = new Set(prev);
      next.delete(deletedId);
      return next;
    });
    setPendingDeleteFont(null);
    onNotify(`Custom font "${deletedName}" removed — click Generate to rebuild cache`);
  };

  return (
    <div className="space-y-6">
      {/* Card 1: Font Management & Upload */}
      <SettingsCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Font Management &amp; Upload
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Upload custom corporate fonts or Office themes and rebuild Document Server caches
            </p>
          </div>

          {/* Fonts | Themes Segmented Control */}
          <DsSegmentedControl<'fonts' | 'themes'>
            compact
            ariaLabel="Asset upload type"
            value={uploadMode}
            onChange={(mode) => {
              setUploadMode(mode);
              setQueuedFiles([]);
            }}
            className="self-start"
            options={[
              { id: 'fonts', label: 'Fonts' },
              { id: 'themes', label: 'Themes' },
            ]}
          />
        </div>

        {/* Summary Progress Cards (Statistics-style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
          {[
            {
              label: 'Total Fonts',
              current: totalFontCount,
              total: totalFileCount,
              ariaLabel: 'Total fonts file ratio',
            },
            {
              label: 'Custom Fonts',
              current: customFontCount,
              total: customFileCount,
              ariaLabel: 'Custom fonts file ratio',
            },
          ].map((metric) => {
            const ratio = metric.total > 0 ? metric.current / metric.total : 0;
            const pct = Math.min(100, Math.max(0, Math.round(ratio * 100)));
            const isNearLimit = ratio >= 0.8;

            return (
              <div
                key={metric.label}
                className="bg-white border border-[#E2E2E2] rounded-[8px] p-4 md:px-6 md:py-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[15px] md:text-[16px] font-bold leading-[1.3] tracking-[-0.02em] text-[#444444]">
                    {metric.label}
                  </span>
                  <span className="text-[16px] md:text-[18px] font-bold leading-[1.3] text-[#333333] tabular-nums whitespace-nowrap">
                    {metric.current} / {metric.total} files
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={metric.ariaLabel}
                  aria-valuenow={metric.current}
                  aria-valuemin={0}
                  aria-valuemax={metric.total}
                  className="w-full h-[8px] bg-[#F5F5F5] ring-1 ring-inset ring-[#E2E2E2] rounded-[12px] overflow-hidden"
                >
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-[8px] rounded-[12px] transition-all duration-300 ${
                      isNearLimit ? 'bg-[#CB0000]' : 'bg-[#007B14]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Unified Drag & Drop Zone */}
        <FileDropZone
          multiple
          accept={
            uploadMode === 'fonts'
              ? '.ttf,.tte,.otf,.otc,.ttc,.woff,.woff2'
              : '.thmx,.xml,.zip'
          }
          promptText={
            uploadMode === 'fonts'
              ? 'Drag and drop font files here, or click to browse'
              : 'Drag and drop Office theme files (.thmx) here, or click to browse'
          }
          helperText={
            uploadMode === 'fonts'
              ? 'Note: Supported formats — TTF, TTE, OTF, OTC, TTC, WOFF, WOFF2. A Document Server restart is required after generating font caches.'
              : 'Note: Upload .thmx theme packages to make custom document color and font themes available in editors. Restart required after generation.'
          }
          selectedFiles={queuedFiles}
          onFilesSelected={setQueuedFiles}
          onClear={() => setQueuedFiles([])}
        />

        <div className="mt-5 flex flex-col md:flex-row md:items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            Generate
          </button>
          {markedIds.size > 0 && (
            <span className="text-[13px] text-[#B91C1C]">
              {markedIds.size} custom {markedIds.size === 1 ? 'font' : 'fonts'} marked for deletion
              on next Generate
            </span>
          )}
        </div>
      </SettingsCard>

      {/* Card 2: Installed Fonts Table */}
      <SettingsCard>
        <div className="mb-4">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Installed Fonts
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Inspect installed font families, available weight variants, and manage custom fonts
          </p>
        </div>

        {/* Filter Toolbar — cleanly aligned with zero overlapping tooltips */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          <div className="relative flex-1 max-w-[340px]">
            <Search
              className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fonts..."
              aria-label="Search installed fonts"
              className={`${dsInputClass({ compact: true })} pl-9`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <DsCheckbox
              id="fonts-show-custom-only"
              checked={showCustomOnly}
              onChange={setShowCustomOnly}
              label="Show custom only"
            />

            <DsCheckbox
              id="fonts-mark-all-custom"
              disabled={customFonts.length === 0}
              checked={allCustomMarked}
              onChange={handleToggleMarkAllCustom}
              label="Mark all custom for deletion"
            />
          </div>
        </div>

        {/* Clean Responsive Table */}
        <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead>
              <tr className="bg-[#FAFAFA] border-b border-[#E2E2E2] text-[12px] font-semibold uppercase tracking-[0.03em] text-[#666666]">
                <th className="py-3 px-4">Font Name</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-3 text-center">Regular</th>
                <th className="py-3 px-3 text-center">Bold</th>
                <th className="py-3 px-3 text-center">Italic</th>
                <th className="py-3 px-3 text-center">Bold &amp; Italic</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF] dark:divide-[#585A6D] text-[14px]">
              {visibleFonts.length > 0 ? (
                visibleFonts.map((font) => {
                  const isMarked = markedIds.has(font.id);
                  return (
                    <tr
                      key={font.id}
                      className={`transition-colors ${
                        isMarked
                          ? 'bg-[#FEF2F2]/60 dark:bg-[#4A1D1D]/70'
                          : 'bg-white dark:bg-[#3A3C49] even:bg-[#F5F5F5]/50 dark:even:bg-[#3A3C49] hover:bg-[#F5F5F5] dark:hover:bg-[#494B5B]'
                      }`}
                    >
                      <td className="py-3 px-4 font-normal text-[#333333]">
                        <span className={isMarked ? 'line-through text-[#991B1B]' : ''}>
                          {font.name}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          variant={font.source === 'custom' ? 'orange' : 'gray'}
                        >
                          {font.source}
                        </StatusBadge>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <StyleCell available={font.regular} />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <StyleCell available={font.bold} />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <StyleCell available={font.italic} />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <StyleCell available={font.boldItalic} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        {font.source === 'custom' ? (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteFont(font)}
                            aria-label={`Delete custom font ${font.name}`}
                            className={`inline-flex items-center gap-2.5 px-2.5 py-1 rounded-[6px] text-[12px] transition-colors ${DS_DANGER_OUTLINE_CLASS}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                            <span>Delete</span>
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#9CA3AF]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 px-4 text-center text-[14px] font-normal leading-[1.5] text-[#666666]"
                  >
                    No installed fonts match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SettingsCard>

      <ConfirmModal
        open={pendingDeleteFont !== null}
        title="Delete custom font?"
        description={
          pendingDeleteFont
            ? `Remove "${pendingDeleteFont.name}" from Document Server custom fonts. Run Generate afterward to update the editor font list.`
            : ''
        }
        confirmLabel="Delete Font"
        confirmVariant="danger"
        onConfirm={handleConfirmSingleDelete}
        onCancel={() => setPendingDeleteFont(null)}
      />
    </div>
  );
}
