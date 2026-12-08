import { blogPath } from '@/lib/blog/paths';
import Image from 'next/image';
import { IconTile } from '@/components/ui/IconTile';
import {
  ArrowCounterClockwise,
  Buildings,
  CalendarX,
  FileText,
  Handshake,
  Package,
  Path,
  SealCheck,
  SteeringWheel,
  Timer,
  Truck,
  TruckTrailer,
  Warning,
} from '@/components/ui/icons';
import { Registered } from '@/components/layout/Registered';
import { ConsentSettingsLink } from '@/components/layout/AnalyticsConsent';
import { SocialLinks } from '@/components/layout/SocialLinks';
import Link from 'next/link';
import { buttonClass, Card, CardBody, Mono } from '@/components/ui';
import { signInPath } from '@/lib/auth/paths';
import { APP } from '@/lib/config';
import { getI18n, LOCALE_NAMES, locales, type Locale } from '@/lib/i18n';
import { placeCountries } from '@/lib/routing/places';
import { EARTHWORKS, earthworksPath } from '@/lib/landing/earthworks';
import { equipmentSaleCopy, equipmentSalePath } from '@/lib/landing/equipmentSale';
import { FORWARDERS, forwardersPath } from '@/lib/landing/forwarders';
import { TRAILER_SWAP, trailerSwapPath } from '@/lib/landing/trailerSwap';
import { LandingFleet, LandingPricing } from './LandingFleet';
import { StoreBadges } from './StoreBadges';
import { CountryRibbon } from './CountryRibbon';
import { COUNTRY_CODES } from '@/lib/country';

/**
 * Всё, что лежит на главной ниже первого экрана.
 *
 * Один файл на секции намеренно (кабинет и цены — в LandingFleet.tsx): это одна страница с одним
 * рассказом, и разносить её по восьми файлам значит потерять из виду
 * порядок, в котором она читается. Разделять начнём, когда секции
 * научатся жить порознь.
 *
 * Серверный компонент: ничего интерактивного здесь нет, а значит нечего
 * и отправлять в браузер.
 */
