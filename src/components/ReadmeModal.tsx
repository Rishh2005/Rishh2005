import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import readmeRaw from '../../README.md?raw';

interface ReadmeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReadmeModal({ open, onClose }: ReadmeModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(readmeRaw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="readme-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#1E2E25] bg-[#080B09]">
        <div className="flex items-center justify-between gap-4 border-b border-[#1E2E25] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="readme-modal-title"
              className="font-display text-lg font-semibold text-[#E6EFEA] truncate"
            >
              Rishh2005/README.md
            </h2>
            <p className="text-xs text-[#7A9183]">
              Ready to paste into your GitHub profile repository
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#4E9A74] px-3 py-1.5 text-xs font-semibold text-[#060C08] whitespace-nowrap transition-colors hover:bg-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Markdown
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close README preview"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E2E25] text-[#94A89C] transition-colors hover:bg-[#0E1511] hover:text-[#E6EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto bg-[#0B100D] p-6">
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#C9D5CE]">
            {readmeRaw}
          </pre>
        </div>
      </div>
    </div>
  );
}
