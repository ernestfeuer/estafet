// Aturan harga disarankan Estafet.
// harga_tengah = harga_baru x faktor_pemakaian x faktor_kondisi
// rentang = harga_tengah x 0,9 sampai harga_tengah x 1,1, dibulatkan ke Rp 5.000 terdekat.

export function getUsageFactor(lamaPakaiBulan) {
  const bulan = Number(lamaPakaiBulan) || 0
  if (bulan <= 6) return 0.7
  if (bulan <= 12) return 0.55
  if (bulan <= 24) return 0.45
  return 0.3
}

export function getConditionFactor(kondisi) {
  if (kondisi === 'Seperti baru') return 1.1
  if (kondisi === 'Bagus') return 1
  if (kondisi === 'Cukup') return 0.8
  return 0
}

function roundToFiveThousand(value) {
  return Math.round(value / 5000) * 5000
}

export function suggestPrice(hargaBaru, lamaPakaiBulan, kondisi) {
  const harga = Number(hargaBaru) || 0
  const faktorPemakaian = getUsageFactor(lamaPakaiBulan)
  const faktorKondisi = getConditionFactor(kondisi)

  if (!harga || !faktorKondisi) return null

  const hargaTengah = harga * faktorPemakaian * faktorKondisi
  const min = roundToFiveThousand(hargaTengah * 0.9)
  const max = roundToFiveThousand(hargaTengah * 1.1)

  return {
    middle: Math.round(hargaTengah),
    min,
    max,
  }
}
