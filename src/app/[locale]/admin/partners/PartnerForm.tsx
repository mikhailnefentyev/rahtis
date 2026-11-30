import { Button, Card, CardBody } from '@/components/ui';
import { COUNTRY_CODES } from '@/lib/country';
import type { I18n } from '@/lib/i18n';
import { savePartnerAction } from '@/lib/partnerProgram/actions';
import type { Database } from '@/types/database';

type Partner = Database['public']['Tables']['partners']['Row'];

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * Карточка партнёра для оператора: новая или правка. Обычная серверная
 * форма; отказ базы (занятый код и т. п.) приходит вспышкой.
 */
export function PartnerForm({ i18n, partner }: { i18n: I18n; partner?: Partner }) {
  const { t, locale } = i18n;
  const p = t.partnerProgram;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  /* Партнёр может быть и из страны, где перевозчиков ещё не принимаем: все пакеты стран. */
  const countries = [...new Set<string>([...COUNTRY_CODES, ...(partner ? [partner.country] : [])])].sort((a, b) =>
    (region.of(a) ?? a).localeCompare(region.of(b) ?? b, t.meta.intl),
  );

  const field = (label: string, control: React.ReactNode, hint?: string) => (
    <label className="flex flex-col gap-1 text-[13px]">
      <span className="label-micro">{label}</span>
      {control}
      {hint && <span className="text-xs text-ink-faint">{hint}</span>}
    </label>
  );

  return (
    <Card>
      <CardBody>
        <form action={savePartnerAction} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          {partner && <input type="hidden" name="partner_id" value={partner.id} />}
          {/* Физлицо через сервис laskutus (заявка 30.11.2026): номера компании нет. */}
          <input type="hidden" name="kind" value={partner?.kind ?? 'COMPANY'} />

          <div className="grid gap-3 sm:grid-cols-2">
            {field(p.fieldLegalName, <input name="legal_name" required minLength={2} maxLength={200} defaultValue={partner?.legal_name} placeholder="Interaktiv, UAB" className={input} />)}
            {field(
              p.fieldCountry,
              <select name="country" required defaultValue={partner?.country ?? 'LT'} className={input}>
                {countries.map((code) => (
                  <option key={code} value={code}>
                    {region.of(code) ?? code}
                  </option>
                ))}
              </select>,
            )}
            {partner?.kind === 'INDIVIDUAL'
              ? field(p.fieldInvoicing, <input value={partner.invoicing_service ?? ''} readOnly className={input} />, p.appsKindIndividual)
              : field(p.fieldBusinessId, <input name="business_id" required minLength={2} maxLength={40} defaultValue={partner?.business_id ?? ''} className={`${input} font-mono`} />)}
            {field(p.fieldVatNumber, <input name="vat_number" maxLength={20} defaultValue={partner?.vat_number ?? ''} placeholder="LT100012345678" className={`${input} font-mono`} />)}
            {field(p.fieldBillingEmail, <input name="billing_email" type="email" required defaultValue={partner?.billing_email} className={input} />)}
            {field(
              p.fieldCode,
              <input
                name="code"
                required
                pattern="[A-Za-z0-9]{3,20}"
                maxLength={20}
                defaultValue={partner?.code}
                placeholder="INTERAKTIV"
                className={`${input} font-mono uppercase`}
              />,
              p.fieldCodeHint,
            )}
            {field(
              p.fieldRate,
              <input
                name="commission_percent"
                required
                inputMode="decimal"
                defaultValue={String((partner?.commission_bps ?? 2000) / 100)}
                className={`${input} font-mono`}
              />,
              partner ? p.fieldRateHint : undefined,
            )}
            {field(
              p.fieldMonths,
              <input name="commission_months" type="number" required min={1} max={120} defaultValue={partner?.commission_months ?? 12} className={`${input} font-mono`} />,
            )}
            {field(p.fieldContractStart, <input name="contract_start" type="date" defaultValue={partner?.contract_start ?? ''} className={input} />)}
            {field(p.fieldContractEnd, <input name="contract_end" type="date" defaultValue={partner?.contract_end ?? ''} className={input} />)}
          </div>

          {field(p.fieldNotes, <textarea name="notes" rows={2} maxLength={4000} defaultValue={partner?.notes ?? ''} className={input} />)}

          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" name="active" defaultChecked={partner?.active ?? true} className="size-4 accent-accent" />
            <span>{p.fieldActive}</span>
          </label>

          <div>
            <Button type="submit" variant="primary" size="sm">
              {partner ? p.adminSave : p.adminCreate}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