export async function LandingSections({ locale, showBlog = false }: { locale: Locale; showBlog?: boolean }) {
  const { t } = await getI18n(locale);
  const l = t.landing;
  const ew = EARTHWORKS[locale];
  const fw = FORWARDERS[locale];
  const ts = TRAILER_SWAP[locale];

  return (
    <>
      {/* ── Направления работы ─────────────────────────────────── */}
      {/*
        * Здесь напрашивались логотипы клиентов, но выдуманные логотипы
        * были бы враньём, а пустая полоса читалась бы как «клиентов нет».
        * Города — то же социальное доказательство, только проверяемое.
        *
        * Список ровно тот же, что в справочнике площадок: обещать на
        * витрине город, куда заказ нельзя оформить, значит обещать
        * впустую.
        */}
      <div className="border-y border-line bg-surface py-7">
        <p className="label-micro text-center">{l.regions}</p>
        {/*
          * Страны берутся из справочника, а не переписываются сюда:
          * убранная оттуда страна не должна остаться на витрине
          * обещанием, за которым уже нет ни одного порта.
          *
          * Одной строкой и словами, а не кодами. Двадцать девять городов
          * стояли здесь четырьмя строками разной длины и читались как
          * перенос по ширине; страна — то же обещание, сказанное с
          * одного взгляда.
          *
          * Разделитель — отдельный элемент между пунктами, и на телефоне
          * он не рисуется: четыре слова с разрядкой в 400 точек не
          * помещаются, ряд переносится, и точка встала бы в начало
          * второй строки. Расстояния там хватает и без неё.
          */}
        <p className="mt-3.5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-center font-mono text-[13px] tracking-[0.16em] text-ink-faint sm:gap-x-0">
          {placeCountries().map((code, i) => (
            <span key={code}>
              {i > 0 && <span className="mx-4 hidden text-line-strong sm:inline">·</span>}
              {(new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code).toUpperCase()}
            </span>
          ))}
        </p>
      </div>

      {/* ── Две ветки ──────────────────────────────────────────── */}
      {/*
        * Первое, что должен узнать пришедший: возим ли мы его рахти.
        *
        * Раньше ответ был разбросан по странице — что-то в заголовке,
        * что-то в описании услуги, — и человек с фургонным грузом уходил
        * с первого экрана, потому что видел там только прицепы и
        * контейнеры. Две карточки отвечают за две секунды.
        *
        * Деление ровно то же, каким платформа разделена внутри: тягач
        * видит одну половину витрины, фургон и грузовик — другую.
        * Придумывать сайту собственную классификацию значило бы обещать
        * не то, что человек потом увидит в кабинете.
        */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
          <p className="label-micro">{l.branchesEyebrow}</p>
          <h2 className="mt-2.5 max-w-[22ch] text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
            {l.branchesTitle}
          </h2>
          <p className="mt-3 max-w-[62ch] text-[16px] text-ink-muted">{l.branchesLede}</p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              {
                eyebrow: l.unitBranch,
                title: l.unitBranchTitle,
                text: l.unitBranchText,
                spec: [
                  [l.branchFleet, l.unitFleet],
                  [l.branchTells, l.unitTells],
                  [l.branchExtra, l.unitExtra],
                ],
              },
              {
                eyebrow: l.expressBranch,
                title: l.expressBranchTitle,
                text: l.expressBranchText,
                spec: [
                  [l.branchFleet, l.expressFleet],
                  [l.branchTells, l.expressTells],
                  [l.branchExtra, l.expressExtra],
                ],
              },
            ].map((card) => (
              <Card key={card.title} className="border-t-2 border-t-accent">
                <CardBody className="flex h-full flex-col">
                  <p className="label-micro" data-accent>
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 text-[20px] leading-snug font-semibold tracking-tight text-balance">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[16px] text-ink-muted">{card.text}</p>

                  {/*
                    * Три строки «ключ — значение» вместо строки примет.
                    *
                    * Ключи у обеих карточек одни и те же, и в этом весь
                    * смысл: половинки читаются не по очереди, а поперёк —
                    * взгляд идёт по строке и видит, чем ветки отличаются
                    * в одном и том же месте. Средняя строка отвечает на
                    * вопрос, ради которого сюда и пришли: что от меня
                    * потребуется, чтобы опубликовать.
                    *
                    * Значение моноширинно, ключ — нет: так строка
                    * выравнивается по левому краю колонки значений сама
                    * собой, без сетки в пикселях.
                    */}
                  <dl className="mt-auto pt-6">
                    {card.spec.map(([key, value]) => (
                      <div
                        key={key}
                        className="grid gap-x-3 border-t border-line py-2 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,7rem)_1fr]"
                      >
                        <dt className="label-micro pt-0.5">{key}</dt>
                        <dd className="font-mono text-[13px] leading-snug tracking-tight text-ink">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </CardBody>
              </Card>
            ))}
          </div>

          {/*
            * «Для кого»: три посадочные страницы — экспедитору, перевозчику
            * на смене прицепов в портах и самосвалам на объектах. Не
            * карточки веток: это рассказ для своей аудитории, и живёт он
            * на своей странице.
            */}
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              { href: forwardersPath(locale), copy: fw },
              { href: trailerSwapPath(locale), copy: ts },
              { href: earthworksPath(locale), copy: ew },
            ].map(({ href, copy }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-colors hover:border-accent-line"
              >
                <span className="min-w-0">
                  <span className="label-micro" data-accent>
                    {copy.teaserEyebrow}
                  </span>
                  <span className="mt-1.5 block text-[18px] leading-snug font-semibold tracking-tight text-balance">{copy.teaserTitle}</span>
                  <span className="mt-1 block text-[15px] text-ink-muted">{copy.teaserText}</span>
                </span>
                <span className="mt-auto text-[15px] font-semibold text-accent group-hover:underline">{copy.teaserCta} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Что мы делаем ──────────────────────────────────────── */}
      <section id="service" className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="label-micro">{l.helpEyebrow}</p>
        <h2 className="mt-2.5 max-w-[22ch] text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
          {l.helpTitle}
        </h2>
        <p className="mt-3 max-w-[62ch] text-[16px] text-ink-muted">{l.helpLede}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { eyebrow: l.helpCargo, title: l.helpCargoTitle, text: l.helpCargoText, icon: Package, tone: 'accent' as const },
            { eyebrow: l.helpTruck, title: l.helpTruckTitle, text: l.helpTruckText, icon: Truck, tone: 'live' as const },
            { eyebrow: l.helpDriver, title: l.helpDriverTitle, text: l.helpDriverText, icon: SteeringWheel, tone: 'attention' as const },
          ].map((card) => (
            /*
              * Кромка сверху и акцентный надзаголовок.
              *
              * Три белые карточки на светлом фоне читались как один
              * прямоугольник: отличить их друг от друга можно было
              * только прочитав. Цвет здесь не украшение, а граница —
              * он говорит, где начинается следующая карточка.
              */
            <Card key={card.title} className="group border-t-2 border-t-accent">
              <CardBody>
                {/* Плитка со значком (07.12.2026): у каждой карточки свой цвет — их различают с первого взгляда. */}
                <IconTile icon={card.icon} tone={card.tone} className="mb-4" />
                <p className="label-micro" data-accent>
                  {card.eyebrow}
                </p>
                <h3 className="mt-2 text-[20px] font-semibold tracking-tight">{card.title}</h3>
                <p className="mt-2.5 text-[16px] text-ink-muted">{card.text}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Кабинет перевозчика: конструктор сцепок и инструменты автопарка ── */}
      <LandingFleet locale={locale} />

      {/* ── Две двери ──────────────────────────────────────────── */}
      <section id="roles" className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="label-micro">{l.rolesEyebrow}</p>
        <h2 className="mt-2.5 text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
          {l.rolesTitle}
        </h2>

        {/*
          * Три карточки, а не две: у перевозчика теперь два разных
          * способа работать, и они продаются разным людям. Тому, у кого
          * клиентов нет, нужна работа; тому, у кого есть, — инструменты.
          * Смешать их в одну карточку значит не сказать ни одному из
          * двух, что он здесь найдёт.
          */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Buildings,
              tone: 'accent' as const,
              eyebrow: l.shipperEyebrow,
              title: l.shipperTitle,
              lines: [l.shipper2, l.shipper3, l.shipper4, l.shipper5, l.shipper6, l.shipper7],
            },
            {
              icon: TruckTrailer,
              tone: 'live' as const,
              eyebrow: l.carrierEyebrow,
              title: l.carrierTitle,
              lines: [l.carrier2, l.carrier3, l.carrier4, l.carrier5, l.carrier6, l.carrier7],
            },
            {
              icon: Handshake,
              tone: 'hazard' as const,
              eyebrow: l.ownEyebrow,
              title: l.ownTitle,
              lines: [l.own1, l.own2, l.own3, l.own4, l.own5, l.own6],
            },
          ].map((role) => (
            <Card key={role.title} className="group">
              <CardBody className="flex flex-col gap-3.5 p-6">
                <IconTile icon={role.icon} tone={role.tone} size="lg" className="mb-1" />
                <p className="label-micro">{role.eyebrow}</p>
                <h3 className="text-[20px] font-semibold tracking-tight">{role.title}</h3>
                {/*
                  * Маркер тот же, что во всех списках страницы: квадратик
                  * 7×7 акцентом. Здесь он был бледнее остальных, и списки
                  * читались как разные по важности, хотя они равные.
                  */}
                <ul className="grid gap-2.5">
                  {role.lines.map((line) => (
                    <li key={line} className="grid grid-cols-[16px_1fr] gap-2.5 text-[16px] text-ink-muted">
                      <span className="mt-[7px] size-[7px] rounded-[2px] bg-accent" aria-hidden />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/${locale}/apply`}
                  className={buttonClass({ variant: 'primary', size: 'md', className: 'self-start' })}
                >
                  {l.apply}
                </Link>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Цены ── */}
      <LandingPricing locale={locale} />

      {/* ── Путь рейса ─────────────────────────────────────────── */}
      <section id="steps" className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
          <p className="label-micro">{l.stepsEyebrow}</p>
          <h2 className="mt-2.5 text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
            {l.stepsTitle}
          </h2>

          {/* Нумерация здесь не украшение: это настоящая последовательность. */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: '01', title: l.step1, text: l.step1Text, icon: SealCheck },
              { n: '02', title: l.step2, text: l.step2Text, icon: Truck },
              { n: '03', title: l.step3, text: l.step3Text, icon: Path },
              { n: '04', title: l.step4, text: l.step4Text, icon: FileText },
            ].map((step) => (
              /*
                * Номер был набран одиннадцатым кеглем и терялся среди
                * подписей. Последовательность — главное, что говорит
                * эта секция, поэтому номер стал размером с заголовок,
                * а полоса слева повторяет его цветом.
                */
              <Card key={step.n} className="group border-l-2 border-l-accent">
                <CardBody>
                  {/* Номер остаётся главным; значок справа подсказывает, о чём шаг. */}
                  <div className="flex items-center justify-between gap-3">
                    <Mono className="text-[26px] leading-none font-bold tracking-[0.02em] text-accent">
                      {step.n}
                    </Mono>
                    <IconTile icon={step.icon} size="sm" />
                  </div>
                  <h3 className="mt-3 text-[18px] font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-[16px] text-ink-muted">{step.text}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Сбои ───────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="label-micro">{l.faultsEyebrow}</p>
        <h2 className="mt-2.5 max-w-[24ch] text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
          {l.faultsTitle}
        </h2>
        <p className="mt-3 max-w-[62ch] text-[16px] text-ink-muted">{l.faultsLede}</p>

        <div className="mt-8 grid gap-3.5 md:grid-cols-2">
          {[
            { when: l.fault1, then: l.fault1Text, tone: 'warn' as const, icon: Timer },
            { when: l.fault2, then: l.fault2Text, tone: 'live' as const, icon: CalendarX },
            { when: l.fault3, then: l.fault3Text, tone: 'danger' as const, icon: Warning },
            { when: l.fault4, then: l.fault4Text, tone: 'ok' as const, icon: ArrowCounterClockwise },
          ].map((fault) => (
            <Card key={fault.when} className="group">
              {/* Цветная полоска стала плиткой того же тона (07.12.2026): тон тот же, но сразу видно, какой это сбой. */}
              <CardBody className="grid grid-cols-[40px_1fr] items-start gap-4">
                <IconTile icon={fault.icon} tone={fault.tone} size="sm" />
                <span>
                  {/*
                    * Четырнадцать, как во всех двухколоночных секциях.
                    * Здесь стояло тринадцать — размер секции с четырьмя
                    * колонками, где он оправдан узостью карточки. Рядом с
                    * «Двумя дверями» той же ширины это читалось как
                    * второсортность, хотя секция равная.
                    */}
                  <span className="block max-w-[26ch] text-[16px] font-semibold text-ink">
                    {fault.when}
                  </span>
                  <span className="mt-1 block text-[16px] text-ink-muted">{fault.then}</span>
                </span>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Приложение водителя ──────────────────────────────────── */}
      <section id="assistant" className="assistant">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
          <p className="label-micro">
            {l.aiEyebrow}
          </p>
          <h2 className="mt-2.5 text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
            {l.aiTitle}
          </h2>
          <p className="mt-3 max-w-[62ch] text-[16px] text-night-muted">{l.aiLede}</p>
          <p className="mt-2.5 max-w-[62ch] text-[16px] text-night-muted">{l.aiLede2}</p>
          <StoreBadges locale={locale} soon={l.storeSoon} />

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="assistant__stage">
              {/*
                * Телефон собран разметкой, а не снят скриншотом: экран
                * приложения переводится, и картинку пришлось бы переснимать
                * на каждый язык и на каждую правку текста.
                *
                * aria-hidden целиком — это иллюстрация. Всё, что она
                * говорит, сказано словами в соседней колонке, а озвучивать
                * подряд время на часах, значки связи и реплики примера
                * значит заставить слушать вслух картинку.
                */}
              <div className="phone" aria-hidden="true">
                <span className="phone__btn phone__btn--silence" />
                <span className="phone__btn phone__btn--up" />
                <span className="phone__btn phone__btn--down" />
                <div className="phone__island" />
                <div className="phone__screen">
                  <div className="phone__glare" />

                  <div className="app-status">
                    <span>7.12</span>
                    <span className="app-status__icons">
                      <Signal />
                      <Wifi />
                      <Battery />
                    </span>
                  </div>

                  <div className="app-head">
                    <span>
                      <ArrowBack /> {l.appBack}
                    </span>
                    <span className="app-head__ref">RS-2026-0142</span>
                  </div>

                  <div className="app-banner">
                    <div className="app-banner__small">{l.appStopOf}</div>
                    <div className="app-banner__big">{l.appBanner}</div>
                  </div>

                  <div className="app-list">
                    <div className="app-stop app-stop--done">
                      <span className="app-stop__rail">
                        <span className="app-dot app-dot--done">✓</span>
                      </span>
                      <span className="app-stop__body">
                        <span className="app-stop__role block">{l.appPickupRole}</span>
                        <span className="app-stop__place block">Vuosaari</span>
                        <span className="app-stop__meta block">{l.appPickupDone}</span>
                      </span>
                    </div>

                    <div className="app-stop">
                      <span className="app-stop__rail">
                        <span className="app-dot app-dot--now" />
                      </span>
                      <span className="app-stop__body">
                        <span className="app-stop__role block">{l.appUnloadRole}</span>
                        <span className="app-stop__place block">Kotka, Hietanen</span>
                        <span className="app-stop__meta block">{l.appArrived}</span>
                        <span className="app-shots">
                          <span className="app-shot">✓</span>
                          <span className="app-shot">✓</span>
                          <span className="app-shot app-shot--damage">!</span>
                          <span className="app-shot">✓</span>
                        </span>
                        <span className="app-btn app-btn--ghost block">{l.appSign}</span>
                        <span className="app-btn block">✓ {l.appDone}</span>
                      </span>
                    </div>

                    <div className="app-stop">
                      <span className="app-stop__rail">
                        <span className="app-dot" />
                      </span>
                      <span className="app-stop__body">
                        <span className="app-stop__role block">{l.appReturnRole}</span>
                        <span className="app-stop__place block">Hamina</span>
                      </span>
                    </div>
                  </div>

                  <div className="app-nav">
                    <span className="app-nav__active">{l.appNavTasks}</span>
                    <span>{l.appNavInbox}</span>
                    <span>{l.appNavProfile}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="assistant__grid">
              {[
                { title: l.ai1, text: l.ai1Text },
                { title: l.ai2, text: l.ai2Text },
                { title: l.ai3, text: l.ai3Text },
                { title: l.ai4, text: l.ai4Text },
                { title: l.ai5, text: l.ai5Text },
                { title: l.ai6, text: l.ai6Text },
                { title: l.ai7, text: l.ai7Text },
                { title: l.ai8, text: l.ai8Text },
                { title: l.ai9, text: l.ai9Text },
              ].map((item) => (
                <div key={item.title} className="assistant__cell">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Направления ────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="label-micro">{l.servicesEyebrow}</p>
        <h2 className="mt-2.5 text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
          {l.servicesTitle}
        </h2>

        {/*
          * Карточек стало четыре, и сетка сменилась с трёх колонок на
          * две. В трёх колонках четвёртая карточка — приложение
          * водителя — свисала бы одна во втором ряду и читалась как
          * недоделка, тогда как это единственная честная пометка на
          * странице. Два на два держат ряд ровным, и каждой карточке
          * достаётся ширина на два абзаца.
          */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Card>
            <CardBody className="flex flex-col gap-3 p-6">
              <span className="self-start rounded-pill border border-accent-line bg-accent-wash px-2.5 py-1 text-[11px] font-semibold text-accent">
                {l.serviceLive}
              </span>
              <h3 className="text-[20px] font-semibold tracking-tight">
                {l.service1} <Mono className="text-[0.72em] text-ink-faint">irtoperä</Mono>
              </h3>
              <p className="text-[16px] text-ink-muted">{l.service1Text}</p>
              <p className="text-[16px] text-ink-muted">{l.service1Text2}</p>
            </CardBody>
          </Card>

          {/*
            * Контейнеры перестали быть «следующим»: они работают.
            *
            * Карточка была пунктирной и с меткой «Seuraavaksi», пока
            * второй услугой числилась перевозка чужим кузовом. Держать
            * пунктир вокруг того, что уже возят, значит говорить
            * перевозчику «нам это ещё нельзя доверить».
            */}
          <Card>
            <CardBody className="flex flex-col gap-3 p-6">
              <span className="self-start rounded-pill border border-accent-line bg-accent-wash px-2.5 py-1 text-[11px] font-semibold text-accent">
                {l.serviceLive}
              </span>
              <h3 className="text-[20px] font-semibold tracking-tight">
                {l.service2} <Mono className="text-[0.72em] text-ink-faint">20 · 30 · 40 · 45</Mono>
              </h3>
              <p className="text-[16px] text-ink-muted">{l.service2Text}</p>
              <p className="text-[16px] text-ink-muted">{l.service2Text2}</p>
            </CardBody>
          </Card>

          {/*
            * Экспресс стоит третьим и с той же меткой «Toiminnassa»:
            * ветка работает, её видно на столе и по ней идут расчёты.
            * Ставить её в «Kehitteillä» значило бы отговаривать от того,
            * что уже можно заказать.
            */}
          <Card>
            <CardBody className="flex flex-col gap-3 p-6">
              <span className="self-start rounded-pill border border-accent-line bg-accent-wash px-2.5 py-1 text-[11px] font-semibold text-accent">
                {l.serviceLive}
              </span>
              <h3 className="text-[20px] font-semibold tracking-tight">
                {l.service4} <Mono className="text-[0.72em] text-ink-faint">3,5 t · 26 t</Mono>
              </h3>
              <p className="text-[16px] text-ink-muted">{l.service4Text}</p>
              <p className="text-[16px] text-ink-muted">{l.service4Text2}</p>
            </CardBody>
          </Card>

          {/*
            * Приложение водителя работает — метка та же, что у веток
            * перевозок. Пунктир «в разработке» здесь больше не правда.
            */}
          <Card>
            <CardBody className="flex flex-col gap-3 p-6">
              <span className="self-start rounded-pill border border-accent-line bg-accent-wash px-2.5 py-1 text-[11px] font-semibold text-accent">
                {l.serviceLive}
              </span>
              <h3 className="text-[20px] font-semibold tracking-tight">{l.service3}</h3>
              <p className="text-[16px] text-ink-muted">{l.service3Text}</p>
              <p className="text-[16px] text-ink-muted">{l.service3Text2}</p>
            </CardBody>
          </Card>

          {/*
            * Самосвалы — пятая ветка, на всю ширину под четырьмя, чтобы
            * не свисать одной в ряду. Ведёт на свою страницу.
            */}
          <Card className="md:col-span-2">
            <CardBody className="flex flex-col gap-3 p-6">
              <span className="self-start rounded-pill border border-accent-line bg-accent-wash px-2.5 py-1 text-[11px] font-semibold text-accent">
                {l.serviceLive}
              </span>
              <h3 className="text-[20px] font-semibold tracking-tight">
                {ew.serviceTitle} <Mono className="text-[0.72em] text-ink-faint">kippi</Mono>
              </h3>
              <p className="text-[16px] text-ink-muted">{ew.serviceText}</p>
              <p className="text-[16px] text-ink-muted">{ew.serviceText2}</p>
              <Link
                href={earthworksPath(locale)}
                className="self-start py-2 text-[15px] font-semibold text-accent hover:underline"
              >
                {ew.teaserCta} →
              </Link>
            </CardBody>
          </Card>
        </div>

        {/* Страны платформы лентой (08.12.2026) — вместо списка через запятую в карточке перецепок. */}
        <div className="mt-12">
          <p className="label-micro" data-accent>
            {l.countriesTitle.replace('{n}', String(COUNTRY_CODES.length))}
          </p>
          <div className="mt-4">
            <CountryRibbon locale={locale} intl={t.meta.intl} />
          </div>
        </div>
      </section>

      {/* ── API для заказчиков ─────────────────────────────────── */}
      {/*
        * Продаём то, что есть, и столько, сколько есть. «Бесплатно» здесь —
        * про сам интерфейс: ни абонентской платы, ни цены за запрос; за
        * перевозки платят так же, как из кабинета (прямой заказ своей
        * машине подписчика и стол «напрямую» — без сбора, когда отвечает
        * Aivomaa — 5 %, минимум 15 € вместе с перевозчиком). «Быстро» — с цифрами, которые
        * платформа держит: вебхук уходит будильником раз в минуту.
        *
        * Справа — настоящий запрос, а не картинка: программист заказчика
        * решает по нему, стоит ли открывать документацию.
        */}
      <section id="api" className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="label-micro">{l.apiEyebrow}</p>
        <h2 className="mt-2.5 max-w-[24ch] text-[clamp(26px,3vw,34px)] leading-tight font-semibold tracking-tight text-balance">
          {l.apiTitle}
        </h2>
        <p className="mt-3 max-w-[62ch] text-[16px] text-ink-muted">{l.apiLede}</p>

        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { eyebrow: l.apiFreeEyebrow, title: l.apiFreeTitle, text: l.apiFreeText },
              { eyebrow: l.apiFastEyebrow, title: l.apiFastTitle, text: l.apiFastText },
              { eyebrow: l.apiAllEyebrow, title: l.apiAllTitle, text: l.apiAllText },
              { eyebrow: l.apiSafeEyebrow, title: l.apiSafeTitle, text: l.apiSafeText },
            ].map((card) => (
              <Card key={card.title} className="border-t-2 border-t-accent">
                <CardBody>
                  <p className="label-micro" data-accent>
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 text-[18px] leading-snug font-semibold tracking-tight">{card.title}</h3>
                  <p className="mt-2 text-[15px] text-ink-muted">{card.text}</p>
                </CardBody>
              </Card>
            ))}
          </div>

          <Card className="min-w-0">
            <CardBody className="flex h-full min-w-0 flex-col">
              <p className="label-micro">{l.apiExampleLabel}</p>
              <pre className="mt-3 flex-1 overflow-x-auto rounded-control border border-line bg-sunken p-4 text-[12px] leading-relaxed">
                <code>{`curl -X POST https://www.rahtis.eu/api/v1/orders \\
  -H "Authorization: Bearer rhs_live_…" \\
  -H "Idempotency-Key: PO-4471" \\
  -d '{ "order_type": "ONE_WAY",
        "rate": { "amount": 300 },
        "stops": [ … ] }'

→ 201  RS-2026-0142 · 151 km · OPEN

POST https://erp.example.fi/rahtis
Rahtis-Event: order.stop_arrived`}</code>
              </pre>
              <p className="mt-3 text-[13px] text-ink-muted">{l.apiExampleNote}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link href={`/${locale}/api-docs`} className={buttonClass({ variant: 'primary', size: 'lg', className: 'h-11 text-[15px]' })}>
                  {l.apiDocs}
                </Link>
                <Link href={`/${locale}/apply`} className={buttonClass({ size: 'lg', className: 'h-11 text-[15px]' })}>
                  {l.applyShipper}
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* ── Финал ──────────────────────────────────────────────── */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 text-center">
          <p className="label-micro">{l.finalEyebrow}</p>
          <h2 className="mt-3 text-[clamp(28px,3.6vw,40px)] font-semibold tracking-tight text-balance">
            {l.finalTitle}
          </h2>
          <p className="mx-auto mt-3.5 max-w-[52ch] text-[16px] text-ink-muted">{l.finalLede}</p>
          <p className="mx-auto mt-2.5 max-w-[52ch] text-[16px] text-ink-muted">{l.finalLede2}</p>

          {/* Ряд по ширине подписей: на немецком они длинные и в сетке 2×240 переносились на две строки (22.11.2026). */}
          <div className="mx-auto mt-7 flex max-w-[480px] flex-col justify-center gap-2.5 sm:max-w-[820px] sm:flex-row sm:flex-wrap">
            <Link
              href={`/${locale}/apply`}
              className={buttonClass({ variant: 'primary', size: 'lg', className: 'h-12 text-[15px] sm:min-w-[230px] sm:whitespace-nowrap' })}
            >
              {l.applyShipper}
            </Link>
            <Link href={`/${locale}/apply`} className={buttonClass({ size: 'lg', className: 'h-12 text-[15px] sm:min-w-[230px] sm:whitespace-nowrap' })}>
              {l.applyCarrier}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Подвал ─────────────────────────────────────────────── */}
      {/*
        * Подвал — последнее, что видит дочитавший, и место, куда ищут
        * «кто это» и «где условия». Слева — кто мы (юрлицо с Y-tunnus и
        * адресом: по закону должно быть видно, с кем человек имеет дело).
        *
        * 28.11.2026 разложено по смыслу: раньше «Aloita» собирала заявки,
        * вход, документацию API и пять отдельных страниц подряд, а API был
        * в трёх колонках. Теперь: разделы этой страницы · отдельные
        * страницы под задачу (Ratkaisut) · начать работу и, под ним, всё для
        * разработчиков · документы.
        */}
      <footer className="border-t border-line bg-surface">
        {/* На телефоне ссылки — в две колонки (28.11.2026): в одну подвал был длиной в три экрана. */}
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-5 gap-y-9 px-5 pt-12 pb-8 sm:gap-x-8 sm:gap-y-10 sm:pt-14 sm:pb-10 lg:grid-cols-[1.4fr_1fr_1.15fr_1fr_1fr]">
          <div className="col-span-2 max-w-[34ch] lg:col-span-1">
            {/* Та же марка, что в шапке: подвал и шапка — одна витрина. */}
            <Registered className="text-ink">
              <Image src="/logo-header.png" alt={t.brand.name} width={954} height={240} sizes="88px" className="h-[22px] w-auto" />
            </Registered>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{l.footerTagline}</p>
            <address className="mt-5 text-[13px] leading-relaxed text-ink-faint not-italic">
              <span className="font-semibold text-ink-muted">{t.brand.legalEntity}</span>
              <br />
              Y-tunnus <Mono>{APP.operator.businessId}</Mono>
              <br />
              {APP.operator.address}
              <br />
              <a href={`mailto:${APP.operator.email}`} className="text-ink-muted underline-offset-2 hover:text-ink hover:underline">
                {APP.operator.email}
              </a>
            </address>
          </div>

          {[
            [
              {
                title: l.footerService,
                links: [
                  { href: '#roles', label: l.menuRoles },
                  { href: '#fleet', label: l.menuFleet },
                  { href: '#pricing', label: l.menuPricing },
                  { href: '#steps', label: l.menuSteps },
                  { href: '#assistant', label: l.menuApp },
                ],
              },
            ],
            [
              {
                title: l.footerSolutions,
                links: [
                  { href: forwardersPath(locale), label: fw.footerLink },
                  { href: trailerSwapPath(locale), label: ts.footerLink },
                  { href: earthworksPath(locale), label: ew.footerLink },
                  /* Открытая страница объявлений о технике в рассрочку (23.11.2026). */
                  { href: `/${locale}${equipmentSalePath(locale)}`, label: equipmentSaleCopy(locale).linkLabel },
                  ...(showBlog ? [{ href: blogPath(locale), label: t.site.blog }] : []),
                ],
              },
            ],
            [
              {
                title: l.footerStart,
                links: [
                  { href: `/${locale}/apply`, label: l.applyShipper },
                  { href: `/${locale}/apply`, label: l.applyCarrier },
                  { href: signInPath(locale), label: l.menuSignIn },
                  /* Партнёрская программа: представители регистрируются сами, оператор одобряет (30.11.2026). */
                  { href: `/${locale}/partner-program`, label: t.partnerProgram.footerLink },
                ],
              },
              {
                title: l.footerDevelopers,
                links: [
                  { href: '#api', label: l.footerApi },
                  { href: `/${locale}/api-docs`, label: l.footerApiDocs },
                  { href: '/api/v1/openapi.json', label: 'OpenAPI' },
                ],
              },
            ],
            [
              {
                title: l.footerDocuments,
                links: [
                  { href: `/${locale}/${locale === 'fi' ? 'kayttoehdot' : 'terms'}`, label: t.legal.TERMS },
                  { href: `/${locale}/${locale === 'fi' ? 'tietosuoja' : 'privacy'}`, label: t.legal.PRIVACY },
                  { href: `/${locale}/rules`, label: t.trustWins.rulesLink },
                ],
              },
            ],
          ].map((groups) => (
            <div key={groups[0].title} className="flex min-w-0 flex-col gap-8">
              {groups.map((column) => (
                <nav key={column.title} aria-label={column.title}>
                  <p className="label-micro">{column.title}</p>
                  <ul className="mt-4 flex flex-col gap-2.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        {link.href.startsWith('/') ? (
                          <Link href={link.href} className="inline-block text-[14px] leading-snug text-ink-muted transition-colors hover:text-ink">
                            {link.label}
                          </Link>
                        ) : (
                          <a href={link.href} className="inline-block text-[14px] leading-snug text-ink-muted transition-colors hover:text-ink">
                            {link.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          ))}
        </div>

        <div className="border-t border-line">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-5 text-[12px] text-ink-faint">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                © {new Date().getFullYear()} {t.brand.legalEntity} · {l.footerCountry} ·{' '}
                <ConsentSettingsLink className="inline-block py-2 hover:text-ink" />
              </span>
              <SocialLinks />
            </div>
            {/* Языки — своей строкой: двенадцать названий в общей строке рвали её посередине. */}
            <nav aria-label={t.driverApp.language} className="flex flex-wrap gap-x-4 gap-y-0 border-t border-line/60 pt-2">
              {locales.map((l) => (
                <Link key={l} href={`/${l}`} lang={l} hrefLang={l} className={locale === l ? 'inline-block py-2 font-semibold text-ink' : 'inline-block py-2 hover:text-ink'}>
                  {LOCALE_NAMES[l]}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}

/*
 * Значки телефона.
 *
 * Рисуются здесь, а не берутся набором: их девять, они размером с ноготь
 * и нужны ровно в одном месте страницы. Библиотека иконок ради девяти
 * путей на одной иллюстрации — лишняя зависимость в бандле.
 *
 * Ни один из них не повторяет знак мессенджера: узнавание держится на
 * цвете и раскладке окна, а не на чужой марке.
 */
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Signal() {
  return (
    <svg width="12" height="10" viewBox="0 0 12 10" fill="currentColor">
      <rect x="0" y="7" width="2" height="3" rx="0.5" />
      <rect x="3.2" y="5" width="2" height="5" rx="0.5" />
      <rect x="6.4" y="2.6" width="2" height="7.4" rx="0.5" />
      <rect x="9.6" y="0" width="2" height="10" rx="0.5" />
    </svg>
  );
}

function Wifi() {
  return (
    <svg width="12" height="10" viewBox="0 0 12 10" {...stroke} strokeWidth={1.3}>
      <path d="M1 3.4a7.5 7.5 0 0 1 10 0" />
      <path d="M3 5.6a4.5 4.5 0 0 1 6 0" />
      <circle cx="6" cy="8.2" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Battery() {
  return (
    <svg width="16" height="9" viewBox="0 0 16 9" fill="none">
      <rect x="0.5" y="0.5" width="13" height="8" rx="2" stroke="currentColor" opacity="0.6" />
      <rect x="2" y="2" width="9" height="5" rx="1" fill="currentColor" />
      <path d="M15 3.2v2.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

function ArrowBack() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" {...stroke} style={{ flex: 'none' }}>
      <path d="M10 3 5 8l5 5" />
    </svg>
  );
}




/* Две галочки: сообщение доставлено и прочитано. */



