import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ReceiptText, ShieldCheck, Wallet } from 'lucide-react'
import Page from '../components/Page.jsx'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function Admin() {
  const { currentUser, adminKomisi } = useApp()
  const [data, setData] = useState(null)
  const [memuat, setMuat] = useState(true)

  const boleh = currentUser?.peran === 'admin'

  useEffect(() => {
    let aktif = true
    if (!boleh) {
      setMuat(false)
      return
    }
    ;(async () => {
      const hasil = await adminKomisi()
      if (aktif) {
        setData(hasil)
        setMuat(false)
      }
    })()
    return () => {
      aktif = false
    }
  }, [boleh, adminKomisi])

  if (!boleh) {
    return (
      <Page width="medium">
        <div className="card p-5 text-center">
          <ShieldCheck size={28} strokeWidth={2} className="mx-auto text-forest" />
          <h1 className="mt-2 text-title text-forest">Halaman admin</h1>
          <p className="mt-1 text-body text-text-muted">
            Halaman ini hanya bisa dibuka oleh pengelola Estafet.
          </p>
          <Link to="/" className="btn-primary mt-4 inline-flex">
            Kembali ke beranda
          </Link>
        </div>
      </Page>
    )
  }

  const baris = data?.baris || []

  return (
    <Page width="medium">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali
      </button>

      <h1 className="text-title text-forest">Komisi Estafet</h1>
      <p className="mt-1 text-body text-text-muted">
        Catatan komisi simulasi dari transaksi yang sudah selesai dan dibayar.
      </p>

      <div className="mt-4 rounded-photo bg-warning-bg px-3 py-2 text-caption font-semibold text-warning">
        Simulasi — komisi ini tidak benar-benar diterima dan tidak masuk rekening.
      </div>

      {memuat ? (
        <p className="mt-4 text-body text-text-muted">Memuat catatan komisi…</p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="card p-4">
              <Wallet size={20} strokeWidth={2} className="text-forest" />
              <p className="mt-2 text-price text-forest">{formatPrice(data?.total || 0)}</p>
              <p className="text-caption text-text-muted">Total komisi tercatat</p>
            </div>
            <div className="card p-4">
              <ReceiptText size={20} strokeWidth={2} className="text-forest" />
              <p className="mt-2 text-price text-forest">{data?.jumlah || 0}</p>
              <p className="text-caption text-text-muted">Transaksi berkomisi</p>
            </div>
          </div>

          <section className="mt-5">
            <h2 className="text-section text-forest">Rincian</h2>
            {baris.length === 0 ? (
              <p className="card mt-2 p-4 text-body text-text-muted">
                Belum ada komisi yang tercatat.
              </p>
            ) : (
              <div className="mt-2 overflow-hidden rounded-card border border-border bg-white">
                <table className="w-full text-left text-caption">
                  <thead className="bg-lime-tint text-forest">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Barang</th>
                      <th className="px-3 py-2 font-semibold">Penjual</th>
                      <th className="px-3 py-2 text-right font-semibold">Komisi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {baris.map((row) => (
                      <tr key={row.id} className="border-t border-border">
                        <td className="px-3 py-2 text-forest">
                          {row.barang}
                          <span className="block text-text-muted">
                            {formatPrice(row.harga)} · {row.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-text-muted">{row.penjual}</td>
                        <td className="px-3 py-2 text-right font-semibold text-forest">
                          {formatPrice(row.komisi)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </Page>
  )
}
