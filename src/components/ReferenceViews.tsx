import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { NavSectionId } from '../types';
import { DS_DANGER_OUTLINE_CLASS, DsBadge, DsSelect, DsTabs, dsInputClass } from './ds/DesignSystem';

interface SectionViewProps {
  onNotify: (message: string) => void;
  onReturnToDashboard: () => void;
}

export function StatisticsView({ onNotify }: SectionViewProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'editors' | 'live-viewer'>('all');

  const showEditors = activeTab === 'all' || activeTab === 'editors';
  const showViewer = activeTab === 'all' || activeTab === 'live-viewer';

  return (
    <div className="w-full max-w-[1160px]">
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          Statistics
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Real-time connection and session metrics
        </p>
      </header>

      {/* Tabs */}
      <DsTabs<'all' | 'editors' | 'live-viewer'>
        ariaLabel="Statistics tabs"
        idPrefix="ref-stats"
        className="mb-8"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'all', label: 'ALL' },
          { id: 'editors', label: 'EDITORS' },
          { id: 'live-viewer', label: 'LIVE VIEWER' },
        ]}
      />

      <div className="mb-5">
        <h2 className="text-[18px] font-bold leading-[1.35] md:text-[22px] md:leading-[1.5] tracking-[-0.02em] text-[#333333]">Current connections</h2>
        <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
          Real-time active sessions and remaining capacity before limit.
        </p>
      </div>

      {/* Row 1: Usage Cards */}
      <div
        className={`grid grid-cols-1 ${
          showEditors && showViewer ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
        } gap-6 mb-6`}
      >
        {showEditors && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6">
            <h3 className="text-[16px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">Editors</h3>
            <p className="text-[14px] font-normal leading-[1.5] text-[#666666] mt-0.5">
              Active editing sessions and availability
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between text-[14px] font-semibold text-[#333333] mb-2">
                <span>Editor Usage</span>
                <span className="font-mono font-normal text-[#555555] tabular-nums">24 / 100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#EBEBEB] overflow-hidden">
                <div className="h-full w-[24%] rounded-full bg-[#15803D]" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Active</div>
                  <div className="text-[12px] text-[#666666]">Users currently editing documents</div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-bold text-[#333333] tabular-nums">24</div>
                  <div className="text-[12px] text-[#666666]">Sessions</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Remaining</div>
                  <div className="text-[12px] text-[#666666]">Editor sessions before limit</div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-bold text-[#15803D] tabular-nums">76</div>
                  <div className="text-[12px] text-[#666666]">Available</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showViewer && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6">
            <h3 className="text-[16px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">Live Viewer</h3>
            <p className="text-[14px] font-normal leading-[1.5] text-[#666666] mt-0.5">
              Active read-only sessions and availability
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between text-[14px] font-semibold text-[#333333] mb-2">
                <span className="inline-flex items-center gap-1.5">
                  Viewer Usage
                  <Info className="w-3.5 h-3.5 text-[#666666]" />
                </span>
                <span className="font-mono font-normal text-[#555555] tabular-nums">496 / 500</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#EBEBEB] overflow-hidden">
                <div className="h-full w-[99%] rounded-full bg-[#DC2626]" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Active</div>
                  <div className="text-[12px] text-[#666666]">Users currently viewing documents</div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-bold text-[#333333] tabular-nums">496</div>
                  <div className="text-[12px] text-[#666666]">Sessions</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Remaining</div>
                  <div className="text-[12px] text-[#666666]">Viewer sessions before limit</div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-bold text-[#DC2626] tabular-nums">4</div>
                  <div className="text-[12px] text-[#666666]">Available</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Row 2: Peak & Average */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {[
          {
            title: 'Peak Concurrent Sessions',
            subtitle: 'Maximum concurrent connections during different time periods',
          },
          {
            title: 'Average Concurrent Sessions',
            subtitle: 'Average concurrent connections during different time periods',
          },
        ].map((panel) => (
          <div key={panel.title} className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6">
            <h3 className="text-[16px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">{panel.title}</h3>
            <p className="text-[14px] font-normal leading-[1.5] text-[#666666] mt-0.5">{panel.subtitle}</p>

            <div className="mt-6 space-y-5">
              {showEditors && (
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Editors</div>
                  <div className="text-[12px] text-[#666666] mb-3">
                    Active editing sessions and availability
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center">
                    {[
                      { val: '12', lbl: 'Last Hour' },
                      { val: '18', lbl: '24 Hours' },
                      { val: '20', lbl: 'Week' },
                      { val: '24', lbl: 'Month' },
                    ].map((stat) => (
                      <div key={stat.lbl}>
                        <div className="text-[18px] font-bold text-[#333333] tabular-nums">
                          {stat.val}
                        </div>
                        <div className="text-[12px] text-[#666666]">{stat.lbl}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showEditors && showViewer && <div className="border-t border-[#E5E7EB]" />}

              {showViewer && (
                <div>
                  <div className="text-[14px] font-semibold text-[#333333]">Live Viewer</div>
                  <div className="text-[12px] text-[#666666] mb-3">
                    Active read-only sessions and availability
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center">
                    {[
                      { val: '23', lbl: 'Last Hour' },
                      { val: '42', lbl: '24 Hours' },
                      { val: '49', lbl: 'Week' },
                      { val: '56', lbl: 'Month' },
                    ].map((stat) => (
                      <div key={stat.lbl}>
                        <div className="text-[18px] font-bold text-[#333333] tabular-nums">
                          {stat.val}
                        </div>
                        <div className="text-[12px] text-[#666666]">{stat.lbl}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onNotify('Statistics report downloaded (docserver-stats.csv)')}
        className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
      >
        Download Report
      </button>
    </div>
  );
}

export function AiConfigurationView({ onNotify }: SectionViewProps) {
  const [models, setModels] = useState([
    {
      id: 'gpt-5',
      name: 'GPT-5',
      provider: 'OpenAI',
      endpoint: 'https://api.openai.com/v1',
      tasks: ['Text', 'Images', 'Coding Help', 'Visual Analysis'],
      active: true,
    },
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'Google AI',
      endpoint: 'https://generativelanguage.googleapis.com/v1',
      tasks: ['Realtime Tasks', 'Coding Help', 'Embeddings'],
      active: false,
    },
  ]);

  const toggleModel = (id: string) => {
    setModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
    const target = models.find((m) => m.id === id);
    if (target) {
      onNotify(`${target.name} ${target.active ? 'deactivated' : 'activated'}`);
    }
  };

  return (
    <div className="w-full max-w-[1160px]">
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          AI configuration
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Add and select AI models for different tasks.
        </p>
      </header>

      <DsTabs<'connected' | 'settings' | 'add'>
        ariaLabel="AI configuration tabs"
        idPrefix="ref-ai"
        className="mb-8"
        activeTab="connected"
        onChange={() => {}}
        tabs={[
          { id: 'connected', label: 'CONNECTED MODELS' },
          { id: 'settings', label: 'SETTINGS' },
          { id: 'add', label: 'ADD AI MODELS' },
        ]}
      />

      <h2 className="text-[18px] font-bold leading-[1.35] md:text-[22px] md:leading-[1.5] tracking-[-0.02em] text-[#333333] mb-5">Configured Models</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {models.map((model) => (
          <div
            key={model.id}
            className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">{model.name}</h3>
                  <p className="text-[14px] font-normal leading-[1.5] text-[#666666] mt-0.5">Provider: {model.provider}</p>
                </div>
                <DsBadge variant={model.active ? 'positive' : 'neutral'}>
                  {model.active ? 'Active' : 'Inactive'}
                </DsBadge>
              </div>

              <div className="mt-5">
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333]">API Endpoint</div>
                <div className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] mt-1 break-all">
                  {model.endpoint}
                </div>
              </div>

              <div className="mt-5">
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2">
                  Supported Tasks
                </div>
                <div className="flex flex-wrap gap-2">
                  {model.tasks.map((task) => (
                    <span
                      key={task}
                      className="text-[12px] text-[#333333] border border-[#E5E7EB] rounded-[6px] px-2.5 py-1 bg-[#FAFAFA]"
                    >
                      {task}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
              <button
                type="button"
                onClick={() => toggleModel(model.id)}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[14px] font-medium transition-colors whitespace-nowrap ${
                  model.active
                    ? 'bg-white border border-[#D1D5DB] text-[#333333] hover:bg-[#F9FAFB]'
                    : 'bg-[#333333] text-white hover:bg-[#1A1A1A]'
                }`}
              >
                {model.active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => onNotify(`Protected preset: ${model.name} cannot be removed in demo`)}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[14px] transition-colors whitespace-nowrap ${DS_DANGER_OUTLINE_CLASS}`}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IpFilteringView({ onNotify }: SectionViewProps) {
  const [actionType, setActionType] = useState<'Allow' | 'Deny'>('Allow');
  const [inputValue, setInputValue] = useState('');
  const [rules, setRules] = useState<Array<{ id: string; type: 'Allow' | 'Deny'; value: string }>>([
    { id: '1', type: 'Allow', value: '192.168.1.0/24' },
    { id: '2', type: 'Allow', value: '192.188.1.0/24' },
    { id: '3', type: 'Deny', value: 'all' },
  ]);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setRules((prev) => [...prev, { id: String(Date.now()), type: actionType, value: trimmed }]);
    setInputValue('');
    onNotify(`Added ${actionType} rule for ${trimmed}`);
  };

  return (
    <div className="w-full max-w-[1160px]">
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          Security Settings
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure IP filtering, authentication, and security policies
        </p>
      </header>

      <DsTabs<'ip-filtering' | 'jwt' | 'policies'>
        ariaLabel="Security settings tabs"
        idPrefix="ref-security"
        className="mb-8"
        activeTab="ip-filtering"
        onChange={() => {}}
        tabs={[
          { id: 'ip-filtering', label: 'IP FILTERING' },
          { id: 'jwt', label: 'JWT SETTINGS' },
          { id: 'policies', label: 'SECURITY POLICIES' },
        ]}
      />

      <h2 className="text-[18px] font-bold leading-[1.35] md:text-[22px] md:leading-[1.5] tracking-[-0.02em] text-[#333333]">Access Rules</h2>
      <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666] mb-5">
        Configure nginx-style allow/deny rules for granular access control
      </p>

      <form onSubmit={handleAddRule} className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="md:w-[220px]">
          <DsSelect<'Allow' | 'Deny'>
            ariaLabel="Rule action"
            value={actionType}
            onChange={setActionType}
            options={[
              { value: 'Allow', label: 'Allow' },
              { value: 'Deny', label: 'Deny' },
            ]}
          />
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter value (e.g. 10.0.0.0/24)"
          className={`${dsInputClass({ mono: true })} flex-1 placeholder:font-sans`}
        />

        <button
          type="submit"
          className="w-full md:w-auto h-[56px] md:h-[48px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium whitespace-nowrap transition-colors"
        >
          Add Rule
        </button>
      </form>

      <div className="divide-y divide-[#EFEFEF] border-b border-[#E2E2E2] mb-6">
        {rules.map((rule) => (
          <div key={rule.id} className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5F5F5] transition-colors">
            <div className="flex items-center gap-4 min-w-0">
              <DsBadge
                variant={rule.type === 'Allow' ? 'positive' : 'negative'}
                className="min-w-[64px] justify-center"
              >
                {rule.type}
              </DsBadge>
              <code className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555] truncate">{rule.value}</code>
            </div>

            <button
              type="button"
              onClick={() => {
                setRules((prev) => prev.filter((r) => r.id !== rule.id));
                onNotify(`Removed ${rule.type} rule for ${rule.value}`);
              }}
              className={`px-4 py-1.5 rounded-[6px] text-[13px] transition-colors shrink-0 ${DS_DANGER_OUTLINE_CLASS}`}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onNotify('Security access rules saved')}
        className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
      >
        Save Changes
      </button>
    </div>
  );
}

interface GenericSectionViewProps {
  sectionId: NavSectionId;
  onReturnToDashboard: () => void;
}

const SECTION_META: Record<string, { title: string; subtitle: string }> = {
  examples: {
    title: 'Examples',
    subtitle: 'Manage Document Server integration test examples and sample endpoints',
  },
  'file-limits': {
    title: 'File Limits',
    subtitle: 'Configure maximum upload sizes and conversion limits for documents',
  },
  expiration: {
    title: 'Expiration',
    subtitle: 'Control session lifetimes, document cache retention, and link expiry',
  },
  'request-filtering': {
    title: 'Request Filtering',
    subtitle: 'Configure outbound request validation and private IP protection rules',
  },
  'wopi-settings': {
    title: 'WOPI Settings',
    subtitle: 'Enable and configure Web Application Open Platform Interface integration',
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Manage webhook alerts and administrative system notification channels',
  },
  'logger-config': {
    title: 'Logger Config',
    subtitle: 'Adjust DocServer service log verbosity and output formatting',
  },
  settings: {
    title: 'Settings',
    subtitle: 'General Document Server configuration and environment parameters',
  },
  'forgotten-files': {
    title: 'Forgotten Files',
    subtitle: 'Review and recover unsaved documents from interrupted editing sessions',
  },
  'health-check': {
    title: 'Health Check',
    subtitle: 'Verify Document Server service readiness, database, and queue status',
  },
  'change-password': {
    title: 'Change Password',
    subtitle: 'Update the administrator password for the DocServer Admin Panel',
  },
};

export function GenericSectionView({ sectionId, onReturnToDashboard }: GenericSectionViewProps) {
  const meta = SECTION_META[sectionId] ?? {
    title: 'Administration',
    subtitle: 'Manage ONLYOFFICE Document Server settings',
  };

  return (
    <div className="w-full max-w-[1160px]">
      <header className="mb-8">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          {meta.title}
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">{meta.subtitle}</p>
      </header>

      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">{meta.title} Configuration</h2>
          <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">
            All system parameters for this module are operating with default Enterprise Edition settings.
          </p>
        </div>
        <button
          type="button"
          onClick={onReturnToDashboard}
          className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-white text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
