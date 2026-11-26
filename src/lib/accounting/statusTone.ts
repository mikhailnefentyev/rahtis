import type { StatusTone } from '@/components/ui/tone';
import type { IntegrationStatus } from './programs';

/** Цвет статуса заявки на интеграцию — одинаковый у компании и у оператора. */
export const INTEGRATION_STATUS_TONE: Record<IntegrationStatus, StatusTone> = {
  NEW: 'warn',
  IN_PROGRESS: 'live',
  DONE: 'ok',
  DECLINED: 'neutral',
};
