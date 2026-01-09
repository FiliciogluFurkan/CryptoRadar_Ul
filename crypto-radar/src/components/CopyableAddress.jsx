import React, { useState } from 'react';
import { Copy, CheckCircle } from 'lucide-react';
import { formatAddress } from '../services/api';

const CopyableAddress = ({ address, chars = 6, className = '', showCopyButton = true }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!address) return null;

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="font-mono" title={address}>{formatAddress(address, chars)}</span>
      {showCopyButton && (
        <button
          onClick={handleCopy}
          className="p-0.5 hover:bg-slate-700 rounded transition-all opacity-60 hover:opacity-100"
          title="Copy full address"
        >
          {copied ? (
            <CheckCircle className="w-3 h-3 text-emerald-400" />
          ) : (
            <Copy className="w-3 h-3 text-slate-400" />
          )}
        </button>
      )}
    </span>
  );
};

export default CopyableAddress;
