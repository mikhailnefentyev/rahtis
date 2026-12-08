/*
 * Тесты пакетов стран. Запуск: npm test.
 *
 * Номера — настоящие номера известных компаний (открытые реестры): если
 * алгоритм контрольной цифры написан с ошибкой, настоящая компания не
 * сможет подать заявку, и тест это поймает раньше неё.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS_COUNTRIES, businessIdLabel, businessIdLabelByShape, checkBusinessId, COUNTRY_CODES, COUNTRY_PACKS, COUNTRY_TZ, countryPack, normalizeIntlPhone, phonePrefixForLocale, registryLink, stopTimeZone, validAtUid, validBgEik, validBgVat, validCyTic, validCzIco, validCzVat, validEsNif, validFrSiren, validFrVat, validGrAfm, validHrOib, validHuAdoszam, validHuVat, validIeVat, validItPiva, validMkEmbs, validLuVat, validMtVat, validNlVat, validPtNif, validSiTax, validSkIco, validSkVat, vatNumberFor, vatNumberValid, normalizeVatNumber, vatExample, vatRequired, asksVatPayer } from './index.ts';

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
  /* 13 стран ЕС (04.12.2026): номера из исследований docs/countries/*.md (VIES valid 04.12.2026, кроме оговорённых). */
  FR: ['552081317', '552 081 317', '55208131700012', 'FR03552081317'], // EDF: SIREN, SIRET, n° TVA
  ES: ['A28015865', 'A46103834', 'ES A28015865'], // Telefónica, Mercadona
  IT: ['00905811006', '07516911000', 'IT 00905811006'],
  PT: ['500697256', '500100144', '504499777'], // EDP, Jerónimo Martins, Galp
  IE: ['368047'], // Google Ireland Limited — номер CRO по OpenCorporates, в CRO не сверен
  GR: ['094019245', '094014201', '090000045'], // ΟΤΕ и др.
  CY: ['10000463Y', 'CY10000463Y'], // The Cyprus Import Corporation
  MT: ['C 22334', 'c22334'], // GO p.l.c — из объявления биржи, в MBR не сверен
  BG: ['831642181', '130460283'], // Виваком, Йеттел (второй путь контрольной)
  HR: ['81793146560', '27759560625', '28921383001'], // Hrvatski Telekom и др.
  SI: ['80267432', '82646716'],
  SK: ['35763469'], // Slovak Telekom
  HU: ['10773381-2-44', '10773381244'], // Magyar Telekom (хвост «-2-44» не подтверждён)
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
  const broken = { FI: '3592993-5', SE: '556012-5791', NO: '923609017', DK: '22756215', EE: '10238428', PL: '5260250994', DE: '136695977', RO: '14399841', BE: '0417497107', AT: 'U43143201', FR: '552081318', ES: 'A28015866', IT: '00905811007', PT: '500697257', GR: '094019246', CY: '10000463X', BG: '831642182', HR: '81793146561', SI: '80267433', SK: '35763468', HU: '10773382-2-44' };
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
  const cases = { FI: '00770 Helsinki', SE: '411 04 Göteborg', NO: '0150 Oslo', DK: '2100 København', EE: '10111 Tallinn', LV: 'LV-1010 Rīga', LT: 'LT-01100 Vilnius', PL: '81-336 Gdynia', DE: '23570 Lübeck', RO: '900900 Constanța', BE: 'Scheldelaan 450, 2040 Antwerpen', NL: 'Pieter Hoebeeweg 46, 3316BT Dordrecht', AT: 'Schnirchgasse 17, 1030 Wien', LU: '4, place de l’Europe, L-1499 Luxembourg', CZ: 'Kolbenova 882/5a, 190 00 Praha 9', MK: 'ul. Partizanska 12, 1000 Skopje', FR: '12 rue de la République, 69002 Lyon', ES: 'Calle de Alfonso I 12, 50003 Zaragoza', IT: 'Via Roma 12, 20121 Milano', PT: 'Rua de Santa Catarina 120, 4000-442 Porto', IE: 'Gordon House, Barrow Street, Dublin 4, D04 E5W5', GR: 'Λεωφόρος Κηφισίας 99, 151 24 Μαρούσι', CY: 'Λεωφόρος Καντάρας 65, 1027 Λευκωσία', MT: 'Triq il-Port 10, Marsa MRS 1000', BG: 'бул. Цариградско шосе 115, 1784 София', HR: 'Radnička cesta 21, 10000 Zagreb', SI: 'Tržaška cesta 12, 1000 Ljubljana', SK: 'Bajkalská 28, 817 62 Bratislava', HU: '1097 Budapest, Könyves Kálmán körút 36.' };
  /* Индекс — тот, что надо, а не номер дома. */
  const exact = { PT: '4000-442', IE: 'D04 E5W5', GR: '151 24', CY: '1027', MT: 'MRS 1000', BG: '1784', SK: '817 62', HU: '1097' };
  for (const [country, postcode] of Object.entries(exact)) assert.equal(cases[country].match(COUNTRY_PACKS[country].postcode)[0], postcode, country);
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
  /* С 04.12.2026 у французского своя страна — Франция (раньше Бельгия, +32). */
  assert.equal(phonePrefixForLocale('fr'), '+33');
  assert.equal(phonePrefixForLocale('el'), '+30');
  for (const [locale, prefix] of Object.entries({ es: '+34', it: '+39', pt: '+351', bg: '+359', hr: '+385', sl: '+386', sk: '+421', hu: '+36' })) assert.equal(phonePrefixForLocale(locale), prefix, locale);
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

