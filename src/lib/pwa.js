// Penangkap event pemasangan PWA.
//
// Chrome/Edge/Android mengirim `beforeinstallprompt` sekali, dan biasanya
// SEBELUM React selesai dipasang. Kalau pendengar baru dipasang di dalam
// komponen, eventnya sudah lewat dan tombol instal tidak pernah bisa memicu
// dialog bawaan browser. Karena itu penangkap dipasang paling awal di
// main.jsx, lalu hasilnya disimpan di window dan dibagikan lewat event
// kustom ke komponen.

const KUNCI_SIMPAN = 'estafet_instal_disembunyikan'
const EVENT_TERSEDIA = 'estafet:install-tersedia'
const EVENT_TERPASANG = 'estafet:install-terpasang'

export function pasangPenangkapInstal() {
  if (typeof window === 'undefined') return

  window.addEventListener('beforeinstallprompt', (event) => {
    // Cegah banner bawaan Chrome supaya tombol kita yang dipakai.
    event.preventDefault()
    window.__estafetPromptInstal = event
    window.dispatchEvent(new Event(EVENT_TERSEDIA))
  })

  window.addEventListener('appinstalled', () => {
    window.__estafetPromptInstal = null
    window.dispatchEvent(new Event(EVENT_TERPASANG))
  })
}

export function ambilPromptInstal() {
  return typeof window === 'undefined' ? null : window.__estafetPromptInstal || null
}

// Sudah dibuka sebagai aplikasi terpasang (bukan tab browser)?
export function sudahTerpasang() {
  if (typeof window === 'undefined') return false
  const modeAplikasi = window.matchMedia?.('(display-mode: standalone)').matches
  // iOS memakai properti non-standar ini, bukan display-mode.
  return Boolean(modeAplikasi || window.navigator.standalone === true)
}

export function perangkatIOS() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  const ipadBaru = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return /iPad|iPhone|iPod/i.test(ua) || ipadBaru
}

export function browserSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  // Chrome, Firefox, dan Edge di iOS memakai WebKit tetapi punya penanda
  // sendiri; pemasangan PWA di iOS hanya bisa dari Safari.
  return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Android/i.test(ua)
}

export function pernahDisembunyikan() {
  try {
    return localStorage.getItem(KUNCI_SIMPAN) === '1'
  } catch {
    return false
  }
}

export function sembunyikanPermanen() {
  try {
    localStorage.setItem(KUNCI_SIMPAN, '1')
  } catch {
    // localStorage bisa diblokir; kartu tetap bisa ditutup untuk sesi ini.
  }
}

export { EVENT_TERSEDIA, EVENT_TERPASANG }
