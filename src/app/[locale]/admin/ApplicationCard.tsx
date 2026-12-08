'use client';

import { countryPack, registryName } from '@/lib/country';
import Link from 'next/link';
import { useState } from 'react';
import { Badge, Button, Card, CardBody, Kv, Mono, Textarea } from '@/components/ui';
import {
  approveCompanyAction,
  recheckRegistryAction,
  rejectCompanyAction,
} from '@/lib/companies/actions';
import { useI18n } from '@/lib/i18n/provider';
import type { RegistryCheck } from '@/lib/registry/prh';
import type { Company } from '@/types/db';

const verdictTone = { OK: 'ok', ATTENTION: 'warn', NOT_FOUND: 'warn', ERROR: 'danger' } as const;

/**
 * Итог сверки с реестром (PRH, VIES — по стране) на момент заявки.
 *
 * Замечания показываются как есть, по-фински: их же оператор получил в
 * письме, и две разные формулировки одного замечания только путают.
 */
export function RegistryBlock({ company }: { company: Company }) {
  const { t, locale, f } = useI18n();
  const r = company.registry_check as RegistryCheck | null;
  const yes = (value: boolean | null) =>
    value === null ? '–' : value ? t.moderation.registryYes : t.moderation.registryNo;

  return (
    <div className="flex flex-col gap-1.5 rounded-control border border-line bg-sunken p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label-micro">
            {t.moderation.registry} · {registryName(company.country)}
          </span>
          {r ? (
            <Badge tone={verdictTone[r.verdict]}>{t.moderation.registryVerdict[r.verdict]}</Badge>
          ) : (
            <Badge tone="neutral">{t.moderation.registryNone}</Badge>
          )}
          {r && <Mono className="text-xs text-ink-faint">{f.dateTime(r.checkedAt)}</Mono>}
        </div>
        <form action={recheckRegistryAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="company_id" value={company.id} />
          <button
            type="submit"
            className="text-xs text-ink-faint underline underline-offset-2 hover:text-ink-muted"
          >
            {t.moderation.registryRecheck}
          </button>
        </form>
      </div>

      {r && (r.officialName || r.vat !== null) && (
        <div className="flex flex-col gap-1">
          {r.officialName && (
            <Kv
              k={t.moderation.registryName}
              v={`${r.officialName}${r.form ? ` · ${r.form}` : ''}`}
            />
          )}
          {/*
            * VIES отвечает только про НДС; ennakkoperintä и работодатель — финские реестры.
            * Строка НДС — и без названия: Германия, Испания и др. имя в VIES не отдают,
            * и без неё карточка выглядела так, будто сверки не было (17.11.2026).
            */}
          {registryName(company.country) === 'PRH' ? (
            <Kv
              k={`${t.moderation.registryPrepayment} · ${t.moderation.registryVat} · ${t.moderation.registryEmployer}`}
              v={`${yes(r.prepayment)} · ${yes(r.vat)} · ${yes(r.employer)}`}
            />
          ) : (
            <Kv k={t.moderation.registryVat} v={yes(r.vat)} />
          )}
        </div>
      )}

      {r?.issues.map((issue) => (
        <p key={issue} className="text-xs text-warn">
          {issue}
        </p>
      ))}

      <p className="text-xs text-ink-faint">{t.moderation.registryPeople}</p>
    </div>
  );
}

/**
 * Заявка в очереди модерации.
 *
 * Отказ требует причины: компания увидит её в своей истории, и «отклонено»
 * без объяснения превращается в звонок оператору. Поэтому форма отказа
 * раскрывается отдельным шагом, а не отправляется одним кликом.
 */
export function ApplicationCard({
  company,
  ytjUrl,
  invitedBy = null,
  docsRequired = false,
  partnerInactive = false,
}: {
  company: Company;
  ytjUrl: string;
  /** Экспедитор без подтверждения реестром: работа после выписки и полиса (11.11.2026). */
  docsRequired?: boolean;
  /** Перевозчик, пригласивший заказчика: после одобрения связь с ним сразу активна. */
  invitedBy?: string | null;
  /** Код партнёра в заявке есть, но партнёр неактивен: при одобрении привязки не будет. */
  partnerInactive?: boolean;
}) {
  const { t, locale, f } = useI18n();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <Card>
      <CardBody className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-[15px] font-semibold tracking-tight">
                <Link
                  href={`/${locale}/admin/company/${company.id}`}
                  className="hover:text-accent"
                >
                  {company.name}
                </Link>
              </h3>
              <Badge tone={company.kind === 'CARRIER' ? 'live' : 'info'}>
                {t.role[company.kind]}
              </Badge>
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {company.country !== 'FI' && (
                <Kv k={t.company.country} v={new Intl.DisplayNames([locale], { type: 'region' }).of(company.country) ?? company.country} />
              )}
              <Kv
                k={company.country === 'FI' ? t.cabinet.businessId : countryPack(company.country).businessId.label}
                v={
                  <a
                    href={ytjUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono tracking-tight text-accent hover:underline"
                  >
                    {company.business_id}
                  </a>
                }
              />
              {company.vat_number && company.country !== 'FI' && (
                <Kv k={t.company.vatNumber} v={<Mono>{company.vat_number}</Mono>} />
              )}
              <Kv k={t.company.email} v={company.contact_email} />
              {invitedBy && <Kv k={t.moderation.invitedBy} v={invitedBy} />}
              {/* Код партнёра из заявки: при одобрении компания привяжется к партнёру (26.11.2026). */}
              {company.partner_code && <Kv k={t.partnerProgram.applyLabel} v={<Mono>{company.partner_code}</Mono>} />}
              {company.partner_code && partnerInactive && (
                <p className="mt-1 max-w-xl rounded-control border border-warn/35 bg-warn/10 px-3 py-2 text-[13px] leading-relaxed text-warn">
                  {t.partnerProgram.applicationInactive}
                </p>
              )}
              <Kv k={t.moderation.appliedAt} v={<Mono>{f.dateTime(company.created_at)}</Mono>} />
            </div>
            {docsRequired && <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-warn">{t.docsGate.adminApplication}</p>}
          </div>

          {!rejecting && (
            <div className="flex flex-col gap-2">
              <form action={approveCompanyAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="company_id" value={company.id} />
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  {t.moderation.approveAndInvite}
                </Button>
              </form>
              <Button variant="danger" size="sm" onClick={() => setRejecting(true)}>
                {t.moderation.rejectWithReason}
              </Button>
            </div>
          )}
        </div>

        <RegistryBlock company={company} />

        {rejecting && (
          <form action={rejectCompanyAction} className="flex flex-col gap-2 border-t border-line pt-3">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="company_id" value={company.id} />

            <label className="label-micro" htmlFor={`reason-${company.id}`}>
              {t.moderation.reasonLabel}
            </label>
            <Textarea
              id={`reason-${company.id}`}
              name="reason"
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.moderation.reasonPlaceholder}
            />
            <p className="text-xs text-ink-faint">{t.moderation.reasonRequired}</p>

            <div className="flex gap-2">
              <Button type="button" size="sm" className="flex-1" onClick={() => setRejecting(false)}>
                {t.action.cancel}
              </Button>
              <Button
                type="submit"
                variant="danger"
                size="sm"
                className="flex-[2]"
                disabled={reason.trim().length === 0}
              >
                {t.moderation.rejectWithReason}
              </Button>
            </div>
          </form>
        )}
      </CardBody>
    </Card>
  );
}
