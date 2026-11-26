/*
 * Комиссия партнёра (26.11.2026): 20 % от полученной подписки без НДС,
 * 12 месяцев от первого оплаченного платежа, возврат убирает комиссию.
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonths,
  commissionLines,
  companyTotals,
  isPartnerCode,
  monthTotals,
  normalizePartnerCode,
  partnerBalance,
  quarterOf,
  quarterTotals,
} from './commission.ts';

const terms = { commission_bps: 2000, commission_months: 12 };
const fee = (company, month, net, paid, kind = 'MONTH', vehicles = 3) => ({
  fee_id: `${company}-${month}-${kind}`,
  company_id: company,
  month,
  kind,
  active_vehicles: vehicles,
  net_cents: net,
  paid_on: paid,
});

test('месяцы прибавляются как interval в Postgres', () => {
  assert.equal(addMonths('2027-02-03', 12), '2028-02-03');
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2027-11-15', 3), '2028-02-15');
});

test('20 % от суммы без НДС, только внутри 12 месяцев от первой оплаты', () => {
  const lines = commissionLines(
    [
      fee('A', '2027-01-01', 2980, '2027-02-03'),
      fee('A', '2027-12-01', 2980, '2028-01-20'),
      /* Ровно через 12 месяцев — уже вне окна (конец не включён). */
      fee('A', '2028-01-01', 2980, '2028-02-03'),
      fee('A', '2028-02-01', 2980, '2028-03-01'),
    ],
    terms,
  );
  assert.deepEqual(lines.map((l) => l.commission_cents), [596, 596, 0, 0]);
  assert.deepEqual(lines.map((l) => l.in_window), [true, true, false, false]);
  assert.equal(lines[0].window_end, '2028-02-03');
});

test('окно у каждой компании своё; нулевой сбор окна не открывает', () => {
  const lines = commissionLines(
    [
      fee('A', '2027-01-01', 0, '2026-12-01', 'MONTH', 1),
      fee('A', '2027-02-01', 1490, '2027-03-01'),
      fee('B', '2027-06-01', 1490, '2027-07-01'),
      fee('B', '2028-06-01', 1490, '2028-07-01'),
    ],
    terms,
  );
  assert.deepEqual(lines.map((l) => l.commission_cents), [0, 298, 298, 0]);
  assert.equal(lines[1].window_start, '2027-03-01');
});

test('год вперёд: комиссия со всей суммы, если оплачен внутри окна', () => {
  const lines = commissionLines(
    [fee('A', '2027-01-01', 1490, '2027-01-10'), fee('A', '2027-02-01', 32184, '2027-02-05', 'ANNUAL', 4)],
    terms,
  );
  assert.equal(lines[1].commission_cents, 6437);
  const late = commissionLines(
    [fee('A', '2027-01-01', 1490, '2027-01-10'), fee('A', '2028-02-01', 32184, '2028-02-05', 'ANNUAL', 4)],
    terms,
  );
  assert.equal(late[1].commission_cents, 0);
});

test('возврат: строка без оплаты пропадает, комиссия и баланс падают, баланс может уйти в минус', () => {
  const before = commissionLines([fee('A', '2027-01-01', 2980, '2027-02-03'), fee('A', '2027-02-01', 2980, '2027-03-03')], terms);
  const payouts = [{ amount_cents: 1192, paid_on: '2027-04-10' }];
  assert.deepEqual(partnerBalance(before, payouts), { accrued_cents: 1192, paid_out_cents: 1192, balance_cents: 0 });

  /* Оператор снял отметку оплаты второго месяца: база эту строку больше не отдаёт. */
  const after = commissionLines([fee('A', '2027-01-01', 2980, '2027-02-03')], terms);
  assert.deepEqual(partnerBalance(after, payouts), { accrued_cents: 596, paid_out_cents: 1192, balance_cents: -596 });

  /* Следующие оплаты зачитывают минус. */
  const next = commissionLines([fee('A', '2027-01-01', 2980, '2027-02-03'), fee('A', '2027-03-01', 4470, '2027-04-02')], terms);
  assert.equal(partnerBalance(next, payouts).balance_cents, 298);
});

