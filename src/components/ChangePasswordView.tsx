import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { DsCallout, DsInputErrorTip, dsInputClass } from './ds/DesignSystem';

interface ChangePasswordViewProps {
  onNotify: (message: string) => void;
}

interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

export function ChangePasswordView({ onNotify }: ChangePasswordViewProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const requirements: PasswordRequirement[] = useMemo(
    () => [
      {
        id: 'length',
        label: 'At least 8 characters',
        met: newPassword.length >= 8,
      },
      {
        id: 'case',
        label: 'Contains uppercase & lowercase letters',
        met: /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword),
      },
      {
        id: 'number',
        label: 'Contains at least one number',
        met: /\d/.test(newPassword),
      },
      {
        id: 'special',
        label: 'Contains at least one special character',
        met: /[^A-Za-z0-9]/.test(newPassword),
      },
    ],
    [newPassword]
  );

  const metCount = requirements.filter((req) => req.met).length;
  const allRequirementsMet = metCount === requirements.length;

  const strength = useMemo(() => {
    if (newPassword.length === 0) {
      return {
        segments: 0,
        label: '',
        barColor: 'bg-[#E5E7EB]',
        textColor: 'text-[#666666]',
      };
    }
    if (metCount <= 2) {
      return {
        segments: metCount === 0 ? 1 : metCount,
        label: 'Weak',
        barColor: 'bg-[#DC2626]',
        textColor: 'text-[#DC2626]',
      };
    }
    if (metCount === 3) {
      return {
        segments: 3,
        label: 'Fair',
        barColor: 'bg-[#D97706]',
        textColor: 'text-[#B45309]',
      };
    }
    return {
      segments: 4,
      label: 'Strong',
      barColor: 'bg-[#15803D]',
      textColor: 'text-[#15803D]',
    };
  }, [newPassword.length, metCount]);

  const hasTypedConfirm = confirmPassword.length > 0;
  const passwordsMatch =
    hasTypedConfirm && newPassword.length > 0 && confirmPassword === newPassword;
  const passwordsMismatch = hasTypedConfirm && confirmPassword !== newPassword;

  const isFormValid =
    currentPassword.trim().length > 0 && allRequirementsMet && passwordsMatch;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setSavedSuccess(true);
    onNotify('Admin panel password updated successfully');
  };

  return (
    <div className="w-full max-w-[1160px]">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-[20px] font-bold leading-[1.3] md:text-[24px] tracking-[-0.02em] text-[#333333]">
          Change Password
        </h1>
        <p className="mt-1.5 text-[14px] font-semibold leading-[1.45] md:text-[16px] md:leading-[1.5] text-[#666666]">
          Update your admin panel password
        </p>
      </header>

      {/* Constrained Flat Bordered Card */}
      <section
        aria-label="Change administrator password"
        className="w-full max-w-[540px] bg-white border border-[#E5E7EB] rounded-[12px] p-4 md:p-6 shadow-none"
      >
        {savedSuccess && (
          <DsCallout variant="tip" title="Password updated" className="mb-5">
            Your administrator password has been changed successfully.
          </DsCallout>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* 1. Current Password */}
          <div>
            <label
              htmlFor="current-password"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  if (savedSuccess) setSavedSuccess(false);
                  setCurrentPassword(e.target.value);
                }}
                placeholder="Enter current password"
                className={`${dsInputClass()} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                title={showCurrent ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
              >
                {showCurrent ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.8} />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">Your current admin password</p>
          </div>

          {/* 2. New Password + Live Strength Indicator + Requirements Checklist */}
          <div>
            <label
              htmlFor="new-password"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  if (savedSuccess) setSavedSuccess(false);
                  setNewPassword(e.target.value);
                }}
                placeholder="Enter new password"
                className={`${dsInputClass()} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                title={showNew ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
              >
                {showNew ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.8} />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">Create a strong password</p>

            {/* Live Segmented Strength Meter */}
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[14px] font-normal leading-[1.5] text-[#666666]">Password strength</span>
                {strength.label ? (
                  <span className={`text-[14px] font-semibold leading-[1.5] ${strength.textColor}`}>
                    {strength.label}
                  </span>
                ) : (
                  <span className="text-[12px] text-[#9CA3AF]">—</span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((segment) => (
                  <div
                    key={segment}
                    className={`h-1.5 rounded-full transition-colors duration-150 ${
                      segment <= strength.segments ? strength.barColor : 'bg-[#E5E7EB]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Password Requirements Checklist */}
            <div className="mt-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-[8px] px-3.5 py-3">
              <div className="text-[14px] font-semibold leading-[1.5] text-[#666666] mb-2">
                Password requirements
              </div>
              <ul className="space-y-1.5">
                {requirements.map((req) => (
                  <li key={req.id} className="flex items-center gap-2 text-[14px] font-normal leading-[1.5]">
                    {req.met ? (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#15803D] shrink-0"
                        strokeWidth={2.1}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    )}
                    <span className={req.met ? 'text-[#15803D] font-semibold' : 'text-[#666666]'}>
                      {req.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. Confirm New Password + Live Match Validation */}
          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-[16px] font-semibold leading-[1.5] tracking-[-0.02em] text-[#333333] mb-1.5"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-new-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  if (savedSuccess) setSavedSuccess(false);
                  setConfirmPassword(e.target.value);
                }}
                placeholder="Confirm new password"
                aria-invalid={passwordsMismatch}
                className={`${dsInputClass({ error: passwordsMismatch })} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                title={showConfirm ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-[6px] text-[#666666] hover:text-[#333333] hover:bg-[#F3F4F6] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F3D]"
              >
                {showConfirm ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.8} />
                )}
              </button>
            </div>

            {passwordsMismatch ? (
              <DsInputErrorTip>Passwords do not match</DsInputErrorTip>
            ) : passwordsMatch ? (
              <p
                role="status"
                className="mt-1.5 flex items-center gap-1.5 text-[14px] font-normal leading-[1.5] text-[#228047]"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>Passwords match</span>
              </p>
            ) : (
              <p className="mt-1.5 text-[14px] font-normal leading-[1.5] text-[#666666]">Re-enter your new password</p>
            )}
          </div>

          {/* 4. In-Card Action Row (24px top spacing with subtle divider) */}
          <div className="mt-6 pt-5 border-t border-[#F3F4F6] flex items-center">
            <button
              type="submit"
              disabled={!isFormValid}
              className={`w-full md:w-auto h-[56px] md:h-[40px] inline-flex items-center justify-center px-5 rounded-[6px] text-[14px] font-medium text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF6F3D] ${
                isFormValid
                  ? 'bg-[#FF6F3D] hover:bg-[#E85E2E] cursor-pointer'
                  : 'bg-[#FF6F3D]/45 cursor-not-allowed'
              }`}
            >
              Save Changes
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
