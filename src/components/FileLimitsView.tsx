import React, { useState } from 'react';
import { FormFooter } from './settings/SettingsShared';
import { DsSelect, dsInputClass } from './ds/DesignSystem';

interface FileLimitsViewProps {
  onNotify: (message: string) => void;
}

interface LimitFieldValue {
  preset: string;
  customValue: string;
}

interface FileLimitsFormState {
  maxDownloadBytes: LimitFieldValue;
  wordLimit: LimitFieldValue;
  excelLimit: LimitFieldValue;
  powerpointLimit: LimitFieldValue;
  visioLimit: LimitFieldValue;
}

const DOWNLOAD_PRESETS: Array<{ value: string; label: string }> = [
  { value: '52428800', label: '50 MB (52428800 bytes)' },
  { value: '104857600', label: '100 MB (104857600 bytes)' },
  { value: '262144000', label: '250 MB (262144000 bytes)' },
  { value: '524288000', label: '500 MB (524288000 bytes)' },
  { value: '1073741824', label: '1 GB (1073741824 bytes)' },
  { value: '5368709120', label: '5 GB (5368709120 bytes)' },
  { value: '10737418240', label: '10 GB (10737418240 bytes)' },
  { value: 'custom', label: 'Custom...' },
];

const DOC_LIMIT_FIELDS: Array<{
  key: keyof Omit<FileLimitsFormState, 'maxDownloadBytes'>;
  label: string;
  helper: string;
  options: string[];
  defaultPlaceholder: string;
}> = [
  {
    key: 'wordLimit',
    label: 'Word Documents (DOCX, DOTX, DOCM, DOTM)',
    helper: 'Maximum uncompressed size for Word document archives',
    options: ['25MB', '50MB', '100MB', '250MB', '500MB', '1024MB'],
    defaultPlaceholder: 'e.g., 150MB',
  },
  {
    key: 'excelLimit',
    label: 'Excel Documents (XLSX, XLTX, XLSM, XLTM)',
    helper: 'Maximum uncompressed size for Excel document archives',
    options: ['50MB', '100MB', '250MB', '500MB', '1024MB', '2048MB'],
    defaultPlaceholder: 'e.g., 1536MB',
  },
  {
    key: 'powerpointLimit',
    label: 'PowerPoint Documents (PPTX, PPSX, POTX, PPTM, PPSM, POTM)',
    helper: 'Maximum uncompressed size for PowerPoint document archives',
    options: ['25MB', '50MB', '100MB', '250MB', '500MB', '1024MB'],
    defaultPlaceholder: 'e.g., 300MB',
  },
  {
    key: 'visioLimit',
    label: 'Visio Documents (VSDX)',
    helper: 'Maximum uncompressed size for Visio document archives',
    options: ['25MB', '50MB', '100MB', '250MB', '500MB', '1024MB'],
    defaultPlaceholder: 'e.g., 200MB',
  },
];

const INITIAL_FILE_LIMITS_STATE: FileLimitsFormState = {
  maxDownloadBytes: { preset: '10737418240', customValue: '' },
  wordLimit: { preset: '50MB', customValue: '' },
  excelLimit: { preset: '1024MB', customValue: '' },
  powerpointLimit: { preset: '50MB', customValue: '' },
  visioLimit: { preset: '50MB', customValue: '' },
};

export function FileLimitsView({ onNotify }: FileLimitsViewProps) {
  const [savedState, setSavedState] = useState<FileLimitsFormState>(INITIAL_FILE_LIMITS_STATE);
  const [formState, setFormState] = useState<FileLimitsFormState>(INITIAL_FILE_LIMITS_STATE);

  const isDirty = JSON.stringify(formState) !== JSON.stringify(savedState);

  const updateField = (
    key: keyof FileLimitsFormState,
    patch: Partial<LimitFieldValue>
  ) => {
    setFormState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...patch,
      },
    }));
  };

  const handleSave = () => {
    setSavedState(formState);
    onNotify('File size and download limits saved successfully');
  };

  const handleReset = () => {
    setFormState(savedState);
    onNotify('File size limits restored to last saved values');
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          File Size Limits
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Configure maximum file sizes and download limits for document processing
        </p>
      </header>

      <div className="space-y-6">
        {/* Card 1: Download Limits */}
        <section
          aria-label="Download limits"
          className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
        >
          <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333] mb-5">
            Download Limits
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="max-download-bytes"
                className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
              >
                Max Download Bytes
              </label>

              <DsSelect
                id="max-download-bytes"
                ariaLabel="Max Download Bytes"
                mono
                value={formState.maxDownloadBytes.preset}
                onChange={(value) => updateField('maxDownloadBytes', { preset: value })}
                options={DOWNLOAD_PRESETS}
              />

              {formState.maxDownloadBytes.preset === 'custom' && (
                <div className="relative mt-2.5">
                  <input
                    id="max-download-bytes-custom"
                    type="number"
                    min={1}
                    step={1024}
                    aria-label="Custom max download bytes"
                    value={formState.maxDownloadBytes.customValue}
                    onChange={(e) =>
                      updateField('maxDownloadBytes', { customValue: e.target.value })
                    }
                    placeholder="e.g., 209715200"
                    className={`${dsInputClass({ mono: true })} pr-14 tabular-nums`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono font-normal text-[14px] leading-[1.2] text-[#333333]">
                    bytes
                  </span>
                </div>
              )}

              <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                Maximum number of bytes that can be downloaded (e.g.,{' '}
                <code className="font-mono font-normal text-[14px] leading-[1.2] text-[#333333]">104857600</code> ={' '}
                <code className="font-mono font-normal text-[14px] leading-[1.2] text-[#333333]">100MB</code>)
              </p>
            </div>
          </div>
        </section>

        {/* Card 2: Input File Size Limits */}
        <section
          aria-label="Input file size limits"
          className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
        >
          <div className="mb-6">
            <h2 className="text-[18px] font-bold leading-[1.35] md:text-[20px] md:leading-[1.3] tracking-[-0.02em] text-[#333333]">
              Input File Size Limits
            </h2>
            <p className="mt-1 text-[13px] font-semibold leading-[1.45] md:text-[14px] md:leading-[1.5] text-[#666666]">
              Configure uncompressed size limits for different document types when processing ZIP
              archives
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DOC_LIMIT_FIELDS.map((field) => {
              const fieldState = formState[field.key];
              const selectId = `file-limit-${field.key}`;
              const customId = `file-limit-custom-${field.key}`;

              return (
                <div key={field.key}>
                  <label
                    htmlFor={selectId}
                    className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    {field.label}
                  </label>

                  <DsSelect
                    id={selectId}
                    ariaLabel={field.label}
                    mono
                    value={fieldState.preset}
                    onChange={(value) => updateField(field.key, { preset: value })}
                    options={[
                      ...field.options.map((opt) => ({ value: opt, label: opt })),
                      { value: 'custom', label: 'Custom...' },
                    ]}
                  />

                  {fieldState.preset === 'custom' && (
                    <div className="mt-2.5">
                      <input
                        id={customId}
                        type="text"
                        aria-label={`Custom size for ${field.label}`}
                        value={fieldState.customValue}
                        onChange={(e) =>
                          updateField(field.key, { customValue: e.target.value })
                        }
                        placeholder={field.defaultPlaceholder}
                        className={dsInputClass({ mono: true })}
                      />
                    </div>
                  )}

                  <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">{field.helper}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Footer */}
        <FormFooter isDirty={isDirty} onSave={handleSave} onReset={handleReset} />
      </div>
    </div>
  );
}
