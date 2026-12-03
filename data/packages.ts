import { DEFAULT_CURRENCY, formatMajorMoney } from "../lib/money"

export type Currency = string
export type Availability = "UK" | "NG" | "BOTH"

export type PackageData = {
  id: string
  name: string
  description: string
  currency: Currency
  price: number // major units (e.g., 350.99 or 36.75)
  deposit: number // major units
  displayPrice: string
  displayDeposit: string
  includes: string[]
  durationEstimate: string
  availability: Availability
}

const KNOWN_CURRENCIES = ["GBP", "USD", "EUR", "NGN", "CAD", "AUD"]

const LEGACY_PACKAGE_PRICING: Record<string, { currency: string; price: number; deposit: number }> = {
  "bridal-package": { currency: "GBP", price: 350.99, deposit: 120 },
  "birthday-glam": { currency: "NGN", price: 65000, deposit: 15000 },
  "exclusive-birthday-shoot": { currency: "NGN", price: 60000, deposit: 15000 },
}

export const packages: PackageData[] = [
  {
    id: "destination-bridal-package",
    name: "Destination Bridal Package",
    description: "A luxury destination wedding beauty experience with personalised bridal preparation and wedding-day support.",
    currency: "GBP",
    price: 1150,
    deposit: 575,
    displayPrice: "£1,150",
    displayDeposit: "£575",
    includes: [
      "Personalised bridal consultation",
      "Luxury skin preparation",
      "Signature luxury bridal glam",
      "Reception glam transformation",
    ],
    durationEstimate: "2 days",
    availability: "BOTH",
  },
  {
    id: "bridal-package",
    name: "Bridal Bronze Package",
    description: "A refined bridal beauty experience with personalised preparation and flawless, long-lasting wedding-day glam.",
    currency: "GBP",
    price: 500,
    deposit: 250,
    displayPrice: "£500",
    displayDeposit: "£250",
    includes: [
      "Personalised bridal consultation",
      "Professional skin preparation",
      "Signature luxury bridal makeup",
      "Premium luxury lashes",
    ],
    durationEstimate: "4 hours",
    availability: "BOTH",
  },
  {
    id: "birthday-glam",
    name: "Bridal Gold Package",
    description: "A premium bridal beauty experience with flexible transformations and dedicated support throughout your celebration.",
    currency: "GBP",
    price: 750,
    deposit: 375,
    displayPrice: "£750",
    displayDeposit: "£375",
    includes: [
      "Personalised bridal beauty consultation",
      "Luxury skin preparation",
      "Up to three bridal looks on the same day",
      "Dedicated on-site touch-ups",
    ],
    durationEstimate: "5 hours",
    availability: "BOTH",
  },
  {
    id: "exclusive-birthday-shoot",
    name: "Bridal Diamond Package",
    description: "The ultimate luxury bridal experience with dedicated wedding-day support and a reception glam transformation.",
    currency: "GBP",
    price: 850,
    deposit: 425,
    displayPrice: "£850",
    displayDeposit: "£425",
    includes: [
      "Personalised bridal consultation",
      "Signature luxury bridal makeup",
      "Dedicated bridal-day support",
      "Reception glam transformation",
    ],
    durationEstimate: "8 hours",
    availability: "BOTH",
  },
]

export function formatPrice(pkg: PackageData) {
  return formatMajorMoney(pkg.price, pkg.currency)
}

export function formatDeposit(pkg: PackageData) {
  return formatMajorMoney(pkg.deposit, pkg.currency)
}

const SYMBOL_TO_CODE: Record<string, string> = { "₦": "NGN", "£": "GBP", "$": "USD", "€": "EUR" }

function parseMoney(raw: any): { code?: string; amount: number } {
  if (typeof raw === "number") return { amount: raw }
  const s = String(raw || "")
  const m = s.match(/^([A-Z]{3}|[^\w\s])?\s*([\d,]+(?:\.\d+)?)$/)
  const code = m?.[1]?.length === 3 ? m[1] : (m?.[1] ? SYMBOL_TO_CODE[m[1]] : undefined)
  const amount = m?.[2] ? Number(String(m[2]).replace(/,/g, "")) : Number(s.replace(/[^0-9.]/g, "")) || 0
  return { code, amount }
}

function normalizeCurrency(raw: any, fallback?: string): string {
  const c = typeof raw === "string" ? raw : ""
  if (KNOWN_CURRENCIES.includes(c)) return c
  if (SYMBOL_TO_CODE[c]) {
    const cc = SYMBOL_TO_CODE[c]
    if (KNOWN_CURRENCIES.includes(cc)) return cc
  }
  if (fallback && KNOWN_CURRENCIES.includes(fallback)) return fallback
  return DEFAULT_CURRENCY
}

function packageForContentItem(item: any) {
  const id = typeof item?.id === "string" ? item.id.trim() : ""
  const direct = packages.find((pkg) => pkg.id === id)
  if (direct) return direct

  const name = String(item?.name || "").toLowerCase()
  if (name.includes("destination") && name.includes("bridal")) return packages[0]
  if (name.includes("bronze")) return packages.find((pkg) => pkg.id === "bridal-package")
  if (name.includes("gold")) return packages.find((pkg) => pkg.id === "birthday-glam")
  if (name.includes("diamond")) return packages.find((pkg) => pkg.id === "exclusive-birthday-shoot")
  return packages.find((pkg) => pkg.name.toLowerCase() === name.trim())
}

