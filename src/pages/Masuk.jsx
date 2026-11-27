import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const DEMO = [
  { email: 'agus@estafet.demo', nama: 'Agus Pratama' },
  { email: 'nadia@estafet.demo', nama: 'Nadia Salsabila' },
  { email: 'bimo@estafet.demo', nama: 'Bimo Prasetyo' },
  { email: 'kirana@estafet.demo', nama: 'Kirana Ayu' },
  { email: 'daffa@estafet.demo', nama: 'Daffa Ramadhan' },
]

export default function Masuk() {
  const { masuk } = useApp()
  const [email, setEmail] = useState('agus@estafet.demo')
  const [password, setPassword] = useState('estafet123')
  const [sibuk, setSibuk] = useState(false)

  const onSubmit = async (event) => {
    event.preventDefault()
    setSibuk(true)
    await masuk(email.trim(), password)
    setSibuk(false)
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

        <h1 className="mt-8 text-2xl font-bold text-forest">Masuk ke akunmu</h1>
        <p className="mt-2 text-body text-slate-600">
          Percakapan dan pesanan tersimpan di server, jadi bisa dilanjutkan dari perangkat lain.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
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
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full bg-transparent text-body text-forest outline-none"
              />
            </span>
          </label>

          <button type="submit" disabled={sibuk} className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-60">
            {sibuk ? 'Memeriksa…' : 'Masuk'}
            {!sibuk && <ArrowRight size={18} strokeWidth={2} />}
          </button>
        </form>

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-caption font-semibold text-forest">Akun demo untuk sidang</p>
          <p className="mt-1 text-caption text-slate-500">Kata sandi semua: estafet123</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO.map((akun) => (
              <button
                key={akun.email}
                type="button"
                onClick={() => {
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

        <p className="mt-6 text-center text-caption text-slate-400">
          Kunci yang dipakai aplikasi hanya publishable key, dibatasi aturan basis data.
        </p>
      </div>
    </main>
  )
}