test('13 стран ЕС: пакеты, VIES, валюта, язык водителя (04.12.2026)', () => {
  const expected = {
    FR: [2000, '+33', 'FR', 'EUR'], ES: [2100, '+34', 'ES', 'EUR'], IT: [2200, '+39', 'IT', 'EUR'], PT: [2300, '+351', 'PT', 'EUR'],
    IE: [2300, '+353', 'EN', 'EUR'], GR: [2400, '+30', 'EL', 'EUR'], CY: [1900, '+357', 'EL', 'EUR'], MT: [1800, '+356', 'EN', 'EUR'],
    BG: [2000, '+359', 'BG', 'EUR'], HR: [2500, '+385', 'HR', 'EUR'], SI: [2200, '+386', 'SL', 'EUR'], SK: [2300, '+421', 'SK', 'EUR'],
    HU: [2700, '+36', 'HU', 'HUF'],
  };
  for (const [code, [vat, phone, lang, currency]] of Object.entries(expected)) {
    const pack = countryPack(code);
    assert.equal(pack.code, code);
    assert.equal(pack.eu, true, code);
    assert.equal(pack.enabled && pack.marketed, true, code);
    assert.equal(pack.registry, 'VIES', code);
    assert.equal(pack.vatStandardBps, vat, code);
    assert.equal(pack.phonePrefix, phone, code);
    assert.equal(pack.driverLanguage, lang, code);
    assert.equal(pack.currency, currency, code);
    assert.equal(stopTimeZone(code), COUNTRY_TZ[code], code);
  }
  assert.equal(stopTimeZone('CY'), 'Asia/Nicosia');
  assert.equal(registryLink('FR', '552081317'), 'https://annuaire-entreprises.data.gouv.fr/entreprise/552081317');
  assert.equal(registryLink('SK', '35763469'), 'https://www.orsr.sk/hladaj_ico.asp?ICO=35763469&SID=0');
  assert.equal(registryLink('GR', '094019245'), 'https://ec.europa.eu/taxation_customs/vies/#/vat-validation');
});

test('Франция: SIREN по Луну, n° TVA с ключом mod 97', () => {
  assert.equal(validFrSiren('552081317'), true);
  assert.equal(validFrSiren('552081318'), false);
  assert.equal(validFrSiren('000000000'), false);
  assert.equal(vatNumberFor('FR', '552081317', null), 'FR03552081317');
  assert.equal(validFrVat('FR03552081317'), true);
  assert.equal(validFrVat('FR04552081317'), false);
  assert.equal(validFrVat('FR03552081318'), false);
  /* Буквенный ключ — только вид, решает VIES. */
  assert.equal(validFrVat('FRAB552081317'), true);
  assert.equal(checkBusinessId('FR', '552 081 317 00012').normalized, '552081317');
});

test('Испания: NIF юрлица, DNI и NIE', () => {
  assert.equal(validEsNif('A28015865'), true);
  assert.equal(validEsNif('A46103834'), true);
  assert.equal(validEsNif('A28015864'), false);
  /* У N, P, Q, R, S, W контроль — буква: A28015865 → буква E. */
  assert.equal(validEsNif('Q2801586E'), true);
  assert.equal(validEsNif('Q28015865'), false);
  assert.equal(validEsNif('12345678Z'), true); // DNI
  assert.equal(validEsNif('12345678A'), false);
  assert.equal(validEsNif('X1234567L'), true); // NIE
  assert.equal(validEsNif('X1234567M'), false);
  assert.equal(vatNumberFor('ES', 'A28015865', null), 'ESA28015865');
  assert.equal(vatNumberValid('ES', 'ESA28015865'), true);
});

