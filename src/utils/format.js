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

// Waktu transaksi bisa berupa teks siap pakai ("Kemarin") dari data dummy
// atau angka milidetik dari transaksi baru. Keduanya harus tampil wajar.
export function formatWaktu(value) {
  if (typeof value === 'string') return value
  const ms = Number(value)
  if (!ms) return ''

  const menit = Math.floor((Date.now() - ms) / 60000)
  if (menit < 1) return 'Baru saja'
  if (menit < 60) return `${menit} menit lalu`

  const jam = Math.floor(menit / 60)
  if (jam < 24) return `${jam} jam lalu`

  const hari = Math.floor(jam / 24)
  if (hari === 1) return 'Kemarin'
  if (hari < 30) return `${hari} hari lalu`

  return new Date(ms).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  })
}
