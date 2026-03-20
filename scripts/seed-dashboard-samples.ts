/**
 * Offline demo data for dashboard charts (no OpenAI).
 *   npx tsx scripts/seed-dashboard-samples.ts
 *   npx tsx scripts/seed-dashboard-samples.ts --force
 */

import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

import { PrismaClient } from "@prisma/client";
import { seedDashboardSampleRecords } from "../lib/seed-dashboard-samples";

const prisma = new PrismaClient();
const force = process.argv.includes("--force");

seedDashboardSampleRecords(prisma, { force })
  .then((r) => {
    console.log("Created:", r.created, "Skipped:", r.skipped);
  })
  .catch(console.error)
  .finally(() => prisma.$disconnect());
