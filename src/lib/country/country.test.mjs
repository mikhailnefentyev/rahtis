/*
 * Тесты пакетов стран. Запуск: npm test.
 *
 * Номера — настоящие номера известных компаний (открытые реестры): если
 * алгоритм контрольной цифры написан с ошибкой, настоящая компания не
 * сможет подать заявку, и тест это поймает раньше неё.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS_COUNTRIES, businessIdLabel, businessIdLabelByShape, checkBusinessId, COUNTRY_CODES, COUNTRY_PACKS, COUNTRY_TZ, countryPack, normalizeIntlPhone, phonePrefixForLocale, stopTimeZone, validAtUid, validCzIco, validCzVat, validMkEmbs, validLuVat, validNlVat, vatNumberFor, vatNumberValid } from './index.ts';

const REAL = {
  FI: ['3592993-6', '0112038-9'], // Aivomaa Oy, Nokia Oyj
  SE: ['556012-5790', '5560125790'], // AB Volvo (с дефисом и без)
  NO: ['923609016'], // Equinor ASA
  DK: ['22756214'], // A.P. Møller - Mærsk A/S
  EE: ['10238429'], // AS Tallink Grupp
  LV: ['40003032949'], // AS Latvenergo
  LT: ['110053842'], // AB Lietuvos geležinkeliai
  PL: ['5260250995', '526-025-09-95'], // номер из белого списка Минфина; с дефисами тоже
  DE: ['136695976', 'DE 136 695 976'], // USt-IdNr. из примеров VIES
  RO: ['14399840', 'RO 14399840', '1590082', '160796'], // Dante International (eMAG), OMV Petrom, Automobile Dacia
  BE: ['0202.239.951', '0417.497.106', 'BE 0417 497 106', '417497106'], // Proximus, AB InBev (с BE, без ведущего 0)
  NL: ['24395749', '04073282', 'KVK 27207661'], // Bas Kooij Transport, Rhenus Bulk Road, Van Duijn en Zonen
  AT: ['ATU43143200', 'U43143200', 'ATU 431 432 00'], // ASFINAG (VIES valid 26.11.2026)
  /* Номер RCS — вид, не контрольная (её нет); настоящий номер не сверялся с LBR. */
  LU: ['B12345', 'R.C.S. Luxembourg B 12345', 'b 123 456'],
  CZ: ['45274649', 'IČO: 452 74 649', '00177041', '177041'], // ČEZ, Škoda Auto (семизначный — с нулём слева)
  MK: ['4057643', 'ЕМБС: 4057643', '07244991', '6795722'], // Макпетрол, Синцеритас (с нулём слева), Фортис Про
};

/*
 * Последнее определение функции базы среди миграций: функции
 * переопределяются (create or replace), и сверять надо с действующей.
 */
async function latestSql(marker) {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../../../supabase/migrations/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  let found = null;
  for (const f of files) {
    const sql = readFileSync(new URL(f, dir), 'utf8');
    const at = sql.lastIndexOf(marker);
    if (at < 0) continue;
    /* До конца тела функции ($$;), а не дальше: соседняя функция с теми же when-ветками сбила бы сверку. */
    const end = sql.indexOf('$$;', sql.indexOf('$$', at) + 2);
    found = sql.slice(at, end < 0 ? undefined : end);
  }
  return found;
}

test('настоящие номера компаний проходят проверку', () => {
  for (const [country, ids] of Object.entries(REAL)) {
    for (const id of ids) assert.ok(checkBusinessId(country, id).valid, `${country} ${id}`);
  }
});

test('номер с ошибкой в одной цифре не проходит', () => {
  const broken = { FI: '3592993-5', SE: '556012-5791', NO: '923609017', DK: '22756215', EE: '10238428', PL: '5260250994', DE: '136695977', RO: '14399841', BE: '0417497107', AT: 'U43143201' };
  for (const [country, id] of Object.entries(broken)) assert.equal(checkBusinessId(country, id).valid, false, `${country} ${id}`);
});

test('примеры в подсказках формы — верные номера', () => {
  for (const pack of Object.values(COUNTRY_PACKS)) {
    if (pack.code === 'FI') continue; // у финского в подсказке маска 1234567-8, не номер
    assert.ok(checkBusinessId(pack.code, pack.businessId.example).valid, `${pack.code} ${pack.businessId.example}`);
  }
});

