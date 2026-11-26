'use client';

import { useState } from 'react';
import { Button, Mono } from '@/components/ui';

/** Значение и видимая кнопка «Копировать» (ссылка и код партнёра). */
export function CopyValue({ value, copyLabel, copiedLabel }: { value: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Буфер недоступен — значение видно и выделяется руками. */
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <Mono className="rounded-control border border-line bg-sunken px-3 py-2 text-[13px] break-all text-ink select-all">{value}</Mono>
      <Button size="sm" variant="primary" onClick={copy}>
        {copied ? copiedLabel : copyLabel}
      </Button>
    </div>
  );
}
