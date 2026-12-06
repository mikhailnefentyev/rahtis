# Google Play — RAHTIS Driver

Что вносить в Play Console после того, как Google подтвердит аккаунт Aivomaa Oy.
Тексты на финском надо вычитать: так ли говорят в Финляндии.

## 1. Сборка и подпись

- Файл: `mobile/android/app/build/outputs/bundle/release/app-release.aab`
  (собран 06.12.2026, versionCode 1, versionName 1.0).
- Подпись: ключ загрузки `mobile/android/rahtis-upload.jks`, пароль в
  `mobile/android/keystore.properties`. Оба файла вне git. **Скопировать оба в
  менеджер паролей или другое надёжное место**: без них новую версию не загрузить
  (ключ можно сбросить только через поддержку Google, это занимает несколько дней).
- Сертификат загрузки: CN=Aivomaa Oy, SHA-256
  `1B:61:1B:0C:65:FC:75:67:E0:2C:E7:70:23:81:80:86:E9:33:F6:BA:70:5E:EE:EF:C6:49:BA:F2:9F:A2:A9:51`.
- При создании приложения включить **Play App Signing** (ключ приложения хранит Google).
- Сборка без `google-services.json`: push на Android не придут, пока нет проекта
  Firebase. Для внутреннего теста этого достаточно; перед открытым выпуском
  положить файл в `android/app/` и пересобрать с versionCode 2.
- Пересборка: `cd mobile/android`, переменные `JAVA_HOME=D:\android-build\jdk`,
  `ANDROID_HOME=D:\android-build\sdk`, `GRADLE_USER_HOME=D:\android-build\gradle-home`,
  затем `gradlew bundleRelease`. versionCode каждый раз +1 в `app/build.gradle`.

## 2. Создание приложения

| Поле | Значение |
|---|---|
| Название | RAHTIS Driver (как в App Store Connect) |
| Язык по умолчанию | suomi (fi-FI) |
| Приложение или игра | Приложение |
| Бесплатное / платное | Бесплатное |
| Категория | Business (Liiketoiminta) |
| Контактная почта | общий адрес поддержки RAHTIS |
| Сайт | https://www.rahtis.eu |
| Политика конфиденциальности | https://www.rahtis.eu/fi/tietosuoja |

## 3. Карточка магазина

### suomi (fi-FI)

**Lyhyt kuvaus** (≤ 80 merkkiä):
> Keikat, kuvat ja kuittaukset kuljettajalle – ilman soittelua.

**Koko kuvaus:**
> RAHTIS Driver on kuljetusliikkeen kuljettajien sovellus. Kuljetusliike lisää kuljettajan RAHTIS-palveluun ja lähettää hänelle linkin tai koodin, jolla kuljettaja kirjautuu sovellukseen.
>
> Sovelluksessa kuljettaja
> • näkee omat keikkansa: noutopaikat, toimitusosoitteet, aikataulut ja kuorman tiedot
> • kuittaa saapumisen, lastauksen ja purun pisteellä
> • ottaa kuvat kuormasta, vaurioista ja rahtikirjasta suoraan keikalle
> • tekee lähtötarkastuksen ja ilmoittaa ajoneuvon viasta
> • kirjaa tankkaukset ja työmaakuljetusten kuormat
> • näkee kartalla raskaan kaluston pysäköintipaikat
> • viestii ajojärjestelijän kanssa keikan omassa keskustelussa
> • saa ilmoituksen uudesta tai muuttuneesta keikasta
> • näkee omat ansionsa ja harjoittelee koulutusosiossa
>
> Sijainti tallennetaan vain silloin, kun kuljettaja kuittaa pisteen tai ottaa kuvan, eikä taustalla.
>
> Sovellus toimii 24 kielellä, myös suomeksi, ruotsiksi, englanniksi, viroksi, venäjäksi, puolaksi, liettuaksi, latviaksi ja romaniaksi.
>
> Sovellusta voi käyttää vain kuljettaja, jonka kuljetusliike käyttää RAHTIS-palvelua. Tilin voi poistaa sovelluksen profiilista.

### English (en-US)

**Short description:**
> Jobs, photos and stop confirmations for truck drivers — no phone calls.

