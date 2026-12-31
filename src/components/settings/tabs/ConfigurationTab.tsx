import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { ConfirmModal, SettingsCard } from '../SettingsShared';
import {
  DS_DANGER_OUTLINE_CLASS,
  DsBadge,
  DsCallout,
  DsCheckbox,
  DsSegmentedControl,
  DsSelect,
  DsSwitch,
  dsInputClass,
} from '../../ds/DesignSystem';
import { ServiceRestartStatus } from '../../ServiceRestartModal';

type ConfigFileId = 'local' | 'default' | 'production-linux';
type ConfigViewMode = 'editor' | 'compare';
type ParameterStatus = 'synced' | 'restart-required' | 'env-override';

interface EnvOverrideEntry {
  envVar: string;
  value: unknown;
}

interface ConfigFileState {
  id: ConfigFileId;
  path: string;
  savedData: Record<string, unknown>;
  runtimeData: Record<string, unknown>;
  envOverrides: Record<string, EnvOverrideEntry>;
  draftText: string;
}

interface JsonValidationResult {
  valid: boolean;
  parsed?: Record<string, unknown>;
  errorMessage?: string;
  errorLine?: number;
  errorColumn?: number;
}

interface ComparisonRow {
  key: string;
  fileValue: unknown;
  runtimeValue: unknown;
  status: ParameterStatus;
  envVar?: string;
  isSensitive: boolean;
}

export interface ConfigurationTabProps {
  onNotify: (message: string) => void;
  restartVersion?: number;
  restartStatus?: ServiceRestartStatus;
  onPendingRestartChange?: (pending: boolean) => void;
}

const EDITOR_REDACTED_MARKER = '•••••••• (redacted)';
const TABLE_MASKED_TEXT = '••••••••';

const SENSITIVE_KEY_PATTERNS = [
  'dbPass',
  'password',
  'secret',
  'amqp.url',
  'token.secret',
];

function isSensitivePath(path: string): boolean {
  const lower = path.toLowerCase();
  return SENSITIVE_KEY_PATTERNS.some((pattern) =>
    lower.includes(pattern.toLowerCase())
  );
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function redactJsonObject(obj: unknown, currentPath = ''): unknown {
  if (Array.isArray(obj)) {
    return obj.map((item, idx) =>
      redactJsonObject(item, currentPath ? `${currentPath}[${idx}]` : `[${idx}]`)
    );
  }
  if (obj !== null && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      const nextPath = currentPath ? `${currentPath}.${key}` : key;
      if (typeof val === 'string' && isSensitivePath(nextPath)) {
        out[key] = EDITOR_REDACTED_MARKER;
      } else {
        out[key] = redactJsonObject(val, nextPath);
      }
    }
    return out;
  }
  return obj;
}

function restoreRedactedSecrets(edited: unknown, original: unknown): unknown {
  if (Array.isArray(edited)) {
    return edited.map((item, idx) =>
      restoreRedactedSecrets(
        item,
        Array.isArray(original) ? original[idx] : undefined
      )
    );
  }
  if (edited !== null && typeof edited === 'object') {
    const origObj =
      original !== null && typeof original === 'object' && !Array.isArray(original)
        ? (original as Record<string, unknown>)
        : {};
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(edited)) {
      if (val === EDITOR_REDACTED_MARKER && typeof origObj[key] === 'string') {
        out[key] = origObj[key];
      } else {
        out[key] = restoreRedactedSecrets(val, origObj[key]);
      }
    }
    return out;
  }
  return edited;
}

function flattenLeaves(
  obj: unknown,
  prefix = '',
  acc: Array<{ key: string; value: unknown }> = []
): Array<{ key: string; value: unknown }> {
  if (obj !== null && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) {
      const nextKey = prefix ? `${prefix}.${k}` : k;
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        flattenLeaves(v, nextKey, acc);
      } else {
        acc.push({ key: nextKey, value: v });
      }
    }
  }
  return acc;
}

