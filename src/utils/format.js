export function formatPrice(value) {
  const number = Number(value) || 0
  return 'Rp ' + number.toLocaleString('id-ID')
}

export function formatPriceCompact(value) {
  const number = Number(value) || 0
  if (number >= 1000000) return 'Rp ' + number.toLocaleString('id-ID')
  return 'Rp ' + number.toLocaleString('id-ID')
}

export function formatDistance(meter) {
  const m = Number(meter) || 0
  if (m < 1000) return m + ' m'
  return (m / 1000).toFixed(1).replace('.', ',') + ' km'
}

export function formatRating(value) {
  return Number(value || 0).toFixed(1).replace('.', ',')
}
