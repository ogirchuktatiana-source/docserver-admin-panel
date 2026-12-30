import React, { useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Italic,
  List,
  Minus,
  Plug,
  Plus,
  Printer,
  Redo2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Underline,
  Undo2,
  X,
} from 'lucide-react';
import {
  DEFAULT_CUSTOM_DOCSERVER_URL,
  DEFAULT_SAMPLE_DOCX_URL,
  DocServerSource,
  DocsDocumentType,
  getAutoDetectedServerUrl,
} from './OnlyOfficeDocEditor';
import {
  DsBadge,
  DsCheckbox,
  DsFileIcon,
  DsSegmentedControl,
  dsInputClass,
} from './ds/DesignSystem';

interface ExamplesViewProps {
  onNotify: (message: string) => void;
}

type EditorTabId = 'document' | 'spreadsheet' | 'presentation' | 'pdf';
type EditorMode = 'edit' | 'view';

interface EditorTabMeta {
  id: EditorTabId;
  label: string;
  documentType: DocsDocumentType;
  fileType: 'docx' | 'xlsx' | 'pptx' | 'pdf';
  iconFormat: 'DOCX' | 'XLSX' | 'PPTX' | 'PDF';
  sampleLabel: string;
  defaultSampleUrl: string;
  fileName: string;
  headerBg: string;
  ribbonTabs: string[];
}

const EDITOR_TABS: EditorTabMeta[] = [
  {
    id: 'document',
    label: 'DOCUMENT',
    documentType: 'word',
    fileType: 'docx',
    iconFormat: 'DOCX',
    sampleLabel: 'Sample DOCX URL',
    defaultSampleUrl: DEFAULT_SAMPLE_DOCX_URL,
    fileName: 'sample.docx',
    headerBg: '#446995',
    ribbonTabs: ['File', 'Home', 'Insert', 'Layout', 'References', 'Collaboration'],
  },
  {
    id: 'spreadsheet',
    label: 'SPREADSHEET',
    documentType: 'cell',
    fileType: 'xlsx',
    iconFormat: 'XLSX',
    sampleLabel: 'Sample XLSX URL',
    defaultSampleUrl: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.xlsx',
    fileName: 'sample.xlsx',
    headerBg: '#3D7A56',
    ribbonTabs: ['File', 'Home', 'Insert', 'Layout', 'Formula', 'Data', 'Collaboration'],
  },
  {
    id: 'presentation',
    label: 'PRESENTATION',
    documentType: 'slide',
    fileType: 'pptx',
    iconFormat: 'PPTX',
    sampleLabel: 'Sample PPTX URL',
    defaultSampleUrl: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.pptx',
    fileName: 'sample.pptx',
    headerBg: '#C4532E',
    ribbonTabs: ['File', 'Home', 'Insert', 'Transitions', 'Animation', 'Collaboration'],
  },
  {
    id: 'pdf',
    label: 'PDF',
    documentType: 'pdf',
    fileType: 'pdf',
    iconFormat: 'PDF',
    sampleLabel: 'Sample PDF URL',
    defaultSampleUrl: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.pdf',
    fileName: 'sample.pdf',
    headerBg: '#B93838',
    ribbonTabs: ['File', 'Home', 'Comment', 'Forms', 'View'],
  },
];

interface SheetRow {
  region: string;
  seats: number;
  unitPrice: number;
  category: string;
  status: 'Active' | 'Pending';
}

const INITIAL_SHEET_ROWS: SheetRow[] = [
  { region: 'EMEA Enterprise Cluster', seats: 450, unitPrice: 18, category: 'Production', status: 'Active' },
  { region: 'North America Primary', seats: 320, unitPrice: 18, category: 'Production', status: 'Active' },
  { region: 'APAC Regional Node', seats: 180, unitPrice: 16, category: 'Production', status: 'Active' },
  { region: 'LATAM Staging Pool', seats: 50, unitPrice: 16, category: 'Staging', status: 'Pending' },
  { region: 'DACH Dedicated Tenant', seats: 120, unitPrice: 20, category: 'Production', status: 'Active' },
];

const INITIAL_SLIDES = [
  {
    id: 1,
    tag: 'ONLYOFFICE DOCS 10.0',
    title: 'Enterprise Document Collaboration',
    subtitle: 'Browser-native editing for Document, Spreadsheet, Presentation, and PDF workflows',
    points: [
      'Zero client plugins required — runs seamlessly in modern desktop and mobile browsers',
      'Full OpenXML compatibility with real-time collaborative co-editing and version history',
      'Kubernetes-ready microservices architecture with centralized Admin Panel governance',
    ],
  },
  {
    id: 2,
    tag: 'SYSTEM ARCHITECTURE',
    title: 'Core DocServer Services',
    subtitle: 'Modular backend engineered for predictable low-latency document sessions',
    points: [
      'DocService and Converter engines for real-time rendering and high-fidelity export',
      'PostgreSQL metadata store, RabbitMQ worker queues, and Redis lock management',
      'Native JWT request signing, WOPI storage discovery, and granular IP filtering',
    ],
  },
  {
    id: 3,
    tag: 'SECURITY & GOVERNANCE',
    title: 'Enterprise Administration',
    subtitle: 'Unified operational visibility via the ONLYOFFICE DocServer Admin Panel',
    points: [
      'Real-time health checks, latency monitoring, and active connection inspection',
      'Automated Let’s Encrypt TLS certificates, PDF digital signing, and custom font caches',
      'Configurable outbound request filtering and automated forgotten-file recovery',
    ],
  },
];

const INITIAL_DOC_CONTENT = {
  heading: 'ONLYOFFICE Document Server — Integration Specification',
  subtitle: 'Prepared by Infrastructure Operations · Revision 10.0.2',
  body: 'This sample document demonstrates real-time browser editing, typography fidelity, and OpenXML layout accuracy inside the ONLYOFFICE Document Editor. Administrators can switch between Edit and View modes from the toolbar above to verify read-only rendering and formatting controls before rolling out to end users.',
};

