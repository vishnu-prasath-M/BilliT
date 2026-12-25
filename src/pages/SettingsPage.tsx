import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, Upload } from 'lucide-react';
import { CompanySettings } from '../types';
import { api } from '../api/client';

interface SettingsPageProps {
  settings: CompanySettings;
  onUpdated: (settings: CompanySettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onUpdated }) => {
  const [form, setForm] = useState<CompanySettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, companyLogo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      const updated = await api.updateSettings(form);
      onUpdated(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">Settings</h1>
        <p className="text-[13.5px] text-[#737D75] mt-0.5">
          Company details and billing defaults automatically appear on generated invoices and quotations.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Company Profile */}
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-5 space-y-4">
          <h2 className="text-[15px] font-semibold text-[#202923]">Company Information</h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-3 border-b border-[#E5EAE6]">
            <div className="h-20 px-4 rounded-[6px] border border-[#E5EAE6] bg-[#F8FAF9] flex items-center justify-center shrink-0">
              <img
                src={form.companyLogo || '/company-logo.svg'}
                alt="Company Logo"
                className="h-16 w-auto max-w-[180px] object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-[13px] font-medium text-[#202923]">Company Logo</div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] hover:bg-[#F8FAF9] text-[12.5px] font-medium text-[#202923] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#737D75]" />
                  Upload Custom Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {form.companyLogo !== '/company-logo.svg' && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, companyLogo: '/company-logo.svg' }))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[12.5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Default Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Company Address
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                GSTIN
              </label>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] uppercase focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                UPI ID (Optional)
              </label>
              <input
                type="text"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                placeholder="business@upi"
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
          </div>
        </div>

        {/* Billing & GST Defaults */}
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-5 space-y-4">
          <h2 className="text-[15px] font-semibold text-[#202923]">
            Invoice &amp; Default GST Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Invoice Prefix
              </label>
              <input
                type="text"
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] uppercase focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Quotation Prefix
              </label>
              <input
                type="text"
                value={form.quotationPrefix}
                onChange={(e) => setForm({ ...form, quotationPrefix: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] uppercase focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                Default GST %
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={form.defaultGstRate}
                onChange={(e) => setForm({ ...form, defaultGstRate: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.defaultGstEnabled}
              onChange={(e) => setForm({ ...form, defaultGstEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#16A34A] rounded-[4px]"
            />
            <span className="text-[13.5px] text-[#202923]">
              Enable GST by default on new invoices and quotations
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#16A34A]">
              <Check className="w-4 h-4" />
              Settings saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
