'use client';

import { useMemo, useState } from 'react';
import { Card, CardBody } from '@/components/ui';
import { useI18n } from '@/lib/i18n/provider';
import { CALCULATOR_DEFAULTS, calculate, type CalculatorInput } from '@/lib/partnerProgram/calculator';

const input = 'w-full rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink tabular-nums';

type Field = { key: keyof CalculatorInput; label: string; cents?: boolean; step?: string };

/**
 * Калькулятор заработка представителя (30.11.2026).
 *
 * admin — все условия и доля Aivomaa: инструмент для переговоров.
 * public — на странице программы: машины, отток и подагенты, комиссия по
 * умолчанию программы (20 %), без бонуса, аванса и доли Aivomaa.
 * Расчёт — src/lib/partnerProgram/calculator.ts.
 */
export function PartnerCalculator({ mode }: { mode: 'admin' | 'public' }) {
  const { t, f } = useI18n();
  const c = t.partnerCalc;
  const admin = mode === 'admin';
  const [values, setValues] = useState<CalculatorInput>(
    admin ? CALCULATOR_DEFAULTS : { ...CALCULATOR_DEFAULTS, commissionPct: 20, advanceCents: 0, advanceMonths: 0 },
  );
  const result = useMemo(() => calculate(values), [values]);

  const fields: Field[] = admin
    ? [
        { key: 'vehicles', label: c.vehicles },
        { key: 'months', label: c.months },
        { key: 'churnPct', label: c.churn, step: '0.5' },
        { key: 'priceCents', label: c.price, cents: true, step: '0.01' },
        { key: 'commissionPct', label: c.commission, step: '0.5' },
        { key: 'windowMonths', label: c.window },
        { key: 'advanceCents', label: c.advance, cents: true, step: '50' },
        { key: 'advanceMonths', label: c.advanceMonths },
        { key: 'subVehicles', label: c.subVehicles },
        { key: 'overridePct', label: c.override, step: '0.5' },
      ]
    : [
        { key: 'vehicles', label: c.vehicles },
        { key: 'churnPct', label: c.churn, step: '0.5' },
        { key: 'subVehicles', label: c.subVehicles },
      ];

  const set = (field: Field, raw: string) => {
    const n = Number(raw.replace(',', '.'));
    if (!Number.isFinite(n)) return;
    setValues((v) => ({ ...v, [field.key]: field.cents ? Math.round(n * 100) : n }));
  };

  const rows: Array<{ label: string; pick: (y: (typeof result.years)[number]) => number; strong?: boolean; adminOnly?: boolean; hideZero?: boolean }> = [
    { label: c.rowRevenue, pick: (y) => y.revenue, adminOnly: true },
    { label: c.rowCommission, pick: (y) => y.commission },
    { label: c.rowBonus, pick: (y) => y.bonus, hideZero: true },
    { label: c.rowOverride, pick: (y) => y.override, hideZero: true },
    { label: c.rowPartner, pick: (y) => y.partner, strong: true },
    { label: c.rowSubCommission, pick: (y) => y.subCommission, adminOnly: true, hideZero: true },
    { label: c.rowUs, pick: (y) => y.us, strong: true, adminOnly: true },
  ];
  const visible = rows.filter(
    (r) => (admin || !r.adminOnly) && (!r.hideZero || result.years.some((y) => r.pick(y) !== 0)),
  );

  return (
    <Card>
      <CardBody className="flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">{admin ? c.adminTitle : c.title}</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{admin ? c.adminIntro : c.intro}</p>
        </div>

        <div className={admin ? 'grid gap-3 sm:grid-cols-3 lg:grid-cols-4' : 'grid gap-3 sm:grid-cols-3'}>
          {fields.map((field) => (
            /* Поле прижато книзу: подписи переносятся по-разному, поля стоят в ряд (проверка 30.11.2026). */
            <label key={field.key} className="flex flex-col justify-end gap-1 text-[13px]">
              <span className="label-micro">{field.label}</span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step={field.step ?? '1'}
                defaultValue={field.cents ? values[field.key] / 100 : values[field.key]}
                onChange={(event) => set(field, event.target.value)}
                className={input}
              />
            </label>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-ink-muted">
                <th className="py-1.5 pr-4 font-medium" />
                <th className="py-1.5 pr-4 text-right font-medium">{c.year1}</th>
                <th className="py-1.5 text-right font-medium">{c.year2}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.label} className="border-t border-line">
                  <td className={`py-1.5 pr-4 ${row.strong ? 'font-semibold' : ''}`}>{row.label}</td>
                  {result.years.map((y, index) => (
                    <td key={index} className={`py-1.5 text-right tabular-nums ${index === 0 ? 'pr-4' : ''} ${row.strong ? 'font-semibold' : ''}`}>
                      {f.eur(row.pick(y))}
                      {row.label === c.rowPartner && (
                        <span className="block text-[11px] font-normal text-ink-muted">
                          {f.eur(Math.round(row.pick(y) / 12))} {c.rowPerMonth}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-1 text-[13px] text-ink-muted">
          <p>
            {c.lastMonth
              .replace('{month}', String(result.lastMonth.month))
              .replace('{vehicles}', String(result.lastMonth.vehicles))
              .replace('{revenue}', f.eur(result.lastMonth.revenue))
              .replace('{partner}', f.eur(result.lastMonth.partner))}
          </p>
          {admin && result.recoupMonth !== null && <p>{c.recoup.replace('{month}', String(result.recoupMonth))}</p>}
          {admin && result.advanceLoss > 0 && <p className="text-danger">{c.advanceLoss.replace('{amount}', f.eur(result.advanceLoss))}</p>}
          <p className="text-[12px] text-ink-dim">{admin ? c.note : c.publicNote}</p>
        </div>
      </CardBody>
    </Card>
  );
}
