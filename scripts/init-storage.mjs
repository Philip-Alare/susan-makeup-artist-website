import { sql } from "@vercel/postgres";

async function main() {
  const conn = process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL;
  if (!conn) {
    throw new Error("POSTGRES_URL, POSTGRES_PRISMA_URL, or DATABASE_URL must be configured");
  }

  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      reference TEXT UNIQUE NOT NULL,
      package_id TEXT NOT NULL,
      package_name TEXT NOT NULL,
      currency TEXT NOT NULL,
      amount_paid INTEGER NOT NULL,
      package_price INTEGER,
      deposit_amount INTEGER,
      balance_due INTEGER,
      pay_type TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      time_window TEXT NOT NULL,
      country TEXT NOT NULL,
      city TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT NOT NULL,
      instagram_handle TEXT,
      notes TEXT,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await sql`
    ALTER TABLE bookings
      ADD COLUMN IF NOT EXISTS package_price INTEGER,
      ADD COLUMN IF NOT EXISTS deposit_amount INTEGER,
      ADD COLUMN IF NOT EXISTS balance_due INTEGER;
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings(status, created_at);`;

  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      section TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  console.log("Neon storage initialized: bookings + site_content tables are ready.");
}

main().catch((error) => {
  console.error("Storage init failed:", error);
  process.exitCode = 1;
});
