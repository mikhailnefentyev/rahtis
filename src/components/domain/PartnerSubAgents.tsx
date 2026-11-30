import { Badge, Card, CardBody, Mono } from '@/components/ui';
import type { I18n } from '@/lib/i18n';
import type { SubPartner } from '@/lib/partnerProgram/load';

/**
 * Подагенты представителя (30.11.2026): кто привязан к нему, его доля с
 * их клиентов и число клиентов. Партнёру — со ссылкой для набора
 * подагентов (link: готовый элемент с кнопкой «Копировать»); оператору —
 * только список.
 */
export function PartnerSubAgents({ i18n, subs, link }: { i18n: I18n; subs: SubPartner[]; link?: React.ReactNode }) {
  const { t, f } = i18n;
  const s = t.partnerSub;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });

  return (
    <Card>
      <CardBody className="flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">{s.title}</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{s.intro}</p>
        </div>

        {link && (
          <div className="flex flex-col gap-1.5">
            <span className="label-micro">{s.linkTitle}</span>
            {link}
            <span className="text-xs text-ink-faint">{s.linkHint}</span>
          </div>
        )}

        {subs.length === 0 ? (
          <p className="text-[13px] text-ink-muted">{s.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-ink-muted">
                  <th className="py-1 pr-4 font-medium">{s.colName}</th>
                  <th className="py-1 pr-4 font-medium">{s.colCode}</th>
                  <th className="py-1 pr-4 font-medium">{s.colCountry}</th>
                  <th className="py-1 pr-4 text-right font-medium">{s.colShare}</th>
                  <th className="py-1 pr-4 text-right font-medium">{s.colClients}</th>
                  <th className="py-1 font-medium">{s.colSince}</th>
                </tr>
              </thead>
              <tbody>
                {subs.map((row) => (
                  <tr key={row.partner_id} className="border-t border-line">
                    <td className="py-1.5 pr-4 font-semibold">
                      {row.legal_name}
                      {!row.active && (
                        <Badge tone="neutral" className="ml-2">
                          {t.partnerProgram.inactiveBadge}
                        </Badge>
                      )}
                    </td>
                    <td className="py-1.5 pr-4">
                      <Mono>{row.code}</Mono>
                    </td>
                    <td className="py-1.5 pr-4">{region.of(row.country) ?? row.country}</td>
                    <td className="py-1.5 pr-4 text-right tabular-nums">{f.decimal(row.override_bps / 100, row.override_bps % 100 === 0 ? 0 : 2)} %</td>
                    <td className="py-1.5 pr-4 text-right tabular-nums">{row.clients}</td>
                    <td className="py-1.5">{f.date(`${row.created_on}T12:00:00Z`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
