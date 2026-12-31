import React, { useState } from 'react';
import { Check, Eye, EyeOff, Info } from 'lucide-react';
import {
  FileDropZone,
  FormFooter,
  SettingsCard,
  StatusBadge,
} from '../SettingsShared';
import {
  DsBadge,
  DsCallout,
  DsInputErrorTip,
  DsSegmentedControl,
  DsTabs,
  dsInputClass,
} from '../../ds/DesignSystem';

interface TabProps {
  onNotify: (message: string) => void;
  onMarkRestartRequired?: () => void;
}

export function HttpsSslTab({ onNotify }: TabProps) {
  const [certMode, setCertMode] = useState<'letsencrypt' | 'custom'>('letsencrypt');
  const [certInfo, setCertInfo] = useState({
    enabled: true,
    domain: '*.example.com',
    expires: '30 January 2027',
    issuer: 'Example Trust CA',
    isThirdParty: true,
  });

  // Let's Encrypt inputs
  const [leDomain, setLeDomain] = useState('docs.example.com');
  const [leEmail, setLeEmail] = useState('admin@example.com');

  // Custom Certificate files
  const [certFiles, setCertFiles] = useState<File[]>([]);
  const [keyFiles, setKeyFiles] = useState<File[]>([]);

  const handleRenewLetsEncrypt = () => {
    if (certInfo.isThirdParty) return;
    if (!leDomain.trim() || !leEmail.trim()) return;
    setCertInfo({
      enabled: true,
      domain: leDomain.trim(),
      expires: '23 March 2027',
      issuer: "Let's Encrypt",
      isThirdParty: false,
    });
    onNotify(`Let's Encrypt certificate renewed for ${leDomain.trim()}`);
  };

  const handleUploadCustomCert = () => {
    if (certFiles.length === 0 || keyFiles.length === 0) return;
    setCertInfo({
      enabled: true,
      domain: leDomain.trim() || '*.example.com',
      expires: '23 December 2028',
      issuer: 'Custom CA Certificate',
      isThirdParty: true,
    });
    const uploadedName = certFiles[0].name;
    setCertFiles([]);
    setKeyFiles([]);
    onNotify(`Custom SSL certificate "${uploadedName}" uploaded and applied`);
  };

  const canRenewLe = !certInfo.isThirdParty && leDomain.trim().length > 0 && leEmail.trim().length > 0;
  const canUploadCustom = certFiles.length > 0 && keyFiles.length > 0;

  return (
    <div className="space-y-6">
      {/* Card 1: Current Certificate Status */}
      <SettingsCard>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Current Certificate Status
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Active TLS certificate serving DocServer HTTPS traffic
            </p>
          </div>
          <StatusBadge variant="green">Enabled</StatusBadge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#F9F9F9] border border-[#E2E2E2] rounded-[8px] px-4 py-3.5 md:px-5 md:py-4 flex flex-col justify-between gap-1.5">
            <span className="text-[13px] font-semibold leading-[1.4] text-[#666666]">Domain</span>
            <span className="font-mono text-[16px] md:text-[18px] font-bold leading-[1.3] text-[#333333] break-all">
              {certInfo.domain}
            </span>
          </div>

          <div className="bg-[#F9F9F9] border border-[#E2E2E2] rounded-[8px] px-4 py-3.5 md:px-5 md:py-4 flex flex-col justify-between gap-1.5">
            <span className="text-[13px] font-semibold leading-[1.4] text-[#666666]">Expires</span>
            <span className="text-[16px] md:text-[18px] font-bold leading-[1.3] tracking-[-0.01em] text-[#333333] tabular-nums">
              {certInfo.expires}
            </span>
          </div>

          <div className="bg-[#F9F9F9] border border-[#E2E2E2] rounded-[8px] px-4 py-3.5 md:px-5 md:py-4 flex flex-col justify-between gap-1.5">
            <span className="text-[13px] font-semibold leading-[1.4] text-[#666666]">Issuer</span>
            <span className="text-[16px] md:text-[18px] font-bold leading-[1.3] tracking-[-0.01em] text-[#333333]">
              {certInfo.issuer}
            </span>
          </div>
        </div>
      </SettingsCard>

      {/* Card 2: Certificate Configuration */}
      <SettingsCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
              Certificate Configuration
            </h2>
            <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
              Issue an automated Let&apos;s Encrypt certificate or upload your own TLS certificate
            </p>
          </div>

          {/* Segmented Switcher */}
          <DsSegmentedControl<'letsencrypt' | 'custom'>
            compact
            ariaLabel="Certificate provider mode"
            value={certMode}
            onChange={setCertMode}
            className="self-start"
            options={[
              { id: 'letsencrypt', label: "Let's Encrypt" },
              { id: 'custom', label: 'Custom Certificate' },
            ]}
          />
        </div>

        {certMode === 'letsencrypt' ? (
          <div className="space-y-5">
            {/* Design System Note Callout */}
            <DsCallout variant="note">
              Before issuing or renewing a Let&apos;s Encrypt certificate, make sure ports{' '}
              <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                80
              </code>{' '}
              and{' '}
              <code className="font-mono font-normal text-[14px] leading-[1.2] bg-[#F3F4F6] text-[#333333] px-1.5 py-0.5 rounded-[4px]">
                443
              </code>{' '}
              are open in your firewall, public DNS A/AAAA records point to this server, and no
              external reverse proxy blocks ACME HTTP-01 validation challenges.
            </DsCallout>

            {/* 2-Column Domain & Email Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="le-domain"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Domain
                </label>
                <input
                  id="le-domain"
                  type="text"
                  value={leDomain}
                  onChange={(e) => setLeDomain(e.target.value)}
                  placeholder="docs.example.com"
                  className={dsInputClass({ mono: true })}
                />
              </div>
              <div>
                <label
                  htmlFor="le-email"
                  className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="le-email"
                  type="email"
                  value={leEmail}
                  onChange={(e) => setLeEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className={dsInputClass()}
                />
              </div>
            </div>

            <div className="pt-1 space-y-2.5">
              <button
                type="button"
                disabled={!canRenewLe}
                onClick={handleRenewLetsEncrypt}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                  canRenewLe
                    ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                    : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                }`}
              >
                Renew Certificate
              </button>

              {certInfo.isThirdParty && (
                <p className="flex items-start gap-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">
                  <Info className="w-4 h-4 text-[#666666] shrink-0 mt-0.5" />
                  <span>
                    Let&apos;s Encrypt renewal is unavailable because a third-party certificate (
                    <strong className="font-semibold text-[#333333]">{certInfo.issuer}</strong>) is
                    currently active. Switch to{' '}
                    <button
                      type="button"
                      onClick={() => setCertMode('custom')}
                      className="font-normal text-[#FF6F3D] underline hover:text-[#E85E2E]"
                    >
                      Custom Certificate
                    </button>{' '}
                    to upload a replacement certificate.
                  </span>
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2">
                  Certificate (.crt / .pem)
                </div>
                <FileDropZone
                  compact
                  accept=".crt,.pem,.cer"
                  promptText="Drop certificate file here"
                  helperText="Full certificate chain (.crt or .pem)"
                  selectedFiles={certFiles}
                  onFilesSelected={setCertFiles}
                  onClear={() => setCertFiles([])}
                />
              </div>

              <div>
                <div className="text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-2">
                  Private Key (.key)
                </div>
                <FileDropZone
                  compact
                  accept=".key,.pem"
                  promptText="Drop private key file here"
                  helperText="Unencrypted RSA or ECDSA key (.key)"
                  selectedFiles={keyFiles}
                  onFilesSelected={setKeyFiles}
                  onClear={() => setKeyFiles([])}
                />
              </div>
            </div>

            <div className="pt-1 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
              <button
                type="button"
                disabled={!canUploadCustom}
                onClick={handleUploadCustomCert}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                  canUploadCustom
                    ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                    : 'bg-[#FF6F3D]/45 cursor-not-allowed'
                }`}
              >
                Upload Certificate
              </button>
              <button
                type="button"
                disabled={certFiles.length === 0 && keyFiles.length === 0}
                onClick={() => {
                  setCertFiles([]);
                  setKeyFiles([]);
                }}
                className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap ${
                  certFiles.length > 0 || keyFiles.length > 0
                    ? 'hover:bg-[#F9FAFB] hover:border-[#9CA3AF]'
                    : 'opacity-55 cursor-not-allowed'
                }`}
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </SettingsCard>
    </div>
  );
}

type PdfSigningMethodId = 'aws-kms' | 'csc' | 'local';

interface AwsKmsConfig {
  keyId: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
}

interface CscConfig {
  baseUrl: string;
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
  credentialId: string;
  audience: string;
  grantType: string;
  scope: string;
  username: string;
  password: string;
  clientAuth: string;
  tokenBodyFormat: string;
  clientData: string;
}

interface LocalSigningConfig {
  passphrase: string;
}

const INITIAL_AWS_KMS: AwsKmsConfig = {
  keyId: 'arn:aws:kms:us-east-1:123456789012:key/example-key-id',
  endpoint: '',
  accessKeyId: '',
  secretAccessKey: '',
};

const INITIAL_CSC: CscConfig = {
  baseUrl: '',
  tokenUrl: '',
  clientId: '',
  clientSecret: '',
  credentialId: '',
  audience: '',
  grantType: '',
  scope: '',
  username: '',
  password: '',
  clientAuth: '',
  tokenBodyFormat: '',
  clientData: '',
};

const INITIAL_LOCAL: LocalSigningConfig = {
  passphrase: '',
};

const INITIAL_METADATA = {
  reason: 'Approved for official distribution',
  name: 'Example Document Server',
  location: 'Springfield, USA',
  contactInfo: 'security@example.com',
};

const METHOD_DISPLAY_LABELS: Record<PdfSigningMethodId, string> = {
  'aws-kms': 'AWS KMS',
  csc: 'CSC',
  local: 'Local (PKCS#12)',
};

function PasswordField({
  id,
  label,
  required = false,
  value,
  onChange,
  placeholder,
  helperText,
  error,
  mono = false,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  helperText: string;
  error?: string;
  mono?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#CB0000] dark:text-[#F87171]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className={`${dsInputClass({ mono, error: Boolean(error) })} pr-10`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          title={visible ? 'Hide value' : 'Show value'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" strokeWidth={1.8} />
          ) : (
            <Eye className="w-4 h-4" strokeWidth={1.8} />
          )}
        </button>
      </div>
      {error ? (
        <DsInputErrorTip>{error}</DsInputErrorTip>
      ) : (
        <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">{helperText}</p>
      )}
    </div>
  );
}

export function PdfSigningTab({ onNotify, onMarkRestartRequired }: TabProps) {
  // Active saved signing method & certificate status
  const [savedMethod, setSavedMethod] = useState<PdfSigningMethodId>('aws-kms');
  const [activeMethodTab, setActiveMethodTab] = useState<PdfSigningMethodId>('aws-kms');
  const [certStatusLabel, setCertStatusLabel] = useState('PEM chain (1 cert)');

  // Tab 1: AWS KMS state
  const [savedAws, setSavedAws] = useState<AwsKmsConfig>(INITIAL_AWS_KMS);
  const [awsForm, setAwsForm] = useState<AwsKmsConfig>(INITIAL_AWS_KMS);
  const [awsCertFiles, setAwsCertFiles] = useState<File[]>([]);

  // Tab 2: CSC state
  const [savedCsc, setSavedCsc] = useState<CscConfig>(INITIAL_CSC);
  const [cscForm, setCscForm] = useState<CscConfig>(INITIAL_CSC);
  const [cscCertFiles, setCscCertFiles] = useState<File[]>([]);
  const [cscErrors, setCscErrors] = useState<Partial<Record<keyof CscConfig, string>>>({});

  // Tab 3: LOCAL state
  const [savedLocal, setSavedLocal] = useState<LocalSigningConfig>(INITIAL_LOCAL);
  const [localForm, setLocalForm] = useState<LocalSigningConfig>(INITIAL_LOCAL);
  const [localCertFiles, setLocalCertFiles] = useState<File[]>([]);

  // Bottom Card: Signature Metadata state
  const [savedMeta, setSavedMeta] = useState(INITIAL_METADATA);
  const [metaForm, setMetaForm] = useState(INITIAL_METADATA);

  const isAwsDirty =
    JSON.stringify(awsForm) !== JSON.stringify(savedAws) ||
    awsCertFiles.length > 0 ||
    savedMethod !== 'aws-kms';

  const isCscDirty =
    JSON.stringify(cscForm) !== JSON.stringify(savedCsc) ||
    cscCertFiles.length > 0 ||
    savedMethod !== 'csc';

  const isLocalDirty =
    JSON.stringify(localForm) !== JSON.stringify(savedLocal) ||
    localCertFiles.length > 0 ||
    savedMethod !== 'local';

  const isMetaDirty = JSON.stringify(metaForm) !== JSON.stringify(savedMeta);

  const handleSaveAws = () => {
    setSavedAws(awsForm);
    setSavedMethod('aws-kms');
    if (awsCertFiles.length > 0) {
      setCertStatusLabel(`PEM chain (${awsCertFiles[0].name})`);
      setAwsCertFiles([]);
    }
    onMarkRestartRequired?.();
    onNotify('AWS KMS PDF signing configuration saved');
  };

  const handleResetAws = () => {
    setAwsForm(savedAws);
    setAwsCertFiles([]);
    onNotify('AWS KMS configuration reset to saved values');
  };

  const handleSaveCsc = () => {
    const nextErrors: Partial<Record<keyof CscConfig, string>> = {};
    if (!cscForm.baseUrl.trim()) nextErrors.baseUrl = 'Base URL is required.';
    if (!cscForm.tokenUrl.trim()) nextErrors.tokenUrl = 'Token URL is required.';
    if (!cscForm.clientId.trim()) nextErrors.clientId = 'Client ID is required.';
    if (!cscForm.clientSecret.trim()) nextErrors.clientSecret = 'Client Secret is required.';

    if (Object.keys(nextErrors).length > 0) {
      setCscErrors(nextErrors);
      return;
    }

    setCscErrors({});
    setSavedCsc(cscForm);
    setSavedMethod('csc');
    if (cscCertFiles.length > 0) {
      setCertStatusLabel(`PEM chain (${cscCertFiles[0].name})`);
      setCscCertFiles([]);
    }
    onMarkRestartRequired?.();
    onNotify('CSC PDF signing configuration saved');
  };

  const handleResetCsc = () => {
    setCscForm(savedCsc);
    setCscCertFiles([]);
    setCscErrors({});
    onNotify('CSC configuration reset to saved values');
  };

  const handleSaveLocal = () => {
    setSavedLocal(localForm);
    setSavedMethod('local');
    if (localCertFiles.length > 0) {
      setCertStatusLabel(`PKCS#12 (${localCertFiles[0].name})`);
      setLocalCertFiles([]);
    } else if (!certStatusLabel.startsWith('PKCS#12')) {
      setCertStatusLabel('PKCS#12 (.p12)');
    }
    onMarkRestartRequired?.();
    onNotify('Local PKCS#12 PDF signing configuration saved');
  };

  const handleResetLocal = () => {
    setLocalForm(savedLocal);
    setLocalCertFiles([]);
    onNotify('Local signing configuration reset to saved values');
  };

  const clearCscError = (field: keyof CscConfig) => {
    if (cscErrors[field]) {
      setCscErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Card: PDF Signing Configuration (AWS KMS | CSC | LOCAL) */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            PDF Signing
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Configure cryptographic signing provider, credentials, and certificate chain for PDF
            signatures
          </p>
        </div>

        {/* Compact Read-Only Info Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-[#F9F9F9] dark:bg-[#494B5B] border border-[#EFEFEF] dark:border-transparent rounded-md px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-[14px] font-semibold leading-[1.4] text-[#666666] dark:text-[#BCBECA]">
              Signing Method:
            </span>
            <DsBadge variant="positive">
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} />
              <span>{METHOD_DISPLAY_LABELS[savedMethod]}</span>
            </DsBadge>
          </div>

          <div className="bg-[#F9F9F9] dark:bg-[#494B5B] border border-[#EFEFEF] dark:border-transparent rounded-md px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-[14px] font-semibold leading-[1.4] text-[#666666] dark:text-[#BCBECA]">
              Certificate Status:
            </span>
            <DsBadge variant="positive">
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} />
              <span>{certStatusLabel}</span>
            </DsBadge>
          </div>
        </div>

        {/* Sub-tabs: AWS KMS | CSC | LOCAL */}
        <DsTabs<PdfSigningMethodId>
          ariaLabel="PDF signing method"
          idPrefix="pdf-signing-method"
          activeTab={activeMethodTab}
          onChange={setActiveMethodTab}
          className="mb-6"
          tabs={[
            { id: 'aws-kms', label: 'AWS KMS' },
            { id: 'csc', label: 'CSC' },
            { id: 'local', label: 'LOCAL' },
          ]}
        />

        {/* Tab 1: AWS KMS */}
        {activeMethodTab === 'aws-kms' && (
          <div
            role="tabpanel"
            id="pdf-signing-method-panel-aws-kms"
            aria-labelledby="pdf-signing-method-tab-aws-kms"
            className="space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Row 1: Key ID | Endpoint */}
              <div>
                <label
                  htmlFor="aws-key-id"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Key ID
                </label>
                <input
                  id="aws-key-id"
                  type="text"
                  value={awsForm.keyId}
                  onChange={(e) => setAwsForm((prev) => ({ ...prev, keyId: e.target.value }))}
                  placeholder="Enter asymmetric RSA key ARN or ID"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                  Asymmetric RSA key ARN or ID.
                </p>
              </div>

              <div>
                <label
                  htmlFor="aws-endpoint"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Endpoint
                </label>
                <input
                  id="aws-endpoint"
                  type="url"
                  value={awsForm.endpoint}
                  onChange={(e) => setAwsForm((prev) => ({ ...prev, endpoint: e.target.value }))}
                  placeholder="Leave empty to use default AWS KMS endpoint"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                  Optional. KMS-compatible endpoint URL. Empty = default AWS.
                </p>
              </div>

              {/* Row 2: Access Key ID | Secret Access Key */}
              <div>
                <label
                  htmlFor="aws-access-key-id"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Access Key ID
                </label>
                <input
                  id="aws-access-key-id"
                  type="text"
                  value={awsForm.accessKeyId}
                  onChange={(e) =>
                    setAwsForm((prev) => ({ ...prev, accessKeyId: e.target.value }))
                  }
                  placeholder="Enter AWS Access Key ID"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                  Optional. Not required when running on AWS with IAM role.
                </p>
              </div>

              <PasswordField
                id="aws-secret-access-key"
                label="Secret Access Key"
                mono
                value={awsForm.secretAccessKey}
                onChange={(secretAccessKey) =>
                  setAwsForm((prev) => ({ ...prev, secretAccessKey }))
                }
                placeholder="Enter AWS Secret Access Key"
                helperText="Optional. Uses the default credential chain when empty."
              />
            </div>

            <DsCallout variant="note" title="Note">
              Upload a PEM file with the certificate chain (leaf + intermediates concatenated).
            </DsCallout>

            <div>
              <div className="text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-2">
                Certificate File (.pem)
              </div>
              <FileDropZone
                compact
                accept=".pem,.crt,.cer"
                promptText="Drag and drop your PEM certificate chain here, or browse"
                helperText="Concatenated leaf certificate and intermediate CA chain (.pem)"
                selectedFiles={awsCertFiles}
                onFilesSelected={setAwsCertFiles}
                onClear={() => setAwsCertFiles([])}
                browseLabel="Browse"
              />
            </div>

            <FormFooter
              isDirty={isAwsDirty}
              saveLabel="Save"
              resetLabel="Reset"
              onSave={handleSaveAws}
              onReset={handleResetAws}
            />
          </div>
        )}

        {/* Tab 2: CSC */}
        {activeMethodTab === 'csc' && (
          <div
            role="tabpanel"
            id="pdf-signing-method-panel-csc"
            aria-labelledby="pdf-signing-method-tab-csc"
            className="space-y-5"
          >
            {/* Core & Required Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Row 1: Base URL * | Token URL * */}
              <div>
                <label
                  htmlFor="csc-base-url"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Base URL
                  <span className="ml-1 text-[#CB0000] dark:text-[#F87171]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="csc-base-url"
                  type="url"
                  value={cscForm.baseUrl}
                  onChange={(e) => {
                    clearCscError('baseUrl');
                    setCscForm((prev) => ({ ...prev, baseUrl: e.target.value }));
                  }}
                  placeholder="Enter CSC API base URL"
                  aria-invalid={Boolean(cscErrors.baseUrl)}
                  className={dsInputClass({ mono: true, error: Boolean(cscErrors.baseUrl) })}
                />
                {cscErrors.baseUrl ? (
                  <DsInputErrorTip>{cscErrors.baseUrl}</DsInputErrorTip>
                ) : (
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Required. CSC API base URL (ETSI TS 119 432).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="csc-token-url"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Token URL
                  <span className="ml-1 text-[#CB0000] dark:text-[#F87171]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="csc-token-url"
                  type="url"
                  value={cscForm.tokenUrl}
                  onChange={(e) => {
                    clearCscError('tokenUrl');
                    setCscForm((prev) => ({ ...prev, tokenUrl: e.target.value }));
                  }}
                  placeholder="Enter OAuth2 token endpoint URL"
                  aria-invalid={Boolean(cscErrors.tokenUrl)}
                  className={dsInputClass({ mono: true, error: Boolean(cscErrors.tokenUrl) })}
                />
                {cscErrors.tokenUrl ? (
                  <DsInputErrorTip>{cscErrors.tokenUrl}</DsInputErrorTip>
                ) : (
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Required. OAuth2 token endpoint.
                  </p>
                )}
              </div>

              {/* Row 2: Client ID * | Client Secret * */}
              <div>
                <label
                  htmlFor="csc-client-id"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Client ID
                  <span className="ml-1 text-[#CB0000] dark:text-[#F87171]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="csc-client-id"
                  type="text"
                  value={cscForm.clientId}
                  onChange={(e) => {
                    clearCscError('clientId');
                    setCscForm((prev) => ({ ...prev, clientId: e.target.value }));
                  }}
                  placeholder="Enter OAuth2 client ID"
                  aria-invalid={Boolean(cscErrors.clientId)}
                  className={dsInputClass({ mono: true, error: Boolean(cscErrors.clientId) })}
                />
                {cscErrors.clientId ? (
                  <DsInputErrorTip>{cscErrors.clientId}</DsInputErrorTip>
                ) : (
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Required. OAuth2 client ID.
                  </p>
                )}
              </div>

              <PasswordField
                id="csc-client-secret"
                label="Client Secret"
                required
                mono
                value={cscForm.clientSecret}
                onChange={(clientSecret) => {
                  clearCscError('clientSecret');
                  setCscForm((prev) => ({ ...prev, clientSecret }));
                }}
                placeholder="Enter OAuth2 client secret"
                helperText="Required. OAuth2 client secret."
                error={cscErrors.clientSecret}
              />

              {/* Row 3: Credential ID | Audience */}
              <div>
                <label
                  htmlFor="csc-credential-id"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Credential ID
                </label>
                <input
                  id="csc-credential-id"
                  type="text"
                  value={cscForm.credentialId}
                  onChange={(e) =>
                    setCscForm((prev) => ({ ...prev, credentialId: e.target.value }))
                  }
                  placeholder="Leave empty for auto-discovery"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                  Optional. Auto-discovered via credentials/list when empty.
                </p>
              </div>

              <div>
                <label
                  htmlFor="csc-audience"
                  className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                >
                  Audience
                </label>
                <input
                  id="csc-audience"
                  type="text"
                  value={cscForm.audience}
                  onChange={(e) => setCscForm((prev) => ({ ...prev, audience: e.target.value }))}
                  placeholder="Enter OAuth2 audience parameter"
                  className={dsInputClass({ mono: true })}
                />
                <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                  Optional. OAuth2 audience parameter.
                </p>
              </div>
            </div>

            {/* Sub-divider: Advanced OAuth2 Parameters */}
            <div className="pt-5 border-t border-[#E5E7EB]">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#666666] mb-4">
                Advanced OAuth2 Parameters
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Row 4: Grant Type | Scope */}
                <div>
                  <label
                    htmlFor="csc-grant-type"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Grant Type
                  </label>
                  <input
                    id="csc-grant-type"
                    type="text"
                    value={cscForm.grantType}
                    onChange={(e) =>
                      setCscForm((prev) => ({ ...prev, grantType: e.target.value }))
                    }
                    placeholder="Auto-detect when empty"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. Empty = auto-detect; or &apos;password&apos;,
                    &apos;client_credentials&apos;.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="csc-scope"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Scope
                  </label>
                  <input
                    id="csc-scope"
                    type="text"
                    value={cscForm.scope}
                    onChange={(e) => setCscForm((prev) => ({ ...prev, scope: e.target.value }))}
                    placeholder="Enter OAuth2 scope"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. OAuth2 scope.
                  </p>
                </div>

                {/* Row 5: Username | Password */}
                <div>
                  <label
                    htmlFor="csc-username"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="csc-username"
                    type="text"
                    autoComplete="username"
                    value={cscForm.username}
                    onChange={(e) =>
                      setCscForm((prev) => ({ ...prev, username: e.target.value }))
                    }
                    placeholder="Enter username for password grant"
                    className={dsInputClass()}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. Username for password grant type.
                  </p>
                </div>

                <PasswordField
                  id="csc-password"
                  label="Password"
                  value={cscForm.password}
                  onChange={(password) => setCscForm((prev) => ({ ...prev, password }))}
                  placeholder="Enter password for password grant"
                  helperText="Optional. Password for password grant type."
                />

                {/* Row 6: Client Auth | Token Body Format */}
                <div>
                  <label
                    htmlFor="csc-client-auth"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Client Auth
                  </label>
                  <input
                    id="csc-client-auth"
                    type="text"
                    value={cscForm.clientAuth}
                    onChange={(e) =>
                      setCscForm((prev) => ({ ...prev, clientAuth: e.target.value }))
                    }
                    placeholder="Default: body"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. Empty = body; or &apos;basic&apos;, &apos;body&apos;,
                    &apos;both&apos;.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="csc-token-body-format"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Token Body Format
                  </label>
                  <input
                    id="csc-token-body-format"
                    type="text"
                    value={cscForm.tokenBodyFormat}
                    onChange={(e) =>
                      setCscForm((prev) => ({ ...prev, tokenBodyFormat: e.target.value }))
                    }
                    placeholder="Default: form (RFC 6749)"
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. Empty = form (RFC 6749); or &apos;form&apos;, &apos;json&apos;.
                  </p>
                </div>

                {/* Row 7: Client Data (Full Width) */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="csc-client-data"
                    className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
                  >
                    Client Data
                  </label>
                  <input
                    id="csc-client-data"
                    type="text"
                    value={cscForm.clientData}
                    onChange={(e) =>
                      setCscForm((prev) => ({ ...prev, clientData: e.target.value }))
                    }
                    placeholder='e.g. {"type":"eSeal"}'
                    className={dsInputClass({ mono: true })}
                  />
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.45] text-[#666666]">
                    Optional. Provider-specific clientData for credentials/list.
                  </p>
                </div>
              </div>
            </div>

            <DsCallout variant="note" title="Note">
              Upload a PEM file with the certificate chain (leaf + intermediates concatenated).
            </DsCallout>

            <div>
              <div className="text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-2">
                Certificate File (.pem)
              </div>
              <FileDropZone
                compact
                accept=".pem,.crt,.cer"
                promptText="Drag and drop your PEM certificate chain here, or browse"
                helperText="Concatenated leaf certificate and intermediate CA chain (.pem)"
                selectedFiles={cscCertFiles}
                onFilesSelected={setCscCertFiles}
                onClear={() => setCscCertFiles([])}
                browseLabel="Browse"
              />
            </div>

            <FormFooter
              isDirty={isCscDirty}
              saveLabel="Save"
              resetLabel="Reset"
              onSave={handleSaveCsc}
              onReset={handleResetCsc}
            />
          </div>
        )}

        {/* Tab 3: LOCAL */}
        {activeMethodTab === 'local' && (
          <div
            role="tabpanel"
            id="pdf-signing-method-panel-local"
            aria-labelledby="pdf-signing-method-tab-local"
            className="space-y-5"
          >
            <DsCallout variant="note" title="Note">
              Local signing uses a PKCS#12 (.p12/.pfx) certificate for PDF form signing via x2t.
              Upload a P12 certificate below and set a passphrase if needed.
            </DsCallout>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Left Column: PKCS#12 Certificate Dropzone */}
              <div>
                <div className="text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-2">
                  Certificate File (.p12 / .pfx)
                </div>
                <FileDropZone
                  compact
                  accept=".p12,.pfx"
                  promptText="Drop PKCS#12 certificate file here"
                  helperText="Accepted formats: .p12, .pfx"
                  selectedFiles={localCertFiles}
                  onFilesSelected={setLocalCertFiles}
                  onClear={() => setLocalCertFiles([])}
                  browseLabel="Browse"
                />
              </div>

              {/* Right Column: Passphrase */}
              <PasswordField
                id="local-p12-passphrase"
                label="Passphrase"
                value={localForm.passphrase}
                onChange={(passphrase) => setLocalForm((prev) => ({ ...prev, passphrase }))}
                placeholder="Leave empty if not encrypted"
                helperText="Leave empty if not encrypted"
              />
            </div>

            <FormFooter
              isDirty={isLocalDirty}
              saveLabel="Save"
              resetLabel="Reset"
              onSave={handleSaveLocal}
              onReset={handleResetLocal}
            />
          </div>
        )}
      </SettingsCard>

      {/* Bottom Card: Signature Metadata (2x2 Responsive Grid) */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Signature Metadata
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Default attributes embedded into digital signature blocks on signed PDFs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="meta-reason"
              className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Reason
            </label>
            <input
              id="meta-reason"
              type="text"
              value={metaForm.reason}
              onChange={(e) => setMetaForm((m) => ({ ...m, reason: e.target.value }))}
              placeholder="e.g. Document approved"
              className={dsInputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="meta-name"
              className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Name
            </label>
            <input
              id="meta-name"
              type="text"
              value={metaForm.name}
              onChange={(e) => setMetaForm((m) => ({ ...m, name: e.target.value }))}
              placeholder="Signer name or organization"
              className={dsInputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="meta-location"
              className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Location
            </label>
            <input
              id="meta-location"
              type="text"
              value={metaForm.location}
              onChange={(e) => setMetaForm((m) => ({ ...m, location: e.target.value }))}
              placeholder="City, Country"
              className={dsInputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="meta-contact"
              className="block text-[15px] md:text-[16px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Contact Info
            </label>
            <input
              id="meta-contact"
              type="text"
              value={metaForm.contactInfo}
              onChange={(e) => setMetaForm((m) => ({ ...m, contactInfo: e.target.value }))}
              placeholder="email@example.com or phone"
              className={dsInputClass()}
            />
          </div>
        </div>

        <div className="mt-5">
          <FormFooter
            isDirty={isMetaDirty}
            saveLabel="Save Metadata"
            resetLabel="Reset"
            onSave={() => {
              setSavedMeta(metaForm);
              onMarkRestartRequired?.();
              onNotify('PDF signature metadata saved');
            }}
            onReset={() => {
              setMetaForm(savedMeta);
              onNotify('Signature metadata reset to saved values');
            }}
          />
        </div>
      </SettingsCard>
    </div>
  );
}
