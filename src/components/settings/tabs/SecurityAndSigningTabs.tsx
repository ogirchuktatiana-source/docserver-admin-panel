import React, { useState } from 'react';
import { Info } from 'lucide-react';
import {
  FileDropZone,
  FormFooter,
  SettingsCard,
  StatusBadge,
} from '../SettingsShared';
import {
  DsCallout,
  DsSegmentedControl,
  DsSelect,
  dsInputClass,
} from '../../ds/DesignSystem';

interface TabProps {
  onNotify: (message: string) => void;
}

export function HttpsSslTab({ onNotify }: TabProps) {
  const [certMode, setCertMode] = useState<'letsencrypt' | 'custom'>('letsencrypt');
  const [certInfo, setCertInfo] = useState({
    enabled: true,
    domain: '*.teamlab.info',
    expires: '30 January 2027',
    issuer: 'GoDaddy.com',
    isThirdParty: true,
  });

  // Let's Encrypt inputs
  const [leDomain, setLeDomain] = useState('docs.teamlab.info');
  const [leEmail, setLeEmail] = useState('admin@teamlab.info');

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
      domain: leDomain.trim() || '*.teamlab.info',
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

const INITIAL_PROVIDER = {
  provider: 'aws-kms',
  keyId: 'arn:aws:kms:eu-west-2:482910384712:key/7c3a91e4-2b8d-4f10-9c52',
  region: 'eu-west-2',
  algorithm: 'RSASSA_PSS_SHA_256',
  tsaUrl: 'https://timestamp.digicert.com',
};

const INITIAL_METADATA = {
  reason: 'Approved for official distribution',
  name: 'ONLYOFFICE Document Server',
  location: 'Riga, Latvia',
  contactInfo: 'security@onlyoffice.com',
};

export function PdfSigningTab({ onNotify }: TabProps) {
  const [savedProvider, setSavedProvider] = useState(INITIAL_PROVIDER);
  const [providerForm, setProviderForm] = useState(INITIAL_PROVIDER);

  const [certFiles, setCertFiles] = useState<File[]>([]);

  const [savedMeta, setSavedMeta] = useState(INITIAL_METADATA);
  const [metaForm, setMetaForm] = useState(INITIAL_METADATA);

  const isProviderDirty = JSON.stringify(providerForm) !== JSON.stringify(savedProvider);
  const isMetaDirty = JSON.stringify(metaForm) !== JSON.stringify(savedMeta);

  return (
    <div className="space-y-6">
      {/* Card 1: KMS / Signing Provider Configuration */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Signing Provider &amp; KMS Configuration
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Configure cryptographic key management and timestamping for digital PDF signatures
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="pdf-provider"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              KMS Provider
            </label>
            <DsSelect
              id="pdf-provider"
              ariaLabel="KMS Provider"
              value={providerForm.provider}
              onChange={(provider) => setProviderForm((p) => ({ ...p, provider }))}
              options={[
                { value: 'aws-kms', label: 'AWS KMS' },
                { value: 'azure-keyvault', label: 'Azure Key Vault' },
                { value: 'gcp-kms', label: 'Google Cloud KMS' },
                { value: 'hashicorp-vault', label: 'HashiCorp Vault' },
              ]}
            />
          </div>

          <div>
            <label
              htmlFor="pdf-algorithm"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Signing Algorithm
            </label>
            <DsSelect
              id="pdf-algorithm"
              ariaLabel="Signing Algorithm"
              mono
              value={providerForm.algorithm}
              onChange={(algorithm) => setProviderForm((p) => ({ ...p, algorithm }))}
              options={[
                { value: 'RSASSA_PSS_SHA_256', label: 'RSASSA_PSS_SHA_256' },
                { value: 'RSASSA_PKCS1_V1_5_SHA_256', label: 'RSASSA_PKCS1_V1_5_SHA_256' },
                { value: 'ECDSA_SHA_256', label: 'ECDSA_SHA_256' },
                { value: 'ECDSA_SHA_384', label: 'ECDSA_SHA_384' },
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="pdf-key-id"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Key Identifier / ARN
            </label>
            <input
              id="pdf-key-id"
              type="text"
              value={providerForm.keyId}
              onChange={(e) => setProviderForm((p) => ({ ...p, keyId: e.target.value }))}
              className={dsInputClass({ mono: true })}
            />
          </div>

          <div>
            <label
              htmlFor="pdf-region"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Region
            </label>
            <input
              id="pdf-region"
              type="text"
              value={providerForm.region}
              onChange={(e) => setProviderForm((p) => ({ ...p, region: e.target.value }))}
              className={dsInputClass({ mono: true })}
            />
          </div>

          <div>
            <label
              htmlFor="pdf-tsa-url"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Timestamp Authority (TSA) URL
            </label>
            <input
              id="pdf-tsa-url"
              type="url"
              value={providerForm.tsaUrl}
              onChange={(e) => setProviderForm((p) => ({ ...p, tsaUrl: e.target.value }))}
              className={dsInputClass({ mono: true })}
            />
          </div>
        </div>

        <div className="mt-5">
          <FormFooter
            isDirty={isProviderDirty}
            saveLabel="Save"
            onSave={() => {
              setSavedProvider(providerForm);
              onNotify('PDF signing provider configuration saved');
            }}
            onReset={() => {
              setProviderForm(savedProvider);
              onNotify('Provider configuration changes discarded');
            }}
          />
        </div>
      </SettingsCard>

      {/* Card 2: Certificate */}
      <SettingsCard>
        <div className="mb-4">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Certificate
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Certificate chain used to embed signing identity in exported PDF files
          </p>
        </div>

        <FileDropZone
          accept=".pem,.crt,.cer"
          promptText="Drag and drop your certificate PEM file here, or click to browse"
          helperText="Note: Upload a PEM file with the certificate chain (leaf certificate followed by intermediate CA certificates)."
          selectedFiles={certFiles}
          onFilesSelected={setCertFiles}
          onClear={() => setCertFiles([])}
        />

        <div className="mt-5 grid grid-cols-2 gap-3 md:flex md:items-center md:gap-3">
          <button
            type="button"
            disabled={certFiles.length === 0}
            onClick={() => {
              if (certFiles.length === 0) return;
              const name = certFiles[0].name;
              setCertFiles([]);
              onNotify(`PDF signing certificate "${name}" saved`);
            }}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
              certFiles.length > 0
                ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                : 'bg-[#FF6F3D]/45 cursor-not-allowed'
            }`}
          >
            Save Certificate
          </button>
          <button
            type="button"
            disabled={certFiles.length === 0}
            onClick={() => setCertFiles([])}
            className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] bg-white border border-[#D1D5DB] text-[14px] font-medium text-[#333333] transition-colors whitespace-nowrap ${
              certFiles.length > 0
                ? 'hover:bg-[#F9FAFB] hover:border-[#9CA3AF]'
                : 'opacity-55 cursor-not-allowed'
            }`}
          >
            Reset
          </button>
        </div>
      </SettingsCard>

      {/* Card 3: Signature Metadata (2x2 Responsive Grid) */}
      <SettingsCard>
        <div className="mb-5">
          <h2 className="text-[18px] leading-[1.35] md:text-[20px] md:leading-[1.3] font-bold tracking-[-0.02em] text-[#333333]">
            Signature Metadata
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] md:text-[14px] md:leading-[1.5] font-semibold text-[#666666]">
            Default attributes embedded into digital signature blocks on signed PDFs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="meta-reason"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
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
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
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
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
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
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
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
            onSave={() => {
              setSavedMeta(metaForm);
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