function getValueAtPath(obj: Record<string, unknown>, dotPath: string): unknown {
  const parts = dotPath.split('.');
  let curr: unknown = obj;
  for (const part of parts) {
    if (curr !== null && typeof curr === 'object' && part in curr) {
      curr = (curr as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return curr;
}

function formatTableValue(value: unknown, masked: boolean): string {
  if (masked) return TABLE_MASKED_TEXT;
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return `"${value}"`;
  return JSON.stringify(value);
}

function valuesEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function renderSyntaxHighlightedJsonLine(line: string): React.ReactNode {
  if (line.length === 0) return '';

  // Tokenize JSON line preserving every exact character for 1:1 textarea caret alignment
  const tokenRegex =
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}[\],:]/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={keyIdx++} className="text-[#4B5563] dark:text-[#BCBECA]">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    const [full, strToken, colonPart, boolOrNull] = match;

    if (strToken !== undefined) {
      if (colonPart !== undefined) {
        // JSON property key (blue) + colon (neutral)
        nodes.push(
          <span key={keyIdx++} className="text-[#1D4ED8] dark:text-[#93C5FD]">
            {strToken}
          </span>
        );
        nodes.push(
          <span key={keyIdx++} className="text-[#4B5563] dark:text-[#BCBECA]">
            {colonPart}
          </span>
        );
      } else if (strToken.includes('(redacted)')) {
        nodes.push(
          <span key={keyIdx++} className="text-[#B45309] dark:text-[#FCD34D] italic">
            {strToken}
          </span>
        );
      } else {
        // JSON string value (green)
        nodes.push(
          <span key={keyIdx++} className="text-[#15803D] dark:text-[#86EFAC]">
            {strToken}
          </span>
        );
      }
    } else if (boolOrNull !== undefined) {
      // Booleans / null (purple/indigo)
      nodes.push(
        <span key={keyIdx++} className="text-[#7C3AED] dark:text-[#C4B5FD]">
          {full}
        </span>
      );
    } else if (/^-?\d/.test(full)) {
      // Numbers (orange / soft red in dark)
      nodes.push(
        <span key={keyIdx++} className="text-[#C2410C] dark:text-[#FCA5A5]">
          {full}
        </span>
      );
    } else {
      // Structural punctuation ({ } [ ] , :)
      nodes.push(
        <span key={keyIdx++} className="text-[#4B5563] dark:text-[#BCBECA]">
          {full}
        </span>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(
      <span key={keyIdx++} className="text-[#333333] dark:text-[#F4F4F6]">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return nodes;
}

function renderCleanDotPath(dotPath: string): React.ReactNode {
  const segments = dotPath.split('.');
  return segments.map((seg, idx) => (
    <React.Fragment key={`${seg}-${idx}`}>
      {idx > 0 && (
        <>
          .<wbr />
        </>
      )}
      {seg}
    </React.Fragment>
  ));
}

function validateJsonWithLineInfo(raw: string): JsonValidationResult {
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        valid: false,
        errorMessage: 'Root configuration must be a JSON object ({ ... }).',
        errorLine: 1,
        errorColumn: 1,
      };
    }
    return { valid: true, parsed: parsed as Record<string, unknown> };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    let errorLine: number | undefined;
    let errorColumn: number | undefined;

    const lineColMatch = rawMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      errorLine = Number(lineColMatch[1]);
      errorColumn = Number(lineColMatch[2]);
    } else {
      const posMatch = rawMsg.match(/position\s+(\d+)/i);
      if (posMatch) {
        const pos = Math.min(Number(posMatch[1]), raw.length);
        const before = raw.slice(0, pos);
        const linesBefore = before.split('\n');
        errorLine = linesBefore.length;
        errorColumn = linesBefore[linesBefore.length - 1].length + 1;
      }
    }

    if (errorLine === undefined) {
      const lines = raw.split('\n');
      errorLine = Math.max(1, lines.length);
      for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        if (trimmed.endsWith(',}') || trimmed.endsWith(',]')) {
          errorLine = i + 1;
          break;
        }
        const quoteCount = (trimmed.match(/(?<!\\)"/g) || []).length;
        if (quoteCount % 2 !== 0) {
          errorLine = i + 1;
          break;
        }
      }
    }

    const cleanedMsg = rawMsg
      .replace(/\s+at position \d+(\s*\(line \d+ column \d+\))?/i, '')
      .replace(/\s*\(line \d+ column \d+\)/i, '')
      .trim();

    return {
      valid: false,
      errorMessage: cleanedMsg || rawMsg,
      errorLine,
      errorColumn,
    };
  }
}

function serializeForEditor(
  data: Record<string, unknown>,
  hideSensitive: boolean
): string {
  const payload = hideSensitive ? redactJsonObject(data) : data;
  return JSON.stringify(payload, null, 2);
}

function createInitialConfigFiles(
  hideSensitive: boolean
): Record<ConfigFileId, ConfigFileState> {
  const localSaved: Record<string, unknown> = {
    services: {
      CoAuthoring: {
        server: {
          port: 8000,
          limits_tempfile_upload_maxsize: 209715200,
        },
        sql: {
          dbHost: 'localhost',
          dbPort: 5432,
          dbPass: 'oo_pg_84a7c2e9f1b3d6',
        },
        token: {
          enable: {
            request: {
              inbox: true,
            },
            browser: false,
          },
          inbox: {
            header: 'AuthorizationJwt',
          },
        },
        secret: {
          inbox: {
            string: 'oo_ds_9f4b2c8e1d7a6h3k5m2p',
          },
        },
      },
    },
  };

  // Live DocServer runtime differs on 2 parameters (intentional mismatches)
  // and dbHost is overridden by Docker/ENV variable DB_HOST
  const localRuntime = deepClone(localSaved);
  (
    (localRuntime.services as Record<string, unknown>).CoAuthoring as Record<
      string,
      unknown
    >
  ).server = {
    port: 8000,
    limits_tempfile_upload_maxsize: 104857600,
  };
  (
    (
      (
        (localRuntime.services as Record<string, unknown>)
          .CoAuthoring as Record<string, unknown>
      ).token as Record<string, unknown>
    ).enable as Record<string, unknown>
  ).browser = true;

  const defaultSaved: Record<string, unknown> = {
    services: {
      CoAuthoring: {
        server: {
          workerpercpu: 1,
          maxDownloadBytes: 104857600,
        },
        autoAssembly: {
          enable: true,
          interval: '5m',
        },
        requestDefaults: {
          rejectUnauthorized: true,
        },
      },
    },
    queue: {
      type: 'rabbitmq',
    },
    storage: {
      fs: {
        folderPath: '../App_Data',
      },
    },
  };

  const productionSaved: Record<string, unknown> = {
    services: {
      CoAuthoring: {
        server: {
          port: 8000,
        },
        sql: {
          type: 'postgres',
          dbName: 'onlyoffice',
        },
        redis: {
          host: '127.0.0.1',
          port: 6379,
          password: 'oo_rds_71f9a2c4e8b3',
        },
      },
    },
    wopi: {
      enable: false,
    },
  };

  return {
    local: {
      id: 'local',
      path: '/etc/onlyoffice/documentserver/local.json',
      savedData: localSaved,
      runtimeData: localRuntime,
      envOverrides: {
        'services.CoAuthoring.sql.dbHost': {
          envVar: 'DB_HOST',
          value: 'pg-cluster.internal',
        },
      },
      draftText: serializeForEditor(localSaved, hideSensitive),
    },
    default: {
      id: 'default',
      path: '/etc/onlyoffice/documentserver/default.json',
      savedData: defaultSaved,
      runtimeData: deepClone(defaultSaved),
      envOverrides: {
        'storage.fs.folderPath': {
          envVar: 'STORAGE_FS_FOLDER_PATH',
          value: '/var/lib/onlyoffice/documentserver/App_Data',
        },
      },
      draftText: serializeForEditor(defaultSaved, hideSensitive),
    },
    'production-linux': {
      id: 'production-linux',
      path: '/etc/onlyoffice/documentserver/production-linux.json',
      savedData: productionSaved,
      runtimeData: deepClone(productionSaved),
      envOverrides: {
        'services.CoAuthoring.redis.host': {
          envVar: 'REDIS_SERVER_HOST',
          value: 'redis-ha.internal',
        },
      },
      draftText: serializeForEditor(productionSaved, hideSensitive),
    },
  };
}

function buildComparisonRows(file: ConfigFileState): ComparisonRow[] {
  const fileLeaves = flattenLeaves(file.savedData);
  const runtimeLeaves = flattenLeaves(file.runtimeData);

  const orderedKeys: string[] = [];
  const seen = new Set<string>();
  for (const item of [...fileLeaves, ...runtimeLeaves]) {
    if (!seen.has(item.key)) {
      seen.add(item.key);
      orderedKeys.push(item.key);
    }
  }

  return orderedKeys.map((key) => {
    const fileValue = getValueAtPath(file.savedData, key);
    const override = file.envOverrides[key];
    const runtimeValue = override
      ? override.value
      : getValueAtPath(file.runtimeData, key);

    let status: ParameterStatus = 'synced';
    if (override) {
      status = 'env-override';
    } else if (!valuesEqual(fileValue, runtimeValue)) {
      status = 'restart-required';
    }

    return {
      key,
      fileValue,
      runtimeValue,
      status,
      envVar: override?.envVar,
      isSensitive: isSensitivePath(key),
    };
  });
}

const FILE_ORDER: ConfigFileId[] = ['local', 'default', 'production-linux'];

export function ConfigurationTab({
  onNotify,
  restartVersion = 0,
  restartStatus = 'idle',
  onPendingRestartChange,
}: ConfigurationTabProps) {
  // Editor redaction toggle (ON by default inside JSON EDITOR code block header)
  const [hideSensitiveInEditor, setHideSensitiveInEditor] = useState(true);
  // Per-row secret visibility in FILE vs. RUNTIME (keys are `${fileId}:${paramKey}`, empty = all masked)
  const [revealedTableSecrets, setRevealedTableSecrets] = useState<Set<string>>(
    () => new Set()
  );

  const [files, setFiles] = useState<Record<ConfigFileId, ConfigFileState>>(() =>
    createInitialConfigFiles(true)
  );
  const [selectedFileId, setSelectedFileId] = useState<ConfigFileId>('local');
  // JSON EDITOR is First & Default Active
  const [viewMode, setViewMode] = useState<ConfigViewMode>('editor');
  const [tableSearchQuery, setTableSearchQuery] = useState('');
  const [showMismatchesOnly, setShowMismatchesOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [justSavedInEditor, setJustSavedInEditor] = useState(false);

  // Synchronized scroll refs for line-numbered syntax-highlighted JSON editor
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const lastRestartVersionRef = useRef(restartVersion);

  // When DocServer services finish restarting, sync runtime values to saved JSON files
  useEffect(() => {
    if (restartVersion !== lastRestartVersionRef.current) {
      lastRestartVersionRef.current = restartVersion;
      setFiles((prev) => {
        const next = { ...prev };
        for (const id of FILE_ORDER) {
          next[id] = {
            ...prev[id],
            runtimeData: deepClone(prev[id].savedData),
          };
        }
        return next;
      });
      setJustSavedInEditor(false);
    }
  }, [restartVersion]);

  const activeFile = files[selectedFileId];

  // Live JSON validation for every file
  const validations = useMemo(() => {
    const out: Record<ConfigFileId, JsonValidationResult> = {
      local: validateJsonWithLineInfo(files.local.draftText),
      default: validateJsonWithLineInfo(files.default.draftText),
      'production-linux': validateJsonWithLineInfo(
        files['production-linux'].draftText
      ),
    };
    return out;
  }, [files]);

  const activeValidation = validations[selectedFileId];

  // Comparison rows & mismatch counters
  const activeRows = useMemo(() => buildComparisonRows(activeFile), [activeFile]);

  const activeSensitiveRowIds = useMemo(
    () =>
      activeRows
        .filter((row) => row.isSensitive)
        .map((row) => `${selectedFileId}:${row.key}`),
    [activeRows, selectedFileId]
  );

  const allActiveSecretsRevealed =
    activeSensitiveRowIds.length > 0 &&
    activeSensitiveRowIds.every((rowId) => revealedTableSecrets.has(rowId));

  const activeMismatchCount = useMemo(
    () => activeRows.filter((row) => row.status === 'restart-required').length,
    [activeRows]
  );

  const totalMismatchCount = useMemo(() => {
    return FILE_ORDER.reduce((sum, id) => {
      const rows = buildComparisonRows(files[id]);
      return sum + rows.filter((r) => r.status === 'restart-required').length;
    }, 0);
  }, [files]);

  // Dynamic Important banner visibility:
  // Show ONLY when at least one Restart Required mismatch exists OR admin just saved edits in JSON EDITOR
  const hasPendingRestart = totalMismatchCount > 0 || justSavedInEditor;
  const showImportantCallout =
    hasPendingRestart &&
    restartStatus !== 'restarting' &&
    restartStatus !== 'completed';

  useEffect(() => {
    onPendingRestartChange?.(hasPendingRestart);
  }, [hasPendingRestart, onPendingRestartChange]);

  // Determine whether the active file's JSON EDITOR text differs from its saved state
  const expectedSavedDraft = useMemo(
    () => serializeForEditor(activeFile.savedData, hideSensitiveInEditor),
    [activeFile.savedData, hideSensitiveInEditor]
  );
  const isEditorDirty = activeFile.draftText !== expectedSavedDraft;

  // Filtered rows for FILE vs. RUNTIME view
  const filteredRows = useMemo(() => {
    const q = tableSearchQuery.trim().toLowerCase();
    return activeRows.filter((row) => {
      if (showMismatchesOnly && row.status !== 'restart-required') {
        return false;
      }
      if (!q) return true;
      const isRowRevealed = revealedTableSecrets.has(`${selectedFileId}:${row.key}`);
      const masked = row.isSensitive && !isRowRevealed;
      const fileText = formatTableValue(row.fileValue, masked).toLowerCase();
      const runtimeText = formatTableValue(row.runtimeValue, masked).toLowerCase();
      const envText = row.envVar?.toLowerCase() ?? '';
      return (
        row.key.toLowerCase().includes(q) ||
        fileText.includes(q) ||
        runtimeText.includes(q) ||
        envText.includes(q)
      );
    });
  }, [
    activeRows,
    tableSearchQuery,
    showMismatchesOnly,
    revealedTableSecrets,
    selectedFileId,
  ]);

  const editorLines = useMemo(
    () => activeFile.draftText.split('\n'),
    [activeFile.draftText]
  );

  // Toggle "Hide sensitive values" in JSON EDITOR header without losing valid unsaved edits
  const handleToggleEditorHideSensitive = (nextHide: boolean) => {
    setHideSensitiveInEditor(nextHide);

    setFiles((prev) => {
      const next = { ...prev };
      for (const id of FILE_ORDER) {
        const file = prev[id];
        const validation = validateJsonWithLineInfo(file.draftText);
        if (validation.valid && validation.parsed) {
          const restored = restoreRedactedSecrets(
            validation.parsed,
            file.savedData
          ) as Record<string, unknown>;
          next[id] = {
            ...file,
            draftText: serializeForEditor(restored, nextHide),
          };
        }
      }
      return next;
    });
  };

  // Per-row & bulk secret visibility toggles in FILE vs. RUNTIME
  const handleToggleRowSecret = (paramKey: string) => {
    const rowId = `${selectedFileId}:${paramKey}`;
    setRevealedTableSecrets((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) {
        next.delete(rowId);
      } else {
        next.add(rowId);
      }
      return next;
    });
  };

  const handleToggleAllSecrets = () => {
    if (activeSensitiveRowIds.length === 0) return;
    setRevealedTableSecrets((prev) => {
      const next = new Set(prev);
      if (allActiveSecretsRevealed) {
        for (const rowId of activeSensitiveRowIds) {
          next.delete(rowId);
        }
      } else {
        for (const rowId of activeSensitiveRowIds) {
          next.add(rowId);
        }
      }
      return next;
    });
  };

  const handleSelectFile = (nextId: ConfigFileId) => {
    setSelectedFileId(nextId);
  };

  const handleCopyJson = async () => {
    const textToCopy = activeFile.draftText;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify(
      hideSensitiveInEditor
        ? `Copied redacted JSON from ${activeFile.path.split('/').pop()}`
        : `Copied full JSON from ${activeFile.path.split('/').pop()}`
    );
    window.setTimeout(() => setCopied(false), 1800);
  };

  // JSON EDITOR handlers
  const handleDraftChange = (nextText: string) => {
    setFiles((prev) => ({
      ...prev,
      [selectedFileId]: {
        ...prev[selectedFileId],
        draftText: nextText,
      },
    }));
  };

  const handleEditorScroll = () => {
    if (!textareaRef.current) return;
    if (gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
    if (preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue =
        activeFile.draftText.substring(0, start) +
        '  ' +
        activeFile.draftText.substring(end);
      handleDraftChange(nextValue);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  const handleFormatJson = () => {
    if (!activeValidation.valid || !activeValidation.parsed) return;
    const formatted = JSON.stringify(activeValidation.parsed, null, 2);
    handleDraftChange(formatted);
    onNotify(`Formatted ${activeFile.path.split('/').pop()}`);
  };

  const handleSaveEditorChanges = () => {
    if (!activeValidation.valid || !activeValidation.parsed || !isEditorDirty) {
      return;
    }

    const mergedSavedData = restoreRedactedSecrets(
      activeValidation.parsed,
      activeFile.savedData
    ) as Record<string, unknown>;

    setFiles((prev) => ({
      ...prev,
      [selectedFileId]: {
        ...prev[selectedFileId],
        savedData: mergedSavedData,
        draftText: serializeForEditor(mergedSavedData, hideSensitiveInEditor),
      },
    }));

    setJustSavedInEditor(true);
    onNotify(`Saved changes to ${activeFile.path.split('/').pop()}`);
  };

  const handleDiscardEditorChanges = () => {
    setFiles((prev) => ({
      ...prev,
      [selectedFileId]: {
        ...prev[selectedFileId],
        draftText: serializeForEditor(
          prev[selectedFileId].savedData,
          hideSensitiveInEditor
        ),
      },
    }));
    onNotify(`Discarded unsaved edits in ${activeFile.path.split('/').pop()}`);
  };

  const handleConfirmReset = () => {
    setResetModalOpen(false);
    const fresh = createInitialConfigFiles(true);
    for (const id of FILE_ORDER) {
      fresh[id].runtimeData = deepClone(files[id].runtimeData);
    }
    setHideSensitiveInEditor(true);
    setRevealedTableSecrets(new Set());
    setFiles(fresh);
    setTableSearchQuery('');
    setShowMismatchesOnly(false);
    setJustSavedInEditor(true);
    onNotify('All server configuration files reset to factory defaults');
  };

  return (
    <div className="space-y-6">
      {/* Contextual Important Callout — shown dynamically only on mismatch or saved JSON edits */}
      {showImportantCallout && (
        <DsCallout variant="important">
          Some configuration changes require restarting DocServer services to apply.
          {totalMismatchCount > 0 && (
            <span className="ml-1.5 font-mono text-[13px] text-[#555555]">
              ({totalMismatchCount}{' '}
              {totalMismatchCount === 1 ? 'parameter differs' : 'parameters differ'}{' '}
              from running DocServer)
            </span>
          )}
        </DsCallout>
      )}

      {/* Main Card: Server Configuration */}
      <SettingsCard>
        {/* Row 1: Card Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                Server Configuration
              </h2>
              {activeValidation.valid ? (
                <DsBadge
                  variant="positive"
                  title={`${activeFile.path} passed JSON syntax validation`}
                >
                  Config Valid
                </DsBadge>
              ) : (
                <DsBadge
                  variant="negative"
                  title={activeValidation.errorMessage ?? 'Invalid JSON syntax'}
                >
                  Syntax Error
                </DsBadge>
              )}
            </div>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Validate *.json configs, compare file vs. running DocServer values, and edit
              parameters
            </p>
          </div>

          {/* Right: Clean File Selector Dropdown (file path only) */}
          <div className="shrink-0 min-w-[260px] sm:min-w-[360px]">
            <DsSelect<ConfigFileId>
              compact
              mono
              ariaLabel="Select configuration JSON file"
              value={selectedFileId}
              onChange={handleSelectFile}
              options={FILE_ORDER.map((id) => ({
                value: id,
                label: files[id].path,
              }))}
            />
          </div>
        </div>

        {/* Row 2: Segmented Control ONLY (JSON EDITOR first & default, FILE vs. RUNTIME second) */}
        <div className="mb-5">
          <DsSegmentedControl<ConfigViewMode>
            ariaLabel="Configuration view mode"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { id: 'editor', label: 'JSON EDITOR' },
              { id: 'compare', label: 'FILE vs. RUNTIME' },
            ]}
          />
        </div>

        {/* TAB 1: JSON EDITOR (Default) */}
        {viewMode === 'editor' && (
          <div>
            {/* Compact Warning Callout on JSON syntax error */}
            {!activeValidation.valid && (
              <DsCallout variant="warning" title="JSON Syntax Error" className="mb-4">
                <span className="font-semibold text-[#333333]">
                  Line {activeValidation.errorLine ?? 1}
                  {activeValidation.errorColumn
                    ? `, Column ${activeValidation.errorColumn}`
                    : ''}
                  :
                </span>{' '}
                <code className="font-mono text-[14px] text-[#AB1C26]">
                  {activeValidation.errorMessage}
                </code>
              </DsCallout>
            )}

            {/* Syntax-Highlighted Line-Numbered JSON Editor */}
            <div
              className={`border rounded-[4px] overflow-hidden transition-colors ${
                activeValidation.valid ? 'border-[#E2E2E2]' : 'border-[#CB0000]'
              }`}
            >
              {/* Code Block Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#EFEFEF] dark:bg-[#494B5B] border-b border-[#E2E2E2] dark:border-[#585A6D]">
                {/* Left: File path + line count */}
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[13px] text-[#333333] truncate">
                    {activeFile.path}
                  </span>
                  <span
                    className="text-[13px] font-mono text-[#666666] tabular-nums whitespace-nowrap"
                    aria-label={`${editorLines.length} lines`}
                  >
                    {editorLines.length} lines
                  </span>
                  {isEditorDirty && (
                    <span className="text-[12px] font-semibold text-[#FF6F3D] whitespace-nowrap">
                      · Unsaved edits
                    </span>
                  )}
                </div>

                {/* Right: Hide sensitive values Switch + Copy JSON button */}
                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <DsSwitch
                      id="editor-hide-sensitive"
                      checked={hideSensitiveInEditor}
                      onChange={handleToggleEditorHideSensitive}
                      ariaLabel="Hide sensitive values"
                    />
                    <label
                      htmlFor="editor-hide-sensitive"
                      className="text-[13px] font-normal leading-[1.4] text-[#333333] select-none cursor-pointer whitespace-nowrap"
                    >
                      Hide sensitive values
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center justify-center gap-1.5 h-[32px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#CCCCCC] hover:bg-[#F9FAFB] hover:border-[#999999] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#FF6F3D]"
                  >
                    {copied ? (
                      <Check
                        className="w-3.5 h-3.5 text-[#228047] shrink-0"
                        strokeWidth={2.2}
                      />
                    ) : (
                      <Copy
                        className="w-3.5 h-3.5 text-[#666666] shrink-0"
                        strokeWidth={1.8}
                      />
                    )}
                    <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
              </div>

              {/* Gutter + Synchronized Syntax-Highlighted Layered Editor */}
              <div className="flex h-[420px] bg-[#FFFFFF] dark:bg-[#323440]">
                <div
                  ref={gutterRef}
                  aria-hidden="true"
                  className="w-12 py-3 bg-[#FAFAFA] dark:bg-[#2C2E39] border-r border-[#E2E2E2] dark:border-[#585A6D] overflow-hidden select-none text-right font-mono text-[14px] leading-[1.6] text-[#888888] dark:text-[#9092A6] tabular-nums shrink-0"
                >
                  {editorLines.map((_, idx) => {
                    const lineNum = idx + 1;
                    const isErrorLine =
                      !activeValidation.valid &&
                      activeValidation.errorLine === lineNum;
                    return (
                      <div
                        key={lineNum}
                        className={`pr-3 ${
                          isErrorLine
                            ? 'bg-[#F9D9DB] dark:bg-[#4A1D1D] text-[#AB1C26] dark:text-[#FCA5A5] font-bold'
                            : ''
                        }`}
                      >
                        {lineNum}
                      </div>
                    );
                  })}
                </div>

                <div className="relative flex-1 h-full overflow-hidden bg-[#FFFFFF] dark:bg-[#323440]">
                  {/* Synchronized syntax-highlighted backdrop */}
                  <pre
                    ref={preRef}
                    aria-hidden="true"
                    className="absolute inset-0 z-0 m-0 px-4 py-3 font-mono font-normal text-[14px] leading-[1.6] tracking-normal [tab-size:2] whitespace-pre overflow-hidden pointer-events-none select-none"
                  >
                    {editorLines.map((line, idx) => (
                      <React.Fragment key={idx}>
                        {renderSyntaxHighlightedJsonLine(line)}
                        {idx < editorLines.length - 1 ? '\n' : ''}
                      </React.Fragment>
                    ))}
                    {'\n'}
                  </pre>

                  {/* Transparent editable textarea cleanly layered over syntax-highlighted <pre> */}
                  <textarea
                    ref={textareaRef}
                    value={activeFile.draftText}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    onScroll={handleEditorScroll}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    wrap="off"
                    aria-label={`Edit ${activeFile.path}`}
                    className="relative z-10 w-full h-full border-0 resize-none bg-transparent px-4 py-3 font-mono font-normal text-[14px] leading-[1.6] tracking-normal [tab-size:2] text-transparent [-webkit-text-fill-color:transparent] caret-[#333333] dark:caret-[#F4F4F6] selection:bg-[#FF6F3D]/20 focus:outline-none overflow-auto whitespace-pre"
                  />
                </div>
              </div>
            </div>

            {/* Editor Action Bar */}
            <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="grid grid-cols-2 gap-3 w-full md:w-auto md:flex md:items-center md:gap-3">
                <button
                  type="button"
                  disabled={!activeValidation.valid}
                  onClick={handleFormatJson}
                  className="w-full md:w-auto inline-flex items-center justify-center h-[56px] md:h-[40px] px-4 rounded-[6px] bg-[#FFFFFF] border border-[#CCCCCC] hover:bg-[#F9FAFB] hover:border-[#999999] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap disabled:bg-[#F5F5F5] disabled:text-[#999999] disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#FF6F3D]"
                >
                  Format JSON
                </button>

                <button
                  type="button"
                  disabled={!isEditorDirty || !activeValidation.valid}
                  onClick={handleSaveEditorChanges}
                  className={`w-full md:w-auto inline-flex items-center justify-center h-[56px] md:h-[40px] px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#FF6F3D] ${
                    isEditorDirty && activeValidation.valid
                      ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                      : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                  }`}
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  disabled={!isEditorDirty}
                  onClick={handleDiscardEditorChanges}
                  className="col-span-2 md:col-span-1 w-full md:w-auto inline-flex items-center justify-center gap-1.5 h-[56px] md:h-[40px] px-4 rounded-[6px] bg-[#FFFFFF] border border-[#CCCCCC] hover:bg-[#F9FAFB] hover:border-[#999999] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap disabled:bg-[#F5F5F5] disabled:text-[#999999] disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#D1D5DB]"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>Discard Changes</span>
                </button>
              </div>

              {hideSensitiveInEditor && (
                <p className="font-mono text-[13px] leading-[1.3] text-[#666666]">
                  Redacted placeholders are preserved on save.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FILE vs. RUNTIME (Comparison Table) */}
        {viewMode === 'compare' && (
          <div>
            {!activeValidation.valid && (
              <DsCallout
                variant="warning"
                title="Unsaved Syntax Error in JSON Editor"
                className="mb-4"
                action={
                  <button
                    type="button"
                    onClick={() => setViewMode('editor')}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 h-[56px] md:h-[36px] px-3.5 rounded-[6px] bg-[#FFFFFF] border border-[#CCCCCC] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#333333] whitespace-nowrap transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#CB0000]" />
                    <span>Fix in JSON Editor</span>
                  </button>
                }
              >
                Line {activeValidation.errorLine ?? 1}
                {activeValidation.errorColumn
                  ? `, Column ${activeValidation.errorColumn}`
                  : ''}
                :{' '}
                <span className="font-mono text-[13px] text-[#333333]">
                  {activeValidation.errorMessage}
                </span>
                . Showing last saved valid configuration below.
              </DsCallout>
            )}

            {/* Single Compact Filter Bar directly above the table */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
              {/* Left: Search input + Show mismatches only checkbox + Show all secrets toggle */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative w-full sm:w-[260px]">
                  <Search
                    className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.8}
                  />
                  <input
                    type="text"
                    value={tableSearchQuery}
                    onChange={(e) => setTableSearchQuery(e.target.value)}
                    placeholder="Search keys or values..."
                    aria-label="Search keys or values"
                    className={`${dsInputClass({ compact: true })} pl-9 pr-8`}
                  />
                  {tableSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setTableSearchQuery('')}
                      aria-label="Clear search"
                      className="p-1 rounded-[4px] text-[#666666] hover:text-[#333333] absolute right-2 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <DsCheckbox
                  id="config-mismatches-only"
                  checked={showMismatchesOnly}
                  onChange={setShowMismatchesOnly}
                  label="Show mismatches only"
                />

                {activeSensitiveRowIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleAllSecrets}
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#FF6F3D] hover:text-[#E85E2E] transition-colors whitespace-nowrap focus:outline-none focus-visible:underline"
                  >
                    {allActiveSecretsRevealed ? (
                      <>
                        <EyeOff className="w-4 h-4 shrink-0" strokeWidth={2} />
                        <span>Hide all</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 shrink-0" strokeWidth={2} />
                        <span>Show all secrets</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Right: Parameter counter */}
              <div className="text-[14px] font-normal leading-[1.5] text-[#666666] tabular-nums shrink-0">
                Showing{' '}
                <span className="font-semibold text-[#333333]">
                  {filteredRows.length}
                </span>{' '}
                of {activeRows.length} parameters
                {activeMismatchCount > 0 && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#333333] font-semibold">
                      {activeMismatchCount} require restart
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* DS Table (#E2E2E2 borders / #EFEFEF header) */}
            <div className="border border-[#E2E2E2] rounded-[4px] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[860px]">
                <thead>
                  <tr className="bg-[#EFEFEF] border-b border-[#E2E2E2]">
                    <th className="py-3 px-4 text-[13px] font-semibold text-[#333333] w-[48%]">
                      Parameter Key
                    </th>
                    <th className="py-3 px-4 text-[13px] font-semibold text-[#333333] w-[19%]">
                      File Value (JSON)
                    </th>
                    <th className="py-3 px-4 text-[13px] font-semibold text-[#333333] w-[19%]">
                      Running in DS (Applied)
                    </th>
                    <th className="py-3 px-4 text-[13px] font-semibold text-[#333333] w-[14%]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E2E2] dark:divide-[#585A6D] bg-[#FFFFFF] dark:bg-[#3A3C49]">
                  {filteredRows.length > 0 ? (
                    filteredRows.map((row) => {
                      const isMismatch = row.status === 'restart-required';
                      const isEnvOverride = row.status === 'env-override';
                      const isRowRevealed = revealedTableSecrets.has(
                        `${selectedFileId}:${row.key}`
                      );
                      const isMasked = row.isSensitive && !isRowRevealed;

                      return (
                        <tr
                          key={row.key}
                          className={`transition-colors ${
                            isMismatch
                              ? 'bg-[#FFFBEB] dark:bg-[#4A3B23]'
                              : 'bg-[#FFFFFF] dark:bg-[#3A3C49] hover:bg-[#FAFAFA] dark:hover:bg-[#494B5B]'
                          }`}
                        >
                          {/* Column 1: Parameter Key */}
                          <td className="py-3.5 px-4 align-top">
                            <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#333333] break-words">
                              {renderCleanDotPath(row.key)}
                            </code>
                          </td>

                          {/* Column 2: File Value (JSON) — Read-only with Per-Row Secret Eye Toggle */}
                          <td className="py-3.5 px-4 align-top">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`font-mono text-[14px] leading-[1.4] break-all tabular-nums ${
                                  isMasked
                                    ? 'text-[#666666] tracking-[0.06em]'
                                    : isMismatch
                                      ? 'font-bold text-[#333333]'
                                      : 'font-normal text-[#555555]'
                                }`}
                              >
                                {formatTableValue(row.fileValue, isMasked)}
                              </span>

                              {row.isSensitive && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleRowSecret(row.key)}
                                  aria-label={
                                    isRowRevealed
                                      ? `Hide secret value for ${row.key}`
                                      : `Show secret value for ${row.key}`
                                  }
                                  title={isRowRevealed ? 'Hide' : 'Show'}
                                  className="p-1 rounded-[4px] text-[#666666] hover:text-[#333333] hover:bg-[#EFEFEF] transition-colors shrink-0"
                                >
                                  {isRowRevealed ? (
                                    <EyeOff className="w-3.5 h-3.5" strokeWidth={2} />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Column 3: Running in DS (Applied) */}
                          <td className="py-3.5 px-4 align-top">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`font-mono text-[14px] leading-[1.4] break-all tabular-nums ${
                                  isMasked
                                    ? 'text-[#666666] tracking-[0.06em]'
                                    : isMismatch
                                      ? 'font-bold text-[#333333]'
                                      : 'font-normal text-[#555555]'
                                }`}
                              >
                                {formatTableValue(row.runtimeValue, isMasked)}
                              </span>

                              {row.isSensitive && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleRowSecret(row.key)}
                                  aria-label={
                                    isRowRevealed
                                      ? `Hide runtime secret for ${row.key}`
                                      : `Show runtime secret for ${row.key}`
                                  }
                                  title={isRowRevealed ? 'Hide' : 'Show'}
                                  className="p-1 rounded-[4px] text-[#666666] hover:text-[#333333] hover:bg-[#EFEFEF] transition-colors shrink-0"
                                >
                                  {isRowRevealed ? (
                                    <EyeOff className="w-3.5 h-3.5" strokeWidth={2} />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                                  )}
                                </button>
                              )}
                            </div>
                            {isEnvOverride && row.envVar && (
                              <div className="mt-0.5 font-mono text-[12px] leading-[1.2] text-[#666666]">
                                ENV: {row.envVar}
                              </div>
                            )}
                          </td>

                          {/* Column 4: Status Badge */}
                          <td className="py-3.5 px-4 align-top">
                            {row.status === 'synced' && (
                              <DsBadge variant="positive">Synced</DsBadge>
                            )}
                            {row.status === 'restart-required' && (
                              <DsBadge variant="important">Restart Required</DsBadge>
                            )}
                            {row.status === 'env-override' && (
                              <DsBadge
                                variant="neutral"
                                title={
                                  row.envVar
                                    ? `Overridden by environment variable ${row.envVar}`
                                    : 'Overridden by environment variable'
                                }
                              >
                                ENV Override
                              </DsBadge>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-10 px-4 text-center">
                        <p className="text-[14px] font-normal leading-[1.5] text-[#666666]">
                          {showMismatchesOnly && !tableSearchQuery.trim()
                            ? `All parameters in ${activeFile.path.split('/').pop()} are synced with the running DocServer service.`
                            : 'No configuration parameters match your current filter.'}
                        </p>
                        {(showMismatchesOnly || tableSearchQuery.trim()) && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowMismatchesOnly(false);
                              setTableSearchQuery('');
                            }}
                            className="mt-2 text-[14px] font-normal text-[#FF6F3D] underline hover:text-[#E85E2E]"
                          >
                            Clear filters
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SettingsCard>

      {/* Bottom Card: Danger Zone — Reset Configuration (Keep Existing) */}
      <SettingsCard danger>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldAlert className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#991B1B]">
                Reset Configuration
              </h2>
              <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-normal text-[#666666]">
                This will reset all configuration settings to their default values. This action
                cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EF4444] ${DS_DANGER_OUTLINE_CLASS}`}
          >
            Reset Configuration
          </button>
        </div>
      </SettingsCard>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset server configuration?"
        description="All custom Document Server parameters in local.json, default.json, and production-linux.json will be reverted to factory defaults. This action cannot be undone."
        confirmLabel="Reset Configuration"
        confirmVariant="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