test('номер приводится к виду хранения', () => {
  assert.equal(checkBusinessId('FI', '35929936').normalized, '3592993-6');
  assert.equal(checkBusinessId('SE', '5560125790').normalized, '556012-5790');
  assert.equal(checkBusinessId('PL', '526-025-09-95').normalized, '5260250995');
  assert.equal(checkBusinessId('DE', 'DE136695976').normalized, '136695976');
  assert.equal(checkBusinessId('RO', 'RO 14399840').normalized, '14399840');
  assert.equal(checkBusinessId('BE', 'BE 0417.497.106').normalized, '0417497106');
  assert.equal(checkBusinessId('BE', '417497106').normalized, '0417497106');
  assert.equal(checkBusinessId('NL', 'KvK 04073282').normalized, '04073282');
});

test('номер плательщика НДС: выводится из номера компании или берётся введённый', () => {
  assert.equal(vatNumberFor('FI', '3592993-6', null), 'FI35929936');
  assert.equal(vatNumberFor('SE', '556012-5790', null), 'SE556012579001');
  assert.equal(vatNumberFor('PL', '5260250995', null), 'PL5260250995');
  assert.equal(vatNumberFor('DE', '136695976', null), 'DE136695976');
  assert.equal(vatNumberFor('RO', '14399840', null), 'RO14399840');
  assert.equal(vatNumberFor('BE', '0417497106', null), 'BE0417497106');
  assert.equal(vatNumberFor('NL', '24395749', 'nl 8158.01.981.B01'), 'NL815801981B01');
  assert.equal(vatNumberFor('NL', '24395749', null), null);
  assert.equal(vatNumberFor('EE', '10238429', 'ee 100 366 327'), 'EE100366327');
  assert.equal(vatNumberFor('EE', '10238429', '100366327'), 'EE100366327');
  assert.equal(vatNumberFor('LT', '110053842', ''), null);
});

test('часовой пояс точки: по стране, пустая и неизвестная — финское время', () => {
  assert.equal(stopTimeZone('DE'), 'Europe/Berlin');
  assert.equal(stopTimeZone('pl'), 'Europe/Warsaw');
  assert.equal(stopTimeZone('RO'), 'Europe/Bucharest');
  /* Страны вне пакетов — по полной таблице, не Хельсинки (аудит 2.8). */
  assert.equal(stopTimeZone('NL'), 'Europe/Amsterdam');
  assert.equal(stopTimeZone('hu'), 'Europe/Budapest');
  assert.equal(stopTimeZone('GB'), 'Europe/London');
  assert.equal(stopTimeZone(null), 'Europe/Helsinki');
  assert.equal(stopTimeZone('US'), 'Europe/Helsinki');
  assert.equal(countryPack('LV').currency, 'EUR');
});

test('индекс в адресе распознаётся по стране', () => {
  const cases = { FI: '00770 Helsinki', SE: '411 04 Göteborg', NO: '0150 Oslo', DK: '2100 København', EE: '10111 Tallinn', LV: 'LV-1010 Rīga', LT: 'LT-01100 Vilnius', PL: '81-336 Gdynia', DE: '23570 Lübeck', RO: '900900 Constanța', BE: 'Scheldelaan 450, 2040 Antwerpen', NL: 'Pieter Hoebeeweg 46, 3316BT Dordrecht', AT: 'Schnirchgasse 17, 1030 Wien', LU: '4, place de l’Europe, L-1499 Luxembourg', CZ: 'Kolbenova 882/5a, 190 00 Praha 9', MK: 'ul. Partizanska 12, 1000 Skopje' };
  for (const [country, address] of Object.entries(cases)) assert.match(address, COUNTRY_PACKS[country].postcode, country);
});

test('часовые пояса в базе (app.stop_timezone) совпадают с пакетами и полной таблицей', async () => {
  const sql = await latestSql('function app.stop_timezone');
  const inDb = Object.fromEntries([...sql.matchAll(/when '([A-Z]{2})' then '([^']+)'/g)].map((m) => [m[1], m[2]]));
  for (const pack of Object.values(COUNTRY_PACKS)) {
    if (pack.code === 'FI') continue; // FI — ветка else
    assert.equal(inDb[pack.code], pack.timeZone, pack.code);
  }
  for (const [code, zone] of Object.entries(COUNTRY_TZ)) {
    if (code === 'FI') continue;
    assert.equal(inDb[code], zone, code);
  }
  assert.match(sql, /else 'Europe\/Helsinki'/);
});

test('пакеты и полная таблица поясов не расходятся; страны заявок ищутся в адресах', () => {
  for (const code of COUNTRY_CODES) {
    assert.equal(COUNTRY_TZ[code], COUNTRY_PACKS[code].timeZone, code);
    assert.ok(ADDRESS_COUNTRIES.includes(code), code);
  }
  for (const code of ADDRESS_COUNTRIES) assert.ok(COUNTRY_TZ[code], `пояс для ${code}`);
  for (const zone of Object.values(COUNTRY_TZ)) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: zone }), zone);
  }
});

