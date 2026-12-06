import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Строка меню профиля: значок, название, пояснение и «›» — как у Bolt и
 * Pegasus (скрины владельца, 06.12.2026). Строка во всю ширину и не ниже
 * 56 px: в перчатке попасть по ней проще, чем по ссылке в тексте.
 */
export function ProfileRow({
  icon,
  title,
  hint,
  href,
  external = false,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  href?: string;
  external?: boolean;
  /** Справа вместо «›» — например, выбор языка. */
  trailing?: ReactNode;
}) {
  const body = (
    <>
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[16px] font-semibold">{title}</span>
        {hint && <span className="text-[14px] leading-snug text-ink-muted">{hint}</span>}
      </span>
      {trailing ?? (href ? <Chevron /> : null)}
    </>
  );
  const row = 'flex min-h-14 items-center gap-3 px-4 py-3';

  if (!href) return <div className={row}>{body}</div>;
  if (external)
    return (
      <a href={href} className={`${row} active:bg-ink/5`}>
        {body}
      </a>
    );
  return (
    <Link href={href} className={`${row} active:bg-ink/5`}>
      {body}
    </Link>
  );
}

/** Группа строк с заголовком — карточка с разделителями. */
export function ProfileGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {title && <h2 className="px-1 text-[13px] font-semibold tracking-wide text-ink-muted uppercase">{title}</h2>}
      <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">{children}</div>
    </section>
  );
}

function Chevron() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-ink-faint" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: 'size-5',
};

export const Icons = {
  language: (
    <svg {...svg}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5Z" />
    </svg>
  ),
  card: (
    <svg {...svg}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <circle cx="9" cy="11" r="1.75" />
      <path d="M6.5 15.5c.5-1.3 1.4-2 2.5-2s2 .7 2.5 2M14 10h3.5M14 13h3.5" />
    </svg>
  ),
  training: (
    <svg {...svg}>
      <path d="M3 9 12 4.5 21 9l-9 4.5L3 9Z" />
      <path d="M7 11v4.5c1.3 1.3 3 2 5 2s3.7-.7 5-2V11M21 9v5" />
    </svg>
  ),
  privacy: (
    <svg {...svg}>
      <path d="M12 3.5 5 6.5v5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9v-5l-7-3Z" />
      <path d="m9.5 12 1.8 1.8 3.4-3.6" />
    </svg>
  ),
  bug: (
    <svg {...svg}>
      <path d="M12 8.5v.01M12 11.5v4" strokeWidth={2} />
      <circle cx="12" cy="12" r="8.5" />
    </svg>
  ),
  idea: (
    <svg {...svg}>
      <path d="M9 17.5h6M10 20.5h4M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.7.5 1.3 1.4 1.3 2.3v.3h4v-.3c0-.9.6-1.8 1.3-2.3A5.5 5.5 0 0 0 12 3.5Z" />
    </svg>
  ),
};
