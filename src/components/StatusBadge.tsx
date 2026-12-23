import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let classes = 'bg-[#F8FAF9] text-[#737D75] border-[#E5EAE6]';

  if (status === 'Paid' || status === 'Converted') {
    classes = 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]';
  } else if (status === 'Partial' || status === 'Sent') {
    classes = 'bg-[#FEFCE8] text-[#854D0E] border-[#FEF08A]';
  } else if (status === 'Unpaid') {
    classes = 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[5px] text-[12px] font-medium border ${classes}`}
    >
      {status}
    </span>
  );
};