test('номер любой страны в виде хранения проходит проверку базы (app.business_id_ok)', async () => {
  const sql = await latestSql('function app.business_id_ok');
  const [, fi] = /p_country = 'FI' and p_business_id ~ '([^']+)'/.exec(sql);
  const [, other] = /p_country <> 'FI' and p_business_id ~ '([^']+)'/.exec(sql);
  for (const [country, ids] of Object.entries(REAL)) {
    for (const id of ids) {
      const { normalized } = checkBusinessId(country, id);
      assert.match(normalized, new RegExp(country === 'FI' ? fi : other), `${country} ${id} → ${normalized}`);
    }
  }
});

test('подпись номера: финской компании — из словаря, остальным — название номера в их стране', () => {
  assert.equal(businessIdLabel('FI', 'Business ID (Y-tunnus)'), 'Business ID (Y-tunnus)');
  assert.equal(businessIdLabel(null, 'Y-tunnus'), 'Y-tunnus');
  assert.equal(businessIdLabel('PL', 'Y-tunnus'), 'NIP');
  assert.equal(businessIdLabel('se', 'Y-tunnus'), 'Organisationsnummer');
  assert.equal(businessIdLabel('NO', 'Y-tunnus'), 'Organisasjonsnummer');
});

test('подпись номера по его виду: финский 1234567-8 — Y-tunnus, остальные — общая подпись', () => {
  assert.equal(businessIdLabelByShape('3592993-6', 'Business ID'), 'Y-tunnus');
  for (const [country, ids] of Object.entries(REAL)) {
    if (country === 'FI') continue;
    for (const id of ids) assert.equal(businessIdLabelByShape(checkBusinessId(country, id).normalized, 'Business ID'), 'Business ID', `${country} ${id}`);
  }
});

test('вход водителя по коду: код страны по языку, национальный «0» убирается', () => {
  assert.equal(phonePrefixForLocale('ro'), '+40');
  assert.equal(phonePrefixForLocale('nl'), '+31');
  assert.equal(phonePrefixForLocale('fr'), '+32');
  assert.equal(normalizeIntlPhone('+32 0470 12 34 56'), '+32470123456');
  assert.equal(phonePrefixForLocale('pl'), '+48');
  assert.equal(phonePrefixForLocale('sv'), '+46');
  assert.equal(phonePrefixForLocale('nb'), '+47');
  assert.equal(phonePrefixForLocale('fi'), '+358');
  assert.equal(phonePrefixForLocale('en'), '+358');
  assert.equal(normalizeIntlPhone('+40 0722 123 456'), '+40722123456');
  assert.equal(normalizeIntlPhone('+3580401234567'), '+358401234567');
  assert.equal(normalizeIntlPhone('00358 40 123 4567'), '+358401234567');
  assert.equal(normalizeIntlPhone('+48 (601) 234-567'), '+48601234567');
  /* Код вне пакетов — как введён (у Италии «0» — часть номера). */
  assert.equal(normalizeIntlPhone('+39 06 1234567'), '+39061234567');
});

test('Бельгия: номер предприятия не из 0/1 (филиал) и неверная контрольная — не проходят', () => {
  assert.equal(checkBusinessId('BE', '2123456789').valid, false);
  assert.equal(checkBusinessId('BE', '0202239952').valid, false);
  assert.equal(checkBusinessId('NL', '2439574').valid, false);
  assert.equal(countryPack('BE').currency, 'EUR');
  assert.equal(stopTimeZone('NL'), 'Europe/Amsterdam');
});

test('Нидерланды: btw-id — elfproef или MOD 97-10', () => {
  for (const vat of ['NL815801981B01', 'NL009123337B01', 'NL813144747B01', 'NL002455799B11']) assert.ok(validNlVat(vat), vat);
  for (const vat of ['NL815801982B01', 'NL002455799B12', 'NL815801981', 'BE0417497106']) assert.equal(validNlVat(vat), false, vat);
  assert.equal(vatNumberValid('NL', 'NL815801981B01'), true);
  assert.equal(vatNumberValid('NL', 'NL815801982B01'), false);
  assert.equal(vatNumberValid('EE', 'EE100366327'), true);
});