test('возврат первого платежа сдвигает начало окна на следующий оплаченный', () => {
  const lines = commissionLines([fee('A', '2027-02-01', 2980, '2027-03-03')], terms);
  assert.equal(lines[0].window_start, '2027-03-03');
  assert.equal(lines[0].commission_cents, 596);
});

test('ставка и срок — из условий партнёра', () => {
  const lines = commissionLines([fee('A', '2027-01-01', 1000, '2027-01-05'), fee('A', '2027-07-01', 1000, '2027-07-05')], {
    commission_bps: 1500,
    commission_months: 6,
  });
  assert.deepEqual(lines.map((l) => l.commission_cents), [150, 0]);
  /* Половина цента округляется вверх. */
  assert.equal(commissionLines([fee('A', '2027-01-01', 1, '2027-01-05')], { commission_bps: 5000, commission_months: 1 })[0].commission_cents, 1);
});

test('условия снимка привязки важнее текущих условий партнёра', () => {
  const snap = (company, net, paid, bps, months) => ({ ...fee(company, '2027-01-01', net, paid), fee_id: `${company}-${paid}`, commission_bps: bps, commission_months: months });
  /* Партнёр сейчас на 15 % / 6 мес.; компания A привязана при 20 % / 12 мес., B — уже при новых условиях. */
  const lines = commissionLines(
    [snap('A', 1000, '2027-01-05', 2000, 12), snap('A', 1000, '2027-09-05', 2000, 12), snap('B', 1000, '2027-01-05', 1500, 6), snap('B', 1000, '2027-09-05', 1500, 6)],
    { commission_bps: 1500, commission_months: 6 },
  );
  assert.deepEqual(lines.map((l) => l.commission_cents), [200, 200, 150, 0]);
});

test('кварталы и месяцы — по дате оплаты, новые первыми', () => {
  assert.deepEqual(quarterOf('2027-02-03'), { start: '2027-01-01', label: '2027 Q1' });
  assert.deepEqual(quarterOf('2027-12-31'), { start: '2027-10-01', label: '2027 Q4' });
  const lines = commissionLines(
    [fee('A', '2027-01-01', 2980, '2027-02-03'), fee('B', '2027-02-01', 1490, '2027-03-30'), fee('A', '2027-03-01', 2980, '2027-04-01')],
    terms,
  );
  const quarters = quarterTotals(lines);
  assert.deepEqual(
    quarters.map((q) => [q.label, q.paid_net_cents, q.commission_cents, q.payments]),
    [
      ['2027 Q2', 2980, 596, 1],
      ['2027 Q1', 4470, 894, 2],
    ],
  );
  assert.deepEqual(monthTotals(lines).map((m) => m.label), ['2027-04', '2027-03', '2027-02']);
  const byCompany = companyTotals(lines);
  assert.equal(byCompany.get('A').commission_cents, 1192);
  assert.equal(byCompany.get('B').paid_net_cents, 1490);
});

test('код партнёра: A–Z и 0–9, 3–20 знаков, регистр не важен', () => {
  assert.equal(normalizePartnerCode('  interaktiv '), 'INTERAKTIV');
  assert.ok(isPartnerCode('INTERAKTIV'));
  assert.ok(isPartnerCode('LT2026'));
  assert.ok(!isPartnerCode('AB'));
  assert.ok(!isPartnerCode('INTER-AKTIV'));
  assert.ok(!isPartnerCode('ÄÖ123'));
});

/* Кредит-нота (hyvityslasku, 26.11.2026): доля возврата снимает ту же долю комиссии в периоде записи. */
const refund = (feeId, company, net, recorded, id = `cn-${feeId}-${recorded}`) => ({
  credit_note_id: id,
  fee_id: feeId,
  company_id: company,
  month: '2027-02-01',
  kind: 'ANNUAL',
  net_cents: net,
  recorded_on: recorded,
});

