import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { ProviderConfig } from './aiData';
import { DsInputErrorTip } from '../ds/DesignSystem';

interface CustomProvidersModalProps {
  open: boolean;
  customProviders: ProviderConfig[];
  onAddProvider: (provider: ProviderConfig) => void;
  onRemoveProvider: (id: string) => void;
  onClose: () => void;
}

const SAMPLE_CUSTOM_JSON = `{
  "name": "Corporate vLLM Gateway",
  "baseUrl": "https://llm.internal.company.com/v1",
  "models": ["llama-3.3-70b-int", "qwen-2.5-coder-32b"],
  "isLocal": false
}`;

export function CustomProvidersModal({
  open,
  customProviders,
  onAddProvider,
  onRemoveProvider,
  onClose,
}: CustomProvidersModalProps) {
  const [jsonText, setJsonText] = useState(SAMPLE_CUSTOM_JSON);
  const [showEditor, setShowEditor] = useState(false);

  const validation = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { valid: false as const, error: 'Root value must be a JSON object.' };
      }
      if (typeof parsed.name !== 'string' || !parsed.name.trim()) {
        return { valid: false as const, error: 'Missing required string field "name".' };
      }
      if (typeof parsed.baseUrl !== 'string' || !parsed.baseUrl.trim()) {
        return { valid: false as const, error: 'Missing required string field "baseUrl".' };
      }
      const models: string[] = Array.isArray(parsed.models)
        ? parsed.models.filter((m: unknown): m is string => typeof m === 'string' && m.trim().length > 0)
        : ['default-model'];
      return {
        valid: true as const,
        provider: {
          id: `custom-${parsed.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
          name: parsed.name.trim(),
          group: 'Custom' as const,
          defaultBaseUrl: parsed.baseUrl.trim(),
          isLocal: Boolean(parsed.isLocal),
          models: models.length > 0 ? models : ['default-model'],
        },
      };
    } catch (err) {
      return {
        valid: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      };
    }
  }, [jsonText]);

  if (!open) return null;

  const handleImport = () => {
    if (!validation.valid) return;
    onAddProvider(validation.provider);
    setShowEditor(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-providers-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[580px] p-4 md:p-6 shadow-none max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
          <div>
            <h3
              id="custom-providers-modal-title"
              className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]"
            >
              Custom Providers
            </h3>
            <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
              Import and manage custom OpenAI-compatible provider JSON configurations
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Custom Providers modal"
            className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          {/* Existing Custom Providers List */}
          <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 mb-3">
              <span className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">
                Registered Custom Providers ({customProviders.length})
              </span>
              {!showEditor && (
                <button
                  type="button"
                  onClick={() => setShowEditor(true)}
                  className="w-full md:w-auto h-[56px] md:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>Import JSON</span>
                </button>
              )}
            </div>

            {customProviders.length > 0 ? (
              <div className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-[8px]">
                {customProviders.map((prov) => (
                  <div
                    key={prov.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[16px] font-bold leading-[1.5] text-[#333333]">
                        {prov.name}
                      </div>
                      <div className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] truncate mt-0.5">
                        {prov.defaultBaseUrl}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveProvider(prov.id)}
                      aria-label={`Remove custom provider ${prov.name}`}
                      className="p-1.5 rounded-[6px] text-[#666666] hover:text-[#DC2626] hover:bg-[#FEE2E2] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[8px] border border-dashed border-[#D1D5DB] bg-[#FAFAFA] px-4 py-6 text-center text-[14px] font-normal leading-[1.5] text-[#666666]">
                No custom providers imported yet. Click{' '}
                <strong className="font-semibold text-[#333333]">Import JSON</strong> to register a
                private gateway.
              </div>
            )}
          </div>

          {/* Import JSON Editor */}
          {showEditor && (
            <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
              <label
                htmlFor="custom-provider-json"
                className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]"
              >
                Provider JSON Configuration
              </label>
              <textarea
                id="custom-provider-json"
                rows={7}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                spellCheck={false}
                className={`w-full bg-white border rounded-[4px] px-3 py-2.5 font-mono font-normal text-[16px] md:text-[14px] leading-[1.4] text-[#333333] focus:outline-none focus:ring-2 transition-colors ${
                  validation.valid
                    ? 'border-[#D1D5DB] focus:border-[#CCCCCC] focus:ring-[#FF6F3D]/20'
                    : 'border-[#CB0000] focus:border-[#CB0000] focus:ring-[#CB0000]/15'
                }`}
              />
              {!validation.valid && (
                <DsInputErrorTip>{validation.error}</DsInputErrorTip>
              )}
              <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-2.5">
                <button
                  type="button"
                  disabled={!validation.valid}
                  onClick={handleImport}
                  className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[13px] font-medium text-white transition-colors whitespace-nowrap ${
                    validation.valid
                      ? 'bg-[#FF6F3D] hover:bg-[#E85E2E]'
                      : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                  }`}
                >
                  Save Provider
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[13px] font-medium text-[#333333] transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#E5E7EB] flex items-center md:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
