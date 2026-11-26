/**
 * Какие документы рассрочки — продажа в журнале продаж (Kirjanpito,
 * решение владельца 26.11.2026).
 *
 * Выручка от продажи машины — один раз: счётом с НДС на цену. Поэтому из
 * документов сделки, где компания — ПРОДАВЕЦ, берутся только:
 *   · первый счёт (first_invoice_id), если он счёт, а не предварительный
 *     счёт или платёжное уведомление (Литва, Германия с 2027, Польша,
 *     Румыния — seller.document);
 *   · счёт с НДС при передаче (vat_invoice_id, Литва); у Польши и Румынии в
 *     том же столбце справка о передаче (meta.doc = HANDOVER) — не счёт;
 *   · кредит-нота сделки (credit_note_id) — только если она счёт, а в
 *     журнал попал хотя бы один счёт этой сделки (иначе сторнировать нечего).
 * Не берутся ежемесячные счета взносов, уведомления (meta.doc, meta.docName),
 * документы без НДС (meta.noVat) и черновики DRAFT-.
 *
 * Чистый модуль: строки читает lib/accounting/load.ts, тесты передают их как есть.
 */

export type InstallmentDealRefs = {
  first_invoice_id?: string | null;
  vat_invoice_id?: string | null;
  credit_note_id?: string | null;
};

export type InstallmentDocRow = { id: string; number: string; seller: unknown };

/** Строка — настоящий счёт продавца, а не уведомление, проформа или справка. */
export function isRealInvoiceDocument(row: InstallmentDocRow): boolean {
  if (row.number.startsWith('DRAFT-')) return false;
  const seller = (row.seller ?? {}) as { document?: unknown; meta?: { doc?: unknown; docName?: unknown; noVat?: unknown } };
  if (seller.document) return false;
  const meta = seller.meta ?? {};
  return !meta.doc && !meta.docName && meta.noVat !== true;
}

/** id документов сделок, которые идут в журнал продаж. */
export function journalInstallmentIds(deals: InstallmentDealRefs[], rows: InstallmentDocRow[]): Set<string> {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const real = (id: string | null | undefined) => {
    const row = id ? byId.get(id) : undefined;
    return row && isRealInvoiceDocument(row) ? row.id : null;
  };
  const out = new Set<string>();
  for (const d of deals) {
    const sales = [real(d.first_invoice_id), real(d.vat_invoice_id)].filter((x): x is string => Boolean(x));
    for (const id of sales) out.add(id);
    const credit = real(d.credit_note_id);
    if (credit && sales.length > 0) out.add(credit);
  }
  return out;
}
