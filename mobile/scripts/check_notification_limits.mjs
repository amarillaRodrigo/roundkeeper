// Cuenta las notificaciones locales que programa cada día V5 con el calendario
// compilado de notificationSchedule.ts. Requiere la API local encendida y haber
// compilado antes con `npm run test:timer` (genera .test-build/notificationSchedule.js).
//
// Uso (desde mobile/):
//   node scripts/check_notification_limits.mjs
//   ROUNDKEEPER_API_URL=http://localhost:8000 node scripts/check_notification_limits.mjs

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const API_BASE_URL = (process.env.ROUNDKEEPER_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
const MAX_NOTIFICATIONS = 64;
const MAX_TUESDAY_THURSDAY = 50;
const LIMITED_DAYS = new Set(["tuesday", "thursday"]);

let buildTimedNotificationSchedule;
try {
  ({ buildTimedNotificationSchedule } = require("../.test-build/notificationSchedule.js"));
} catch {
  console.error("Falta .test-build/notificationSchedule.js. Ejecuta primero `npm run test:timer`.");
  process.exit(1);
}

async function fetchJson(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`GET ${path} respondió ${response.status}`);
  }
  return response.json();
}

async function main() {
  const catalog = await fetchJson("/workouts/catalog");
  const failures = [];
  const rows = [];

  for (const summary of catalog) {
    if (summary.is_rest_day) continue;
    const day = await fetchJson(`/workouts/catalog/${summary.day_id}`);
    const linear = day.linear_session;
    if (!linear) continue;

    const alerts = buildTimedNotificationSchedule(linear.phases, 0);
    const count = (sound) => alerts.filter((alert) => alert.sound === sound).length;
    const uniqueTimes = new Set(alerts.map((alert) => alert.atMs)).size;
    const limit = LIMITED_DAYS.has(day.day_id) ? MAX_TUESDAY_THURSDAY : MAX_NOTIFICATIONS;

    rows.push({
      dayId: day.day_id,
      phases: linear.phases.length,
      alerts: alerts.length,
      bell: count("bell"),
      tenSeconds: count("ten_seconds"),
      system: count("default"),
      limit,
    });

    if (alerts.length > limit) {
      failures.push(`${day.day_id}: ${alerts.length} avisos superan el límite de ${limit}`);
    }
    if (uniqueTimes !== alerts.length) {
      failures.push(`${day.day_id}: hay avisos duplicados en el mismo instante`);
    }
  }

  console.log(`API: ${API_BASE_URL}`);
  console.log("Día        Fases  Avisos  Campana  10 s  Sistema  Límite");
  for (const row of rows) {
    console.log(
      `${row.dayId.padEnd(10)} ${String(row.phases).padStart(5)}  ${String(row.alerts).padStart(6)}  ${String(row.bell).padStart(7)}  ${String(row.tenSeconds).padStart(4)}  ${String(row.system).padStart(7)}  ${String(row.limit).padStart(6)}`,
    );
  }

  if (failures.length > 0) {
    console.error("\nFallos:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }
  console.log(`\nOK: todos los días quedan en su límite (máximo ${MAX_NOTIFICATIONS}; martes y jueves ${MAX_TUESDAY_THURSDAY}).`);
}

main().catch((error) => {
  console.error(`No se pudo comprobar el límite de notificaciones: ${error.message}`);
  console.error("Comprueba que la API local esté encendida (docker compose up -d).");
  process.exitCode = 1;
});
