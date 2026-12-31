/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { Sidebar, OnlyOfficeLogo, ThemeMode } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { StatisticsView } from './components/StatisticsView';
import { GenericSectionView } from './components/ReferenceViews';
import { SettingsView } from './components/settings/SettingsView';
import { SettingsTabId } from './components/settings/SettingsShared';
import { HealthCheckView } from './components/HealthCheckView';
import { LoggerConfigView } from './components/LoggerConfigView';
import { ForgottenFilesView } from './components/ForgottenFilesView';
import { NotificationsView } from './components/NotificationsView';
import { WopiSettingsView } from './components/WopiSettingsView';
import { ChangePasswordView } from './components/ChangePasswordView';
import { ExpirationView } from './components/ExpirationView';
import { AiIntegrationView } from './components/ai/AiIntegrationView';
import { FileLimitsView } from './components/FileLimitsView';
import { IpFilteringView } from './components/IpFilteringView';
import { RequestFilteringView } from './components/RequestFilteringView';
import { ExamplesView } from './components/ExamplesView';
import {
  RestartableServiceId,
  ServiceRestartBanner,
  ServiceRestartModal,
  ServiceRestartStatus,
} from './components/ServiceRestartModal';
import { NavSectionId } from './types';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return window.localStorage.getItem('oo-docserver-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [settingsTab, setSettingsTab] = useState<SettingsTabId>('configuration');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [activeSection]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem('oo-docserver-theme', theme);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [theme]);

  // Global Service Restart State
  const [restartModalOpen, setRestartModalOpen] = useState(false);
  const [restartRequired, setRestartRequired] = useState(false);
  const [restartStatus, setRestartStatus] = useState<ServiceRestartStatus>('idle');
  const [restartVersion, setRestartVersion] = useState(0);
  const [restartedServices, setRestartedServices] = useState<RestartableServiceId[]>([
    'DocService',
    'Converter',
    'SpellChecker',
  ]);
  const restartTimerRef = useRef<number | null>(null);

  const handleNotify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const handleMarkRestartRequired = useCallback(() => {
    setRestartRequired(true);
    setRestartStatus((prev) => (prev === 'completed' ? 'idle' : prev));
  }, []);

  const handleConfirmRestartServices = useCallback(
    (selected: RestartableServiceId[]) => {
      if (selected.length === 0) return;
      setRestartModalOpen(false);
      setRestartedServices(selected);
      setRestartStatus('restarting');

      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }

      restartTimerRef.current = window.setTimeout(() => {
        setRestartStatus('completed');
        setRestartRequired(false);
        setRestartVersion((prev) => prev + 1);
        handleNotify(`Restarted ${selected.join(', ')} successfully`);
      }, 1400);
    },
    [handleNotify]
  );

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    setActiveSection('dashboard');
    handleNotify('Admin session refreshed — signed in as Administrator');
  };

  const isRestarting = restartStatus === 'restarting';
  const showRestartBanner =
    restartStatus === 'restarting' ||
    restartStatus === 'completed' ||
    restartRequired;

  const restartBannerNode = showRestartBanner ? (
    <ServiceRestartBanner
      status={restartStatus}
      restartRequired={restartRequired}
      restartedServices={restartedServices}
      onDismissCompleted={() => setRestartStatus('idle')}
    />
  ) : null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-[#3A3C49] text-[#333333] dark:text-[#F4F4F6]">
      {/* Mobile Header Bar — Exact X/Y match with open mobile sidebar drawer */}
      <header className="lg:hidden sticky top-0 z-30 flex items-start justify-between gap-2 pl-6 pr-4 pt-4 pb-3.5 bg-[#FAFAFA] dark:bg-[#323440] border-b border-[#E5E7EB] dark:border-[#585A6D] select-none">
        <button
          type="button"
          onClick={() => setActiveSection('dashboard')}
          className="text-left min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[6px] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 h-10">
            <OnlyOfficeLogo />
            <span className="text-[19px] font-bold tracking-[0.03em] text-[#333333] dark:text-[#F4F4F6] leading-none">
              ONLYOFFICE
            </span>
          </div>
          <div className="mt-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#808080] dark:text-[#A6A8B8] uppercase whitespace-nowrap leading-tight">
            DOCSERVER ADMIN PANEL
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-[6px] text-[#444444] dark:text-[#BCBECA] hover:bg-[#EBEBEB] dark:hover:bg-[#494B5B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6 shrink-0"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="2.5"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M3 5.5C3 4.11929 4.11929 3 5.5 3H9.5V21H5.5C4.11929 21 3 19.8807 3 18.5V5.5Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </header>

      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => {
          if (section === 'settings') {
            setSettingsTab('configuration');
          }
          setActiveSection(section);
        }}
        onLogout={() => setLogoutModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        theme={theme}
        onChangeTheme={setTheme}
      />

      {/* Main Workspace Area (Content + Subtle Disclaimer Footer) */}
      <div className="flex-1 min-w-0 flex flex-col bg-white dark:bg-[#3A3C49]">
        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 px-4 py-5 md:px-8 md:py-8 lg:px-12 lg:py-10">
        {activeSection === 'dashboard' && (
          <DashboardView
            onNotify={handleNotify}
            onManageLicense={() => {
              setSettingsTab('license');
              setActiveSection('settings');
            }}
            onNavigate={(section, targetSettingsTab) => {
              if (section === 'settings') {
                setSettingsTab(targetSettingsTab ?? 'configuration');
              }
              setActiveSection(section);
            }}
            onOpenRestartModal={() => setRestartModalOpen(true)}
            isRestarting={isRestarting}
            restartRequired={restartRequired}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'statistics' && (
          <StatisticsView
            onNotify={handleNotify}
            onReturnToDashboard={() => setActiveSection('dashboard')}
          />
        )}
        {activeSection === 'ai-integration' && (
          <AiIntegrationView onNotify={handleNotify} />
        )}
        {activeSection === 'examples' && <ExamplesView onNotify={handleNotify} />}
        {activeSection === 'file-limits' && <FileLimitsView onNotify={handleNotify} />}
        {activeSection === 'ip-filtering' && (
          <IpFilteringView
            onNotify={handleNotify}
            onOpenRestartModal={() => setRestartModalOpen(true)}
            onMarkRestartRequired={handleMarkRestartRequired}
            isRestarting={isRestarting}
            restartRequired={restartRequired}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'request-filtering' && (
          <RequestFilteringView
            onNotify={handleNotify}
            onOpenRestartModal={() => setRestartModalOpen(true)}
            onMarkRestartRequired={handleMarkRestartRequired}
            isRestarting={isRestarting}
            restartRequired={restartRequired}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'expiration' && <ExpirationView onNotify={handleNotify} />}
        {activeSection === 'wopi-settings' && (
          <WopiSettingsView
            onNotify={handleNotify}
            onNavigateIpFiltering={() => setActiveSection('ip-filtering')}
            onMarkRestartRequired={handleMarkRestartRequired}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'notifications' && (
          <NotificationsView onNotify={handleNotify} />
        )}
        {activeSection === 'logger-config' && <LoggerConfigView onNotify={handleNotify} />}
        {activeSection === 'settings' && (
          <SettingsView
            key={settingsTab}
            initialTab={settingsTab}
            onNotify={handleNotify}
            onOpenRestartModal={() => setRestartModalOpen(true)}
            onMarkRestartRequired={handleMarkRestartRequired}
            isRestarting={isRestarting}
            restartStatus={restartStatus}
            restartRequired={restartRequired}
            restartVersion={restartVersion}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'forgotten-files' && (
          <ForgottenFilesView onNotify={handleNotify} />
        )}
        {activeSection === 'health-check' && (
          <HealthCheckView
            onNotify={handleNotify}
            onOpenRestartModal={() => setRestartModalOpen(true)}
            isRestarting={isRestarting}
            restartRequired={restartRequired}
            restartBanner={restartBannerNode}
          />
        )}
        {activeSection === 'change-password' && (
          <ChangePasswordView onNotify={handleNotify} />
        )}
        {activeSection !== 'dashboard' &&
          activeSection !== 'statistics' &&
          activeSection !== 'ai-integration' &&
          activeSection !== 'examples' &&
          activeSection !== 'file-limits' &&
          activeSection !== 'ip-filtering' &&
          activeSection !== 'request-filtering' &&
          activeSection !== 'expiration' &&
          activeSection !== 'wopi-settings' &&
          activeSection !== 'notifications' &&
          activeSection !== 'logger-config' &&
          activeSection !== 'settings' &&
          activeSection !== 'forgotten-files' &&
          activeSection !== 'health-check' &&
          activeSection !== 'change-password' && (
            <GenericSectionView
              sectionId={activeSection}
              onReturnToDashboard={() => setActiveSection('dashboard')}
            />
          )}
        </main>

        {/* Subtle Global Prototype Disclaimer Footer */}
        <footer
          aria-label="Prototype disclaimer"
          className="w-full py-2 px-4 sm:px-6 border-t border-[#E5E7EB] dark:border-[#585A6D] bg-[#FAFAFA] dark:bg-[#323440] text-[12px] leading-[1.45] text-[#666666] dark:text-[#A6A8B8]"
        >
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5">
              <Info
                className="w-[14px] h-[14px] shrink-0 text-[#808080] dark:text-[#9092A6]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>Interactive UI Prototype</span>
            </span>
            <span className="text-[#CCCCCC] dark:text-[#666980]" aria-hidden="true">
              ·
            </span>
            <span>Demo data only (not a live server)</span>
            <span className="text-[#CCCCCC] dark:text-[#666980]" aria-hidden="true">
              ·
            </span>
            <span>
              Designed by{' '}
              <span className="font-semibold text-[#333333] dark:text-[#F4F4F6]">
                Tatiana Ogirchuk
              </span>
            </span>
          </div>
        </footer>
      </div>

      {/* Global Service Restart Confirmation Modal */}
      <ServiceRestartModal
        open={restartModalOpen}
        onCancel={() => setRestartModalOpen(false)}
        onConfirm={handleConfirmRestartServices}
      />

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[420px] p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="logout-modal-title"
                className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
              >
                Log out of Admin Panel?
              </h2>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                aria-label="Close dialog"
                className="p-1 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-[14px] font-normal leading-[1.5] text-[#666666]">
              You will need to sign in again with your DocServer administrator credentials to make configuration changes.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-[#FF6F3D] hover:bg-[#E85E2E] text-[14px] font-medium text-white whitespace-nowrap transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#1A1A1A] dark:bg-[#323440] dark:border dark:border-[#585A6D] text-white dark:text-[#F4F4F6] px-4 py-3 rounded-[8px] text-[13px] font-medium shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
