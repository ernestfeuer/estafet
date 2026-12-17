// Hanya terima rute aplikasi. Periksa juga hasil normalisasi URL.
export function tujuanMasuk(nilai) {
  if (!nilai?.startsWith('/')) return '/'
  try {
    const url = new URL(nilai, window.location.origin)
    if (url.origin !== window.location.origin || url.pathname.startsWith('//') ||
        url.pathname === '/auth/callback' || url.pathname === '/masuk') return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}
