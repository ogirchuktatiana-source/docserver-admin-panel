import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image,
  Languages,
  MessageSquare,
  ScanSearch,
  ScanText,
  Server,
  Terminal,
} from 'lucide-react';
import {
  ASSIGNMENT_TASKS,
  AssignmentTaskId,
  ConfiguredModel,
  McpServerEntry,
} from './aiData';
import {
  FormFooter,
  SettingsCard,
  StatusBadge,
  ToggleSwitch,
} from '../settings/SettingsShared';
import {
  DsBadge,
  DsInputErrorTip,
  DsSelect,
  dsInputClass,
} from '../ds/DesignSystem';

const TASK_ICON_MAP: Record<AssignmentTaskId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'ai-chat': MessageSquare,
  code: Code2,
  summarization: FileText,
  translation: Languages,
  'text-analysis': ScanSearch,
  'image-generation': Image,
  ocr: ScanText,
  vision: Eye,
};

interface ModelAssignmentTabProps {
  models: ConfiguredModel[];
  onManageModels: () => void;
  onNotify: (message: string) => void;
}

interface AssignmentState {
  defaultModelId: string;
  overrides: Record<AssignmentTaskId, string>;
}

const INITIAL_OVERRIDES: Record<AssignmentTaskId, string> = {
  'ai-chat': 'default',
  code: 'model-claude',
  summarization: 'default',
  translation: 'default',
  'text-analysis': 'default',
  'image-generation': 'default',
  ocr: 'default',
  vision: 'default',
};

