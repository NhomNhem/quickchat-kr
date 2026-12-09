import { useState } from 'react';

type CopyButtonProps = {
  value: string;
  label?: string;
  className?: string;
};

async function copyText(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Use the textarea fallback for older browsers or restricted clipboard contexts.
    }
  }

  const field = document.createElement('textarea');
  field.value = value;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('Clipboard is unavailable.');
}

export function CopyButton({ value, label = 'Copy', className = '' }: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  async function handleCopy() {
    try {
      await copyText(value);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 950);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 1500);
    }
  }

  return (
    <button
      className={'copy-btn ' + (status === 'copied' ? 'is-copied ' : '') + className}
      type="button"
      onClick={handleCopy}
      aria-label={status === 'copied' ? 'Đã copy' : label + ': ' + value}
      title={status === 'error' ? 'Trình duyệt không cho phép copy' : label}
    >
      {status === 'copied' ? 'Đã copy ✓' : status === 'error' ? 'Lỗi copy' : label}
    </button>
  );
}