test('Австрия: UID-Nummer — U + 8 цифр, контрольная по Луну; НДС = AT + номер', () => {
  assert.equal(validAtUid('U43143200'), true);
  assert.equal(validAtUid('U13585627'), true); // пример python-stdnum
  assert.equal(validAtUid('U13585626'), false);
  assert.equal(validAtUid('43143200'), false);
  assert.equal(checkBusinessId('AT', 'atu43143200').normalized, 'U43143200');
  assert.equal(vatNumberFor('AT', 'U43143200', null), 'ATU43143200');
  assert.equal(countryPack('AT').vatStandardBps, 2000);
  assert.equal(stopTimeZone('AT'), 'Europe/Vienna');
  assert.equal(normalizeIntlPhone('+43 0664 123 4567'), '+436641234567');
  /* Номер дома из четырёх цифр перед улицей — не индекс. */
  assert.doesNotMatch('Hauptstraße 1234', COUNTRY_PACKS.AT.postcode);
});

test('Люксембург: RCS — буква и цифры, TVA спрашивается отдельно и проверяется mod 89', () => {
  assert.equal(checkBusinessId('LU', 'RCS B 12345').normalized, 'B12345');
  assert.equal(checkBusinessId('LU', '12345').valid, false);
  assert.equal(validLuVat('LU15027442'), true); // HITEC Luxembourg, VIES valid 26.11.2026
  assert.equal(validLuVat('LU15550623'), true); // Cargolux, transports.public.lu
  assert.equal(validLuVat('LU15550624'), false);
  assert.equal(vatNumberValid('LU', 'LU15550623'), true);
  assert.equal(vatNumberValid('LU', 'LU15550624'), false);
  assert.equal(vatNumberFor('LU', 'B12345', 'lu 155 506 23'), 'LU15550623');
  assert.equal(vatNumberFor('LU', 'B12345', null), null);
  assert.equal(countryPack('LU').vatStandardBps, 1700);
  assert.equal(countryPack('LU').driverLanguage, 'FR');
  /* У люксембургских номеров нет национального «0» — номер не портится. */
  assert.equal(normalizeIntlPhone('+352 621 123 456'), '+352621123456');
});

test('Чехия: IČO mod 11, DIČ отдельно (у OSVČ — rodné číslo), крона, +420', () => {
  assert.equal(validCzIco('45274649'), true);
  assert.equal(validCzIco('45274648'), false);
  assert.equal(checkBusinessId('CZ', 'IČ 177041').normalized, '00177041');
  assert.equal(validCzVat('CZ45274649'), true);
  assert.equal(validCzVat('CZ45274648'), false);
  assert.equal(validCzVat('CZ7103192745'), true); // rodné číslo, делится на 11
  assert.equal(validCzVat('CZ7103192746'), false);
  assert.equal(vatNumberFor('CZ', '45274649', 'cz 45274649'), 'CZ45274649');
  assert.equal(vatNumberFor('CZ', '45274649', null), null);
  assert.equal(countryPack('CZ').vatStandardBps, 2100);
  assert.equal(countryPack('CZ').currency, 'CZK');
  assert.equal(countryPack('CZ').driverLanguage, 'CS');
  assert.equal(phonePrefixForLocale('cs'), '+420');
  assert.equal(stopTimeZone('CZ'), 'Europe/Prague');
  assert.equal(normalizeIntlPhone('+420 601 112 233'), '+420601112233');
  /* Номер дома без названия места после — не индекс. */
  assert.doesNotMatch('Na Příkopě 12345', COUNTRY_PACKS.CZ.postcode);
});

test('Северная Македония: ЕМБС mod 11, реестр вручную, денар, +389 (04.12.2026)', () => {
  for (const ok of ['4057643', '4053575', '6795722', '7244991', '6524710']) assert.equal(validMkEmbs(ok), true, ok);
  assert.equal(validMkEmbs('4057642'), false);
  assert.equal(validMkEmbs('405764'), false);
  assert.equal(checkBusinessId('MK', '07244991').normalized, '7244991');
  assert.equal(countryPack('MK').registry, 'MANUAL');
  assert.equal(countryPack('MK').currency, 'MKD');
  assert.equal(countryPack('MK').vatStandardBps, 1800);
  assert.equal(countryPack('MK').phonePrefix, '+389');
  assert.match('бул. Партизански одреди 12, 1000 Скопје', countryPack('MK').postcode);
});
