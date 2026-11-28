import type { CapacitorConfig } from '@capacitor/cli';

/**
 * RAHTIS Kuljettaja — приложение водителя для App Store и Google Play.
 *
 * Оболочка грузит те же страницы /driver с сайта, что и PWA: интерфейс
 * один, выкладка сайта сразу обновляет и приложение, без новой версии в
 * магазинах. Новая версия нужна, только когда меняется нативная часть
 * (плагины, разрешения, иконка).
 *
 * appId менять нельзя после первой публикации: по нему магазины знают
 * приложение.
 */
const config: CapacitorConfig = {
  appId: 'eu.rahtis.driver',
  appName: 'RAHTIS',
  webDir: 'www',
  server: {
    url: 'https://www.rahtis.eu/driver',
    allowNavigation: ['www.rahtis.eu', 'rahtis.eu'],
    /* Нет сети при первом запуске (service worker ещё ничего не сохранил). */
    errorPath: 'offline.html',
  },
  ios: {
    /*
     * App-Bound Domains: без них WKWebView не запускает service worker,
     * и приложение не открывалось бы без сети. Список доменов — в
     * Info.plist (WKAppBoundDomains).
     */
    limitsNavigationsToAppBoundDomains: true,
    contentInset: 'never',
    backgroundColor: '#050b16',
  },
  android: {
    backgroundColor: '#050b16',
  },
  /* Плагин Firebase под SwiftPM: иначе конфликт имён пакетов (README плагина). */
  experimental: {
    ios: { spm: { packageOptions: { '@capacitor-firebase/messaging': { symlink: true } } } },
  },
  plugins: {
    FirebaseMessaging: {
      /* Push, пришедший при открытом приложении, тоже показывается. */
      presentationOptions: ['alert', 'badge', 'sound'],
    },
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: '#050b16',
      showSpinner: false,
    },
  },
};

export default config;
