export const DEFAULT_CURRENCY = "GBP"

function fractionDigits(currency: string) {
  return currency === "NGN" ? 0 : 2
}

export function formatMajorMoney(amount: number, currency = DEFAULT_CURRENCY) {
  const code = currency || DEFAULT_CURRENCY
  const digits = fractionDigits(code)

  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: code,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(amount)
  } catch {
    return `${code} ${amount.toLocaleString("en-GB", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })}`
  }
}

export function formatMinorMoney(amountMinor: number, currency = DEFAULT_CURRENCY) {
  return formatMajorMoney(amountMinor / 100, currency)
}

export function majorToMinorUnits(amountMajor: number) {
  if (!Number.isFinite(amountMajor) || amountMajor < 0) {
    throw new Error("Invalid monetary amount")
  }

  return Math.round(amountMajor * 100)
}
