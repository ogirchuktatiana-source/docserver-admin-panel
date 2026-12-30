import React, { useRef, useState } from 'react';
import { Upload, X, File as FileIcon, AlertTriangle } from 'lucide-react';
import { DS_DANGER_OUTLINE_CLASS, DsBadge, DsBadgeVariant, DsSwitch } from '../ds/DesignSystem';

export type SettingsTabId =
  | 'configuration'
  | 'license'
  | 'https-ssl'
  | 'pdf-signing'
  | 'fonts'
  | 'services'
  | 'shutdown'
  | 'advanced-options';

interface SettingsCardProps {
  children: React.ReactNode;
  danger?: boolean;
  className?: string;
}

export function SettingsCard({ children, danger = false, className = '' }: SettingsCardProps) {
  return (
    <section
      className={`bg-white border ${
        danger ? 'border-[#FECACA]' : 'border-[#E5E7EB]'
      } rounded-[12px] p-4 md:p-6 shadow-none ${className}`}
    >
      {children}
    </section>
  );
}

type BadgeVariant = 'green' | 'amber' | 'red' | 'gray' | 'orange';

interface StatusBadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  mono?: boolean;
  size?: 'default' | 'lg';
  className?: string;
  title?: string;
}

const BADGE_VARIANT_MAP: Record<BadgeVariant, DsBadgeVariant> = {
  green: 'positive',
  amber: 'important',
  red: 'negative',
  gray: 'neutral',
  orange: 'important',
};

export function StatusBadge({
  variant,
  children,
  size = 'default',
  className = '',
  title,
}: StatusBadgeProps) {
  return (
    <DsBadge
      variant={BADGE_VARIANT_MAP[variant]}
      size={size}
      title={title}
      className={className}
    >
      {children}
    </DsBadge>
  );
}

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  id,
  ariaLabel,
  disabled = false,
}: ToggleSwitchProps) {
  return (
    <DsSwitch
      id={id}
      checked={checked}
      onChange={onChange}
      ariaLabel={ariaLabel}
      disabled={disabled}
    />
  );
}

interface FileDropZoneProps {
  accept?: string;
  multiple?: boolean;
  promptText: string;
  helperText?: string;
  selectedFiles: File[];
  onFilesSelected: (files: File[]) => void;
  onClear?: () => void;
  compact?: boolean;
  browseLabel?: string;
}

export function FileDropZone({
  accept,
  multiple = false,
  promptText,
  helperText,
  selectedFiles,
  onFilesSelected,
  onClear,
  compact = false,
  browseLabel = 'Browse',
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      onFilesSelected(multiple ? dropped : [dropped[0]]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      onFilesSelected(multiple ? picked : [picked[0]]);
    }
    e.target.value = '';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`border border-dashed rounded-[10px] transition-colors duration-150 ${
        isDragging
          ? 'border-[#FF6F3D] bg-[#FFF7F4]'
          : 'border-[#D1D5DB] bg-[#FAFAFA] hover:border-[#9CA3AF]'
      } ${compact ? 'px-4 py-4' : 'px-6 py-7'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
      />

      <div
        className={`flex ${
          compact
            ? 'flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left'
            : 'flex-col items-center text-center gap-3'
        }`}
      >
        <div
          className={`flex ${
            compact ? 'items-center gap-3 min-w-0' : 'flex-col items-center gap-2'
          }`}
        >
          <div className="w-10 h-10 rounded-[8px] bg-white border border-[#E5E7EB] flex items-center justify-center text-[#666666] shrink-0">
            <Upload className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold leading-[1.5] text-[#333333]">{promptText}</p>
            {helperText && (
              <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#666666]">{helperText}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-semibold text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
        >
          {browseLabel}
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {selectedFiles.map((file, index) => (
              <span
                key={`${file.name}-${index}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#E5E7EB] text-[14px] font-mono font-normal leading-[1.4] text-[#555555] max-w-full"
              >
                <FileIcon className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                <span className="truncate max-w-[240px]">{file.name}</span>
              </span>
            ))}
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#666666] hover:text-[#333333] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface FormFooterProps {
  onSave: () => void;
  onReset: () => void;
  isDirty: boolean;
  saveLabel?: string;
  resetLabel?: string;
}

export function FormFooter({
  onSave,
  onReset,
  isDirty,
  saveLabel = 'Save Changes',
  resetLabel = 'Reset',
}: FormFooterProps) {
  return (
    <div className="pt-2 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
      <button
        type="button"
        disabled={!isDirty}
        onClick={onSave}
        className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
          isDirty
            ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
            : 'bg-[#FF6F3D]/45 cursor-not-allowed'
        }`}
      >
        {saveLabel}
      </button>
      <button
        type="button"
        disabled={!isDirty}
        onClick={onReset}
        className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D1D5DB] ${
          isDirty
            ? 'hover:bg-[#F9FAFB] hover:border-[#9CA3AF] cursor-pointer'
            : 'opacity-55 cursor-not-allowed'
        }`}
      >
        {resetLabel}
      </button>
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[440px] p-4 md:p-6 shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {confirmVariant === 'danger' && (
              <div className="w-9 h-9 rounded-[8px] bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" strokeWidth={2} />
              </div>
            )}
            <div>
              <h3
                id="confirm-modal-title"
                className="text-[16px] leading-[1.35] md:text-[18px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]"
              >
                {title}
              </h3>
              <p className="mt-2 text-[14px] font-normal leading-[1.5] text-[#666666]">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              confirmVariant === 'danger'
                ? DS_DANGER_OUTLINE_CLASS
                : 'bg-[#FF6F3D] hover:bg-[#E85E2E] text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
