/**
 * Crea el restaurante público de demo (idempotente).
 * Uso: npx tsx src/scripts/ensure-demo-tenant.ts
 */
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { OnboardingService } from '../modules/onboarding/onboarding.service.js';
import { Tenant } from '../modules/tenant/tenant.model.js';

const SLUG = 'bistro-demo';

async function main(): Promise<void> {
  await connectDatabase();

  const existing = await Tenant.findOne({ slug: SLUG, deletedAt: null });
  if (existing) {
    console.log(`[Demo] Ya existe: ${existing.name} (${SLUG})`);
    await disconnectDatabase();
    return;
  }

  const result = await OnboardingService.register({
    restaurantName: 'Bistró Demo',
    slug: SLUG,
    primaryColor: '#1A1A2E',
    accentColor: '#E8C468',
    defaultLanguage: 'es',
    currency: 'ARS',
    plan: 'starter',
    adminName: 'Demo',
    adminEmail: 'demo@bistro-demo.app',
    adminPassword: 'demo1234',
    includeStarterMenu: true,
    tableCount: 4,
  });

  console.log(`[Demo] Creado: ${result.tenant.slug}`);
  console.log('  Login: demo@bistro-demo.app / demo1234');
  console.log(`  Menú: ${result.urls.clientMenu}`);
  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error('[Demo] Error:', err);
  try {
    await disconnectDatabase();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
