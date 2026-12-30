import React, { useState } from 'react';
import { Loader2, RotateCw, X } from 'lucide-react';
import { DsCallout, DsCheckbox } from './ds/DesignSystem';

export type RestartableServiceId = 'DocService' | 'Converter' | 'SpellChecker';
export type ServiceRestartStatus = 'idle' | 'restarting' | 'completed';

const RESTARTABLE_SERVICES: Array<{
  id: RestartableServiceId;
  label: string;
  description: string;
}> = [
  {
    id: 'DocService',
    label: 'DocService',
    description: 'Real-time document editing, co-authoring, and WebSocket sessions',
  },
  {
    id: 'Converter',
    label: 'Converter',
    description: 'Document format conversion, rendering, and assembly workers',
  },
  {
    id: 'SpellChecker',
    label: 'SpellChecker',
    description: 'Background spell-checking and dictionary lookup service',
  },
];

interface RestartServicesButtonProps {
  isRestarting?: boolean;
  restartRequired?: boolean;
  onClick: () => void;
}

export function RestartServicesButton({
  isRestarting = false,
  restartRequired = false,
  onClick,
}: RestartServicesButtonProps) {
  return (
    <button
      type="button"
      disabled={isRestarting}
      onClick={onClick}
      className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center gap-2.5 px-3.5 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[13px] font-semibold text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D]"
    >
      {isRestarting ? (
        <Loader2 className="w-3.5 h-3.5 text-[#FF6F3D] animate-spin shrink-0" strokeWidth={2} />
      ) : (
        <RotateCw className="w-3.5 h-3.5 text-[#444444] shrink-0" strokeWidth={2} />
      )}
      <span>{isRestarting ? 'Restarting...' : 'Restart Services'}</span>
      {restartRequired && !isRestarting && (
        <span
          className="w-2 h-2 rounded-full bg-[#FF6F3D] shrink-0"
          aria-label="Restart recommended"
        />
      )}
    </button>
  );
}

interface ServiceRestartBannerProps {
  status: ServiceRestartStatus;
  restartRequired: boolean;
  restartedServices: RestartableServiceId[];
  onDismissCompleted: () => void;
}

export function ServiceRestartBanner({
  status,
  restartRequired,
  restartedServices,
  onDismissCompleted,
}: ServiceRestartBannerProps) {
  if (status === 'restarting') {
    return (
      <div
        role="status"
        aria-live="polite"
        data-ds-callout="true"
        className="mb-6 bg-[#F9F9F9] dark:bg-[#494B5B] rounded-[2px] p-4 border-t-0 border-r-0 border-b-0 border-l-2 border-l-[#262BA5] dark:border-l-[#60A5FA] flex items-center gap-3"
      >
        <Loader2 className="w-5 h-5 text-[#262BA5] dark:text-[#60A5FA] animate-spin shrink-0" strokeWidth={2.2} />
        <div className="min-w-0">
          <div className="text-[16px] font-bold leading-[1.5] text-[#333333]">
            Restarting services...
          </div>
          <p className="text-[14px] font-normal leading-[1.5] text-[#333333] mt-0.5">
            Applying configuration changes across{' '}
            <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555]">
              {restartedServices.join(', ')}
            </span>
            .
          </p>
        </div>
      </div>
    );
  }

  if (status === 'completed') {
    return (
      <DsCallout
        variant="tip"
        className="mb-6"
        action={
          <button
            type="button"
            onClick={onDismissCompleted}
            aria-label="Dismiss restart confirmation"
            className="p-1.5 rounded-[6px] text-[#444444] hover:bg-[#EBEBEB] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        }
      >
        All selected services restarted successfully (
        <span className="font-mono font-normal text-[14px] leading-[1.4] text-[#555555]">
          {restartedServices.join(', ')}
        </span>
        ).
      </DsCallout>
    );
  }

  if (restartRequired) {
    return (
      <DsCallout variant="important" className="mb-6">
        Some configuration changes require restarting DocServer services to apply.
      </DsCallout>
    );
  }

  return null;
}

interface ServiceRestartModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: (selectedServices: RestartableServiceId[]) => void;
}

export function ServiceRestartModal({
  open,
  onCancel,
  onConfirm,
}: ServiceRestartModalProps) {
  const [selected, setSelected] = useState<RestartableServiceId[]>([
    'DocService',
    'Converter',
    'SpellChecker',
  ]);

  if (!open) return null;

  const allSelected = selected.length === RESTARTABLE_SERVICES.length;
  const partiallySelected =
    selected.length > 0 && selected.length < RESTARTABLE_SERVICES.length;

  const toggleAll = (checked: boolean) => {
    setSelected(
      checked ? RESTARTABLE_SERVICES.map((s) => s.id) : []
    );
  };

  const toggleService = (id: RestartableServiceId, checked: boolean) => {
    setSelected((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id)
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restart-services-modal-title"
      onClick={onCancel}
    >
      <div
        className="bg-white border border-[#E5E7EB] rounded-[12px] w-full max-w-[500px] p-4 md:p-6 shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2
            id="restart-services-modal-title"
            className="text-[16px] font-bold leading-[1.35] md:text-[18px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]"
          >
            Restart DocServer Services?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1 rounded-[6px] text-[#444444] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Design System Warning Callout */}
        <DsCallout variant="warning" className="mb-5">
          Restarting services will temporarily interrupt active editing and viewing sessions for
          connected users.
        </DsCallout>

        {/* Selective Service Checklist using DS Checkboxes */}
        <div className="border border-[#E5E7EB] rounded-[8px] divide-y divide-[#EFEFEF]">
          <div className="px-4 py-3 bg-[#FAFAFA] rounded-t-[8px]">
            <DsCheckbox
              id="restart-service-all"
              checked={allSelected}
              indeterminate={partiallySelected}
              onChange={toggleAll}
            >
              <span className="text-[16px] font-semibold leading-[1.5] text-[#333333]">
                All Services
              </span>
            </DsCheckbox>
          </div>

          {RESTARTABLE_SERVICES.map((svc) => {
            const isChecked = selected.includes(svc.id);
            return (
              <div key={svc.id} className="px-4 py-3">
                <DsCheckbox
                  id={`restart-service-${svc.id}`}
                  checked={isChecked}
                  onChange={(checked) => toggleService(svc.id, checked)}
                  alignTop
                >
                  <div className="min-w-0">
                    <div className="text-[16px] font-mono font-normal leading-[1.4] text-[#555555]">
                      {svc.label}
                    </div>
                    <div className="text-[14px] font-normal leading-[1.5] text-[#666666] mt-0.5">
                      {svc.description}
                    </div>
                  </div>
                </DsCheckbox>
              </div>
            );
          })}
        </div>

        {/* Footer Buttons */}
        <div className="mt-6 grid grid-cols-2 gap-3 md:flex md:items-center md:justify-end md:gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF] text-[14px] font-medium text-[#333333] whitespace-nowrap transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => onConfirm(selected)}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-4 rounded-[6px] text-[14px] font-medium text-white whitespace-nowrap transition-colors ${
              selected.length > 0
                ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                : 'bg-[#FF6F3D]/45 cursor-not-allowed'
            }`}
          >
            Restart Services
          </button>
        </div>
      </div>
    </div>
  );
}