test('кредит-нота: комиссия снимается пропорционально, отрицательной строкой в периоде записи', () => {
  /* Год вперёд 321,84 € (комиссия 64,37 €), через 4 месяца возврат 8/12 = 214,56 €. */
  const annual = fee('A', '2027-02-01', 32184, '2027-02-05', 'ANNUAL', 4);
  const lines = commissionLines([annual], terms, [refund(annual.fee_id, 'A', 21456, '2027-06-10')]);
  assert.equal(lines.length, 2);
  const back = lines[1];
  assert.equal(back.refund_of, annual.fee_id);
  assert.equal(back.net_cents, -21456);
  assert.equal(back.paid_on, '2027-06-10');
  /* 6437 × 21456 / 32184 = 4291,33 → 4291. */
  assert.equal(back.commission_cents, -4291);
  assert.deepEqual(partnerBalance(lines, []), { accrued_cents: 2146, paid_out_cents: 0, balance_cents: 2146 });

  /* Квартал записи: Q1 — платёж, Q2 — минус; кредит-нота не считается платежом. */
  const quarters = quarterTotals(lines);
  assert.deepEqual(
    quarters.map((q) => [q.label, q.payments, q.paid_net_cents, q.commission_cents]),
    [
      ['2027 Q2', 0, -21456, -4291],
      ['2027 Q1', 1, 32184, 6437],
    ],
  );
  assert.equal(companyTotals(lines).get('A').paid_net_cents, 32184 - 21456);
});

test('кредит-нота: полный возврат снимает всю комиссию, не больше', () => {
  const month = fee('A', '2027-01-01', 2980, '2027-02-03');
  const lines = commissionLines([month], terms, [
    refund(month.fee_id, 'A', 1490, '2027-03-01', 'cn1'),
    refund(month.fee_id, 'A', 1490, '2027-03-02', 'cn2'),
  ]);
  assert.deepEqual(lines.map((l) => l.commission_cents), [596, -298, -298]);
  assert.equal(partnerBalance(lines, []).accrued_cents, 0);

  /* Округление долей не уводит ниже нуля: 3 × 1/3 от 1 цента комиссии. */
  const tiny = fee('B', '2027-01-01', 3, '2027-02-03');
  const odd = commissionLines([tiny], { commission_bps: 5000, commission_months: 12 }, [
    refund(tiny.fee_id, 'B', 1, '2027-03-01', 'x1'),
    refund(tiny.fee_id, 'B', 1, '2027-03-02', 'x2'),
    refund(tiny.fee_id, 'B', 1, '2027-03-03', 'x3'),
  ]);
  assert.equal(partnerBalance(odd, []).accrued_cents, 0);
});

test('кредит-нота по сбору вне окна или без отметки оплаты комиссию не трогает', () => {
  const first = fee('A', '2027-01-01', 1490, '2027-01-10');
  const late = fee('A', '2028-02-01', 2980, '2028-02-05');
  const lines = commissionLines([first, late], terms, [refund(late.fee_id, 'A', 2980, '2028-03-01')]);
  assert.deepEqual(lines.map((l) => l.commission_cents), [298, 0, 0]);
  assert.equal(lines[2].in_window, false);

  /* Отметку оплаты сняли — исходной строки нет, кредит-нота ничего не снимает второй раз. */
  const gone = commissionLines([first], terms, [refund('missing-fee', 'A', 1000, '2027-05-01')]);
  assert.deepEqual(gone.map((l) => l.commission_cents), [298, 0]);
});

test('без кредит-нот порядок строк прежний', () => {
  const input = [fee('A', '2027-02-01', 1000, '2027-03-01'), fee('A', '2027-01-01', 1000, '2027-02-01')];
  assert.deepEqual(commissionLines(input, terms).map((l) => l.paid_on), ['2027-03-01', '2027-02-01']);
});
