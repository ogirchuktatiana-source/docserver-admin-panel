import React from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { NavSectionId } from '../types';
import {
  OnlyOfficeLogoMark,
  SIDEBAR_ICON_MAP,
  LogoutIcon,
} from './SidebarIcons';

export type ThemeMode = 'light' | 'dark';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
}

const NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
}> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'ai-integration', label: 'AI Integration' },
  { id: 'examples', label: 'Examples' },
  { id: 'file-limits', label: 'File Limits' },
  { id: 'ip-filtering', label: 'IP Filtering' },
  { id: 'expiration', label: 'Expiration' },
  { id: 'request-filtering', label: 'Request Filtering' },
  { id: 'wopi-settings', label: 'WOPI Settings' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'logger-config', label: 'Logger Config' },
  { id: 'settings', label: 'Settings' },
  { id: 'forgotten-files', label: 'Forgotten Files' },
  { id: 'health-check', label: 'Health Check' },
  { id: 'change-password', label: 'Change Password' },
];

export function OnlyOfficeLogo() {
  return <OnlyOfficeLogoMark className="w-[30px] h-[28px] shrink-0" />;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  onLogout,
  mobileOpen,
  onCloseMobile,
  theme,
  onChangeTheme,
}: SidebarProps) {
  const renderSidebarBody = (isMobileDrawer: boolean) => (
    <div
      className={`flex h-full flex-col bg-[#FAFAFA] dark:bg-[#323440] border-r border-[#E5E7EB] dark:border-[#585A6D] shrink-0 select-none ${
        isMobileDrawer ? 'w-[280px]' : 'w-[256px]'
      }`}
    >
      {/* Brand Header */}
      {isMobileDrawer ? (
        /* Mobile Drawer Header: Exact X/Y match with closed mobile top bar (no internal close button) */
        <div className="w-full pl-6 pr-4 pt-4 pb-3.5 border-b border-[#E5E7EB] dark:border-[#585A6D] shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectSection('dashboard');
              onCloseMobile();
            }}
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
        </div>
      ) : (
        /* Desktop Fixed Sidebar Header */
        <div className="px-6 pt-6 pb-5 border-b border-[#E5E7EB] dark:border-[#585A6D] shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectSection('dashboard');
              onCloseMobile();
            }}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] rounded-[6px] cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <OnlyOfficeLogo />
              <span className="text-[19px] font-bold tracking-[0.03em] text-[#333333] dark:text-[#F4F4F6] leading-none">
                ONLYOFFICE
              </span>
            </div>
            <div className="mt-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#808080] dark:text-[#A6A8B8] uppercase whitespace-nowrap">
              DOCSERVER ADMIN PANEL
            </div>
          </button>
        </div>
      )}

      {/* Scrollable Primary Navigation List */}
      <nav
        aria-label="Admin Panel Navigation"
        className="flex-1 min-h-0 overflow-y-auto px-3 py-3.5 space-y-0.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = SIDEBAR_ICON_MAP[item.id];
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[14px] md:text-[16px] font-semibold leading-[1.5] tracking-[-0.01em] transition-colors duration-150 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
                isActive
                  ? 'bg-[#EFEFEF] dark:bg-[#494B5B] text-[#333333] dark:text-[#F4F4F6]'
                  : 'text-[#333333] dark:text-[#BCBECA] hover:bg-[#EFEFEF]/70 dark:hover:bg-[#494B5B]/70 dark:hover:text-[#F4F4F6]'
              }`}
            >
              <Icon className="w-[22px] h-[22px] shrink-0 text-current" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Pinned Bottom Footer: Theme Switcher + Logout */}
      <div className="mt-auto shrink-0 border-t border-[#E5E7EB] dark:border-[#585A6D] px-3 py-3 space-y-1.5 bg-[#FAFAFA] dark:bg-[#323440]">
        {/* Compact Light / Dark Theme Switcher */}
        <div
          role="radiogroup"
          aria-label="Color theme"
          className="grid grid-cols-2 gap-1 p-1 rounded-[8px] bg-[#EFEFEF] dark:bg-[#3A3C49] border border-[#E5E7EB]/80 dark:border-[#585A6D]"
        >
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'light'}
            onClick={() => onChangeTheme('light')}
            className={`h-[30px] inline-flex items-center justify-center gap-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
              theme === 'light'
                ? 'bg-[#FFFFFF] dark:bg-[#494B5B] text-[#333333] dark:text-[#F4F4F6] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'bg-transparent text-[#666666] dark:text-[#A6A8B8] hover:text-[#333333] dark:hover:text-[#F4F4F6]'
            }`}
          >
            <Sun
              className={`w-3.5 h-3.5 shrink-0 ${
                theme === 'light' ? 'text-[#FF6F3D]' : 'text-current'
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Light</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={theme === 'dark'}
            onClick={() => onChangeTheme('dark')}
            className={`h-[30px] inline-flex items-center justify-center gap-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D] ${
              theme === 'dark'
                ? 'bg-[#494B5B] dark:bg-[#494B5B] text-[#F4F4F6]'
                : 'bg-transparent text-[#666666] dark:text-[#A6A8B8] hover:text-[#333333] dark:hover:text-[#F4F4F6]'
            }`}
          >
            <Moon
              className={`w-3.5 h-3.5 shrink-0 ${
                theme === 'dark' ? 'text-[#FF6F3D]' : 'text-current'
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Dark</span>
          </button>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={() => {
            onLogout();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[14px] md:text-[16px] font-semibold leading-[1.5] tracking-[-0.01em] text-[#333333] dark:text-[#BCBECA] hover:bg-[#EFEFEF]/70 dark:hover:bg-[#494B5B]/70 dark:hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
        >
          <LogoutIcon className="w-[22px] h-[22px] shrink-0 text-current" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full max-h-[100dvh]">
            {renderSidebarBody(true)}
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="fixed top-4 right-4 z-20 w-10 h-10 inline-flex items-center justify-center rounded-[6px] text-white hover:bg-white/15 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-6 h-6" strokeWidth={2.2} />
          </button>
        </div>
      )}
    </>
  );
}