const INITIAL_PDF_FORM = {
  organization: 'Acme Global Holdings Ltd.',
  contactEmail: 'infra-ops@acmeglobal.example',
  deploymentType: 'Cluster (Kubernetes)',
  seatsRequested: '1000',
  includeWopi: true,
  includeAiProxy: true,
};

export function ExamplesView({ onNotify }: ExamplesViewProps) {
  const autoDetectedUrl = useMemo(() => getAutoDetectedServerUrl(), []);

  // Core editor navigation & mode state
  const [activeTab, setActiveTab] = useState<EditorTabId>('document');
  const [mode, setMode] = useState<EditorMode>('edit');
  const [zoom, setZoom] = useState<number>(100);
  const [expandedOpen, setExpandedOpen] = useState(false);

  // Connection Settings modal state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [serverSource, setServerSource] = useState<DocServerSource>('this-server');
  const [customDocServerUrl, setCustomDocServerUrl] = useState<string>(
    DEFAULT_CUSTOM_DOCSERVER_URL
  );
  const [jwtSecret, setJwtSecret] = useState<string>('');
  const [sampleUrls, setSampleUrls] = useState<Record<EditorTabId, string>>({
    document: DEFAULT_SAMPLE_DOCX_URL,
    spreadsheet: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.xlsx',
    presentation: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.pptx',
    pdf: 'https://d2nlctn12v279m.cloudfront.net/assets/docs/samples/demo.pdf',
  });

  // Draft values inside Connection Settings modal (applied on "Apply & Connect")
  const [draftSource, setDraftSource] = useState<DocServerSource>('this-server');
  const [draftCustomUrl, setDraftCustomUrl] = useState<string>(DEFAULT_CUSTOM_DOCSERVER_URL);
  const [draftSampleUrl, setDraftSampleUrl] = useState<string>(DEFAULT_SAMPLE_DOCX_URL);
  const [draftJwtSecret, setDraftJwtSecret] = useState<string>('');
  const [showJwtSecret, setShowJwtSecret] = useState(false);
  const [justResetUrl, setJustResetUrl] = useState(false);

  // Interactive Document Editor state
  const [docHeading, setDocHeading] = useState(INITIAL_DOC_CONTENT.heading);
  const [docBody, setDocBody] = useState(INITIAL_DOC_CONTENT.body);
  const [docBold, setDocBold] = useState(false);
  const [docItalic, setDocItalic] = useState(false);
  const [docUnderline, setDocUnderline] = useState(false);
  const [docAlign, setDocAlign] = useState<'left' | 'center' | 'right'>('left');

  // Interactive Spreadsheet state
  const [sheetRows, setSheetRows] = useState<SheetRow[]>(INITIAL_SHEET_ROWS);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: string }>({
    row: 2,
    col: 'B',
  });

  // Interactive Presentation state
  const [slides, setSlides] = useState(INITIAL_SLIDES);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Interactive PDF state
  const [activePdfPage, setActivePdfPage] = useState<1 | 2>(1);
  const [pdfForm, setPdfForm] = useState(INITIAL_PDF_FORM);

  // View-mode search toggle
  const [viewerSearchOpen, setViewerSearchOpen] = useState(false);
  const [viewerSearchQuery, setViewerSearchQuery] = useState('');

  const currentTabMeta =
    EDITOR_TABS.find((t) => t.id === activeTab) ?? EDITOR_TABS[0];

  const activeServerUrl =
    serverSource === 'this-server'
      ? autoDetectedUrl
      : customDocServerUrl.trim() || DEFAULT_CUSTOM_DOCSERVER_URL;

  const openSettingsModal = () => {
    setDraftSource(serverSource);
    setDraftCustomUrl(customDocServerUrl);
    setDraftSampleUrl(sampleUrls[activeTab]);
    setDraftJwtSecret(jwtSecret);
    setShowJwtSecret(false);
    setJustResetUrl(false);
    setSettingsOpen(true);
  };

  const handleApplyConnectionSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCustomUrl = draftCustomUrl.trim() || DEFAULT_CUSTOM_DOCSERVER_URL;
    const cleanedSampleUrl = draftSampleUrl.trim() || currentTabMeta.defaultSampleUrl;

    setServerSource(draftSource);
    setCustomDocServerUrl(cleanedCustomUrl);
    setSampleUrls((prev) => ({ ...prev, [activeTab]: cleanedSampleUrl }));
    setJwtSecret(draftJwtSecret);
    setSettingsOpen(false);

    const targetHost = draftSource === 'this-server' ? autoDetectedUrl : cleanedCustomUrl;
    onNotify(
      `Connection settings updated — ${currentTabMeta.fileName} targeting ${targetHost}`
    );
  };

  const handleResetDraftSampleUrl = () => {
    setDraftSampleUrl(currentTabMeta.defaultSampleUrl);
    setJustResetUrl(true);
    window.setTimeout(() => setJustResetUrl(false), 1600);
  };

  const totalSeats = useMemo(
    () => sheetRows.reduce((sum, r) => sum + (Number(r.seats) || 0), 0),
    [sheetRows]
  );

  const totalRevenue = useMemo(
    () =>
      sheetRows.reduce(
        (sum, r) => sum + (Number(r.seats) || 0) * (Number(r.unitPrice) || 0),
        0
      ),
    [sheetRows]
  );

  const activeFormulaText = useMemo(() => {
    const totalRowNum = sheetRows.length + 2;
    if (selectedCell.row === totalRowNum && selectedCell.col === 'B') {
      return `=SUM(B2:B${sheetRows.length + 1})`;
    }
    if (selectedCell.row === totalRowNum && selectedCell.col === 'D') {
      return `=SUM(D2:D${sheetRows.length + 1})`;
    }
    const rowIdx = selectedCell.row - 2;
    const rowData = sheetRows[rowIdx];
    if (!rowData) return '';
    if (selectedCell.col === 'A') return rowData.region;
    if (selectedCell.col === 'B') return String(rowData.seats);
    if (selectedCell.col === 'C') return String(rowData.unitPrice);
    if (selectedCell.col === 'D') return `=B${selectedCell.row}*C${selectedCell.row}`;
    if (selectedCell.col === 'E') return rowData.category;
    if (selectedCell.col === 'F') return rowData.status;
    return '';
  }, [selectedCell, sheetRows]);

  const pageCounterText =
    activeTab === 'document'
      ? 'Page 1 of 1'
      : activeTab === 'spreadsheet'
        ? `Sheet 1 of 1 · ${sheetRows.length} rows`
        : activeTab === 'presentation'
          ? `Slide ${activeSlideIdx + 1} of ${slides.length}`
          : `Page ${activePdfPage} of 2`;

  const renderEditorPreview = (isExpanded = false) => {
    const isEdit = mode === 'edit';

    return (
      <div
        className={`bg-[#F5F5F5] border border-[#E2E2E2] rounded-[8px] overflow-hidden flex flex-col shadow-none ${
          isExpanded
            ? 'h-full w-full'
            : 'min-h-[620px] h-[calc(100vh-235px)] max-h-[840px]'
        }`}
      >
        {/* Editor Top Header Bar */}
        <div
          style={{ backgroundColor: currentTabMeta.headerBg }}
          className="px-4 py-2 text-white flex items-center justify-between gap-4 shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] bg-white/15 text-[11px] font-bold shrink-0">
              O
            </span>
            <span className="text-[13px] font-semibold truncate">
              {currentTabMeta.fileName}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-white/20 text-white font-mono text-[11px] font-normal whitespace-nowrap shrink-0">
              {!isEdit && <Eye className="w-3 h-3 shrink-0" />}
              <span>{isEdit ? 'Preview Mode' : 'View Only'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-[12px] text-white/90 shrink-0">
            <span className="hidden sm:inline font-mono text-[11px] bg-black/15 px-2 py-0.5 rounded-[4px]">
              {currentTabMeta.documentType} · {currentTabMeta.fileType}
            </span>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-semibold">
              AD
            </span>
          </div>
        </div>

        {/* Mode-Reactive Toolbar: Full Formatting Ribbon (EDIT) vs Clean Viewer Bar (VIEW) */}
        {isEdit ? (
          <div className="bg-white border-b border-[#E2E2E2] shrink-0">
            {/* Ribbon Tabs */}
            <div className="px-4 pt-1.5 flex items-center gap-5 border-b border-[#EFEFEF] overflow-x-auto no-scrollbar">
              {currentTabMeta.ribbonTabs.map((rTab, idx) => (
                <span
                  key={rTab}
                  className={`pb-1.5 text-[12px] whitespace-nowrap select-none cursor-default ${
                    idx === 1
                      ? 'font-semibold text-[#333333] border-b-2 border-[#FF6F3D]'
                      : 'text-[#666666]'
                  }`}
                >
                  {rTab}
                </span>
              ))}
            </div>

            {/* Formatting Tools Strip */}
            <div className="px-4 py-2 flex flex-wrap items-center gap-2 text-[#333333] bg-[#FAFAFA]">
              <div className="flex items-center gap-1 pr-2.5 border-r border-[#E2E2E2]">
                <button
                  type="button"
                  onClick={() => onNotify('Undo action applied')}
                  title="Undo"
                  className="p-1.5 rounded-[4px] hover:bg-[#EBEBEB] transition-colors cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('Redo action applied')}
                  title="Redo"
                  className="p-1.5 rounded-[4px] hover:bg-[#EBEBEB] transition-colors cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 pr-2.5 border-r border-[#E2E2E2]">
                <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#D1D5DB] text-[12px] text-[#333333] min-w-[96px]">
                  Open Sans
                </span>
                <span className="px-2 py-1 rounded-[4px] bg-white border border-[#D1D5DB] text-[12px] font-mono text-[#333333]">
                  11
                </span>
              </div>

              <div className="flex items-center gap-1 pr-2.5 border-r border-[#E2E2E2]">
                <button
                  type="button"
                  onClick={() => setDocBold((b) => !b)}
                  title="Bold"
                  aria-pressed={docBold}
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docBold ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDocItalic((i) => !i)}
                  title="Italic"
                  aria-pressed={docItalic}
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docItalic ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDocUnderline((u) => !u)}
                  title="Underline"
                  aria-pressed={docUnderline}
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docUnderline ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1 pr-2.5 border-r border-[#E2E2E2]">
                <button
                  type="button"
                  onClick={() => setDocAlign('left')}
                  title="Align Left"
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docAlign === 'left' ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDocAlign('center')}
                  title="Align Center"
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docAlign === 'center' ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDocAlign('right')}
                  title="Align Right"
                  className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                    docAlign === 'right' ? 'bg-[#E2E2E2] text-[#333333]' : 'hover:bg-[#EBEBEB]'
                  }`}
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('Bulleted list formatting toggled')}
                  title="Bulleted list"
                  className="p-1.5 rounded-[4px] hover:bg-[#EBEBEB] transition-colors cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>

              <span className="text-[12px] text-[#666666] ml-auto hidden sm:inline">
                Interactive Edit Mode
              </span>
            </div>
          </div>
        ) : (
          /* Clean Read-Only Viewer Bar */
          <div className="bg-[#FAFAFA] border-b border-[#E2E2E2] px-4 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <DsBadge variant="neutral">
                <Eye className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                <span>View Only</span>
              </DsBadge>
              <span className="font-mono text-[12px] text-[#666666] tabular-nums">
                {pageCounterText}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {viewerSearchOpen && (
                <div className="relative">
                  <input
                    type="text"
                    value={viewerSearchQuery}
                    onChange={(e) => setViewerSearchQuery(e.target.value)}
                    placeholder="Find in document..."
                    aria-label="Find in document"
                    className="h-[30px] w-[170px] rounded-[4px] bg-white border border-[#D1D5DB] px-2.5 text-[12px] text-[#333333] placeholder:text-[#808080] focus:outline-none focus:border-[#FF6F3D]"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setViewerSearchOpen((prev) => !prev)}
                title="Search document"
                aria-label="Search document"
                className={`inline-flex items-center justify-center w-[30px] h-[30px] rounded-[4px] border transition-colors cursor-pointer ${
                  viewerSearchOpen
                    ? 'bg-[#FFF5F1] border-[#FF6F3D] text-[#FF6F3D]'
                    : 'bg-white border-[#D1D5DB] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5]'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              <div className="inline-flex items-center rounded-[4px] bg-white border border-[#D1D5DB] h-[30px] px-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(75, z - 10))}
                  aria-label="Zoom out"
                  className="p-1 rounded-[3px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono text-[12px] text-[#333333] tabular-nums px-1.5 min-w-[44px] text-center">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(125, z + 10))}
                  aria-label="Zoom in"
                  className="p-1 rounded-[3px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNotify(`Preparing print view for ${currentTabMeta.fileName}`)}
                title="Print"
                className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[4px] bg-white border border-[#D1D5DB] hover:bg-[#F5F5F5] text-[12px] font-medium text-[#333333] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#666666]" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button
                type="button"
                onClick={() => onNotify(`Downloaded ${currentTabMeta.fileName}`)}
                title="Download"
                className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[4px] bg-white border border-[#D1D5DB] hover:bg-[#F5F5F5] text-[12px] font-medium text-[#333333] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#666666]" />
                <span className="hidden sm:inline">Download</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab-Specific Editor Canvas */}
        <div className="flex-1 min-h-0 overflow-auto bg-[#EFEFEF]">
          {/* 1. DOCUMENT — Centered White A4 Page on #EFEFEF Canvas */}
          {activeTab === 'document' && (
            <div className="min-h-full flex flex-col items-center">
              {isEdit && (
                <div className="w-full bg-[#F9F9F9] border-b border-[#E2E2E2] px-6 py-1 flex justify-center shrink-0">
                  <div className="w-full max-w-[740px] flex items-center justify-between font-mono text-[10px] text-[#999999] select-none">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((tick) => (
                      <span key={tick}>{tick}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="w-full flex justify-center p-6 sm:p-8">
                <article
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                  className="w-full max-w-[740px] min-h-[680px] bg-white border border-[#E2E2E2] rounded-[2px] shadow-[0_2px_10px_rgba(0,0,0,0.06)] px-10 py-11 sm:px-14 sm:py-12 transition-transform"
                >
                  <div className="pb-4 mb-6 border-b border-[#EFEFEF]">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#446995] mb-2">
                      ONLYOFFICE Enterprise Documentation
                    </div>
                    {isEdit ? (
                      <input
                        type="text"
                        aria-label="Document title"
                        value={docHeading}
                        onChange={(e) => setDocHeading(e.target.value)}
                        className="w-full text-[22px] font-bold leading-[1.3] text-[#333333] bg-transparent border-b border-transparent focus:border-[#446995] focus:outline-none"
                      />
                    ) : (
                      <h2 className="text-[22px] font-bold leading-[1.3] text-[#333333]">
                        {docHeading}
                      </h2>
                    )}
                    <p className="mt-1.5 text-[13px] font-normal text-[#666666]">
                      {INITIAL_DOC_CONTENT.subtitle}
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <h3 className="text-[16px] font-bold text-[#333333] mb-2">
                        1. Executive Overview
                      </h3>
                      {isEdit ? (
                        <textarea
                          rows={4}
                          aria-label="Document paragraph"
                          value={docBody}
                          onChange={(e) => setDocBody(e.target.value)}
                          className={`w-full resize-none text-[14px] leading-[1.7] text-[#333333] bg-transparent rounded-[4px] p-1.5 -m-1.5 focus:outline-none focus:bg-[#F9FAFB] ${
                            docBold ? 'font-bold' : 'font-normal'
                          } ${docItalic ? 'italic' : ''} ${docUnderline ? 'underline' : ''} ${
                            docAlign === 'center'
                              ? 'text-center'
                              : docAlign === 'right'
                                ? 'text-right'
                                : 'text-left'
                          }`}
                        />
                      ) : (
                        <p
                          className={`text-[14px] leading-[1.7] text-[#333333] ${
                            docBold ? 'font-bold' : 'font-normal'
                          } ${docItalic ? 'italic' : ''} ${docUnderline ? 'underline' : ''} ${
                            docAlign === 'center'
                              ? 'text-center'
                              : docAlign === 'right'
                                ? 'text-right'
                                : 'text-left'
                          }`}
                        >
                          {docBody}
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="text-[16px] font-bold text-[#333333] mb-2">
                        2. Key Capabilities Verified
                      </h3>
                      <ul className="space-y-2 text-[14px] leading-[1.6] text-[#444444] list-disc pl-5">
                        <li>
                          Real-time multi-user co-editing with character-level synchronization and
                          comment threads.
                        </li>
                        <li>
                          Server-side format conversion across DOCX, ODT, RTF, PDF, and OOXML
                          standards.
                        </li>
                        <li>
                          Strict JWT token verification and trusted WOPI host enforcement for
                          enterprise deployments.
                        </li>
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-[#EFEFEF] grid grid-cols-3 gap-4 text-[13px]">
                      <div>
                        <div className="text-[#666666]">Document Key</div>
                        <div className="mt-0.5 font-mono text-[#333333]">sample_docx_v10</div>
                      </div>
                      <div>
                        <div className="text-[#666666]">Format Engine</div>
                        <div className="mt-0.5 font-mono text-[#333333]">OOXML 2026</div>
                      </div>
                      <div>
                        <div className="text-[#666666]">Status</div>
                        <div className="mt-0.5 font-semibold text-[#228047]">Ready</div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          )}

          {/* 2. SPREADSHEET — Formula Bar + Financial/Inventory Grid */}
          {activeTab === 'spreadsheet' && (
            <div className="flex flex-col h-full bg-white">
              {/* Formula Bar */}
              <div className="px-3 py-1.5 bg-[#FAFAFA] border-b border-[#E2E2E2] flex items-center gap-2 text-[12px] shrink-0">
                <span className="px-2 py-0.5 rounded-[4px] bg-white border border-[#D1D5DB] font-mono font-semibold text-[#333333] min-w-[46px] text-center">
                  {selectedCell.col}
                  {selectedCell.row}
                </span>
                <span className="font-mono italic text-[#666666] px-1">fx</span>
                <div className="flex-1 bg-white border border-[#D1D5DB] rounded-[4px] px-2.5 py-0.5 font-mono text-[#333333] truncate">
                  {activeFormulaText || ' '}
                </div>
              </div>

              {/* Grid */}
              <div className="flex-1 overflow-auto">
                <table className="w-full border-collapse text-[13px] min-w-[720px]">
                  <thead>
                    <tr className="bg-[#F5F5F5] text-[#666666] font-mono text-[12px]">
                      <th className="w-10 border border-[#E2E2E2] py-1.5 text-center" />
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[230px]">A</th>
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[120px]">B</th>
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[120px]">C</th>
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[140px]">D</th>
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[120px]">E</th>
                      <th className="border border-[#E2E2E2] py-1.5 px-3 text-center w-[110px]">F</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Row 1: Column Headers */}
                    <tr className="bg-[#FAFAFA] font-semibold text-[#333333]">
                      <td className="border border-[#E2E2E2] bg-[#F5F5F5] text-center font-mono text-[12px] text-[#666666] py-2">
                        1
                      </td>
                      <td className="border border-[#E2E2E2] px-3 py-2">Region / Cluster</td>
                      <td className="border border-[#E2E2E2] px-3 py-2 text-right">Active Seats</td>
                      <td className="border border-[#E2E2E2] px-3 py-2 text-right">Rate ($/mo)</td>
                      <td className="border border-[#E2E2E2] px-3 py-2 text-right">Monthly Total</td>
                      <td className="border border-[#E2E2E2] px-3 py-2">Environment</td>
                      <td className="border border-[#E2E2E2] px-3 py-2">Status</td>
                    </tr>

                    {/* Data Rows */}
                    {sheetRows.map((row, idx) => {
                      const rowNum = idx + 2;
                      const subtotal = (Number(row.seats) || 0) * (Number(row.unitPrice) || 0);
                      return (
                        <tr key={row.region} className="hover:bg-[#FAFAFA]">
                          <td className="border border-[#E2E2E2] bg-[#F5F5F5] text-center font-mono text-[12px] text-[#666666] py-2">
                            {rowNum}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'A' })}
                            className={`border border-[#E2E2E2] px-3 py-2 text-[#333333] ${
                              selectedCell.row === rowNum && selectedCell.col === 'A'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            {row.region}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'B' })}
                            className={`border border-[#E2E2E2] px-2 py-1.5 text-right font-mono tabular-nums ${
                              selectedCell.row === rowNum && selectedCell.col === 'B'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            {isEdit ? (
                              <input
                                type="number"
                                min={0}
                                aria-label={`Seats for ${row.region}`}
                                value={row.seats}
                                onChange={(e) => {
                                  const nextVal = Number(e.target.value);
                                  setSheetRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, seats: Number.isNaN(nextVal) ? 0 : nextVal }
                                        : r
                                    )
                                  );
                                }}
                                className="w-full text-right bg-transparent focus:outline-none font-mono tabular-nums text-[#333333]"
                              />
                            ) : (
                              row.seats
                            )}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'C' })}
                            className={`border border-[#E2E2E2] px-3 py-2 text-right font-mono tabular-nums text-[#555555] ${
                              selectedCell.row === rowNum && selectedCell.col === 'C'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            ${row.unitPrice.toFixed(2)}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'D' })}
                            className={`border border-[#E2E2E2] px-3 py-2 text-right font-mono font-medium tabular-nums text-[#333333] ${
                              selectedCell.row === rowNum && selectedCell.col === 'D'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            ${subtotal.toLocaleString()}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'E' })}
                            className={`border border-[#E2E2E2] px-3 py-2 text-[#555555] ${
                              selectedCell.row === rowNum && selectedCell.col === 'E'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            {row.category}
                          </td>
                          <td
                            onClick={() => setSelectedCell({ row: rowNum, col: 'F' })}
                            className={`border border-[#E2E2E2] px-3 py-2 ${
                              selectedCell.row === rowNum && selectedCell.col === 'F'
                                ? 'ring-2 ring-inset ring-[#3D7A56]'
                                : ''
                            }`}
                          >
                            <DsBadge variant={row.status === 'Active' ? 'positive' : 'important'}>
                              {row.status}
                            </DsBadge>
                          </td>
                        </tr>
                      );
                    })}

                    {/* Total Row */}
                    <tr className="bg-[#FAFAFA] font-semibold">
                      <td className="border border-[#E2E2E2] bg-[#F5F5F5] text-center font-mono text-[12px] text-[#666666] py-2">
                        {sheetRows.length + 2}
                      </td>
                      <td className="border border-[#E2E2E2] px-3 py-2 text-[#333333]">Total</td>
                      <td
                        onClick={() => setSelectedCell({ row: sheetRows.length + 2, col: 'B' })}
                        className={`border border-[#E2E2E2] px-3 py-2 text-right font-mono tabular-nums text-[#333333] ${
                          selectedCell.row === sheetRows.length + 2 && selectedCell.col === 'B'
                            ? 'ring-2 ring-inset ring-[#3D7A56]'
                            : ''
                        }`}
                      >
                        {totalSeats.toLocaleString()}
                      </td>
                      <td className="border border-[#E2E2E2] px-3 py-2 text-right text-[#999999]">
                        —
                      </td>
                      <td
                        onClick={() => setSelectedCell({ row: sheetRows.length + 2, col: 'D' })}
                        className={`border border-[#E2E2E2] px-3 py-2 text-right font-mono tabular-nums text-[#228047] ${
                          selectedCell.row === sheetRows.length + 2 && selectedCell.col === 'D'
                            ? 'ring-2 ring-inset ring-[#3D7A56]'
                            : ''
                        }`}
                      >
                        ${totalRevenue.toLocaleString()}
                      </td>
                      <td className="border border-[#E2E2E2] px-3 py-2" />
                      <td className="border border-[#E2E2E2] px-3 py-2" />
                    </tr>

                    {/* Blank trailing grid rows for authentic spreadsheet feel */}
                    {[8, 9, 10, 11].map((emptyRow) => (
                      <tr key={emptyRow}>
                        <td className="border border-[#E2E2E2] bg-[#F5F5F5] text-center font-mono text-[12px] text-[#999999] py-2">
                          {emptyRow}
                        </td>
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                        <td className="border border-[#E2E2E2] px-3 py-2" />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. PRESENTATION — Left Slide Thumbnails + Centered 16:9 Stage */}
          {activeTab === 'presentation' && (
            <div className="flex flex-col md:flex-row h-full min-h-[480px]">
              {/* Left Slide Thumbnails Sidebar */}
              <div className="md:w-[200px] bg-[#F9F9F9] border-b md:border-b-0 md:border-r border-[#E2E2E2] p-3 flex md:flex-col gap-2.5 overflow-auto shrink-0">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`text-left p-2.5 rounded-[6px] border bg-white transition-colors min-w-[150px] md:min-w-0 cursor-pointer ${
                        isActive
                          ? 'border-[#C4532E] ring-1 ring-[#C4532E]'
                          : 'border-[#E2E2E2] hover:border-[#AAAAAA]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#666666] mb-1">
                        <span>Slide {idx + 1}</span>
                      </div>
                      <div className="text-[12px] font-semibold text-[#333333] line-clamp-2 leading-snug">
                        {slide.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Centered 16:9 Slide Canvas */}
              <div className="flex-1 p-6 sm:p-8 flex items-center justify-center overflow-auto">
                <div
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
                  className="w-full max-w-[740px] aspect-[16/9] bg-white border border-[#E2E2E2] rounded-[4px] shadow-[0_2px_12px_rgba(0,0,0,0.08)] p-8 sm:p-10 flex flex-col justify-between transition-transform"
                >
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-[4px] bg-[#FFF5F1] text-[#C4532E] font-mono text-[11px] font-semibold tracking-wider">
                      {slides[activeSlideIdx].tag}
                    </span>

                    {isEdit ? (
                      <input
                        type="text"
                        aria-label="Slide title"
                        value={slides[activeSlideIdx].title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSlides((prev) =>
                            prev.map((s, i) =>
                              i === activeSlideIdx ? { ...s, title: val } : s
                            )
                          );
                        }}
                        className="mt-4 w-full text-[24px] sm:text-[28px] font-bold text-[#333333] bg-transparent border-b border-transparent focus:border-[#C4532E] focus:outline-none"
                      />
                    ) : (
                      <h3 className="mt-4 text-[24px] sm:text-[28px] font-bold text-[#333333]">
                        {slides[activeSlideIdx].title}
                      </h3>
                    )}

                    <p className="mt-2 text-[14px] text-[#666666]">
                      {slides[activeSlideIdx].subtitle}
                    </p>

                    <ul className="mt-6 space-y-2.5 text-[14px] text-[#333333]">
                      {slides[activeSlideIdx].points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6F3D] mt-2 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#EFEFEF] flex items-center justify-between font-mono text-[11px] text-[#888888]">
                    <span>ONLYOFFICE DocServer Preview</span>
                    <span>
                      {activeSlideIdx + 1} / {slides.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. PDF — Left Page Thumbnails Sidebar + Centered PDF Document Page */}
          {activeTab === 'pdf' && (
            <div className="flex flex-col md:flex-row h-full min-h-[480px]">
              {/* Left Page Thumbnails / Outline Sidebar */}
              <div className="md:w-[200px] bg-[#F9F9F9] border-b md:border-b-0 md:border-r border-[#E2E2E2] p-3 flex md:flex-col gap-3 overflow-auto shrink-0">
                {(
                  [
                    { page: 1 as const, label: 'Page 1', subtitle: 'Provisioning Form' },
                    { page: 2 as const, label: 'Page 2', subtitle: 'Security & Sign-Off' },
                  ]
                ).map((thumb) => {
                  const isActive = activePdfPage === thumb.page;
                  return (
                    <button
                      key={thumb.page}
                      type="button"
                      onClick={() => setActivePdfPage(thumb.page)}
                      className={`text-left p-2.5 rounded-[6px] border bg-white transition-colors min-w-[140px] md:min-w-0 cursor-pointer ${
                        isActive
                          ? 'border-[#B93838] ring-1 ring-[#B93838]'
                          : 'border-[#E2E2E2] hover:border-[#AAAAAA]'
                      }`}
                    >
                      <div className="h-[52px] rounded-[3px] bg-[#FAFAFA] border border-[#EFEFEF] p-2 mb-2 flex flex-col gap-1.5">
                        <div className="h-1.5 w-2/3 rounded-full bg-[#D1D5DB]" />
                        <div className="h-1 w-full rounded-full bg-[#E5E7EB]" />
                        <div className="h-1 w-4/5 rounded-full bg-[#E5E7EB]" />
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-[#333333]">
                        {thumb.label}
                      </div>
                      <div className="text-[11px] text-[#666666] truncate">{thumb.subtitle}</div>
                    </button>
                  );
                })}
              </div>

              {/* Centered PDF Document Page */}
              <div className="flex-1 p-6 sm:p-8 flex justify-center overflow-auto">
                <div
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                  className="w-full max-w-[700px] bg-white border border-[#E2E2E2] rounded-[2px] shadow-[0_2px_10px_rgba(0,0,0,0.06)] px-8 py-9 sm:px-12 sm:py-10 self-start transition-transform"
                >
                  {activePdfPage === 1 ? (
                    <>
                      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFEFEF]">
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#B93838]">
                            Interactive PDF Form · Page 1 of 2
                          </div>
                          <h3 className="mt-1 text-[20px] font-bold leading-[1.3] tracking-[-0.02em] text-[#333333]">
                            Enterprise Deployment Provisioning Form
                          </h3>
                        </div>
                        <DsBadge variant="negative">PDF 2.0</DsBadge>
                      </div>

                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1">
                            Organization Name
                          </label>
                          <input
                            type="text"
                            disabled={!isEdit}
                            value={pdfForm.organization}
                            onChange={(e) =>
                              setPdfForm((prev) => ({ ...prev, organization: e.target.value }))
                            }
                            className={dsInputClass({ compact: true, disabled: !isEdit })}
                          />
                        </div>

                        <div>
                          <label className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1">
                            Administrator Email
                          </label>
                          <input
                            type="email"
                            disabled={!isEdit}
                            value={pdfForm.contactEmail}
                            onChange={(e) =>
                              setPdfForm((prev) => ({ ...prev, contactEmail: e.target.value }))
                            }
                            className={dsInputClass({
                              compact: true,
                              mono: true,
                              disabled: !isEdit,
                            })}
                          />
                        </div>

                        <div>
                          <label className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1">
                            Deployment Topology
                          </label>
                          <input
                            type="text"
                            disabled={!isEdit}
                            value={pdfForm.deploymentType}
                            onChange={(e) =>
                              setPdfForm((prev) => ({ ...prev, deploymentType: e.target.value }))
                            }
                            className={dsInputClass({ compact: true, disabled: !isEdit })}
                          />
                        </div>

                        <div>
                          <label className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1">
                            Licensed Connections
                          </label>
                          <input
                            type="text"
                            disabled={!isEdit}
                            value={pdfForm.seatsRequested}
                            onChange={(e) =>
                              setPdfForm((prev) => ({ ...prev, seatsRequested: e.target.value }))
                            }
                            className={dsInputClass({
                              compact: true,
                              mono: true,
                              disabled: !isEdit,
                            })}
                          />
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#EFEFEF] space-y-3">
                        <DsCheckbox
                          checked={pdfForm.includeWopi}
                          disabled={!isEdit}
                          onChange={(checked) =>
                            setPdfForm((prev) => ({ ...prev, includeWopi: checked }))
                          }
                          label="Enable WOPI storage discovery and trusted host verification"
                        />
                        <DsCheckbox
                          checked={pdfForm.includeAiProxy}
                          disabled={!isEdit}
                          onChange={(checked) =>
                            setPdfForm((prev) => ({ ...prev, includeAiProxy: checked }))
                          }
                          label="Enable AI proxy service and PDF digital signature module"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFEFEF]">
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#B93838]">
                            Interactive PDF Form · Page 2 of 2
                          </div>
                          <h3 className="mt-1 text-[20px] font-bold leading-[1.3] tracking-[-0.02em] text-[#333333]">
                            Security &amp; Compliance Verification
                          </h3>
                        </div>
                        <DsBadge variant="positive">Signed</DsBadge>
                      </div>

                      <div className="mt-6 space-y-4 text-[14px] leading-[1.6] text-[#444444]">
                        <p>
                          This document verifies that TLS 1.3 transport encryption, JWT token
                          signing, and outbound request filtering policies are active for{' '}
                          <span className="font-semibold text-[#333333]">
                            {pdfForm.organization}
                          </span>
                          .
                        </p>
                        <div className="rounded-[6px] bg-[#F9F9F9] border border-[#E2E2E2] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[13px]">
                          <div>
                            <div className="text-[#666666] text-[12px]">Certificate Authority</div>
                            <div className="text-[#333333] mt-0.5">GoDaddy.com Root G2</div>
                          </div>
                          <div>
                            <div className="text-[#666666] text-[12px]">JWT Algorithm</div>
                            <div className="text-[#333333] mt-0.5">HS256 (Mandatory)</div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Editor Status Bar */}
        <div className="px-4 py-1.5 bg-[#FAFAFA] border-t border-[#E2E2E2] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#666666] shrink-0">
          <div className="flex items-center gap-3 font-mono min-w-0">
            <span className="whitespace-nowrap">{pageCounterText}</span>
            <span className="text-[#D1D5DB]">|</span>
            <span className="whitespace-nowrap">{isEdit ? 'Mode: Edit' : 'Mode: View Only'}</span>
            <span className="hidden md:inline text-[#D1D5DB]">|</span>
            <button
              type="button"
              onClick={openSettingsModal}
              className="hidden md:inline truncate text-[#666666] hover:text-[#FF6F3D] transition-colors cursor-pointer"
              title="Open Connection Settings"
            >
              Target: {activeServerUrl}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(75, z - 10))}
              aria-label="Zoom out"
              className="p-1 rounded-[4px] hover:bg-[#EBEBEB] text-[#444444] cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono text-[12px] tabular-nums min-w-[40px] text-center text-[#333333]">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(125, z + 10))}
              aria-label="Zoom in"
              className="p-1 rounded-[4px] hover:bg-[#EBEBEB] text-[#444444] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
            Examples
          </h1>
          <p className="mt-1.5 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
            Test Document, Spreadsheet, Presentation, and PDF editors directly in the browser
          </p>
        </div>

        <div className="w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              setExpandedOpen(true);
              onNotify(`Opened ${currentTabMeta.fileName} in standalone editor view`);
            }}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            <ExternalLink className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.9} />
            <span>Open in New Tab</span>
          </button>
        </div>
      </header>

      {/* Single-Row Tab & Action Bar */}
      <div className="mb-4 flex flex-col md:flex-row md:items-end md:justify-between gap-3 border-b border-[#E2E2E2]">
        {/* Left: Text-Only Design System Tabs */}
        <div
          role="tablist"
          aria-label="Editor example tabs"
          className="flex flex-row items-center gap-6 overflow-x-auto no-scrollbar"
        >
          {EDITOR_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`examples-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`examples-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex flex-col items-center pb-[10px] cursor-pointer text-[12px] md:text-[13px] font-semibold leading-[1.5] tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:text-[#FF6F3D] ${
                  isActive ? 'text-[#FF6F3D]' : 'text-[#444444] hover:text-[#FF6F3D]'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 -bottom-[1px] z-[1] h-[2px] rounded-full bg-[#FF6F3D]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Compact EDIT | VIEW Segmented Control + Connection Settings Button */}
        <div className="pb-2 flex items-center gap-2.5 shrink-0">
          <DsSegmentedControl<EditorMode>
            compact
            ariaLabel="Editor interaction mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'edit', label: 'Edit' },
              { id: 'view', label: 'View' },
            ]}
          />

          <button
            type="button"
            onClick={openSettingsModal}
            aria-label="Connection Settings"
            title="Connection Settings"
            className="inline-flex items-center justify-center gap-1.5 h-[36px] px-3.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#666666] shrink-0" strokeWidth={1.9} />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Main Realistic ONLYOFFICE Editor Preview */}
      <div
        role="tabpanel"
        id={`examples-panel-${activeTab}`}
        aria-labelledby={`examples-tab-${activeTab}`}
      >
        {expandedOpen ? (
          <div className="min-h-[620px] h-[calc(100vh-235px)] max-h-[840px] bg-[#FAFAFA] border border-[#E2E2E2] rounded-[8px] flex items-center justify-center p-6 text-center">
            <p className="text-[14px] text-[#666666]">
              ONLYOFFICE {currentTabMeta.label} Editor is open in the standalone view.
            </p>
          </div>
        ) : (
          renderEditorPreview(false)
        )}
      </div>

      {/* Connection Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="connection-settings-modal-title"
          onClick={() => setSettingsOpen(false)}
        >
          <form
            onSubmit={handleApplyConnectionSettings}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E2E2E2] rounded-[8px] w-full max-w-[560px] p-4 md:p-6"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
              <div>
                <h2
                  id="connection-settings-modal-title"
                  className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
                >
                  Connection Settings
                </h2>
                <p className="mt-1 text-[13px] font-normal leading-[1.5] text-[#666666]">
                  Configure target DocServer endpoint, sample document URL, and optional JWT signing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close connection settings"
                className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Fields */}
            <div className="py-5 space-y-4">
              {/* 1. DocServer Source */}
              <div>
                <span className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5">
                  DocServer Source
                </span>
                <DsSegmentedControl<DocServerSource>
                  ariaLabel="Target DocServer source"
                  value={draftSource}
                  onChange={setDraftSource}
                  options={[
                    { id: 'this-server', label: 'This Server' },
                    { id: 'custom', label: 'Custom URL' },
                  ]}
                />
              </div>

              {/* 2. DocServer URL */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="modal-docserver-url"
                    className="block text-[14px] font-semibold leading-[1.5] text-[#333333]"
                  >
                    DocServer URL
                  </label>
                  {draftSource === 'this-server' && (
                    <span className="font-mono text-[12px] font-normal text-[#666666]">
                      Auto-detected
                    </span>
                  )}
                </div>
                <input
                  id="modal-docserver-url"
                  type="url"
                  readOnly={draftSource === 'this-server'}
                  aria-readonly={draftSource === 'this-server'}
                  value={draftSource === 'this-server' ? autoDetectedUrl : draftCustomUrl}
                  onChange={(e) => {
                    if (draftSource === 'custom') {
                      setDraftCustomUrl(e.target.value);
                    }
                  }}
                  placeholder={DEFAULT_CUSTOM_DOCSERVER_URL}
                  className={`${dsInputClass({
                    mono: true,
                    disabled: draftSource === 'this-server',
                  })} md:text-[14px] ${draftSource === 'this-server' ? 'cursor-default' : ''}`}
                />
              </div>

              {/* 3. Sample [DOCX/XLSX/PPTX/PDF] URL + Inline Reset */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="modal-sample-url"
                    className="block text-[14px] font-semibold leading-[1.5] text-[#333333]"
                  >
                    {currentTabMeta.sampleLabel}
                  </label>
                  <button
                    type="button"
                    onClick={handleResetDraftSampleUrl}
                    className="inline-flex items-center gap-1 text-[13px] font-normal text-[#666666] hover:text-[#FF6F3D] transition-colors cursor-pointer"
                  >
                    {justResetUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#228047]" strokeWidth={2.2} />
                        <span className="text-[#228047]">Reset</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3 h-3" strokeWidth={1.9} />
                        <span>Reset</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  id="modal-sample-url"
                  type="url"
                  value={draftSampleUrl}
                  onChange={(e) => setDraftSampleUrl(e.target.value)}
                  placeholder={currentTabMeta.defaultSampleUrl}
                  className={`${dsInputClass({ mono: true })} md:text-[14px]`}
                />
              </div>

              {/* 4. JWT Secret (Optional) */}
              <div>
                <label
                  htmlFor="modal-jwt-secret"
                  className="block text-[14px] font-semibold leading-[1.5] text-[#333333] mb-1.5"
                >
                  JWT Secret (Optional)
                </label>
                <div className="relative">
                  <input
                    id="modal-jwt-secret"
                    type={showJwtSecret ? 'text' : 'password'}
                    autoComplete="off"
                    value={draftJwtSecret}
                    onChange={(e) => setDraftJwtSecret(e.target.value)}
                    placeholder="Enter DocServer JWT secret"
                    className={`${dsInputClass({ mono: true })} md:text-[14px] pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowJwtSecret((prev) => !prev)}
                    aria-label={showJwtSecret ? 'Hide JWT secret' : 'Show JWT secret'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[4px] text-[#666666] hover:text-[#333333] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    {showJwtSecret ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.8} />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[13px] font-normal leading-[1.5] text-[#666666]">
                  Required if target DocServer has JWT enabled (default since v7.2)
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-[#EFEFEF] grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-[14px] font-semibold text-white whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
              >
                <Plug className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>Apply &amp; Connect</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Standalone Full-Viewport Preview Overlay for "Open in New Tab" */}
      {expandedOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 p-4 sm:p-6 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Standalone editor view for ${currentTabMeta.fileName}`}
        >
          <div className="bg-white border border-[#E2E2E2] rounded-t-[8px] px-4 py-2.5 flex items-center justify-between gap-4 border-b-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <DsFileIcon format={currentTabMeta.iconFormat} />
              <code className="font-mono text-[12px] text-[#444444] truncate">
                {`${activeServerUrl.replace(/\/+$/, '')}/example/editor?fileName=${encodeURIComponent(currentTabMeta.fileName)}&mode=${mode}`}
              </code>
            </div>
            <button
              type="button"
              onClick={() => setExpandedOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[12px] font-medium text-[#333333] shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close Tab</span>
            </button>
          </div>
          <div className="flex-1 min-h-0">{renderEditorPreview(true)}</div>
        </div>
      )}
    </div>
  );
}
