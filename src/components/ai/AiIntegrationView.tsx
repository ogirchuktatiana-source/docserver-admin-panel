import React, { useMemo, useState } from 'react';
import {
  AiTabId,
  BUILTIN_PROVIDERS,
  ConfiguredModel,
  INITIAL_CONFIGURED_MODELS,
  ProviderConfig,
} from './aiData';
import { CustomProvidersModal } from './CustomProvidersModal';
import { AddModelTab, ConnectedModelsTab } from './ConnectedAndAddTabs';
import {
  McpServersTab,
  ModelAssignmentTab,
  WebSearchTab,
} from './AssignmentMcpSearchTabs';
import { DsTabs } from '../ds/DesignSystem';

interface AiIntegrationViewProps {
  onNotify: (message: string) => void;
}

const AI_TABS: Array<{ id: AiTabId; label: string }> = [
  { id: 'connected-models', label: 'CONNECTED MODELS' },
  { id: 'add-models', label: 'ADD AI MODELS' },
  { id: 'model-assignment', label: 'MODEL ASSIGNMENT' },
  { id: 'mcp-servers', label: 'MCP SERVERS' },
  { id: 'web-search', label: 'WEB SEARCH' },
];

export function AiIntegrationView({ onNotify }: AiIntegrationViewProps) {
  const [activeTab, setActiveTab] = useState<AiTabId>('connected-models');
  const [models, setModels] = useState<ConfiguredModel[]>(INITIAL_CONFIGURED_MODELS);
  const [customProviders, setCustomProviders] = useState<ProviderConfig[]>([]);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const allProviders = useMemo(
    () => [...BUILTIN_PROVIDERS, ...customProviders],
    [customProviders]
  );

  const handleToggleActive = (id: string) => {
    const target = models.find((m) => m.id === id);
    setModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
    if (target) {
      onNotify(`${target.profileName} ${target.active ? 'deactivated' : 'activated'}`);
    }
  };

  const handleUpdateModel = (updated: ConfiguredModel) => {
    setModels((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    onNotify(`Updated model "${updated.profileName}"`);
  };

  const handleDeleteModel = (id: string) => {
    const target = models.find((m) => m.id === id);
    setModels((prev) => prev.filter((m) => m.id !== id));
    if (target) {
      onNotify(`Deleted model "${target.profileName}"`);
    }
  };

  const handleAddModel = (model: ConfiguredModel) => {
    setModels((prev) => [model, ...prev]);
    setActiveTab('connected-models');
    onNotify(`Connected "${model.profileName}" (${model.providerName})`);
  };

  const handleAddCustomProvider = (provider: ProviderConfig) => {
    setCustomProviders((prev) => [...prev, provider]);
    onNotify(`Custom provider "${provider.name}" imported`);
  };

  const handleRemoveCustomProvider = (id: string) => {
    const target = customProviders.find((p) => p.id === id);
    setCustomProviders((prev) => prev.filter((p) => p.id !== id));
    if (target) {
      onNotify(`Custom provider "${target.name}" removed`);
    }
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          AI Integration
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure AI providers, assign models to editor tasks, manage MCP servers, and enable
          web search
        </p>
      </header>

      {/* Full-page 5-Tab Navigation Bar */}
      <DsTabs
        ariaLabel="AI Integration sections"
        idPrefix="ai"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        tabs={AI_TABS}
      />

      {/* Active Tab Panel */}
      <div
        role="tabpanel"
        id={`ai-panel-${activeTab}`}
        aria-labelledby={`ai-tab-${activeTab}`}
      >
        {activeTab === 'connected-models' && (
          <ConnectedModelsTab
            models={models}
            onToggleActive={handleToggleActive}
            onUpdateModel={handleUpdateModel}
            onDeleteModel={handleDeleteModel}
            onOpenAddTab={() => setActiveTab('add-models')}
            onOpenCustomProviders={() => setCustomModalOpen(true)}
          />
        )}

        {activeTab === 'add-models' && (
          <AddModelTab
            providers={allProviders}
            onAddModel={handleAddModel}
            onOpenCustomProviders={() => setCustomModalOpen(true)}
            onNotify={onNotify}
          />
        )}

        {activeTab === 'model-assignment' && (
          <ModelAssignmentTab
            models={models}
            onManageModels={() => setActiveTab('connected-models')}
            onNotify={onNotify}
          />
        )}

        {activeTab === 'mcp-servers' && <McpServersTab onNotify={onNotify} />}

        {activeTab === 'web-search' && <WebSearchTab onNotify={onNotify} />}
      </div>

      {/* Custom Providers Modal */}
      <CustomProvidersModal
        open={customModalOpen}
        customProviders={customProviders}
        onAddProvider={handleAddCustomProvider}
        onRemoveProvider={handleRemoveCustomProvider}
        onClose={() => setCustomModalOpen(false)}
      />
    </div>
  );
}
