'use client';

import { RoleSwitch } from '@/components/layout/RoleSwitch';
import { NavIcon } from '@/components/layout/NavIcon';

/*
 * Витрина переключателя роли (25.11.2026): строка кабинета компании с двумя
 * ролями — выбран перевозчик, выбран заказчик и узкий экран. Только для
 * разработки: кнопки формы здесь ничего не переключают.
 */
const labels = { CARRIER: 'Kuljetusliike', SHIPPER: 'Tilaaja' } as const;

function Bar({ current, width }: { current: 'CARRIER' | 'SHIPPER'; width?: number }) {
  return (
    <div className="cab-top rounded-card border border-line" style={{ position: 'static', maxWidth: width }}>
      <span className="text-[13px] font-semibold">Lavrenta Oy</span>
      <div className="ml-auto flex items-center gap-2">
        <RoleSwitch locale="fi" roles={['SHIPPER', 'CARRIER']} current={current} labels={labels} title="Valitse rooli" />
        <span className="cab-icon-btn">
          <NavIcon name="bell" className="size-[18px]" />
        </span>
        <span className="cab-icon-btn">
          <NavIcon name="user" className="size-[18px]" />
        </span>
      </div>
    </div>
  );
}

export function DualRoleShowcase() {
  return (
    <div className="flex flex-col gap-4" id="dual-role">
      <Bar current="CARRIER" />
      <Bar current="SHIPPER" />
      <Bar current="CARRIER" width={390} />
    </div>
  );
}
