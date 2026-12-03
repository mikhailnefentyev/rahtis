import { Badge, Card, CardBody } from '@/components/ui';
import type { I18n } from '@/lib/i18n';
import { chainChecksFor, chainCountry } from '@/lib/verification/chainChecks';

/**
 * Местные проверки контрагента для компаний BE и NL (25.11.2026; AT и LU — 26.11.2026) — вместо
 * пунктов финского пакета tilaajavastuu. Только справка и ссылки на реестры:
 * RAHTIS их не выполняет. Для прочих стран не рисуется.
 */
export function ChainChecksCard({
  country,
  businessId,
  t,
}: {
  country: string | null | undefined;
  businessId: string | null | undefined;
  t: I18n['t'];
}) {
  const c = chainCountry(country);
  if (!c) return null;
  const v = t.verification;
  const ch = v.chain;

  return (
    <Card stripe="info">
      <CardBody className="flex flex-col gap-3">
        <div>
          <h3 className="text-[13px] font-semibold tracking-tight">{c === 'BE' ? ch.titleBE : c === 'NL' ? ch.titleNL : c === 'AT' ? ch.titleAT : c === 'CZ' ? ch.titleCZ : ch.titleLU}</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{ch.hint}</p>
        </div>
        <ul className="flex flex-col divide-y divide-line">
          {chainChecksFor(c, businessId).map((check) => {
            const item = ch.items[check.id];
            return (
              <li key={check.id} className="flex flex-wrap items-start justify-between gap-2 py-2 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
                    {item.title}
                    {check.earthworks && <Badge tone="neutral">{ch.earthworks}</Badge>}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{item.hint}</span>
                </span>
                {check.url && (
                  <a href={check.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[13px] text-accent hover:underline">
                    {v.open} →
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </CardBody>
    </Card>
  );
}