test('Италия и Португалия: Partita IVA по Луну, NIPC mod 11', () => {
  assert.equal(validItPiva('00905811006'), true);
  assert.equal(validItPiva('00905811007'), false);
  assert.equal(validItPiva('00000000000'), false);
  assert.equal(vatNumberFor('IT', '00905811006', null), 'IT00905811006');
  assert.equal(validPtNif('500697256'), true);
  assert.equal(validPtNif('500697257'), false);
  /* Первая цифра 0 или 4 — не номер (не подтверждено). */
  assert.equal(validPtNif('400697256'), false);
  assert.equal(vatNumberFor('PT', '500697256', null), 'PT500697256');
  /* «0» итальянского стационарного номера не убирается. */
  assert.equal(normalizeIntlPhone('+39 06 1234567'), '+39061234567');
  assert.equal(normalizeIntlPhone('+351 912 345 678'), '+351912345678');
});

test('Ирландия: номер CRO без контрольной, VAT спрашивается и проверяется mod 23', () => {
  assert.equal(validIeVat('IE6388047V'), true);
  assert.equal(validIeVat('IE3668997OH'), true);
  assert.equal(validIeVat('IE6388047W'), false);
  assert.equal(validIeVat('IE3668997OA'), false);
  assert.equal(validIeVat('IE8Z49634U'), true); // старый вид — только по виду
  assert.equal(vatNumberFor('IE', '368047', 'ie 6388047 v'), 'IE6388047V');
  assert.equal(vatNumberFor('IE', '368047', null), null);
  assert.equal(vatNumberValid('IE', 'IE6388047V'), true);
  assert.equal(vatNumberValid('IE', 'IE6388047A'), false);
  assert.equal(checkBusinessId('IE', 'CRO 368047').normalized, '368047');
  assert.equal(checkBusinessId('IE', '1234567').valid, false);
  assert.equal(checkBusinessId('IE', '0').valid, false);
  assert.equal(normalizeIntlPhone('+353 087 123 4567'), '+353871234567');
});

test('Греция и Кипр: ΑΦΜ, в VIES — EL; ΑΦΤ с контрольной буквой', () => {
  for (const ok of ['094019245', '094014201', '090000045']) assert.equal(validGrAfm(ok), true, ok);
  assert.equal(validGrAfm('094019246'), false);
  assert.equal(validGrAfm('000000000'), false);
  assert.equal(vatNumberFor('GR', '094019245', null), 'EL094019245');
  assert.equal(vatNumberValid('GR', 'EL094019245'), true);
  assert.equal(vatNumberValid('GR', 'EL094019246'), false);
  assert.equal(validCyTic('10000463Y'), true);
  assert.equal(validCyTic('10000463X'), false);
  assert.equal(validCyTic('20000463Y'), false); // первая цифра 2 — нет
  assert.equal(validCyTic('12000000A'), false); // начало «12» — нет (не подтверждено)
  assert.equal(vatNumberFor('CY', '10000463Y', null), 'CY10000463Y');
  assert.equal(checkBusinessId('CY', 'cy 10000463 y').normalized, '10000463Y');
  /* Номер дома без названия места после — не индекс. */
  assert.doesNotMatch('Οδός Ερμού 12345', COUNTRY_PACKS.GR.postcode);
});

test('Мальта: номер MBR (C/P + цифры), VAT спрашивается и проверяется mod 37', () => {
  assert.equal(checkBusinessId('MT', 'C 22334').normalized, 'C22334');
  assert.equal(checkBusinessId('MT', 'P 1234').valid, true);
  assert.equal(checkBusinessId('MT', '22334').valid, false);
  assert.equal(checkBusinessId('MT', 'X 22334').valid, false);
  assert.equal(validMtVat('MT12826209'), true); // GO p.l.c
  assert.equal(validMtVat('MT15121333'), true); // пример recon-cli
  assert.equal(validMtVat('MT12826208'), false);
  assert.equal(validMtVat('MT02826209'), false);
  assert.equal(vatNumberFor('MT', 'C22334', 'mt 1282 6209'), 'MT12826209');
  assert.equal(vatNumberValid('MT', 'MT12826208'), false);
});

test('Болгария: ЕИК с двумя рядами весов, ДДС = BG + ЕИК, евро', () => {
  assert.equal(validBgEik('831642181'), true);
  assert.equal(validBgEik('130460283'), true); // остаток 10 → второй ряд весов
  for (const bad of ['121758789', '831941661', '831642182', '83164218']) assert.equal(validBgEik(bad), false, bad);
  assert.equal(validBgEik('8316421811234'), true); // 13 цифр — хвост не проверяется (не подтверждено)
  assert.equal(vatNumberFor('BG', '831642181', null), 'BG831642181');
  assert.equal(vatNumberFor('BG', '8316421811234', null), 'BG831642181');
  assert.equal(validBgVat('BG831642181'), true);
  assert.equal(validBgVat('BG831642182'), false);
  assert.equal(countryPack('BG').currency, 'EUR');
});

