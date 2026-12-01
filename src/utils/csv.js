// Ekspor CSV sederhana untuk keperluan laporan admin. Tanpa dependensi baru.
export function unduhCsv(baris, namaFile) {
  if (!Array.isArray(baris) || baris.length === 0) return false
  const kunci = Object.keys(baris[0])
  const sel = (nilai) => `"${String(nilai ?? '').replace(/"/g, '""')}"`
  const teks = [
    kunci.join(','),
    ...baris.map((barisData) => kunci.map((k) => sel(barisData[k])).join(',')),
  ].join('\n')
  const blob = new Blob(['\uFEFF' + teks], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement('a')
  tautan.href = url
  tautan.download = namaFile
  tautan.click()
  URL.revokeObjectURL(url)
  return true
}
