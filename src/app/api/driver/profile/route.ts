import type { CertificateRow } from '@/components/domain/DriverCertificates';
import { getDriver } from '@/lib/driverApp/session';
import { createClient } from '@/lib/supabase/server';

export type DriverProfileData = {
  certificates: CertificateRow[];
};

/**
 * Вкладка «Профиль» для приложения (07.12.2026): сроки удостоверений
 * водителя. Имя, машина и телефон — в /api/driver/me.
 */
export async function GET() {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('driver_certificates')
    .select('id, type, issued_at, expires_at')
    .eq('driver_id', driver.id)
    .order('expires_at');
  if (error) return Response.json({ error: 'failed' }, { status: 500 });

  return Response.json({ certificates: data ?? [] }, { headers: { 'Cache-Control': 'private, no-store' } });
}