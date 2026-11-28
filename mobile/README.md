# RAHTIS Kuljettaja — приложение для App Store и Google Play

Оболочка [Capacitor 8](https://capacitorjs.com) вокруг приложения водителя
`https://www.rahtis.eu/driver`. Интерфейс не копируется: оболочка открывает
те же страницы, что и PWA, и добавляет в них нативное:

| Что | Как |
|---|---|
| Push | Firebase Cloud Messaging: Android напрямую, iPhone через APNs. Сайт: `src/lib/driverApp/fcm.ts`, токены — `driver_native_push_tokens` |
| Камера, фото | поле выбора файла страниц, разрешения в `AndroidManifest.xml` / `Info.plist` |
| Геопозиция | как в PWA: только при открытом приложении (отметка «прибыл», стоянки на карте) |
| Без сети | service worker сайта; на iPhone для него App-Bound Domains (`WKAppBoundDomains`) |
| Удаление аккаунта | профиль водителя → «Удалить мой аккаунт» (требование App Store) |

Выкладка сайта сразу обновляет приложение. Новая версия в магазинах
нужна, только когда меняется нативная часть: плагины, разрешения, иконка.

- `appId`: `eu.rahtis.driver` — после первой публикации не меняется.
- Только iPhone (без iPad) и только портретная ориентация.
- Иконки и заставка: исходники в `assets/`, генерация
  `npx @capacitor/assets generate --ios --android --iconBackgroundColor '#f4f6f9' --splashBackgroundColor '#050b16' --splashBackgroundColorDark '#050b16'`.

## Что нужно один раз

1. **Проект Firebase** (console.firebase.google.com, аккаунт компании):
   - добавить приложение Android `eu.rahtis.driver` → скачать
     `google-services.json` в `android/app/`;
   - добавить приложение iOS `eu.rahtis.driver` → скачать
     `GoogleService-Info.plist` в `ios/App/App/` (в проект Xcode он уже
     прописан);
   - Project settings → Service accounts → Generate new private key →
     JSON целиком в переменную `FCM_SERVICE_ACCOUNT` на Vercel (можно
     base64).
   Оба файла и ключ в git не кладутся (`.gitignore`).
2. **Ключ APNs** (Apple Developer → Keys → «+», Apple Push Notifications
   service) → загрузить `.p8` в Firebase: Project settings → Cloud
   Messaging → Apple app configuration.
3. **Миграция** `supabase/migrations/20261209100000_driver_native_push.sql`
   (таблица токенов) — `supabase db push`.
4. **Подпись Android**: ключ загрузки (`keytool -genkey …`), хранить вне
   git; в Play Console включить Play App Signing.

## Сборка

```bash
cd mobile
npm install
npx cap sync          # после правки capacitor.config.ts или плагинов
```

- **Android**: `cd android && gradlew bundleRelease` (нужны JDK 21 и
  Android SDK 36) → `app/build/outputs/bundle/release/app-release.aab`
  в Play Console. Отладочный APK для своего телефона: `gradlew assembleDebug`.
- **iPhone**: нужен Xcode (Mac) или облачная сборка (Codemagic, Expo EAS
  не подходит — это не Expo). В Xcode: Signing & Capabilities → команда
  Aivomaa Oy, Push Notifications уже в `App.entitlements`.

## Проверка в магазинах — что приготовить

- Тестовый вход для проверяющих Apple и Google: демо-перевозчик, водитель
  с телефоном и кодом, рейс в работе.
- Политика конфиденциальности: `https://www.rahtis.eu/fi/tietosuoja`
  (должна упоминать push через Firebase и геопозицию при отметках).
- Google Play: анкета Data safety (геопозиция, фото, телефон, имя),
  возрастной рейтинг, скриншоты телефона.
- App Store: скриншоты 6,9″ iPhone, описание, категория Business.
