import React, { useState } from 'react';
import {
  FileDropZone,
  SettingsCard,
  StatusBadge,
} from '../SettingsShared';

export { ConfigurationTab } from './ConfigurationTab';

interface TabProps {
  onNotify: (message: string) => void;
  onMarkRestartRequired?: () => void;
}

export function LicenseTab({ onNotify }: TabProps) {
  const [licenseStatus, setLicenseStatus] = useState<'expiring' | 'active' | 'expired'>('expiring');
  const [validUntil, setValidUntil] = useState('19/12/2027');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleApplyLicense = () => {
    if (selectedFiles.length === 0) return;
    const fileName = selectedFiles[0].name;
    setLicenseStatus('active');
    setValidUntil('19/12/2028');
    setSelectedFiles([]);
    onNotify(`License "${fileName}" applied successfully — valid until 19/12/2028`);
  };

  return (
    <div className="space-y-6">
      {/* Card 1: Current License */}
      <SettingsCard>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Current License
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Active DocServer license entitlements and expiration window
            </p>
          </div>
          {licenseStatus === 'expiring' ? (
            <StatusBadge variant="amber">Expiring in 14 days</StatusBadge>
          ) : licenseStatus === 'expired' ? (
            <StatusBadge variant="red">Expired</StatusBadge>
          ) : (
            <StatusBadge variant="green">Active</StatusBadge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Type', value: 'Enterprise Edition', tabular: false },
            { label: 'Mode', value: 'Limited', tabular: false },
            { label: 'Start Date', value: '18/12/2026', tabular: true },
            { label: 'Valid Until', value: validUntil, tabular: true },
            { label: 'Editors Limit', value: '1000', tabular: true },
            { label: 'Live Viewer Limit', value: '1000', tabular: true },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#F9F9F9] border border-[#E2E2E2] rounded-[8px] px-4 py-3.5 md:px-5 md:py-4 flex flex-col justify-between gap-1.5"
            >
              <span className="text-[13px] font-semibold leading-[1.4] text-[#666666]">
                {item.label}
              </span>
              <span
                className={`text-[18px] md:text-[20px] font-bold leading-[1.3] tracking-[-0.01em] text-[#333333] ${
                  item.tabular ? 'tabular-nums' : ''
                }`}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </SettingsCard>

      {/* Card 2: Upload & Activate License */}
      <SettingsCard>
        <div className="mb-4">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Upload &amp; Activate License
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Replace or extend your current license file without reinstalling Document Server
          </p>
        </div>

        <FileDropZone
          accept=".lic,.key,.txt"
          promptText="Drag and drop your .lic file here, or click to browse"
          helperText="Accepted format: .lic (ONLYOFFICE Enterprise license file)"
          selectedFiles={selectedFiles}
          onFilesSelected={setSelectedFiles}
          onClear={() => setSelectedFiles([])}
        />

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            disabled={selectedFiles.length === 0}
            onClick={handleApplyLicense}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
              selectedFiles.length > 0
                ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                : 'bg-[#FF6F3D]/45 cursor-not-allowed'
            }`}
          >
            Apply License
          </button>
        </div>
      </SettingsCard>
    </div>
  );
}
