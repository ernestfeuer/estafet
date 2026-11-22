// Aturan harga disarankan Estafet.
// harga_tengah = harga_baru x faktor_pemakaian x faktor_kondisi
// rentang = harga_tengah x 0,9 sampai harga_tengah x 1,1, dibulatkan ke Rp 5.000 terdekat.
//
// Khusus buku: hasil kuesioner 29 responden menunjukkan 21 dari 27 pembeli
// menganggap wajar di bawah Rp 90.000 untuk buku Rp 150.000 yang dipakai
// satu semester. Rumus umum memberi Rp 95.000-115.000, jadi buku dikalikan
// faktor koreksi 0,72. Kipas angin tidak diubah karena 23/29 menilai
// saran Rp 125.000-150.000 sudah wajar.

const BOOK_CORRECTION = 0.72

// Di bawah angka ini pembeli mulai curiga barang bermasalah
// (14/29 curiga di bawah Rp 50.000; 9/29 curiga Rp 50.000-74.999).
export const TOO_CHEAP_THRESHOLD = 75000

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

export function isTooCheap(harga) {
  const nilai = Number(harga) || 0
  return nilai > 0 && nilai < TOO_CHEAP_THRESHOLD
}

export function suggestPrice(hargaBaru, lamaPakaiBulan, kondisi, kategori) {
  const harga = Number(hargaBaru) || 0
  const faktorPemakaian = getUsageFactor(lamaPakaiBulan)
  const faktorKondisi = getConditionFactor(kondisi)

  if (!harga || !faktorKondisi) return null

  let hargaTengah = harga * faktorPemakaian * faktorKondisi
  if (kategori === 'Buku') hargaTengah *= BOOK_CORRECTION

  const min = roundToFiveThousand(hargaTengah * 0.9)
  const max = roundToFiveThousand(hargaTengah * 1.1)

  return {
    middle: Math.round(hargaTengah),
    min,
    max,
    // Harga lebih rendah agar cepat laku, masih di atas ambang curiga.
    fastSale: Math.max(5000, roundToFiveThousand(hargaTengah * 0.85)),
  }
}
