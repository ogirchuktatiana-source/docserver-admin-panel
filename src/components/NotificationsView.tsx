import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Loader2, Mail } from 'lucide-react';
import { FormFooter, ToggleSwitch } from './settings/SettingsShared';
import { DsBadge, DsTabs, dsInputClass } from './ds/DesignSystem';

interface NotificationsViewProps {
  onNotify: (message: string) => void;
}

type NotificationsTabId = 'rules' | 'smtp' | 'emails';

interface NotificationRuleConfig {
  enabled: boolean;
  interval: string;
}

interface NotificationsState {
  rules: {
    expirationWarning: NotificationRuleConfig;
    expirationError: NotificationRuleConfig;
    limitEdit: NotificationRuleConfig;
  };
  smtp: {
    host: string;
    port: string;
    username: string;
    password: string;
  };
  emails: {
    fromEmail: string;
    toEmail: string;
  };
}

const INITIAL_NOTIFICATIONS_STATE: NotificationsState = {
  rules: {
    expirationWarning: { enabled: true, interval: '1d' },
    expirationError: { enabled: true, interval: '1d' },
    limitEdit: { enabled: false, interval: '1h' },
  },
  smtp: {
    host: 'localhost',
    port: '587',
    username: '',
    password: '',
  },
  emails: {
    fromEmail: 'noreply@onlyoffice.local',
    toEmail: 'admin@onlyoffice.local',
  },
};

const RULE_CARDS: Array<{
  key: keyof NotificationsState['rules'];
  title: string;
  subtitle: string;
  helper: string;
  placeholder: string;
}> = [
  {
    key: 'expirationWarning',
    title: 'License Expiration Warning',
    subtitle: 'Configure email notifications when the license is about to expire',
    helper: 'How often to repeat the warning (e.g., 1d, 1h, 30m)',
    placeholder: '1d',
  },
  {
    key: 'expirationError',
    title: 'License Expiration Error',
    subtitle: 'Configure email notifications when the license has expired',
    helper: 'How often to repeat the error notification (e.g., 1d, 1h, 30m)',
    placeholder: '1d',
  },
  {
    key: 'limitEdit',
    title: 'License Limit Edit',
    subtitle: 'Configure email notifications when the edit limit is reached',
    helper: 'How often to repeat the limit notification (e.g., 1d, 1h, 30m)',
    placeholder: '1h',
  },
];

