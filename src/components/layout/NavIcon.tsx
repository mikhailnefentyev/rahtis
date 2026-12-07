import {
  Bell,
  Buildings,
  ChartLineUp,
  ChatCircleDots,
  CheckCircle,
  ClipboardText,
  Code,
  CreditCard,
  EnvelopeSimple,
  FileText,
  GasPump,
  GearSix,
  GraduationCap,
  HardHat,
  House,
  Kanban,
  List,
  MapPin,
  Notebook,
  Package,
  RocketLaunch,
  Scales,
  ShieldWarning,
  SignOut,
  Siren,
  SteeringWheel,
  Toolbox,
  Truck,
  TruckTrailer,
  UserCircle,
  Van,
  Wrench,
  type Icon,
  type IconWeight,
} from '@/components/ui/icons';

/**
 * Иконки разделов кабинета: векторные, в цвет текста. Эмодзи не годятся —
 * на каждом телефоне они свои, а в боковой панели нужен один почерк.
 *
 * С 07.12.2026 — набор Phosphor (см. components/ui/icons.ts) вместо
 * нарисованных вручную. Двутон по умолчанию: контур и полупрозрачная
 * подложка делают меню живым, но не пёстрым — цвет всё равно один, цвет
 * текста.
 */
export type NavIconName =
  | 'home'
  | 'messages'
  | 'desk'
  | 'own'
  | 'sites'
  | 'fuel'
  | 'maintenance'
  | 'gps'
  | 'parts'
  | 'economics'
  | 'done'
  | 'fleet'
  | 'capacity'
  | 'drivers'
  | 'clients'
  | 'reports'
  | 'claims'
  | 'orders'
  | 'vehicles'
  | 'api'
  | 'onboarding'
  | 'billing'
  | 'accounting'
  | 'legal'
  | 'training'
  | 'operator'
  | 'outbox'
  | 'incidents'
  | 'menu'
  | 'bell'
  | 'user'
  | 'logout';

const ICONS: Record<NavIconName, Icon> = {
  home: House,
  messages: ChatCircleDots,
  desk: Kanban,
  own: Truck,
  /* Работа на объектах (самосвалы, грунт) — каска. */
  sites: HardHat,
  fuel: GasPump,
  maintenance: Wrench,
  gps: MapPin,
  parts: Toolbox,
  economics: ChartLineUp,
  done: CheckCircle,
  fleet: TruckTrailer,
  /* Догрузы: свободное место под ещё один груз. */
  capacity: Package,
  drivers: SteeringWheel,
  clients: Buildings,
  reports: FileText,
  claims: ShieldWarning,
  orders: ClipboardText,
  vehicles: Van,
  api: Code,
  onboarding: RocketLaunch,
  accounting: Notebook,
  billing: CreditCard,
  legal: Scales,
  training: GraduationCap,
  operator: GearSix,
  outbox: EnvelopeSimple,
  incidents: Siren,
  menu: List,
  bell: Bell,
  user: UserCircle,
  logout: SignOut,
};

export function NavIcon({
  name,
  className,
  weight = 'duotone',
}: {
  name: NavIconName;
  className?: string;
  /** Выбранный пункт можно показать заливкой. */
  weight?: IconWeight;
}) {
  const Glyph = ICONS[name];
  return <Glyph aria-hidden weight={weight} className={className ?? 'size-[18px] shrink-0'} />;
}
