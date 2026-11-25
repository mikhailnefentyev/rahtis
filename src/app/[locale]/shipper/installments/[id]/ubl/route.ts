import { GET as carrierGet } from '../../../../carrier/installments/[id]/ubl/route';

/* Выгрузка Peppol сделки — тот же обработчик, что у перевозчика: доступ проверяется по сделке (25.11.2026). */
export async function GET(request: Request, context: { params: Promise<{ locale: string; id: string }> }) {
  return carrierGet(request, context);
}
