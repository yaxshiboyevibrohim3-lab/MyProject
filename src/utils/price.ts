export function calcDiscountedPrice(price: number, discountPercentage: number) {
  const discounted = price * (1 - discountPercentage / 100)
  return Math.round(discounted * 100) / 100
}

export function formatMoneyUsd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

