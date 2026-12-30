import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { FormFooter } from './settings/SettingsShared';
import { DsBadge, DsTabs, dsInputClass } from './ds/DesignSystem';

interface ExpirationViewProps {
  onNotify: (message: string) => void;
}

type ExpirationTabId = 'garbage-collection' | 'session-management';

interface ExpirationFormState {
  cacheCleanupCron: string;
  autosavePresenceCron: string;
  cacheRetentionSeconds: string;
  filesRemovedAtOnce: string;
  sessionIdleTimeout: string;
  sessionAbsoluteTimeout: string;
}

const INITIAL_EXPIRATION_STATE: ExpirationFormState = {
  cacheCleanupCron: '00 00 */1 * * *',
  autosavePresenceCron: '0 */2 * * * *',
  cacheRetentionSeconds: '3600',
  filesRemovedAtOnce: '100',
  sessionIdleTimeout: '1h',
  sessionAbsoluteTimeout: '30d',
};

function describeCron6(expr: string): string {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 6) {
    return 'Custom 6-field schedule';
  }
  const [sec, min, hour, dom, mon, dow] = parts;
  const allWildcards = dom === '*' && mon === '*' && dow === '*';

  if (allWildcards) {
    if ((sec === '0' || sec === '00') && (min === '0' || min === '00') && hour === '*/1') {
      return 'Runs every hour';
    }
    const hourStep = hour.match(/^\*\/(\d+)$/);
    if ((sec === '0' || sec === '00') && (min === '0' || min === '00') && hourStep) {
      const n = Number(hourStep[1]);
      return n === 1 ? 'Runs every hour' : `Runs every ${n} hours`;
    }
    const minStep = min.match(/^\*\/(\d+)$/);
    if ((sec === '0' || sec === '00') && minStep && hour === '*') {
      const n = Number(minStep[1]);
      return n === 1 ? 'Runs every minute' : `Runs every ${n} minutes`;
    }
    const secStep = sec.match(/^\*\/(\d+)$/);
    if (secStep && min === '*' && hour === '*') {
      const n = Number(secStep[1]);
      return n === 1 ? 'Runs every second' : `Runs every ${n} seconds`;
    }
    if ((sec === '0' || sec === '00') && /^\d+$/.test(min) && /^\d+$/.test(hour)) {
      return `Runs daily at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
    }
  }

  return 'Custom cron schedule';
}

export function ExpirationView({ onNotify }: ExpirationViewProps) {
  const [activeTab, setActiveTab] = useState<ExpirationTabId>('garbage-collection');
  const [savedState, setSavedState] = useState<ExpirationFormState>(INITIAL_EXPIRATION_STATE);
  const [formState, setFormState] = useState<ExpirationFormState>(INITIAL_EXPIRATION_STATE);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const handleSave = () => {
    setSavedState(formState);
    onNotify('Expiration and cleanup settings saved successfully');
  };

  const handleReset = () => {
    setFormState(savedState);
    onNotify('Expiration settings restored to last saved values');
  };

  const cacheScheduleText = describeCron6(formState.cacheCleanupCron);
  const autosaveScheduleText = describeCron6(formState.autosavePresenceCron);

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          Expiration
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure garbage collection schedules and user session expiration timeouts
        </p>
      </header>

      {/* Tab Navigation Bar */}
      <DsTabs
        ariaLabel="Expiration configuration tabs"
        idPrefix="expiration"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        tabs={[
          { id: 'garbage-collection', label: 'GARBAGE COLLECTION' },
          { id: 'session-management', label: 'SESSION MANAGEMENT' },
        ]}
      />

      <div className="space-y-6">
        {/* Tab 1: GARBAGE COLLECTION */}
        {activeTab === 'garbage-collection' && (
          <div
            role="tabpanel"
            id="expiration-panel-garbage-collection"
            aria-labelledby="expiration-tab-garbage-collection"
          >
            <section className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
              <div className="mb-6">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Garbage Collection
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Define automated cron schedules and retention limits for temporary Document
                  Server files
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Row 1, Left: Cache Cleanup Cron Expression */}
                <div>
                  <label
                    htmlFor="cache-cleanup-cron"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Cache Cleanup Cron Expression
                  </label>
                  <input
                    id="cache-cleanup-cron"
                    type="text"
                    value={formState.cacheCleanupCron}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, cacheCleanupCron: e.target.value }))
                    }
                    placeholder="00 00 */1 * * *"
                    className={dsInputClass({ mono: true })}
                  />
                  <div className="mt-2">
                    <DsBadge variant="neutral">
                      <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                      <span>{cacheScheduleText}</span>
                    </DsBadge>
                  </div>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    6-field cron expression (sec min hour day month weekday)
                  </p>
                </div>

                {/* Row 1, Right: Auto-Save & Presence Cleanup Cron Expression */}
                <div>
                  <label
                    htmlFor="autosave-presence-cron"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Auto-Save &amp; Presence Cleanup Cron Expression
                  </label>
                  <input
                    id="autosave-presence-cron"
                    type="text"
                    value={formState.autosavePresenceCron}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, autosavePresenceCron: e.target.value }))
                    }
                    placeholder="0 */2 * * * *"
                    className={dsInputClass({ mono: true })}
                  />
                  <div className="mt-2">
                    <DsBadge variant="neutral">
                      <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                      <span>{autosaveScheduleText}</span>
                    </DsBadge>
                  </div>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    6-field cron expression (sec min hour day month weekday)
                  </p>
                </div>

                {/* Row 2, Left: Cache File Retention Time (seconds) */}
                <div>
                  <label
                    htmlFor="cache-retention-seconds"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Cache File Retention Time (seconds)
                  </label>
                  <input
                    id="cache-retention-seconds"
                    type="number"
                    min={0}
                    step={60}
                    value={formState.cacheRetentionSeconds}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, cacheRetentionSeconds: e.target.value }))
                    }
                    placeholder="3600"
                    className={`${dsInputClass({ mono: true })} tabular-nums`}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Time in seconds before cached files are removed (default: 86400 = 24 hours)
                  </p>
                </div>

                {/* Row 2, Right: Files Removed At Once */}
                <div>
                  <label
                    htmlFor="files-removed-at-once"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Files Removed At Once
                  </label>
                  <input
                    id="files-removed-at-once"
                    type="number"
                    min={1}
                    step={1}
                    value={formState.filesRemovedAtOnce}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, filesRemovedAtOnce: e.target.value }))
                    }
                    placeholder="100"
                    className={`${dsInputClass({ mono: true })} tabular-nums`}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Maximum number of expired files to remove in a single cleanup run
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 2: SESSION MANAGEMENT */}
        {activeTab === 'session-management' && (
          <div
            role="tabpanel"
            id="expiration-panel-session-management"
            aria-labelledby="expiration-tab-session-management"
          >
            <section className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
              <div className="mb-6">
                <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
                  Session Management
                </h2>
                <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
                  Configure inactivity and maximum lifetime thresholds for authenticated sessions
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: Session Idle Timeout */}
                <div>
                  <label
                    htmlFor="session-idle-timeout"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Session Idle Timeout
                  </label>
                  <input
                    id="session-idle-timeout"
                    type="text"
                    value={formState.sessionIdleTimeout}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, sessionIdleTimeout: e.target.value }))
                    }
                    placeholder="1h"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Idle timeout before an inactive session expires (e.g., &apos;30m&apos;,
                    &apos;1h&apos;, &apos;2h&apos;)
                  </p>
                </div>

                {/* Right: Session Absolute Timeout */}
                <div>
                  <label
                    htmlFor="session-absolute-timeout"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Session Absolute Timeout
                  </label>
                  <input
                    id="session-absolute-timeout"
                    type="text"
                    value={formState.sessionAbsoluteTimeout}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        sessionAbsoluteTimeout: e.target.value,
                      }))
                    }
                    placeholder="30d"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Maximum total lifetime of a session regardless of activity (e.g.,
                    &apos;24h&apos;, &apos;30d&apos;)
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Shared Bottom Footer */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>
    </div>
  );
}
