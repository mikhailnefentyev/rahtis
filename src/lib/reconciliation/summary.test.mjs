/*
 * Ежемесячная сверка оператора (26.11.2026): цифры письма 5-го числа
 * и страницы /admin/reconciliation. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, isQuarterEnd, previousMonth, reminderDue, summarizeReconciliation } from './summary.ts';

const fee = (id, month, gross, open, invoicedOn, paid = false) => ({
  id,
  month,
  gross_cents: gross,
  open_cents: open,
  invoice_id: invoicedOn ? `inv-${id}` : null,
  invoiced_on: invoicedOn,
  paid,
});

test('прошлый месяц, квартал, срок', () => {
  assert.equal(previousMonth('2027-01-05'), '2026-12-01');
  assert.equal(previousMonth('2027-04-05'), '2027-03-01');
  assert.equal(isQuarterEnd('2027-03-01'), true);
  assert.equal(isQuarterEnd('2027-04-01'), false);
  assert.equal(addDays('2027-02-01', 14), '2027-02-15');
});

test('сводка месяца: выставлено, не выставлено, покрыто, просрочено по всем месяцам', () => {
  const s = summarizeReconciliation({
    month: '2027-03-01',
    today: '2027-04-05',
    fees: [
      fee('a', '2027-03-01', 3741, 3741, '2027-04-01'),
      fee('b', '2027-03-01', 1870, 1870, null),
      fee('c', '2027-03-01', 1870, 0, null),
      fee('d', '2027-03-01', 5000, 5000, '2027-04-01', true),
      /* Февраль: счёт 1.3, срок 15.3 прошёл — просрочен. */
      fee('e', '2027-02-01', 3741, 3741, '2027-03-01'),
      /* Февраль, оплачен — не просрочен. */
      fee('f', '2027-02-01', 3741, 3741, '2027-03-01', true),
    ],
    creditNotes: [
      { id: 'n1', gross_cents: 26927, refunded_on: null },
      { id: 'n2', gross_cents: 1000, refunded_on: '2027-03-20' },
    ],
    partners: [
      { id: 'p1', name: 'Interaktiv, UAB', code: 'INTERAKTIV', balance_cents: 4291 },
      { id: 'p2', name: 'Zero Oy', code: 'ZERO', balance_cents: 0 },
      { id: 'p3', name: 'Minus Oy', code: 'MINUS', balance_cents: -596 },
    ],
    integrationsNew: 2,
    closuresOpen: 1,
  });
  assert.deepEqual(s.fees.all, { count: 4, cents: 12481 });
  assert.deepEqual(s.fees.invoiced, { count: 2, cents: 8741 });
  assert.deepEqual(s.fees.notInvoiced, { count: 1, cents: 1870 });
  assert.equal(s.fees.covered, 1);
  assert.deepEqual(s.fees.paid, { count: 1, cents: 5000 });
  assert.deepEqual(s.overdue, { count: 1, cents: 3741 });
  assert.deepEqual(s.creditNotes, { count: 1, cents: 26927 });
  assert.equal(s.quarterClosed, true);
  assert.deepEqual(s.partnersDue.map((p) => p.code), ['INTERAKTIV']);
  assert.equal(s.partners[0].code, 'INTERAKTIV');
  assert.equal(s.attention, 1 + 1 + 1 + 1 + 2 + 1);
});

test('не конец квартала — выписки партнёров не ждут; нет таблицы заявок — null', () => {
  const s = summarizeReconciliation({
    month: '2027-04-01',
    today: '2027-05-05',
    fees: [],
    creditNotes: [],
    partners: [{ id: 'p1', name: 'A', code: 'AAA', balance_cents: 100 }],
    integrationsNew: null,
    closuresOpen: 0,
  });
  assert.equal(s.quarterClosed, false);
  assert.deepEqual(s.partnersDue, []);
  assert.equal(s.integrationsNew, null);
  assert.equal(s.attention, 0);
});

test('напоминание — с 5-го числа и пока месяц не отмечен', () => {
  assert.equal(reminderDue('2027-04-04', null), false);
  assert.equal(reminderDue('2027-04-05', null), true);
  assert.equal(reminderDue('2027-04-26', null), true);
  assert.equal(reminderDue('2027-04-12', '2027-04-06T08:00:00Z'), false);
});
