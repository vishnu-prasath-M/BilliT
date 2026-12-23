import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageKey } from '../types';

interface NavbarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  companyName: string;
}

const NAV_ITEMS: Array<{ key: PageKey; label: string }> = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'create-bill', label: 'Create Bill' },
  { key: 'quotations', label: 'Quotations' },
  { key: 'products', label: 'Products' },
  { key: 'customers', label: 'Customers' },
  { key: 'billing-history', label: 'Billing History' },
  { key: 'settings', label: 'Settings' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, companyName }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (companyName || 'Bill iT')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <header className="no-print sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E5EAE6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand Logo (original aspect ratio preserved) */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center shrink-0 focus:outline-none cursor-pointer"
          aria-label="Bill iT Home"
        >
          <img
            src="/bill-it-logo.svg"
            alt="Bill iT"
            className="h-8 w-auto object-contain select-none"
          />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`px-3 py-1.5 rounded-[5px] text-[13.5px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F0FDF4] text-[#16A34A] font-semibold'
                    : 'text-[#737D75] hover:text-[#202923] hover:bg-[#F8FAF9] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Company Profile / Right Section */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="hidden sm:flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-[6px] border border-[#E5EAE6] hover:bg-[#F8FAF9] transition-colors cursor-pointer"
            title="Company Settings"
          >
            <span className="w-6 h-6 rounded-[4px] bg-[#F0FDF4] border border-[#E5EAE6] text-[#16A34A] text-[11px] font-semibold flex items-center justify-center">
              {initials || 'BI'}
            </span>
            <span className="text-[13px] font-medium text-[#202923] max-w-[170px] truncate">
              {companyName || 'My Business'}
            </span>
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-1.5 rounded-[5px] border border-[#E5EAE6] text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5EAE6] bg-[#FFFFFF] px-4 py-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onNavigate(item.key);
                  setMobileOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-[5px] text-[13.5px] cursor-pointer ${
                  active
                    ? 'bg-[#F0FDF4] text-[#16A34A] font-semibold'
                    : 'text-[#737D75] hover:text-[#202923] hover:bg-[#F8FAF9] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
