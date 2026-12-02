import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const DEMO = [
  { email: 'agus@estafet.demo', nama: 'Agus Pratama' },
  { email: 'nadia@estafet.demo', nama: 'Nadia Salsabila' },
  { email: 'bimo@estafet.demo', nama: 'Bimo Prasetyo' },
  { email: 'kirana@estafet.demo', nama: 'Kirana Ayu' },
  { email: 'daffa@estafet.demo', nama: 'Daffa Ramadhan' },
]

// Akun demo sengaja disembunyikan di produksi. Aktifkan hanya untuk sidang
// lewat VITE_TAMPIL_DEMO=true bila memang diperlukan.
const TAMPIL_DEMO =
  import.meta.env.DEV || import.meta.env.VITE_TAMPIL_DEMO === 'true'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5 shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.45 38.64 46.98 32.18 46.98 24.55z" />
      <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.75 24c0-1.6.27-3.15.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

export default function Masuk() {
  const {
    masuk,
    daftar,
    masukGoogle,
    infoVerifikasi,
    kirimUlangKonfirmasi,
    showToast,
  } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const tujuan = params.get('redirect') || '/'
  const [mode, setMode] = useState('masuk')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [googleSibuk, setGoogleSibuk] = useState(false)
  const [emailKonfirmasi, setEmailKonfirmasi] = useState('')
  const [lihatSandi, setLihatSandi] = useState(false)
  const [tawarkanKirimUlang, setTawarkanKirimUlang] = useState(false)
  const sandiRef = useRef(null)

  const daftarMode = mode === 'daftar'

  const gantiMode = () => {
    setMode((prev) => (prev === 'masuk' ? 'daftar' : 'masuk'))
    setPassword('')
    setLihatSandi(false)
    setTawarkanKirimUlang(false)
  }

  // Akun baru diarahkan ke pelengkapan profil kampus. Akun lama tetap
  // kembali ke halaman yang memicu login agar alur lama tidak berubah.
  const lanjutSetelahMasuk = async () => {
    const info = await infoVerifikasi()
    navigate(info && !info.profilLengkap ? '/profil/lengkapi' : tujuan, {
      replace: true,
    })
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const namaBersih = nama.trim()

    if (daftarMode && namaBersih.length < 2) {
      showToast('Nama minimal 2 karakter, ya.')
      return
    }
    if (password.length < 6) {
      showToast('Kata sandi minimal 6 karakter')
      return
    }

    setSibuk(true)
    try {
      if (daftarMode) {
        const hasil = await daftar({
          email: email.trim(),
          password,
          nama: namaBersih,
        })
        if (hasil === 'konfirmasi') {
          setEmailKonfirmasi(email.trim())
          setMode('masuk')
          setPassword('')
        } else if (hasil === 'sudah-terdaftar') {
          // Email sudah dipakai. Pindah ke mode masuk dengan email tetap
          // terisi supaya pengguna tidak perlu mengetik ulang.
          setMode('masuk')
          setPassword('')
          setLihatSandi(false)
          sandiRef.current?.focus()
        } else if (hasil) {
          await lanjutSetelahMasuk()
        }
      } else {
        const berhasil = await masuk(email.trim(), password)
        if (berhasil) {
          await lanjutSetelahMasuk()
        } else {
          // Gagal masuk bisa karena sandi salah, bisa juga karena email belum
          // dikonfirmasi. Tawarkan kirim ulang supaya pengguna tidak buntu.
          setTawarkanKirimUlang(true)
        }
      }
    } finally {
      setSibuk(false)
    }
  }

  const onGoogle = async () => {
    sessionStorage.setItem('estafet_redirect', tujuan)
    setGoogleSibuk(true)
    try {
      await masukGoogle()
    } finally {
      // Browser akan meninggalkan halaman ini bila pengalihan berhasil.
      setGoogleSibuk(false)
    }
  }

  if (emailKonfirmasi) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-forest px-5 py-10">
        <div className="w-full max-w-[440px] rounded-banner bg-surface p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-chip bg-lime text-forest">
            <Mail size={24} strokeWidth={2} />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-forest">Cek email kamu</h1>
          <p className="mt-2 text-body text-slate-600">
            Akun berhasil dibuat, tapi belum bisa dipakai sampai emailnya
            dikonfirmasi. Tautan konfirmasi dikirim ke:
          </p>
          <p className="mt-3 break-all rounded-chip bg-lime-tint px-3 py-2 text-body font-semibold text-forest">
            {emailKonfirmasi}
          </p>
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-body text-slate-600">
            <li>Buka kotak masuk email tersebut, tunggu sampai 1–2 menit.</li>
            <li>
              Cari pesan konfirmasi. Nama pengirimnya bisa muncul sebagai
              “Supabase Auth” atau “Estafet”.
            </li>
            <li>Klik tautan di dalamnya, lalu kembali ke sini dan masuk.</li>
          </ol>
          <p className="mt-3 text-caption text-slate-500">
            Belum muncul juga? Cek folder Spam/Promosi, atau tekan tombol kirim
            ulang di bawah. Jangan mendaftar berkali-kali dengan email yang sama
            — emailnya tidak akan dikirim ulang secara otomatis.
          </p>

          <button
            type="button"
            onClick={() => kirimUlangKonfirmasi(emailKonfirmasi)}
            className="btn-primary mt-6 w-full"
          >
            Kirim ulang email konfirmasi
          </button>
          <button
            type="button"
            onClick={() => {
              setEmailKonfirmasi('')
              setMode('masuk')
              setPassword('')
            }}
            className="tap-44 mt-2 w-full text-center text-body font-semibold text-forest underline underline-offset-2"
          >
            Sudah konfirmasi, lanjut masuk
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-forest px-5 py-10">
      <div className="w-full max-w-[440px] rounded-banner bg-surface p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-chip bg-lime text-xl font-bold text-forest">
            E
          </div>
          <div>
            <p className="text-body font-bold text-forest">Estafet</p>
            <p className="text-caption text-slate-500">Barang tidak dibuang, tapi diestafetkan.</p>
          </div>
        </div>

        <h1 className="mt-8 text-2xl font-bold text-forest">
          {daftarMode ? 'Buat akun Estafet' : 'Masuk ke akunmu'}
        </h1>
        <p className="mt-2 text-body text-slate-600">
          {daftarMode
            ? 'Daftar dengan email atau lanjut lebih cepat memakai akun Google.'
            : 'Percakapan dan pesanan tersimpan di server, jadi bisa dilanjutkan dari perangkat lain.'}
        </p>

        <button
          type="button"
          onClick={onGoogle}
          disabled={googleSibuk || sibuk}
          className="btn-secondary mt-6 flex w-full items-center justify-center gap-3 disabled:opacity-60"
        >
          <GoogleIcon />
          {googleSibuk ? 'Membuka Google…' : 'Lanjut dengan Google'}
        </button>

        <div className="my-5 flex items-center gap-3 text-caption text-slate-400">
          <span className="h-px flex-1 bg-border" />
          atau dengan email
          <span className="h-px flex-1 bg-border" />
        </div>

        {daftarMode && (
          <p className="mb-4 rounded-chip bg-lime-tint px-3 py-2 text-caption text-forest">
            Pernah masuk lewat Google dengan email yang sama? Pakai tombol
            “Lanjut dengan Google” di atas — akun Google tidak punya kata sandi,
            jadi tidak bisa didaftarkan ulang lewat email.
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {daftarMode && (
            <label className="block">
              <span className="mb-1.5 block text-caption font-semibold text-forest">Nama</span>
              <span className="flex items-center gap-2 rounded-chip border border-border bg-surface px-3">
                <UserRound size={18} className="shrink-0 text-slate-400" />
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama yang ingin ditampilkan"
                  className="h-12 w-full bg-transparent text-body text-forest outline-none"
                />
              </span>
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-caption font-semibold text-forest">Email</span>
            <span className="flex items-center gap-2 rounded-chip border border-border bg-surface px-3">
              <Mail size={18} className="shrink-0 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 w-full bg-transparent text-body text-forest outline-none"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-caption font-semibold text-forest">Kata sandi</span>
            <span className="flex items-center gap-2 rounded-chip border border-border bg-surface px-3">
              <LockKeyhole size={18} className="shrink-0 text-slate-400" />
              <input
                ref={sandiRef}
                type={lihatSandi ? 'text' : 'password'}
                required
                autoComplete={daftarMode ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full bg-transparent text-body text-forest outline-none"
              />
              <button
                type="button"
                onClick={() => setLihatSandi((prev) => !prev)}
                aria-label={lihatSandi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                aria-pressed={lihatSandi}
                className="tap-44 -mr-1 shrink-0 rounded-chip p-1 text-slate-400 hover:text-forest"
              >
                {lihatSandi ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {daftarMode && (
              <span className="mt-1.5 block text-caption text-slate-500">
                Minimal 6 karakter. Boleh huruf, angka, atau simbol.
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={sibuk || googleSibuk}
            className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-60"
          >
            {sibuk ? 'Memeriksa…' : daftarMode ? 'Buat akun' : 'Masuk'}
            {!sibuk && <ArrowRight size={18} strokeWidth={2} />}
          </button>
        </form>

        {!daftarMode && tawarkanKirimUlang && (
          <button
            type="button"
            onClick={() => kirimUlangKonfirmasi(email.trim())}
            disabled={sibuk}
            className="mt-3 w-full rounded-chip border border-border py-2.5 text-center text-caption font-semibold text-forest disabled:opacity-60"
          >
            Belum menerima email konfirmasi? Kirim ulang
          </button>
        )}

        <p className="mt-5 text-center text-caption text-slate-600">
          {daftarMode ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <button
            type="button"
            onClick={gantiMode}
            className="font-bold text-forest underline underline-offset-2"
          >
            {daftarMode ? 'Masuk' : 'Daftar'}
          </button>
        </p>

        {TAMPIL_DEMO && (
          <div className="mt-7 border-t border-border pt-5">
            <p className="text-caption font-semibold text-forest">Akun demo untuk sidang</p>
            <p className="mt-1 text-caption text-slate-500">Kata sandi semua: estafet123</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO.map((akun) => (
                <button
                  key={akun.email}
                  type="button"
                  onClick={() => {
                    setMode('masuk')
                    setEmail(akun.email)
                    setPassword('estafet123')
                  }}
                  className={`rounded-chip border px-3 py-1.5 text-caption font-semibold ${
                    email === akun.email
                      ? 'border-lime bg-lime-tint text-forest'
                      : 'border-border text-slate-600'
                  }`}
                >
                  {akun.nama.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-caption text-slate-400">
          Kunci yang dipakai aplikasi hanya publishable key, dibatasi aturan basis data.
        </p>
      </div>
    </main>
  )
}
