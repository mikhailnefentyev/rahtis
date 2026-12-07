# Вход для проверяющего App Store и Google Play

Демо-перевозчик заведён миграцией `supabase/migrations/20261215120000_app_review_demo.sql`
(решение владельца 07.12.2026). Данные только выдуманные; компания тестовая (`is_test`),
в счета и расчёты не попадает.

| Что | Значение |
|---|---|
| Компания | RAHTIS Demo Kuljetus Oy (клиент Demo Customer Oy) |
| Водитель | Demo Driver, язык приложения английский |
| Телефон | +358 40 000 0001 |
| Код входа | 246810 (многоразовый, до 2099 года, только у этого водителя) |
| Машина | DEMO-101, Volvo FH |

Каждую ночь в 01:30 UTC `app.app_review_demo_reset()` пересоздаёт два рейса:
- Helsinki → Tampere, сегодня, **в пути** (IN_PROGRESS);
- Turku → Oulu, завтра, **ждёт ответа водителя** (AWAIT_DRIVER).

Ограничения:
- одновременно — один телефон: новый вход гасит прежний (как у всех водителей);
- 5 неверных попыток кода за 15 минут — пауза;
- «Delete my account» удаляет только вход; демо-водитель остаётся, и код снова пускает.

Сбросить вручную (если проверяющий всё прошёл, а ночь ещё не наступила):
`select app.app_review_demo_reset();` в SQL-редакторе Supabase.

## Notes for the reviewer (App Store Connect → App Review Information; Google Play → App access)

Sign-in: phone number + 6-digit code.
Phone: +358 40 000 0001
Code: 246810

RAHTIS Driver is the app for truck drivers of carrier companies that use RAHTIS
(www.rahtis.eu). Accounts are not created in the app: the carrier adds the driver
and gives a sign-in code. The demo account above belongs to a test carrier with
fictional data.

What to try:
1. Jobs tab: one job is in progress (Helsinki → Tampere), one waits for the driver
   to accept or decline (Turku → Oulu).
2. Open the job in progress: mark the pickup as arrived / done, take a photo, sign.
   While a job is in progress, the next stop is shown on the lock screen (Live
   Activity on iPhone, a notification on Android).
3. Map tab: truck parkings and other places for drivers.
4. Assistant: ask a question by text or voice (microphone permission is requested
   only when the microphone button is pressed).
5. Profile → Delete my account removes the sign-in; the same code works again for
   the review.

Demo jobs are reset every night. Location is used only while the app is open,
when a stop is marked arrived or done.
