import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_TASK_TAGS,
  ConfiguredModel,
  ProviderConfig,
  TaskTag,
} from './aiData';
import {
  ConfirmModal,
  SettingsCard,
  StatusBadge,
} from '../settings/SettingsShared';
import { DS_DANGER_OUTLINE_CLASS, DsSelect, dsInputClass } from '../ds/DesignSystem';

interface ConnectedModelsTabProps {
  models: ConfiguredModel[];
  onToggleActive: (id: string) => void;
  onUpdateModel: (updated: ConfiguredModel) => void;
  onDeleteModel: (id: string) => void;
  onOpenAddTab: () => void;
  onOpenCustomProviders: () => void;
}

export function ConnectedModelsTab({
  models,
  onToggleActive,
  onUpdateModel,
  onDeleteModel,
  onOpenAddTab,
  onOpenCustomProviders,
}: ConnectedModelsTabProps) {
  const [deleteTarget, setDeleteTarget] = useState<ConfiguredModel | null>(null);
  const [editTarget, setEditTarget] = useState<ConfiguredModel | null>(null);
  const [editName, setEditName] = useState('');
  const [editEndpoint, setEditEndpoint] = useState('');
  const [editTasks, setEditTasks] = useState<TaskTag[]>([]);

  const openEditModal = (model: ConfiguredModel) => {
    setEditTarget(model);
    setEditName(model.profileName);
    setEditEndpoint(model.endpoint);
    setEditTasks([...model.tasks]);
  };

  const toggleEditTask = (tag: TaskTag) => {
    setEditTasks((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !editName.trim() || !editEndpoint.trim()) return;
    onUpdateModel({
      ...editTarget,
      profileName: editName.trim(),
      endpoint: editEndpoint.trim(),
      tasks: editTasks.length > 0 ? editTasks : ['Text'],
    });
    setEditTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-bold leading-[1.35] md:text-[22px] md:leading-[1.5] tracking-[-0.02em] text-[#333333]">
            Configured Models
          </h2>
          <p className="mt-0.5 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
            {models.filter((m) => m.active).length} active of {models.length} connected AI model{' '}
            {models.length === 1 ? 'profile' : 'profiles'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full md:w-auto md:flex md:items-center md:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCustomProviders}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-3 md:px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.8} />
            <span>Custom Providers</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddTab}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-3 md:px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            <span>Add Model</span>
          </button>
        </div>
      </div>

      {/* 2-Column Grid of Model Cards */}
      {models.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {models.map((model) => (
            <SettingsCard key={model.id} className="flex flex-col justify-between h-full">
              <div>
                {/* Top row: Profile Name + Provider + Status Pill */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333] truncate">
                      {model.profileName}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                      Provider: {model.providerName}
                    </p>
                  </div>
                  <StatusBadge variant={model.active ? 'green' : 'gray'}>
                    {model.active ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </div>

                {/* API Endpoint */}
                <div className="mt-5">
                  <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                    API Endpoint
                  </div>
                  <code className="mt-1 block font-mono font-normal text-[14px] leading-[1.4] text-[#555555] break-all">
                    {model.endpoint}
                  </code>
                </div>

                {/* Supported Tasks */}
                <div className="mt-5">
                  <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2">
                    Supported Tasks
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {model.tasks.map((task) => (
                      <span
                        key={task}
                        className="inline-flex items-center px-2.5 py-1 rounded-[6px] bg-[#FAFAFA] border border-[#E5E7EB] text-[12px] font-medium text-[#333333]"
                      >
                        {task}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-6 pt-4 border-t border-[#F3F4F6] grid grid-cols-2 gap-3 md:flex md:items-center md:gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleActive(model.id)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap"
                >
                  {model.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(model)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(model)}
                  className={`col-span-2 md:col-span-1 md:ml-auto w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2.5 px-3.5 rounded-[6px] text-[13px] transition-colors whitespace-nowrap ${DS_DANGER_OUTLINE_CLASS}`}
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                  <span>Delete</span>
                </button>
              </div>
            </SettingsCard>
          ))}
        </div>
      ) : (
        <SettingsCard className="py-12 text-center">
          <h3 className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
            No AI models configured
          </h3>
          <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
            Connect a cloud, aggregator, or local AI provider to enable editor AI features.
          </p>
          <button
            type="button"
            onClick={onOpenAddTab}
            className="mt-5 w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Model</span>
          </button>
        </SettingsCard>
      )}

      {/* Edit Model Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-model-modal-title"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[540px] p-4 md:p-6 shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
              <div>
                <h3
                  id="edit-model-modal-title"
                  className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]"
                >
                  Edit AI Model
                </h3>
                <p className="mt-0.5 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Provider: {editTarget.providerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close edit modal"
                className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="pt-5 space-y-4">
              <div>
                <label
                  htmlFor="edit-model-name"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Profile Name
                </label>
                <input
                  id="edit-model-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={dsInputClass()}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-model-endpoint"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  API Endpoint
                </label>
                <input
                  id="edit-model-endpoint"
                  type="text"
                  value={editEndpoint}
                  onChange={(e) => setEditEndpoint(e.target.value)}
                  className={dsInputClass({ mono: true })}
                />
              </div>

              <div>
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2">
                  Supported Tasks
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_TASK_TAGS.map((tag) => {
                    const selected = editTasks.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleEditTask(tag)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-[12px] font-medium transition-colors ${
                          selected
                            ? 'bg-[#FFF7ED] border-[#FF6F3D] text-[#C2410C]'
                            : 'bg-white border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 text-[#FF6F3D]" />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete AI model?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.profileName}" (${deleteTarget.providerName}) from configured models. Any task assignments referencing it will fall back to the default model.`
            : ''
        }
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteModel(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

interface AddModelTabProps {
  providers: ProviderConfig[];
  onAddModel: (model: ConfiguredModel) => void;
  onOpenCustomProviders: () => void;
  onNotify: (message: string) => void;
}

export function AddModelTab({
  providers,
  onAddModel,
  onOpenCustomProviders,
  onNotify,
}: AddModelTabProps) {
  const defaultProvider = providers[0];

  const [providerId, setProviderId] = useState(defaultProvider.id);
  const [baseUrl, setBaseUrl] = useState(defaultProvider.defaultBaseUrl);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState(defaultProvider.models[0] ?? '');
  const [extraModelsByProvider, setExtraModelsByProvider] = useState<Record<string, string[]>>({});
  const [isUpdatingList, setIsUpdatingList] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<TaskTag[]>(['Text', 'Coding Help']);

  const currentProvider = useMemo(
    () => providers.find((p) => p.id === providerId) ?? providers[0],
    [providers, providerId]
  );

  const availableModels = useMemo(() => {
    const extras = extraModelsByProvider[currentProvider.id] ?? [];
    return Array.from(new Set([...currentProvider.models, ...extras]));
  }, [currentProvider, extraModelsByProvider]);

  const groupedProviders = useMemo(() => {
    const groups: Array<{ label: string; items: ProviderConfig[] }> = [
      { label: 'Cloud', items: providers.filter((p) => p.group === 'Cloud') },
      {
        label: 'Routers / Aggregators',
        items: providers.filter((p) => p.group === 'Routers / Aggregators'),
      },
      {
        label: 'Local / Self-hosted',
        items: providers.filter((p) => p.group === 'Local / Self-hosted'),
      },
      { label: 'Custom Providers', items: providers.filter((p) => p.group === 'Custom') },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [providers]);

  const providerOptions = useMemo(
    () =>
      groupedProviders.flatMap((group) =>
        group.items.map((item) => ({
          value: item.id,
          label: item.name,
          description: group.label,
        }))
      ),
    [groupedProviders]
  );

  const handleProviderChange = (nextId: string) => {
    setProviderId(nextId);
    const nextProv = providers.find((p) => p.id === nextId);
    if (nextProv) {
      setBaseUrl(nextProv.defaultBaseUrl);
      setSelectedModelId(nextProv.models[0] ?? '');
      if (nextProv.isLocal) {
        setApiKey('');
      }
    }
  };

  const handleUpdateModelsList = () => {
    if (isUpdatingList) return;
    setIsUpdatingList(true);
    window.setTimeout(() => {
      const latestVariant = `${currentProvider.models[0] || 'model'}-latest`;
      setExtraModelsByProvider((prev) => ({
        ...prev,
        [currentProvider.id]: Array.from(
          new Set([...(prev[currentProvider.id] ?? []), latestVariant])
        ),
      }));
      setIsUpdatingList(false);
      onNotify(`Fetched latest model catalog from ${currentProvider.name}`);
    }, 480);
  };

  const allTasksSelected = selectedTasks.length === ALL_TASK_TAGS.length;

  const handleToggleAllTasks = () => {
    if (allTasksSelected) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks([...ALL_TASK_TAGS]);
    }
  };

  const handleToggleTask = (tag: TaskTag) => {
    setSelectedTasks((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleReset = () => {
    const first = providers[0];
    setProviderId(first.id);
    setBaseUrl(first.defaultBaseUrl);
    setApiKey('');
    setShowApiKey(false);
    setSelectedModelId(first.models[0] ?? '');
    setProfileName('');
    setSelectedTasks(['Text', 'Coding Help']);
  };

  const requiresApiKey = !currentProvider.isLocal;
  const canSubmit =
    baseUrl.trim().length > 0 &&
    selectedModelId.trim().length > 0 &&
    selectedTasks.length > 0 &&
    (!requiresApiKey || apiKey.trim().length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const friendlyName =
      profileName.trim() || `${currentProvider.name} — ${selectedModelId}`;

    onAddModel({
      id: `model-${Date.now()}`,
      profileName: friendlyName,
      providerId: currentProvider.id,
      providerName: currentProvider.name,
      modelId: selectedModelId,
      endpoint: baseUrl.trim(),
      tasks: selectedTasks,
      active: true,
    });

    handleReset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SettingsCard>
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 mb-5 border-b border-[#F3F4F6]">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
              Connect New AI Model
            </h2>
            <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
              Choose from cloud APIs, model routers, local runtimes, or custom endpoints
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCustomProviders}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-1.5 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.8} />
            <span>Custom Providers</span>
          </button>
        </div>

        {/* 2-Column Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Provider Select */}
          <div>
            <label
              htmlFor="ai-provider-select"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Provider
            </label>
            <DsSelect
              id="ai-provider-select"
              value={providerId}
              options={providerOptions}
              onChange={handleProviderChange}
              ariaLabel="Provider"
            />
          </div>

          {/* Base URL */}
          <div>
            <label
              htmlFor="ai-base-url"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Base URL
            </label>
            <input
              id="ai-base-url"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.openai.com/v1"
              className={dsInputClass({ mono: true })}
            />
          </div>

          {/* API Key */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="ai-api-key"
                className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]"
              >
                API Key{' '}
                {currentProvider.isLocal && (
                  <span className="font-normal text-[#666666]">(Optional)</span>
                )}
              </label>
              {currentProvider.apiKeyUrl && (
                <a
                  href={currentProvider.apiKeyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[14px] font-normal text-[#FF6F3D] underline hover:text-[#E85E2E]"
                >
                  <span>Get API key</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <div className="relative">
              <input
                id="ai-api-key"
                type={showApiKey ? 'text' : 'password'}
                autoComplete="new-password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  currentProvider.isLocal
                    ? 'Leave blank for unauthenticated local runtime'
                    : `Enter your ${currentProvider.name} API key`
                }
                className={`${dsInputClass({ mono: true })} pr-10 placeholder:font-sans`}
              />
              <button
                type="button"
                onClick={() => setShowApiKey((prev) => !prev)}
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors"
              >
                {showApiKey ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.8} />
                )}
              </button>
            </div>
            {currentProvider.isLocal && (
              <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                API key is optional for local self-hosted providers ({currentProvider.name}) unless
                authentication is enabled on your host.
              </p>
            )}
          </div>

          {/* Model Dropdown + Inline Update models list Button */}
          <div>
            <label
              htmlFor="ai-model-select"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Model
            </label>
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="flex-1 min-w-0">
                <DsSelect
                  id="ai-model-select"
                  value={selectedModelId}
                  options={availableModels.map((modelName) => ({
                    value: modelName,
                    label: modelName,
                  }))}
                  onChange={setSelectedModelId}
                  ariaLabel="Model"
                  mono
                />
              </div>

              <button
                type="button"
                disabled={isUpdatingList}
                onClick={handleUpdateModelsList}
                className="w-full md:w-auto h-[56px] md:h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] disabled:opacity-65 text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#666666] shrink-0 ${isUpdatingList ? 'animate-spin' : ''}`}
                />
                <span>Update models list</span>
              </button>
            </div>
          </div>

          {/* Profile Name */}
          <div>
            <label
              htmlFor="ai-profile-name"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Profile Name
            </label>
            <input
              id="ai-profile-name"
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder={`e.g., ${currentProvider.name} Production`}
              className={dsInputClass()}
            />
          </div>

          {/* Supported Tasks (Use model for) */}
          <div className="md:col-span-2 pt-2 border-t border-[#F3F4F6]">
            <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2.5">
              Supported Tasks <span className="font-normal text-[#666666]">(Use model for)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleAllTasks}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-[13px] font-medium transition-colors ${
                  allTasksSelected
                    ? 'bg-[#FFF7ED] border-[#FF6F3D] text-[#C2410C]'
                    : 'bg-white border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                }`}
              >
                {allTasksSelected && <Check className="w-3.5 h-3.5 text-[#FF6F3D]" />}
                <span>All</span>
              </button>

              {ALL_TASK_TAGS.map((tag) => {
                const selected = selectedTasks.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTask(tag)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-[13px] font-medium transition-colors ${
                      selected
                        ? 'bg-[#FFF7ED] border-[#FF6F3D] text-[#C2410C]'
                        : 'bg-white border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-[#FF6F3D]" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </SettingsCard>

      {/* Footer */}
      <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
        <button
          type="submit"
          disabled={!canSubmit}
          className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
            canSubmit
              ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
              : 'bg-[#FF6F3D]/45 cursor-not-allowed'
          }`}
        >
          Add Model
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
