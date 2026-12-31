import React, { useState } from 'react';
import { SettingsTabId } from './SettingsShared';
import { ConfigurationTab } from './tabs/ConfigurationTab';
import { LicenseTab } from './tabs/ConfigurationAndLicenseTabs';
import { HttpsSslTab, PdfSigningTab } from './tabs/SecurityAndSigningTabs';
import { FontsTab } from './tabs/FontsTab';
import {
  AdvancedOptionsTab,
  ServicesTab,
  ShutdownTab,
} from './tabs/ServicesShutdownAdvancedTabs';
import { DsTabs } from '../ds/DesignSystem';
import {
  RestartServicesButton,
  ServiceRestartStatus,
} from '../ServiceRestartModal';

interface SettingsViewProps {
  onNotify: (message: string) => void;
  initialTab?: SettingsTabId;
  onOpenRestartModal?: () => void;
  onMarkRestartRequired?: () => void;
  isRestarting?: boolean;
  restartStatus?: ServiceRestartStatus;
  restartRequired?: boolean;
  restartVersion?: number;
  restartBanner?: React.ReactNode;
}

const SETTINGS_TABS: Array<{ id: SettingsTabId; label: string }> = [
  { id: 'configuration', label: 'CONFIGURATION' },
  { id: 'license', label: 'LICENSE' },
  { id: 'https-ssl', label: 'HTTPS / SSL' },
  { id: 'pdf-signing', label: 'PDF SIGNING' },
  { id: 'fonts', label: 'FONTS' },
  { id: 'services', label: 'SERVICES' },
  { id: 'shutdown', label: 'SHUTDOWN' },
  { id: 'advanced-options', label: 'ADVANCED OPTIONS' },
];

export function SettingsView({
  onNotify,
  initialTab = 'configuration',
  onOpenRestartModal,
  onMarkRestartRequired,
  isRestarting = false,
  restartStatus = 'idle',
  restartRequired = false,
  restartVersion = 0,
  restartBanner,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [configPendingRestart, setConfigPendingRestart] = useState(true);

  const showRestartDot =
    restartRequired || (activeTab === 'configuration' && configPendingRestart);

  // On the CONFIGURATION tab, the Important banner is managed dynamically by ConfigurationTab
  // (only showing when there is a File vs. Runtime mismatch or saved JSON edits).
  // Still display the restarting / completed status banner when an actual restart is running or just finished.
  const showSharedBanner =
    activeTab !== 'configuration' ||
    restartStatus === 'restarting' ||
    restartStatus === 'completed';

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
            Settings
          </h1>
          <p className="mt-1.5 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
            Manage server configuration, licensing, security certificates, and system services
          </p>
        </div>

        {onOpenRestartModal && (
          <div className="w-full md:w-auto shrink-0">
            <RestartServicesButton
              isRestarting={isRestarting}
              restartRequired={showRestartDot}
              onClick={onOpenRestartModal}
            />
          </div>
        )}
      </header>

      {/* Design System 8-Tab Navigation Bar */}
      <DsTabs
        tabs={SETTINGS_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        ariaLabel="Settings sections"
        idPrefix="settings"
      />

      {/* Active Tab Panel */}
      <div
        role="tabpanel"
        id={`settings-panel-${activeTab}`}
        aria-labelledby={`settings-tab-${activeTab}`}
      >
        {showSharedBanner && restartBanner}
        {activeTab === 'configuration' && (
          <ConfigurationTab
            onNotify={onNotify}
            restartVersion={restartVersion}
            restartStatus={restartStatus}
            onPendingRestartChange={setConfigPendingRestart}
          />
        )}
        {activeTab === 'license' && <LicenseTab onNotify={onNotify} />}
        {activeTab === 'https-ssl' && <HttpsSslTab onNotify={onNotify} />}
        {activeTab === 'pdf-signing' && (
          <PdfSigningTab
            onNotify={onNotify}
            onMarkRestartRequired={onMarkRestartRequired}
          />
        )}
        {activeTab === 'fonts' && (
          <FontsTab onNotify={onNotify} onMarkRestartRequired={onMarkRestartRequired} />
        )}
        {activeTab === 'services' && (
          <ServicesTab
            onNotify={onNotify}
            onMarkRestartRequired={onMarkRestartRequired}
          />
        )}
        {activeTab === 'shutdown' && <ShutdownTab onNotify={onNotify} />}
        {activeTab === 'advanced-options' && (
          <AdvancedOptionsTab
            onNotify={onNotify}
            onMarkRestartRequired={onMarkRestartRequired}
          />
        )}
      </div>
    </div>
  );
}