export function cleanPackageDescription(raw: any, maxLength = 360) {
  const cleaned = String(raw || "")
    .replace(/#{1,6}\s*/g, " ")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/(^|\s)[-*]\s+/g, " ")
    .replace(/-{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (cleaned.length <= maxLength) return cleaned
  const candidate = cleaned.slice(0, maxLength)
  const sentenceEnd = candidate.lastIndexOf(". ")
  const cutAt = sentenceEnd >= Math.floor(maxLength * 0.55) ? sentenceEnd + 1 : maxLength
  return `${candidate.slice(0, cutAt).trim()}…`
}

export function normalizePackage(p: any, idx: number, defaults: PackageData[] = packages): PackageData {
  const priceInfo = parseMoney(p?.price)
  const depInfo = parseMoney(p?.deposit)
  const currency = normalizeCurrency(priceInfo.code || depInfo.code || p?.currency)
  const defaultPkg = defaults.find((dp) => dp.id === p?.id || dp.name === p?.name) || packageForContentItem(p)
  const id = typeof p?.id === "string" && p?.id ? p.id : (defaultPkg ? defaultPkg.id : `${String(p?.name || "Package").toLowerCase().replace(/\s+/g, "-")}-${idx}`)
  const value = typeof p?.price === "number" ? p.price : priceInfo.amount
  const depositVal = typeof p?.deposit === "number" ? p.deposit : depInfo.amount
  const includes = Array.isArray(p?.includes)
    ? p.includes
    : Array.isArray(p?.features)
    ? p.features
    : Array.isArray(p?.deliverables)
    ? p.deliverables
    : []
  const pkg: PackageData = {
    id,
    name: p?.name || `Package ${idx + 1}`,
    description: cleanPackageDescription(p?.description || p?.note || p?.originalPrice || ""),
    currency,
    price: value,
    deposit: depositVal,
    displayPrice: formatPrice({ id, name: "", description: "", currency, price: value, deposit: depositVal, displayPrice: "", displayDeposit: "", includes: [], durationEstimate: "", availability: "BOTH" }),
    displayDeposit: formatDeposit({ id, name: "", description: "", currency, price: value, deposit: depositVal, displayPrice: "", displayDeposit: "", includes: [], durationEstimate: "", availability: "BOTH" }),
    includes,
    durationEstimate: p?.durationEstimate || "",
    availability: (p?.availability as Availability) || "BOTH",
  }
  return pkg
}

export function migrateLegacyPackagePricingContent(content: any) {
  if (!Array.isArray(content?.packages)) return content

  return {
    ...content,
    packages: content.packages.map((item: any) => {
      const current = packageForContentItem(item)
      const legacy = current ? LEGACY_PACKAGE_PRICING[current.id] : undefined
      if (!current) return item

      const priceInfo = parseMoney(item?.price)
      const depositInfo = parseMoney(item?.deposit)
      const price = priceInfo.amount
      const deposit = depositInfo.amount
      const storedCurrency = normalizeCurrency(item?.currency)
      const explicitCurrency = priceInfo.code || depositInfo.code
      const isLegacyPricing =
        !!legacy && storedCurrency === legacy.currency && price === legacy.price && deposit === legacy.deposit

      if (isLegacyPricing) {
        return {
          ...item,
          id: current.id,
          currency: current.currency,
          price: current.price,
          deposit: current.deposit,
        }
      }

      if (explicitCurrency !== "GBP" && storedCurrency !== "GBP") return item

      return {
        ...item,
        id: current.id,
        currency: "GBP",
        price,
        deposit,
      }
    }),
  }
}

export function normalizePackagePricingForSave(content: any) {
  if (!Array.isArray(content?.packages)) return content
  const migrated = migrateLegacyPackagePricingContent(content)

  return {
    ...migrated,
    packages: migrated.packages.map((item: any, index: number) => {
      const priceInfo = parseMoney(item?.price)
      const depositInfo = parseMoney(item?.deposit)
      const currency = normalizeCurrency(priceInfo.code || depositInfo.code || item?.currency || "GBP")
      if (currency !== "GBP") {
        throw new Error(`Package ${index + 1} must use GBP (£). Convert the amount before saving.`)
      }
      if (!Number.isFinite(priceInfo.amount) || priceInfo.amount < 0) {
        throw new Error(`Package ${index + 1} has an invalid price.`)
      }
      if (!Number.isFinite(depositInfo.amount) || depositInfo.amount < 0) {
        throw new Error(`Package ${index + 1} has an invalid deposit.`)
      }
      if (depositInfo.amount > priceInfo.amount) {
        throw new Error(`Package ${index + 1} deposit cannot exceed its price.`)
      }

      return {
        ...item,
        id: packageForContentItem(item)?.id || item?.id,
        currency: "GBP",
        price: priceInfo.amount,
        deposit: depositInfo.amount,
      }
    }),
  }
}
