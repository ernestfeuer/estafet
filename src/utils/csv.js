// Perlakukan masukan pengguna yang menyerupai rumus sebagai teks.
function sel(nilai) {
  let teks = typeof nilai === 'object' && nilai !== null ? JSON.stringify(nilai) : String(nilai ?? '')
  if (typeof nilai === 'string' && /^(?:\s*[=+\-@＝＋－＠]|[\t\r\n])/.test(teks)) teks = "'" + teks
  return '"' + teks.replace(/"/g, '""') + '"'
}

export function buatCsv(baris) {
  if (!baris?.length) return ''
  const kunci = Object.keys(baris[0])
  return [
    kunci.map(sel).join(','),
    ...baris.map((row) => kunci.map((k) => sel(row[k])).join(',')),
  ].join('\r\n')
}

export function unduhCsv(baris, namaFile) {
  const teks = buatCsv(baris)
  if (!teks) return false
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