export function NotificationsView({ onNotify }: NotificationsViewProps) {
  const [activeTab, setActiveTab] = useState<NotificationsTabId>('rules');
  const [savedState, setSavedState] = useState<NotificationsState>(INITIAL_NOTIFICATIONS_STATE);
  const [formState, setFormState] = useState<NotificationsState>(INITIAL_NOTIFICATIONS_STATE);
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);

  const [testEmailStatus, setTestEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const testTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (testTimerRef.current !== null) {
        window.clearTimeout(testTimerRef.current);
      }
    };
  }, []);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const handleSave = () => {
    setSavedState(formState);
    onNotify('Notification settings saved successfully');
  };

  const handleReset = () => {
    setFormState(savedState);
    setTestEmailStatus('idle');
    onNotify('Notification settings restored to last saved values');
  };

  const handleSendTestEmail = () => {
    if (testEmailStatus === 'sending') return;
    setTestEmailStatus('sending');

    if (testTimerRef.current !== null) {
      window.clearTimeout(testTimerRef.current);
    }

    testTimerRef.current = window.setTimeout(() => {
      setTestEmailStatus('sent');
      const recipient = formState.emails.toEmail.trim() || 'to@example.com';
      const host = formState.smtp.host.trim() || 'localhost';
      const port = formState.smtp.port.trim() || '587';
      onNotify(`Test email sent to ${recipient} via ${host}:${port}`);
    }, 600);
  };

  const updateRule = (
    key: keyof NotificationsState['rules'],
    patch: Partial<NotificationRuleConfig>
  ) => {
    setFormState((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [key]: {
          ...prev.rules[key],
          ...patch,
        },
      },
    }));
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] leading-[1.3] md:text-[24px] font-bold tracking-[-0.02em] text-[#333333]">
          Notifications
        </h1>
        <p className="mt-1.5 text-[14px] leading-[1.45] md:text-[16px] md:leading-[1.5] font-semibold text-[#666666]">
          Configure SMTP server settings, security options, default email addresses, and
          notification rules
        </p>
      </header>

      {/* Tab Navigation Bar */}
      <DsTabs
        ariaLabel="Notifications configuration tabs"
        idPrefix="notifications"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        tabs={[
          { id: 'rules', label: 'NOTIFICATION RULES' },
          { id: 'smtp', label: 'SMTP SERVER' },
          { id: 'emails', label: 'DEFAULT EMAILS' },
        ]}
      />

      {/* Active Tab Panel */}
      <div className="space-y-6">
        {/* Tab 1: NOTIFICATION RULES */}
        {activeTab === 'rules' && (
          <div
            role="tabpanel"
            id="notifications-panel-rules"
            aria-labelledby="notifications-tab-rules"
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {RULE_CARDS.map((card) => {
              const rule = formState.rules[card.key];
              const inputId = `rule-interval-${card.key}`;
              const toggleId = `rule-toggle-${card.key}`;

              return (
                <section
                  key={card.key}
                  className="bg-white border border-[#E2E2E2] rounded-[8px] p-4 md:p-6 shadow-none flex flex-col justify-between"
                >
                  {/* Card Header Row with Top-Right Toggle Switch */}
                  <div className="flex items-start justify-between gap-4 pb-4 md:pb-5 border-b border-[#EFEFEF]">
                    <div className="min-w-0">
                      <h2 className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                        {card.title}
                      </h2>
                      <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-normal text-[#666666]">
                        {card.subtitle}
                      </p>
                    </div>
                    <div className="pt-0.5 shrink-0">
                      <ToggleSwitch
                        id={toggleId}
                        checked={rule.enabled}
                        onChange={(enabled) => updateRule(card.key, { enabled })}
                        ariaLabel={`Enable ${card.title}`}
                      />
                    </div>
                  </div>

                  {/* Repeat Interval Field (Full Card Width) */}
                  <div className="pt-5 w-full">
                    <label
                      htmlFor={inputId}
                      className={`block text-[14px] font-semibold leading-[1.5] mb-1.5 ${
                        rule.enabled ? 'text-[#333333]' : 'text-[#9CA3AF]'
                      }`}
                    >
                      Repeat Interval
                    </label>
                    <input
                      id={inputId}
                      type="text"
                      disabled={!rule.enabled}
                      value={rule.interval}
                      onChange={(e) => updateRule(card.key, { interval: e.target.value })}
                      placeholder={card.placeholder}
                      className={dsInputClass({ mono: true, disabled: !rule.enabled })}
                    />
                    <p
                      className={`mt-1.5 text-[13px] font-normal leading-[1.5] ${
                        rule.enabled ? 'text-[#666666]' : 'text-[#9CA3AF]'
                      }`}
                    >
                      {card.helper}
                    </p>
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Tab 2: SMTP SERVER */}
        {activeTab === 'smtp' && (
          <div
            role="tabpanel"
            id="notifications-panel-smtp"
            aria-labelledby="notifications-tab-smtp"
          >
            <section className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
              <div className="mb-5">
                <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                  SMTP Server Settings
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                  Configure outbound mail server host, port, and optional authentication credentials
                </p>
              </div>

              {/* 2-Column Responsive Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                {/* Row 1, Left: SMTP Host */}
                <div>
                  <label
                    htmlFor="smtp-host"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    SMTP Host
                  </label>
                  <input
                    id="smtp-host"
                    type="text"
                    value={formState.smtp.host}
                    onChange={(e) => {
                      setTestEmailStatus('idle');
                      setFormState((prev) => ({
                        ...prev,
                        smtp: { ...prev.smtp, host: e.target.value },
                      }));
                    }}
                    placeholder="localhost"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    SMTP server hostname or IP address
                  </p>
                </div>

                {/* Row 1, Right: SMTP Port */}
                <div>
                  <label
                    htmlFor="smtp-port"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    SMTP Port
                  </label>
                  <input
                    id="smtp-port"
                    type="text"
                    inputMode="numeric"
                    value={formState.smtp.port}
                    onChange={(e) => {
                      setTestEmailStatus('idle');
                      setFormState((prev) => ({
                        ...prev,
                        smtp: { ...prev.smtp, port: e.target.value },
                      }));
                    }}
                    placeholder="587"
                    className={`${dsInputClass({ mono: true })} tabular-nums`}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    SMTP server port number (typically 587 for TLS, 465 for SSL, 25 for unencrypted)
                  </p>
                </div>

                {/* Row 2, Left: SMTP Username */}
                <div>
                  <label
                    htmlFor="smtp-username"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    SMTP Username
                  </label>
                  <input
                    id="smtp-username"
                    type="text"
                    autoComplete="off"
                    value={formState.smtp.username}
                    onChange={(e) => {
                      setTestEmailStatus('idle');
                      setFormState((prev) => ({
                        ...prev,
                        smtp: { ...prev.smtp, username: e.target.value },
                      }));
                    }}
                    placeholder="Enter username"
                    className={dsInputClass()}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Username for SMTP authentication (leave empty if no authentication required)
                  </p>
                </div>

                {/* Row 2, Right: SMTP Password with Show/Hide toggle */}
                <div>
                  <label
                    htmlFor="smtp-password"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    SMTP Password
                  </label>
                  <div className="relative">
                    <input
                      id="smtp-password"
                      type={showSmtpPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={formState.smtp.password}
                      onChange={(e) => {
                        setTestEmailStatus('idle');
                        setFormState((prev) => ({
                          ...prev,
                          smtp: { ...prev.smtp, password: e.target.value },
                        }));
                      }}
                      placeholder="Enter password"
                      className={`${dsInputClass()} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSmtpPassword((prev) => !prev)}
                      aria-label={showSmtpPassword ? 'Hide SMTP password' : 'Show SMTP password'}
                      title={showSmtpPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
                    >
                      {showSmtpPassword ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.8} />
                      )}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Password for SMTP authentication (leave empty if no authentication required)
                  </p>
                </div>
              </div>

              {/* Test Connection Action Row */}
              <div className="mt-6 pt-5 border-t border-[#F3F4F6] flex flex-col md:flex-row md:items-center gap-3.5">
                <button
                  type="button"
                  disabled={testEmailStatus === 'sending'}
                  onClick={handleSendTestEmail}
                  className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] disabled:opacity-65 text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
                >
                  {testEmailStatus === 'sending' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#666666] shrink-0" />
                      <span>Sending Test Email...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 text-[#666666] shrink-0" strokeWidth={1.8} />
                      <span>Send Test Email</span>
                    </>
                  )}
                </button>

                {testEmailStatus === 'sent' && (
                  <DsBadge variant="positive">
                    <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>Test email sent successfully</span>
                  </DsBadge>
                )}
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: DEFAULT EMAILS */}
        {activeTab === 'emails' && (
          <div
            role="tabpanel"
            id="notifications-panel-emails"
            aria-labelledby="notifications-tab-emails"
          >
            <section className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none">
              <div className="mb-5">
                <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
                  Default Email Addresses
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
                  Specify default sender and recipient addresses used for automated DocServer alerts
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                  <label
                    htmlFor="default-from-email"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Default From Email
                  </label>
                  <input
                    id="default-from-email"
                    type="email"
                    value={formState.emails.fromEmail}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        emails: { ...prev.emails, fromEmail: e.target.value },
                      }))
                    }
                    placeholder="from@example.com"
                    className={dsInputClass()}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Default sender email address for system notifications
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="default-to-email"
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Default To Email
                  </label>
                  <input
                    id="default-to-email"
                    type="email"
                    value={formState.emails.toEmail}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        emails: { ...prev.emails, toEmail: e.target.value },
                      }))
                    }
                    placeholder="to@example.com"
                    className={dsInputClass()}
                  />
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                    Default recipient email address for system notifications
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Shared Bottom Footer across all 3 tabs */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>
    </div>
  );
}
