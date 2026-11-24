import { cn } from '@/lib/cn';
import { CAB_COLORS, type CabColor } from '@/lib/fleet/cabColors';
import { TruckPhoto } from './TruckPhoto';

/* Светлые образцы: галочку на них рисуем тёмной, на остальных — белой. */
const LIGHT = new Set<CabColor>(['PEARL', 'SILVER', 'YELLOW']);

/**
 * Выбор цвета кабины (24.11.2026): ряд круглых образцов и маленькое фото
 * машины с этим цветом.
 *
 * Образцы — обычные радиокнопки с одним именем: стрелки переключают цвет,
 * Tab входит в группу и выходит из неё, имя цвета читается из подписи.
 * Сама кнопка спрятана, рамка фокуса и выбор нарисованы на круге.
 * Перламутр уходит в форму как PEARL, сервер пишет его в базу как NULL.
 *
 * Без своих хуков: состояние держит форма (VehicleForm) или витрина.
 */
export function CabColorPicker({
  name = 'cab_color',
  value,
  onChange,
  label,
  hint,
  names,
  make,
  vehicleClass,
  plate,
  country,
  className,
}: {
  name?: string;
  value: CabColor;
  onChange: (value: CabColor) => void;
  label: string;
  hint?: string;
  /** Названия цветов на языке интерфейса (t.vehicle.cabColors). */
  names: Record<CabColor, string>;
  make: string | null | undefined;
  vehicleClass: string | null | undefined;
  plate: string | null | undefined;
  country?: string | null;
  className?: string;
}) {
  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <legend className="label-micro mb-1.5">{label}</legend>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <TruckPhoto
          make={make}
          vehicleClass={vehicleClass}
          plate={plate}
          country={country}
          color={value}
          sizes="200px"
          className="max-w-[220px] shadow-[var(--shadow-card)] sm:w-[180px] sm:shrink-0"
        />
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap gap-1">
            {CAB_COLORS.map((c) => (
              <label key={c.id} title={names[c.id]} className="relative grid size-10 cursor-pointer place-items-center">
                <input
                  type="radio"
                  name={name}
                  value={c.id}
                  checked={value === c.id}
                  onChange={() => onChange(c.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  style={{ backgroundColor: c.hex }}
                  className={cn(
                    'grid size-8 place-items-center rounded-full border border-[rgb(12_22_38/0.18)]',
                    'shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),inset_0_-2px_3px_rgb(12_22_38/0.18),0_3px_8px_-3px_rgb(12_40_70/0.45)]',
                    'transition-transform duration-150 motion-reduce:transition-none peer-hover:scale-105',
                    'peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-surface',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[5px] peer-focus-visible:outline-accent peer-focus-visible:outline-solid',
                    'peer-checked:[&>svg]:opacity-100',
                  )}
                >
                  <svg
                    viewBox="0 0 16 16"
                    className={cn('size-3.5 opacity-0', LIGHT.has(c.id) ? 'text-ink' : 'text-white')}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                </span>
                <span className="sr-only">{names[c.id]}</span>
              </label>
            ))}
          </div>
          <p className="text-[13px] font-medium text-ink-muted">{names[value]}</p>
          {hint && <p className="text-xs text-ink-faint">{hint}</p>}
        </div>
      </div>
    </fieldset>
  );
}