export function ModelAssignmentTab({
  models,
  onManageModels,
  onNotify,
}: ModelAssignmentTabProps) {
  const activeModels = useMemo(() => models.filter((m) => m.active), [models]);

  const initialDefaultId = activeModels[0]?.id ?? '';
  const [savedState, setSavedState] = useState<AssignmentState>({
    defaultModelId: initialDefaultId,
    overrides: INITIAL_OVERRIDES,
  });
  const [formState, setFormState] = useState<AssignmentState>({
    defaultModelId: initialDefaultId,
    overrides: INITIAL_OVERRIDES,
  });

  const effectiveDefaultId = activeModels.some((m) => m.id === formState.defaultModelId)
    ? formState.defaultModelId
    : activeModels[0]?.id ?? '';

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const getEffectiveModel = (taskId: AssignmentTaskId): ConfiguredModel | undefined => {
    const override = formState.overrides[taskId];
    const targetId =
      override && override !== 'default' && activeModels.some((m) => m.id === override)
        ? override
        : effectiveDefaultId;
    return activeModels.find((m) => m.id === targetId);
  };

  return (
    <div className="space-y-6">
      <SettingsCard>
        {/* Top Section: Default Model */}
        <div className="pb-6 border-b border-[#E5E7EB]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                Default Model
              </h2>
              <p className="mt-0.5 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Primary model used for all editor AI features unless overridden below
              </p>
            </div>
            <button
              type="button"
              onClick={onManageModels}
              className="text-[14px] font-normal text-[#FF6F3D] hover:underline hover:text-[#E85E2E] whitespace-nowrap self-start sm:self-center cursor-pointer"
            >
              Manage AI models
            </button>
          </div>

          <div className="max-w-[420px]">
            <label htmlFor="default-ai-model" className="sr-only">
              Default model
            </label>
            <DsSelect
              id="default-ai-model"
              value={effectiveDefaultId}
              disabled={activeModels.length === 0}
              placeholder="No active models available"
              ariaLabel="Default model"
              options={activeModels.map((m) => ({
                value: m.id,
                label: `${m.profileName} (${m.providerName})`,
              }))}
              onChange={(nextVal) =>
                setFormState((prev) => ({ ...prev, defaultModelId: nextVal }))
              }
            />
          </div>
        </div>

        {/* Custom Models per Task (8 rows) */}
        <div className="pt-6">
          <div className="mb-4">
            <h3 className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
              Custom Models per Task
            </h3>
            <p className="mt-0.5 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
              Override the default model for specific editor capabilities based on supported tasks
            </p>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {ASSIGNMENT_TASKS.map((task) => {
              const Icon = TASK_ICON_MAP[task.id];
              const currentValue =
                formState.overrides[task.id] !== 'default' &&
                activeModels.some((m) => m.id === formState.overrides[task.id])
                  ? formState.overrides[task.id]
                  : 'default';
              const effectiveModel = getEffectiveModel(task.id);
              const missingCapability =
                effectiveModel !== undefined && !effectiveModel.tasks.includes(task.requiredTag);

              const matchingModels = activeModels.filter((m) =>
                m.tasks.includes(task.requiredTag)
              );
              const otherModels = activeModels.filter((m) => !m.tasks.includes(task.requiredTag));

              return (
                <div
                  key={task.id}
                  className="py-4 first:pt-2 last:pb-1 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-[8px] bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center text-[#333333] shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                          {task.label}
                        </span>
                        <DsBadge variant="neutral">
                          {task.requiredTag}
                        </DsBadge>
                      </div>
                      <p className="mt-0.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                        {task.description}
                      </p>
                      {missingCapability && (
                        <div className="mt-1.5">
                          <DsBadge variant="important">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            <span>
                              Selected model ({effectiveModel.profileName}) lacks the &ldquo;
                              {task.requiredTag}&rdquo; capability
                            </span>
                          </DsBadge>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="md:w-[290px] shrink-0">
                    <DsSelect
                      ariaLabel={`Model for ${task.label}`}
                      value={currentValue}
                      disabled={activeModels.length === 0}
                      compact
                      options={[
                        {
                          value: 'default',
                          label: `Default model${
                            activeModels.find((m) => m.id === effectiveDefaultId)
                              ? ` (${activeModels.find((m) => m.id === effectiveDefaultId)?.profileName})`
                              : ''
                          }`,
                        },
                        ...matchingModels.map((m) => ({
                          value: m.id,
                          label: `${m.profileName} (${m.providerName})`,
                          description: `Compatible (${task.requiredTag})`,
                        })),
                        ...otherModels.map((m) => ({
                          value: m.id,
                          label: `${m.profileName} (${m.providerName})`,
                          description: `Missing ${task.requiredTag}`,
                        })),
                      ]}
                      onChange={(nextVal) =>
                        setFormState((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            [task.id]: nextVal,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SettingsCard>

      <FormFooter
        isDirty={isDirty}
        onSave={() => {
          setSavedState(formState);
          onNotify('AI model task assignments saved');
        }}
        onReset={() => {
          setFormState(savedState);
          onNotify('Model assignments restored to last saved values');
        }}
      />
    </div>
  );
}

const STARTER_MCP_JSON = `{
  "mcpServers": {}
}`;

const SAMPLE_MCP_JSON = `{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/var/onlyoffice/docs"]
    },
    "postgres-analytics": {
      "url": "https://mcp.internal.local/postgres/sse"
    }
  }
}`;

function parseMcpConfig(raw: string):
  | { valid: true; servers: McpServerEntry[] }
  | { valid: false; error: string } {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, error: 'Configuration root must be a JSON object.' };
    }
    if (
      !('mcpServers' in parsed) ||
      typeof parsed.mcpServers !== 'object' ||
      parsed.mcpServers === null ||
      Array.isArray(parsed.mcpServers)
    ) {
      return {
        valid: false,
        error: 'Configuration must include an "mcpServers" object.',
      };
    }

    const entries: McpServerEntry[] = Object.entries(parsed.mcpServers).map(
      ([name, cfg]) => {
        const record = cfg && typeof cfg === 'object' ? (cfg as Record<string, unknown>) : {};
        let detail = 'Configured MCP endpoint';
        if (typeof record.url === 'string') {
          detail = record.url;
        } else if (typeof record.command === 'string') {
          const args = Array.isArray(record.args)
            ? record.args.filter((a): a is string => typeof a === 'string').join(' ')
            : '';
          detail = args ? `${record.command} ${args}` : record.command;
        }
        return {
          name,
          commandOrUrl: detail,
          enabled: true,
        };
      }
    );

    return { valid: true, servers: entries };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}

export function McpServersTab({ onNotify }: { onNotify: (message: string) => void }) {
  const [savedJson, setSavedJson] = useState<string>(STARTER_MCP_JSON);
  const [draftJson, setDraftJson] = useState<string>(STARTER_MCP_JSON);
  const [servers, setServers] = useState<McpServerEntry[]>([]);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const validation = useMemo(() => parseMcpConfig(draftJson), [draftJson]);

  const handleOpenEditor = () => {
    setDraftJson(savedJson);
    setIsEditing(true);
  };

  const handleSaveMcp = () => {
    if (!validation.valid) return;
    // Preserve previous enabled flags for matching server names
    const prevEnabled = new Map(servers.map((s) => [s.name, s.enabled]));
    const nextServers = validation.servers.map((s) => ({
      ...s,
      enabled: prevEnabled.has(s.name) ? Boolean(prevEnabled.get(s.name)) : true,
    }));
    setSavedJson(draftJson);
    setServers(nextServers);
    setIsEditing(false);
    onNotify(
      nextServers.length > 0
        ? `Saved MCP configuration (${nextServers.length} ${
            nextServers.length === 1 ? 'server' : 'servers'
          })`
        : 'MCP server configuration cleared'
    );
  };

  const handleToggleServer = (name: string, enabled: boolean) => {
    setServers((prev) => prev.map((s) => (s.name === name ? { ...s, enabled } : s)));
    onNotify(`MCP server "${name}" ${enabled ? 'enabled' : 'disabled'} in AI chat`);
  };

  return (
    <SettingsCard>
      {isEditing ? (
        <div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                Configure MCP Servers
              </h2>
              <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Define Model Context Protocol servers in JSON format using the{' '}
                <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] px-1.5 py-0.5 rounded-[4px] text-[#333333]">
                  mcpServers
                </code>{' '}
                schema.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDraftJson(SAMPLE_MCP_JSON)}
              className="w-full md:w-auto h-[56px] md:h-9 inline-flex items-center justify-center px-3.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[13px] md:text-[12px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0"
            >
              Load Sample JSON
            </button>
          </div>

          <textarea
            rows={11}
            value={draftJson}
            onChange={(e) => setDraftJson(e.target.value)}
            spellCheck={false}
            aria-label="MCP Servers JSON Configuration"
            className={`w-full bg-white border rounded-[4px] px-3 py-2.5 font-mono font-normal text-[16px] md:text-[14px] leading-[1.4] text-[#333333] focus:outline-none focus:ring-2 transition-colors ${
              validation.valid
                ? 'border-[#D1D5DB] focus:border-[#CCCCCC] focus:ring-[#FF6F3D]/20'
                : 'border-[#CB0000] focus:border-[#CB0000] focus:ring-[#CB0000]/15'
            }`}
          />

          {!validation.valid && (
            <DsInputErrorTip>{validation.error}</DsInputErrorTip>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
            <button
              type="button"
              disabled={!validation.valid}
              onClick={handleSaveMcp}
              className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap ${
                validation.valid
                  ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                  : 'bg-[#FF6F3D]/45 cursor-not-allowed'
              }`}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftJson(savedJson);
                setIsEditing(false);
              }}
              className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : servers.length === 0 ? (
        /* Empty State */
        <div className="py-10 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-[10px] bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center text-[#666666] mb-4">
            <Server className="w-6 h-6" strokeWidth={1.7} />
          </div>
          <h2 className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
            No MCP servers configured
          </h2>
          <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666] max-w-[420px]">
            Connect Model Context Protocol servers to expose external tools to AI chat
          </p>
          <button
            type="button"
            onClick={handleOpenEditor}
            className="mt-5 w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
          >
            Configure MCP Servers
          </button>
        </div>
      ) : (
        /* Configured State */
        <div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#F3F4F6]">
            <div>
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                MCP Servers
              </h2>
              <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                Toggle individual Model Context Protocol servers to control available AI chat tools
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenEditor}
              className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0"
            >
              Edit Configuration
            </button>
          </div>

          <div className="divide-y divide-[#F3F4F6] mt-2">
            {servers.map((server) => (
              <div
                key={server.name}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-[8px] bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] shrink-0 mt-0.5">
                    <Terminal className="w-4 h-4" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                        {server.name}
                      </span>
                      <StatusBadge variant={server.enabled ? 'green' : 'gray'}>
                        {server.enabled ? 'Enabled' : 'Disabled'}
                      </StatusBadge>
                    </div>
                    <code className="mt-1 block font-mono font-normal text-[14px] leading-[1.4] text-[#555555] break-all">
                      {server.commandOrUrl}
                    </code>
                  </div>
                </div>

                <ToggleSwitch
                  checked={server.enabled}
                  onChange={(checked) => handleToggleServer(server.name, checked)}
                  ariaLabel={`Toggle MCP server ${server.name}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </SettingsCard>
  );
}

interface WebSearchState {
  enabled: boolean;
  engine: 'exa' | 'tavily' | 'brave' | 'serper';
  apiKey: string;
}

const INITIAL_WEB_SEARCH: WebSearchState = {
  enabled: false,
  engine: 'exa',
  apiKey: '',
};

const ENGINE_KEY_URLS: Record<WebSearchState['engine'], string> = {
  exa: 'https://dashboard.exa.ai/api-keys',
  tavily: 'https://app.tavily.com/home',
  brave: 'https://api.search.brave.com/app/keys',
  serper: 'https://serper.dev/api-key',
};

export function WebSearchTab({ onNotify }: { onNotify: (message: string) => void }) {
  const [savedState, setSavedState] = useState<WebSearchState>(INITIAL_WEB_SEARCH);
  const [formState, setFormState] = useState<WebSearchState>(INITIAL_WEB_SEARCH);
  const [showKey, setShowKey] = useState(false);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);
  const isDisabled = !formState.enabled;

  return (
    <div className="space-y-6">
      <SettingsCard>
        {/* Header Row with Status Pill + Toggle Switch */}
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F3F4F6]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                Web Search
              </h2>
              <StatusBadge variant={formState.enabled ? 'green' : 'gray'}>
                {formState.enabled ? 'Enabled' : 'Disabled'}
              </StatusBadge>
            </div>
            <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
              Allow AI chat assistants to retrieve real-time web results while editing documents
            </p>
          </div>

          <ToggleSwitch
            id="web-search-toggle"
            checked={formState.enabled}
            onChange={(enabled) => setFormState((prev) => ({ ...prev, enabled }))}
            ariaLabel="Enable Web Search"
          />
        </div>

        {/* Form Fields (dimmed & disabled when toggle is OFF) */}
        <div
          className={`pt-5 grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity duration-150 ${
            isDisabled ? 'opacity-60' : ''
          }`}
        >
          <div>
            <label
              htmlFor="web-search-engine"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Web Search Engine
            </label>
            <DsSelect<WebSearchState['engine']>
              id="web-search-engine"
              disabled={isDisabled}
              value={formState.engine}
              ariaLabel="Web Search Engine"
              options={[
                { value: 'exa', label: 'Exa' },
                { value: 'tavily', label: 'Tavily' },
                { value: 'brave', label: 'Brave Search' },
                { value: 'serper', label: 'Serper' },
              ]}
              onChange={(nextEngine) =>
                setFormState((prev) => ({
                  ...prev,
                  engine: nextEngine,
                }))
              }
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="web-search-api-key"
                className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]"
              >
                API Key
              </label>
              <a
                href={ENGINE_KEY_URLS[formState.engine]}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 text-[14px] font-normal ${
                  isDisabled
                    ? 'text-[#9CA3AF] pointer-events-none'
                    : 'text-[#FF6F3D] underline hover:text-[#E85E2E]'
                }`}
              >
                <span>Get API key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="relative">
              <input
                id="web-search-api-key"
                type={showKey ? 'text' : 'password'}
                disabled={isDisabled}
                autoComplete="new-password"
                value={formState.apiKey}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="Enter search engine API key"
                className={`${dsInputClass({ mono: true, disabled: isDisabled })} pr-10 placeholder:font-sans`}
              />
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>
        </div>
      </SettingsCard>

      <FormFooter
        isDirty={isDirty}
        onSave={() => {
          setSavedState(formState);
          onNotify(
            formState.enabled
              ? `Web Search enabled using ${formState.engine.toUpperCase()}`
              : 'Web Search disabled and saved'
          );
        }}
        onReset={() => {
          setFormState(savedState);
          onNotify('Web Search settings restored to last saved values');
        }}
      />
    </div>
  );
}
