import Link from 'next/link';
import type { ReactNode } from 'react';
import { Bug, GraduationCap, IdentificationCard, Lightbulb, ShieldCheck, Translate } from '@/components/ui/icons';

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

/* Значки строк — Phosphor двутоном (07.12.2026): живее контура, но в один цвет с кружком. */
const glyph = { size: 22, weight: 'duotone' as const };

export const Icons = {
  language: <Translate {...glyph} />,
  card: <IdentificationCard {...glyph} />,
  training: <GraduationCap {...glyph} />,
  privacy: <ShieldCheck {...glyph} />,
  bug: <Bug {...glyph} />,
  idea: <Lightbulb {...glyph} />,
};