**Full description:**
> RAHTIS Driver is the app for drivers of transport companies that use RAHTIS. The company adds the driver to RAHTIS and sends them a link or a code to sign in.
>
> In the app the driver
> • sees their own jobs: pickup and delivery addresses, schedules and cargo details
> • confirms arrival, loading and unloading at each stop
> • takes photos of the cargo, damage and the consignment note straight into the job
> • does the vehicle check before driving and reports defects
> • logs refuelling and worksite loads
> • finds heavy-vehicle parking on the map
> • messages the dispatcher in the job's own chat
> • gets a notification when a job is new or changed
> • sees their earnings and practises in the training section
>
> Location is saved only when the driver confirms a stop or takes a photo — never in the background.
>
> The app works in 24 languages.
>
> Only drivers whose transport company uses RAHTIS can sign in. The account can be deleted from the profile in the app.

### Графика

- Иконка 512×512 PNG — из `mobile/assets/` (генерировать заново не нужно, есть исходник).
- Feature graphic 1024×500 — сделать (цвета RAHTIS, см. стиль сайта).
- Скриншоты телефона: минимум 2, лучше 4–6 (список keikat, keikka, kuvat, kartta,
  tarkastus), 9:16, на тестовом водителе, без реальных данных.

## 4. Содержание приложения (App content)

### Доступ к приложению
«Все или часть функций ограничены» → дать тестовый вход: водитель тестового
перевозчика (`is_test`) и его код входа (код выдаёт перевозчик, SMS от сервиса нет).
Данные — в `D:\rahti\.env.test-credentials`. Проверить, что код не истекает за время
проверки (до 7 дней) и у водителя есть рейс в работе.

### Реклама
Нет.

### Возрастной рейтинг
Анкета IARC: категория «Utility, productivity, communication…», насилия/азарта/
покупок нет; общение пользователей — **да** (чат с диспетчером), но только внутри
компании. Ожидаемо: 3+ / PEGI 3 с пометкой «пользователи общаются».

### Целевая аудитория
18+ (водители грузовиков). Не для детей.

### Новостное приложение / COVID / правительственное
Нет.

### Финансовые функции
Нет.

### Удаление аккаунта (обязательно)
- В приложении: профиль → «Poista tilini».
- **Нужна веб-ссылка**, по которой можно попросить удаление без приложения.
  Такой страницы на сайте пока нет — см. раздел 6.

### Data safety

| Тип данных | Собирается | Передаётся третьим | Обязательно | Зачем |
|---|---|---|---|---|
| Имя | да | нет | да (вносит перевозчик) | функции приложения, управление аккаунтом |
| Номер телефона | да | нет | да | вход, управление аккаунтом |
| Точная геопозиция | да | нет | нет (можно отказать) | функции приложения |
| Приблизительная геопозиция | да | нет | нет | функции приложения |
| Фото | да | нет | нет | функции приложения |
| Сообщения в приложении | да | нет | нет | функции приложения |
| Идентификаторы устройства (push-токен) | да | нет | нет | функции приложения (уведомления) |

- Аналитики, рекламы, сбора сбоев нет.
- Шифрование при передаче: да (HTTPS).
- Удаление по запросу: да.
- Поставщики (Vercel, Supabase, Google Firebase) обрабатывают данные по
  поручению Aivomaa Oy — в Google Play это не «передача третьим лицам».

## 5. Тестирование и выпуск

1. Внутреннее тестирование: загрузить `.aab`, добавить тестеров по почте.
2. **Для личного аккаунта разработчика** Google требует закрытый тест 12 человек
   14 дней. Аккаунт Aivomaa Oy — **организация**, это требование не действует.
3. Страны: начать с Финляндии и Швеции, расширять вместе с сайтом.
4. Проверка первой версии Google — обычно до 7 дней.

## 6. Что сделать на сайте перед выпуском

- **Политика конфиденциальности**: сейчас нет ни слова о push-уведомлениях и
  Google Firebase (получатель push-токена) и о том, как удалить аккаунт водителя.
  Google сверяет политику с анкетой Data safety. Добавить в обе версии (fi, en):
  Firebase Cloud Messaging как поставщика, push-токен устройства, удаление аккаунта.
  Текст политики хранится в базе (`legal_kind = PRIVACY`), публикация — новой версией.
- **Страница удаления аккаунта** (например `/fi/poista-tili` и `/en/delete-account`):
  что удаляется, что остаётся у перевозчика и сколько, как попросить
  (письмо на адрес поддержки с номером телефона, или вход по номеру и кнопка).
- **Firebase-проект** (владелец, аккаунт Google компании): Android-приложение
  `eu.rahtis.driver` → `google-services.json` в `mobile/android/app/`,
  ключ сервисного аккаунта → `FCM_SERVICE_ACCOUNT` на Vercel.
