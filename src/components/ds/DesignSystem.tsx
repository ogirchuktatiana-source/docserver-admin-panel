import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  Minus,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. Design System Checkbox (Controls)                                        */
/*    24x24px, radius 3px, gap 8px                                             */
/*    Unchecked: #F9F9F9 bg, 1px solid #AAAAAA                                 */
/*    Checked:   #DBF5E5 bg, 1px solid #228047, checkmark #228047              */
/* -------------------------------------------------------------------------- */

export interface DsCheckboxProps {
  id?: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  children?: React.ReactNode;
  ariaLabel?: string;
  alignTop?: boolean;
  className?: string;
}

export function DsCheckbox({
  id,
  checked,
  indeterminate = false,
  disabled = false,
  onChange,
  label,
  children,
  ariaLabel,
  alignTop = false,
  className = '',
}: DsCheckboxProps) {
  const isActive = checked || indeterminate;

  return (
    <label
      htmlFor={id}
      className={`inline-flex ${
        alignTop ? 'items-start' : 'items-center'
      } gap-2 select-none ${
        disabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
    >
      <span className={`relative inline-flex shrink-0 ${alignTop ? 'mt-0.5' : ''}`}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(e) => {
            if (!disabled) onChange(e.target.checked);
          }}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`w-6 h-6 pr-0 mr-1 rounded-[3px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-[#FF6F3D] ${
            isActive
              ? 'bg-[#DBF5E5] border border-[#228047] dark:bg-[#063828] dark:border-[#11AA7A]'
              : 'bg-[#F9F9F9] border border-[#AAAAAA] hover:border-[#666666] dark:bg-[#323440] dark:border-[#666980] dark:hover:border-[#7A7D94]'
          }`}
        >
          {indeterminate && !checked ? (
            <Minus className="w-4 h-4 text-[#228047] dark:text-[#4FEEBB]" strokeWidth={2.6} />
          ) : checked ? (
            <Check className="w-4 h-4 text-[#228047] dark:text-[#4FEEBB]" strokeWidth={2.6} />
          ) : null}
        </span>
      </span>

      {label !== undefined && (
        <span className="text-[16px] font-normal text-[#666666] leading-[1.5]">
          {label}
        </span>
      )}
      {children}
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/* 1b. Design System Toggle Switch (Switch)                                    */
/*     Container: 44x24px, padding 3px, radius 16px, flex row items-center     */
/*     Thumb: 18x18px circle                                                   */
/*     ON:  justify-end,   bg #228047, border #228047, thumb #F9FEEF           */
/*     OFF: justify-start, bg #666666, border #666666, thumb #F5F5F5           */
/*     Disabled: bg #F5F5F5, border #CCCCCC, thumb #CCCCCC, cursor-not-allowed */
/* -------------------------------------------------------------------------- */

export interface DsSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function DsSwitch({
  checked,
  onChange,
  id,
  ariaLabel,
  disabled = false,
  className = '',
}: DsSwitchProps) {
  const trackClasses = disabled
    ? 'bg-[#F5F5F5] border border-[#CCCCCC] dark:bg-[#494B5B] dark:border-[#585A6D] cursor-not-allowed'
    : checked
      ? 'bg-[#228047] border border-[#228047] dark:bg-[#0B6E4F] dark:border-[#11AA7A] cursor-pointer'
      : 'bg-[#666666] border border-[#666666] dark:bg-[#585A6D] dark:border-[#666980] cursor-pointer';

  const thumbClasses = disabled
    ? 'bg-[#CCCCCC] dark:bg-[#9092A6]'
    : checked
      ? 'bg-[#F9FEEF] dark:bg-[#C4F9E8]'
      : 'bg-[#F5F5F5] dark:bg-[#BCBECA]';

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`inline-flex items-center shrink-0 w-[44px] h-[24px] p-[3px] rounded-[16px] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
        checked ? 'justify-end' : 'justify-start'
      } ${trackClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-[18px] h-[18px] rounded-full shrink-0 transition-colors duration-150 ${thumbClasses}`}
      />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Design System Tabs (Tabs)                                                */
/*    Container: flex row, items-center, gap 24px, border-bottom 1px #E2E2E2   */
/*    Item: relative, inline-flex flex-col items-center, pb 6px, no border-b   */
/*    Label: Open Sans 13px 600 line-height 150% tracking 0.04em uppercase     */
/*    Colors: Default #444444 | Hover #FF6F3D | Active #FF6F3D                 */
/*    Active indicator: absolute left-0 right-0 -bottom-[1px] h-[2px]          */
/*                      bg-[#FF6F3D] rounded-full z-[1]                        */
/* -------------------------------------------------------------------------- */

export interface DsTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number | null;
}

interface DsTabsProps<T extends string> {
  tabs: Array<DsTabItem<T>>;
  activeTab: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  idPrefix: string;
  className?: string;
}

export function DsTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  idPrefix,
  className = 'mb-6',
}: DsTabsProps<T>) {
  return (
    <div className={`w-full max-w-full overflow-x-auto whitespace-nowrap no-scrollbar scroll-smooth ${className}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-row items-center gap-6 min-w-full w-max pr-4 md:pr-2 border-b border-[#E2E2E2] dark:border-[#585A6D]"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              onClick={(e) => {
                onChange(tab.id);
                e.currentTarget.scrollIntoView({
                  behavior: 'smooth',
                  inline: 'nearest',
                  block: 'nearest',
                });
              }}
              className={`relative inline-flex flex-col items-center pb-[6px] cursor-pointer text-[12px] md:text-[13px] font-semibold leading-[1.5] tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:text-[#FF6F3D] ${
                isActive
                  ? 'text-[#FF6F3D]'
                  : 'text-[#444444] dark:text-[#BCBECA] hover:text-[#FF6F3D] dark:hover:text-[#FF6F3D]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge !== null && (
                  <span
                    className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-[5px] font-mono text-[11px] font-semibold leading-none ${
                      isActive
                        ? 'bg-[#FFF7ED] dark:bg-[#FF6F3D]/18 text-[#FF6F3D]'
                        : 'bg-[#F3F4F6] dark:bg-[#585A6D] text-[#444444] dark:text-[#F4F4F6]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 -bottom-[1px] z-[1] h-[2px] rounded-full bg-[#FF6F3D]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Design System Callouts (Notes)                                           */
/*    bg #F9F9F9, radius 2px, padding 16px, gap 8px, NO full border            */
/*    Only border-left: 2px solid:                                             */
/*      Note: #FF6F3D | Warning: #CB0000 | Tip: #007B14 | Important: #262BA5   */
/*    Title: 18px Bold Open Sans | Body: 14px Regular line-height 150% #333333 */
/* -------------------------------------------------------------------------- */

export type DsCalloutVariant = 'note' | 'warning' | 'tip' | 'important';

interface DsCalloutProps {
  variant: DsCalloutVariant;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const CALLOUT_STYLES: Record<
  DsCalloutVariant,
  {
    borderClass: string;
    titleColorClass: string;
    defaultTitle: string;
    role: 'note' | 'alert' | 'status';
  }
> = {
  note: {
    borderClass: 'border-l-[#FF6F3D]',
    titleColorClass: 'text-[#FF6F3D]',
    defaultTitle: 'Note',
    role: 'note',
  },
  warning: {
    borderClass: 'border-l-[#CB0000] dark:border-l-[#EF4444]',
    titleColorClass: 'text-[#CB0000] dark:text-[#F87171]',
    defaultTitle: 'Warning',
    role: 'alert',
  },
  tip: {
    borderClass: 'border-l-[#007B14] dark:border-l-[#11AA7A]',
    titleColorClass: 'text-[#007B14] dark:text-[#11AA7A]',
    defaultTitle: 'Tip',
    role: 'status',
  },
  important: {
    borderClass: 'border-l-[#262BA5] dark:border-l-[#60A5FA]',
    titleColorClass: 'text-[#262BA5] dark:text-[#60A5FA]',
    defaultTitle: 'Important',
    role: 'alert',
  },
};

export function DsCallout({
  variant,
  title,
  children,
  action,
  className = '',
}: DsCalloutProps) {
  const cfg = CALLOUT_STYLES[variant];

  const renderIcon = () => {
    if (variant === 'warning') {
      return (
        <AlertTriangle
          className="w-[18px] h-[18px] shrink-0"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      );
    }
    if (variant === 'tip') {
      return (
        <CheckCircle2
          className="w-[18px] h-[18px] shrink-0"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      );
    }
    if (variant === 'important') {
      return (
        <AlertCircle
          className="w-[18px] h-[18px] shrink-0"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      );
    }
    return (
      <Info
        className="w-[18px] h-[18px] shrink-0"
        strokeWidth={2.2}
        aria-hidden="true"
      />
    );
  };

  return (
    <div
      role={cfg.role}
      data-ds-callout="true"
      className={`bg-[#F9F9F9] dark:bg-[#494B5B] rounded-[2px] p-4 border-t-0 border-r-0 border-b-0 border-l-2 ${cfg.borderClass} flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${className}`}
    >
      <div className="flex flex-col gap-2 min-w-0">
        <div
          className={`flex items-center gap-2 text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] ${cfg.titleColorClass}`}
        >
          {renderIcon()}
          <span>{title ?? cfg.defaultTitle}</span>
        </div>
        <div className="text-[14px] font-normal leading-[1.5] text-[#333333] dark:text-[#BCBECA]">
          {children}
        </div>
      </div>

      {action && <div className="shrink-0 self-stretch md:self-center">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Design System File Format Icons (Icons-24px)                             */
/*    24x24px document page (#FFFFFF page, 1px solid #BBBBBB, folded corner)   */
/*    Format badges: DOCX #287CA9, XLSX #3AA133, PPTX #F36700, PDF #E54D39,    */
/*                   Form #28ABA3, VSDX #5951BB                                */
/* -------------------------------------------------------------------------- */

export type DsFileFormat = 'DOCX' | 'XLSX' | 'PPTX' | 'PDF' | 'Form' | 'VSDX' | 'OTHER';

const FORMAT_COLOR_MAP: Record<DsFileFormat, { bg: string; label: string }> = {
  DOCX: { bg: '#287CA9', label: 'DOC' },
  XLSX: { bg: '#3AA133', label: 'XLS' },
  PPTX: { bg: '#F36700', label: 'PPT' },
  PDF: { bg: '#E54D39', label: 'PDF' },
  Form: { bg: '#28ABA3', label: 'FRM' },
  VSDX: { bg: '#5951BB', label: 'VSD' },
  OTHER: { bg: '#666666', label: 'FILE' },
};

export function normalizeDsFormat(raw: string): DsFileFormat {
  const upper = raw.trim().toUpperCase();
  if (upper === 'DOCX' || upper === 'DOC' || upper === 'ODT' || upper === 'RTF') {
    return 'DOCX';
  }
  if (upper === 'XLSX' || upper === 'XLS' || upper === 'ODS' || upper === 'CSV') {
    return 'XLSX';
  }
  if (upper === 'PPTX' || upper === 'PPT' || upper === 'ODP') {
    return 'PPTX';
  }
  if (upper === 'PDF') return 'PDF';
  if (upper === 'FORM' || upper === 'DOCXF' || upper === 'OFORM') return 'Form';
  if (upper === 'VSDX' || upper === 'VSD') return 'VSDX';
  return 'OTHER';
}

export function DsFileIcon({
  format,
  className = '',
}: {
  format: string;
  className?: string;
}) {
  const normalized = normalizeDsFormat(format);
  const { bg, label } = FORMAT_COLOR_MAP[normalized];

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-6 h-6 shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* White document page with 1px #BBBBBB border and folded top-right corner */}
      <path
        d="M4.5 1.5H15.2929L20.5 6.70711V21.5C20.5 22.0523 20.0523 22.5 19.5 22.5H4.5C3.94772 22.5 3.5 22.0523 3.5 21.5V2.5C3.5 1.94772 3.94772 1.5 4.5 1.5Z"
        fill="#FFFFFF"
        stroke="#BBBBBB"
        strokeWidth="1"
      />
      {/* Folded corner crease */}
      <path
        d="M15 1.5V6.5C15 6.77614 15.2239 7 15.5 7H20.5"
        stroke="#BBBBBB"
        strokeWidth="1"
      />
      {/* Subtle document lines above badge */}
      <rect x="6.5" y="6.5" width="6" height="1" rx="0.5" fill="#D9D9D9" />
      <rect x="6.5" y="9" width="10.5" height="1" rx="0.5" fill="#D9D9D9" />
      {/* Color-coded format pill */}
      <rect x="1.5" y="12.5" width="21" height="8" rx="1.5" fill={bg} />
      <text
        x="12"
        y="18.3"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="5.8"
        fontWeight="700"
        fontFamily="Open Sans, sans-serif"
        letterSpacing="0.03em"
      >
        {label}
      </text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Design System Badge (Badge)                                              */
/*    4px radius, padding: 4px 8px, Ubuntu Mono (14px default / 18px large)    */
/*    Positive:  #DBF5E5 bg, #228047 text                                      */
/*    Negative:  #F9D9DB bg, #AB1C26 text                                      */
/*    Important: #FFF0B3 bg, #333333 text                                      */
/*    Neutral:   #E2E2E2 bg, #444444 text                                      */
/* -------------------------------------------------------------------------- */

export type DsBadgeVariant = 'positive' | 'negative' | 'important' | 'neutral';

const DS_BADGE_STYLES: Record<DsBadgeVariant, string> = {
  positive: 'bg-[#DBF5E5] text-[#228047] dark:bg-[#063828] dark:text-[#4FEEBB]',
  negative: 'bg-[#F9D9DB] text-[#AB1C26] dark:bg-[#4A1D1D] dark:text-[#FCA5A5]',
  important: 'bg-[#FFF0B3] text-[#333333] dark:bg-[#4A3B23] dark:text-[#FCD34D]',
  neutral: 'bg-[#E2E2E2] text-[#444444] dark:bg-[#585A6D] dark:text-[#F4F4F6]',
};

export interface DsBadgeProps {
  variant: DsBadgeVariant;
  children: React.ReactNode;
  size?: 'default' | 'lg';
  title?: string;
  className?: string;
}

export function DsBadge({
  variant,
  children,
  size = 'default',
  title,
  className = '',
}: DsBadgeProps) {
  const sizeClass =
    size === 'lg' ? 'text-[18px] leading-[1.3]' : 'text-[14px] leading-[1.2]';
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] font-mono font-normal whitespace-nowrap shrink-0 ${sizeClass} ${DS_BADGE_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Design System Segmented Control                                          */
/*    48px height (40px compact), #F5F5F5 bg, 8px padding, 4px radius          */
/*    Tabs: Open Sans 13px SemiBold, uppercase, letter-spacing 0.04em          */
/*    Active: #FFFFFF bg + #FF6F3D text | Inactive: transparent + #666666 text */
/* -------------------------------------------------------------------------- */

export interface DsSegmentedOption<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface DsSegmentedControlProps<T extends string> {
  options: Array<DsSegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  compact?: boolean;
  className?: string;
}

export function DsSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  compact = false,
  className = '',
}: DsSegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center ${
        compact ? 'h-[40px] p-1' : 'h-[48px] p-2'
      } rounded-[4px] bg-[#F5F5F5] dark:bg-[#323440] dark:border dark:border-[#585A6D] gap-1 shrink-0 ${className}`}
    >
      {options.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`h-full inline-flex items-center justify-center gap-1.5 ${
              compact ? 'px-3' : 'px-3.5'
            } rounded-[4px] text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 border-0 outline-none focus:outline-none transition-colors ${
              isActive
                ? 'bg-[#FFFFFF] dark:bg-[#494B5B] text-[#FF6F3D] dark:text-[#FF6F3D]'
                : 'bg-transparent text-[#666666] dark:text-[#A6A8B8] hover:text-[#333333] dark:hover:text-[#F4F4F6]'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6b. Unified Danger Outline Action Button Class                              */
/*     Light: #FFFFFF bg, 1px #F9D9DB border, #CB0000 text/icon                */
/*            hover #FEF2F2 bg, #CB0000 border, #AB1C26 text/icon              */
/*     Dark:  transparent bg, 1px rgba(239,68,68,0.5) border, #F87171 text     */
/*            hover rgba(153,27,27,0.45) bg, #EF4444 border, #FFFFFF text      */
/* -------------------------------------------------------------------------- */

export const DS_DANGER_OUTLINE_CLASS =
  'bg-[#FFFFFF] border border-[#F9D9DB] text-[#CB0000] hover:bg-[#FEF2F2] hover:border-[#CB0000] hover:text-[#AB1C26] dark:bg-transparent dark:border-[#EF4444]/50 dark:text-[#F87171] dark:hover:bg-[#991B1B]/45 dark:hover:border-[#EF4444] dark:hover:text-[#FFFFFF] font-semibold';

/* -------------------------------------------------------------------------- */
/* 7. Design System Input Helper & Error Tip                                   */
/*    Active:   bg #FFFFFF, border #D1D5DB, 4px radius, 48px (40px compact)    */
/*    Disabled: bg #F5F5F5, border #E2E2E2, cursor-not-allowed                 */
/*    Error:    border #CB0000 + Ubuntu Mono 14px #333333 with #FF6F3D tip     */
/* -------------------------------------------------------------------------- */

export function dsInputClass({
  compact = false,
  mono = false,
  disabled = false,
  error = false,
}: {
  compact?: boolean;
  mono?: boolean;
  disabled?: boolean;
  error?: boolean;
} = {}): string {
  const heightText = compact
    ? 'h-[40px] py-2 text-[16px] md:text-[14px]'
    : 'h-[48px] py-2.5 text-[16px]';
  const fontClass = mono ? 'font-mono leading-[1.4]' : 'leading-[1.5]';
  const stateClass = disabled
    ? 'bg-[#F5F5F5] dark:bg-[#494B5B] border-[#E2E2E2] dark:border-[#666980] text-[#666666] dark:text-[#BCBECA] cursor-not-allowed'
    : error
      ? 'bg-[#FFFFFF] dark:bg-[#323440] border-[#CB0000] dark:border-[#EF4444] text-[#333333] dark:text-[#F4F4F6] focus:outline-none focus:border-[#CB0000] dark:focus:border-[#EF4444] focus:ring-2 focus:ring-[#CB0000]/15 dark:focus:ring-[#EF4444]/25'
      : 'bg-[#FFFFFF] dark:bg-[#323440] border-[#D1D5DB] dark:border-[#666980] text-[#333333] dark:text-[#F4F4F6] focus:outline-none focus:border-[#CCCCCC] dark:focus:border-[#FF6F3D] focus:ring-2 focus:ring-[#FF6F3D]/20';
  return `w-full border rounded-[4px] px-3 font-normal placeholder:font-sans placeholder:text-[#808080] dark:placeholder:text-[#9092A6] transition-colors ${heightText} ${fontClass} ${stateClass}`;
}

export function DsInputErrorTip({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={`mt-1.5 flex items-start gap-1.5 font-mono font-normal text-[14px] leading-[1.3] text-[#333333] ${className}`}
    >
      <Info
        className="w-4 h-4 text-[#FF6F3D] shrink-0 mt-0.5"
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Design System Select Dropdown                                            */
/*    Trigger: #FFFFFF bg, 1px solid #D1D5DB, 4px radius, 48px (40px compact)  */
/*    Menu: #FFFFFF bg, 1px solid #CCCCCC, 6px radius,                         */
/*          box-shadow: 0px 7px 25px rgba(85, 85, 85, 0.15), py-2              */
/*    Option hover: #F5F5F5                                                    */
/* -------------------------------------------------------------------------- */

export interface DsSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface DsSelectProps<T extends string = string> {
  id?: string;
  value: T;
  options: Array<DsSelectOption<T>>;
  onChange: (value: T) => void;
  ariaLabel?: string;
  placeholder?: string;
  compact?: boolean;
  mono?: boolean;
  disabled?: boolean;
  error?: boolean;
  className?: string;
}

export function DsSelect<T extends string = string>({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = 'Select an option',
  compact = false,
  mono = false,
  disabled = false,
  error = false,
  className = '',
}: DsSelectProps<T>) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 text-left border rounded-[4px] px-3 font-normal transition-colors ${
          compact ? 'h-[40px] text-[14px]' : 'h-[48px] text-[16px]'
        } ${mono ? 'font-mono' : ''} ${
          disabled
            ? 'bg-[#F5F5F5] dark:bg-[#494B5B] border-[#E2E2E2] dark:border-[#666980] text-[#666666] dark:text-[#BCBECA] cursor-not-allowed'
            : error
              ? 'bg-[#FFFFFF] dark:bg-[#323440] border-[#CB0000] dark:border-[#EF4444] text-[#333333] dark:text-[#F4F4F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CB0000]/15'
              : open
                ? 'bg-[#FFFFFF] dark:bg-[#323440] border-[#CCCCCC] dark:border-[#FF6F3D] text-[#333333] dark:text-[#F4F4F6] outline-none'
                : 'bg-[#FFFFFF] dark:bg-[#323440] border-[#D1D5DB] dark:border-[#666980] text-[#333333] dark:text-[#F4F4F6] hover:border-[#CCCCCC] dark:hover:border-[#7A7D94] focus:outline-none focus-visible:border-[#CCCCCC] dark:focus-visible:border-[#FF6F3D] focus-visible:ring-2 focus-visible:ring-[#FF6F3D]/20'
        }`}
      >
        <span
          className={`truncate ${
            selectedOption
              ? 'text-[#333333] dark:text-[#F4F4F6]'
              : 'font-sans text-[#808080] dark:text-[#9092A6]'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={`w-4 h-4 text-[#666666] dark:text-[#A6A8B8] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1 bg-[#FFFFFF] dark:bg-[#494B5B] border border-[#CCCCCC] dark:border-[#585A6D] rounded-[6px] shadow-[0px_7px_25px_rgba(85,85,85,0.15)] dark:shadow-[0px_10px_28px_rgba(24,26,33,0.45)] py-2 max-h-[260px] overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[#F5F5F5] dark:hover:bg-[#585A6D] ${
                  isSelected ? 'bg-[#F5F5F5]/70 dark:bg-[#585A6D]/70' : ''
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`truncate ${
                      mono ? 'font-mono text-[14px]' : 'text-[14px]'
                    } ${
                      isSelected
                        ? 'font-semibold text-[#FF6F3D]'
                        : 'font-normal text-[#333333] dark:text-[#F4F4F6]'
                    }`}
                  >
                    {opt.label}
                  </div>
                  {opt.description && (
                    <div className="text-[12px] text-[#666666] dark:text-[#A6A8B8] truncate">
                      {opt.description}
                    </div>
                  )}
                </div>
                {isSelected && (
                  <Check
                    className="w-4 h-4 text-[#FF6F3D] shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

