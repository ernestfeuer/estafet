import { useEffect, useRef, useState } from 'react'
import { Flag, Send } from 'lucide-react'
import Sheet from './Sheet.jsx'
import SmartImage from './SmartImage.jsx'
import { useApp } from '../context/AppContext.jsx'

// Chat internal Estafet. Tidak memakai WhatsApp atau aplikasi pihak ketiga.
// Untuk prototipe, pesan disimpan di state; nanti tinggal diganti adapter backend.
export default function ChatSheet({ open, thread, onClose }) {
  const { messages, sendMessage, markThreadRead, getUser, getItem, currentUser, laporkan, showToast } = useApp()
  const [teks, setTeks] = useState('')
  const [laporkanOpen, setLaporkanOpen] = useState(false)
  const [alasanLaporan, setAlasanLaporan] = useState('')
  const bottomRef = useRef(null)

  const seller = thread ? getUser(thread.sellerId) : null
  const item = thread ? getItem(thread.itemId) : null
  const isiThread = thread
    ? messages.filter((m) => m.threadId === thread.id)
    : []

  useEffect(() => {
    if (open && thread) markThreadRead(thread.id)
  }, [open, thread, markThreadRead])

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [open, isiThread.length])

  if (!thread || !seller) return null

  const kirim = async (event) => {
    event.preventDefault()
    const terkirim = await sendMessage(thread.id, teks)
    if (terkirim) setTeks('')
  }

  const kirimLaporan = async () => {
    if (alasanLaporan.trim().length < 10) {
      showToast('Jelaskan alasan laporan minimal 10 karakter.')
      return
    }
    const hasil = await laporkan({ itemId: thread.itemId, alasan: alasanLaporan.trim() })
    if (hasil) {
      setAlasanLaporan('')
      setLaporkanOpen(false)
    }
  }

  return (
    <Sheet open={open} title={`Chat dengan ${seller.nama}`} onClose={onClose}>
      <div className="flex items-center gap-2 rounded-photo bg-lime-tint px-3 py-2">
        <SmartImage
          src={seller.fotoUrl}
          avatar={seller.avatar}
          alt={seller.nama}
          className="h-8 w-8 rounded-chip"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-caption font-semibold text-forest">
            {seller.nama}
          </p>
          <p className="truncate text-caption text-text-muted">
            {item ? item.nama : 'Barang'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLaporkanOpen((prev) => !prev)}
          aria-label="Laporkan percakapan"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-chip text-danger"
        >
          <Flag size={17} strokeWidth={2} />
        </button>
      </div>

      {laporkanOpen && (
        <div className="mt-2 rounded-photo border border-border p-3">
          <label htmlFor="alasan-chat" className="text-caption font-semibold text-forest">
            Laporkan percakapan ini
          </label>
          <textarea
            id="alasan-chat"
            className="field mt-1"
            rows={3}
            value={alasanLaporan}
            onChange={(e) => setAlasanLaporan(e.target.value)}
            placeholder="Jelaskan masalahnya, misalnya penjual meminta pembayaran di luar aplikasi"
          />
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={kirimLaporan} className="btn-primary flex-1">
              Kirim laporan
            </button>
            <button
              type="button"
              onClick={() => setLaporkanOpen(false)}
              className="btn-secondary flex-1"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 space-y-2">
        {isiThread.length === 0 && (
          <p className="rounded-photo bg-cream px-3 py-3 text-caption text-text-muted">
            Belum ada pesan. Tanya dulu soal kondisi, kelengkapan, atau waktu
            serah-terima. Menanyakan barang tidak mengunci stoknya.
          </p>
        )}

        {isiThread.map((message) => {
          const milikku = message.senderId === currentUser.id
          return (
            <div
              key={message.id}
              className={`flex ${milikku ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-photo px-3 py-2 ${
                  milikku
                    ? 'bg-lime text-forest'
                    : 'border border-border bg-surface text-forest'
                }`}
              >
                <p className="text-body">{message.teks}</p>
                <p className="mt-1 text-right text-caption text-text-muted">
                  {message.waktu}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={kirim} className="mt-3 flex items-end gap-2">
        <input
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          placeholder="Tulis pesan…"
          aria-label="Tulis pesan"
          className="field flex-1"
        />
        <button
          type="submit"
          aria-label="Kirim pesan"
          disabled={!teks.trim()}
          className="btn-primary h-[52px] w-[52px] shrink-0 px-0 disabled:opacity-40"
        >
          <Send size={20} strokeWidth={2} />
        </button>
      </form>
      <p className="mt-2 text-caption text-text-muted">
        Pesan hanya bisa dibaca kamu dan penjual. Jangan bagikan data pribadi
        seperti nomor rekening di chat.
      </p>
    </Sheet>
  )
}
