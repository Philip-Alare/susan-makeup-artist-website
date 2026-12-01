import { sql } from "@vercel/postgres"

export { sql }

let bookingPricingColumnsReady: Promise<void> | null = null

export async function ensureBookingPricingColumns() {
  if (!bookingPricingColumnsReady) {
    bookingPricingColumnsReady = (async () => {
      await sql`
        ALTER TABLE bookings
          ADD COLUMN IF NOT EXISTS package_price INTEGER,
          ADD COLUMN IF NOT EXISTS deposit_amount INTEGER,
          ADD COLUMN IF NOT EXISTS balance_due INTEGER;
      `
    })().catch((error) => {
      bookingPricingColumnsReady = null
      throw error
    })
  }

  await bookingPricingColumnsReady
}