test('Хорватия и Словения: OIB ISO 7064, davčna številka mod 11', () => {
  assert.equal(validHrOib('81793146560'), true);
  assert.equal(validHrOib('81793146561'), false);
  assert.equal(validHrOib('8179314656'), false);
  assert.equal(vatNumberFor('HR', '81793146560', null), 'HR81793146560');
  assert.equal(validSiTax('80267432'), true);
  assert.equal(validSiTax('82646716'), true);
  assert.equal(validSiTax('80267433'), false);
  assert.equal(validSiTax('08267432'), false);
  assert.equal(vatNumberFor('SI', '80267432', null), 'SI80267432');
  /* Остаток 10 → контрольная 1; остаток 0 (контрольная «11») — номер недопустим при любой последней цифре. */
  assert.equal(validSiTax('10000011'), true);
  for (let d = 0; d <= 9; d++) assert.equal(validSiTax(`1000010${d}`), false, `1000010${d}`);
});

test('Словакия: IČO как у Чехии, IČ DPH спрашивается и делится на 11', () => {
  assert.equal(validSkIco('35763469'), true);
  assert.equal(validSkIco('35763468'), false);
  assert.equal(checkBusinessId('SK', 'IČO: 151 742').normalized, '00151742');
  assert.equal(validSkVat('SK2020273893'), true);
  assert.equal(validSkVat('SK2020372541'), true);
  assert.equal(validSkVat('SK2020273894'), false);
  assert.equal(vatNumberFor('SK', '35763469', 'sk 2020273893'), 'SK2020273893');
  assert.equal(vatNumberFor('SK', '35763469', null), null);
  assert.equal(vatNumberValid('SK', 'SK2020273894'), false);
  assert.doesNotMatch('Hlavná 12345', COUNTRY_PACKS.SK.postcode);
});

test('Венгрия: adószám с контрольной в törzsszám, НДС = HU + 8 цифр, форинт, «06»', () => {
  assert.equal(validHuAdoszam('10773381-2-44'), true);
  assert.equal(validHuAdoszam('10625790-2-44'), true); // MOL
  assert.equal(validHuAdoszam('10773382-2-44'), false);
  assert.equal(validHuAdoszam('10773381-7-44'), false); // код НДС 1–5
  assert.equal(validHuAdoszam('10773381'), false);
  assert.equal(checkBusinessId('HU', 'HU 10773381 2 44').normalized, '10773381-2-44');
  assert.equal(vatNumberFor('HU', '10773381-2-44', null), 'HU10773381');
  assert.equal(validHuVat('HU10773381'), true);
  assert.equal(validHuVat('HU10773382'), false);
  assert.equal(countryPack('HU').currency, 'HUF');
  assert.equal(normalizeIntlPhone('+36 06 30 123 4567'), '+36301234567');
  assert.doesNotMatch('Fő utca 1234', COUNTRY_PACKS.HU.postcode);
});

/*
 * Номер НДС вне ЕС (решение владельца 08.12.2026): необязателен для NO и MK,
 * а введённый проверяется. Список стран вне ЕС продублирован в базе
 * (app.vat_number_required, 20261217100000_audit_onboarding) — тест держит их вместе.
 */
test('НДС вне ЕС: NO и MK необязательны, формат проверяется; RO-неплательщик без номера', () => {
  assert.deepEqual(COUNTRY_CODES.filter((c) => !COUNTRY_PACKS[c].eu).sort(), ['MK', 'NO']);
  assert.equal(vatRequired('NO', true), false);
  assert.equal(vatRequired('MK', true), false);
  assert.equal(vatRequired('FI', true), true);
  assert.equal(vatRequired('RO', false), false);
  assert.equal(vatRequired('RO', true), true);
  assert.equal(asksVatPayer('RO'), true);
  assert.equal(asksVatPayer('FI'), false);
  assert.equal(vatNumberValid('MK', 'MK4030995123456'), true);
  assert.equal(vatNumberValid('MK', 'MK403099512345'), false);
  assert.equal(vatNumberValid('NO', 'NO923609016MVA'), true);
  assert.equal(vatNumberValid('NO', 'NO923609017MVA'), false);
  assert.equal(vatNumberValid('NO', 'NO923609016'), false);
  assert.equal(normalizeVatNumber('NO', '923 609 016'), 'NO923609016MVA');
  assert.equal(normalizeVatNumber('NO', 'no923609016mva'), 'NO923609016MVA');
  assert.equal(normalizeVatNumber('MK', '4030995123456'), 'MK4030995123456');
  assert.equal(normalizeVatNumber('GR', '094019245'), 'EL094019245');
  assert.equal(normalizeVatNumber('FI', ''), null);
  for (const c of COUNTRY_CODES) {
    const example = vatExample(c);
    assert.match(example, /^[A-Z]{2}[A-Z0-9]{2,13}$/, c);
  }
  assert.equal(vatNumberValid('MK', vatExample('MK')), true);
  assert.equal(vatNumberValid('NO', vatExample('NO')), true);
});