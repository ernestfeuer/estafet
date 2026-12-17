import { useEffect, useRef, useState } from 'react'
import { Check, CheckCheck, Flag, Send } from 'lucide-react'
import Sheet from './Sheet.jsx'
import ProductImage from './ProductImage.jsx'
import { formatPrice } from '../utils/format.js'
import { namaSumber, repo } from '../lib/repo/index.js'
import { useApp } from '../context/AppContext.jsx'

export default function ChatSheet({ open, thread, onClose }) {
  if (!open || !thread) return null
  return <Conversation key={thread.id} thread={thread} onClose={onClose} />
}

function Conversation({ thread, onClose }) {
  const { messages, sendMessage, markThreadRead, getUser, getItem, currentUser, laporkan, showToast } = useApp()
  const [teks, setTeks] = useState('')
  const [laporkanOpen, setLaporkanOpen] = useState(false)
  const [alasanLaporan, setAlasanLaporan] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const input = useRef(null)
  const buyer = thread.buyerId === currentUser.id
  const other = getUser(buyer ? thread.sellerId : thread.buyerId)
  const item = getItem(thread.itemId)
  const [history, setHistory] = useState([])
  const [offset, setOffset] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(namaSumber === 'supabase')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (namaSumber !== 'supabase') return
    const controller = new AbortController()
    const { signal } = controller
    setFailed(false)
    setLoading(true)
    repo.riwayatPesan(thread.id, offset, signal).then((result) => {
      if (signal.aborted) return
      setHistory((prev) => [...result.messages, ...prev])
      setMore(result.more)
    }).catch(() => {
      if (!signal.aborted) setFailed(true)
    }).finally(() => {
      if (!signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [thread.id, offset, attempt])

  // Riwayat hanya hidup selama panel terbuka. Gabungkan dengan cuplikan dan pesan Realtime.
  const threadMessages = messages.filter((m) => m.threadId === thread.id)
  const byId = new Map(history.map((m) => [m.id, m]))
  for (const m of threadMessages) {
    if (m.teks && (!byId.has(m.id) || m.dibaca)) byId.set(m.id, m)
  }
  const isiThread = [...byId.values()].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
  const lastId = isiThread.at(-1)?.id
  const unread = threadMessages.filter((m) => m.senderId !== currentUser.id && !m.dibaca)
  const lastUnread = unread.at(-1)?.id
  const requested = useRef(null)

  useEffect(() => {
    if (loading || failed || !lastUnread || requested.current === lastUnread) return
    requested.current = lastUnread
    markThreadRead(thread.id, new Set(unread.map((m) => m.id)))
  }, [thread.id, lastUnread, markThreadRead, loading, failed])

  useEffect(() => {
    if (!laporkanOpen && !loading && offset === 0) bottomRef.current?.scrollIntoView({ block: 'nearest' })
  }, [lastId, laporkanOpen, loading, offset])

  const kirim = async (event) => {
    event.preventDefault()
    if (sending || !teks.trim()) return
    setSending(true)
    const terkirim = await sendMessage(thread.id, teks)
    setSending(false)
    if (terkirim) setTeks((current) => current === teks ? '' : current)
    input.current?.focus({ preventScroll: true })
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
    <Sheet open title={other?.nama || (buyer ? 'Penjual' : 'Pembeli')} onClose={onClose}
      footer={!laporkanOpen && (
        <form onSubmit={kirim} className="flex items-center gap-2">
          <input
            ref={input}
            value={teks}
            maxLength={2000}
            onChange={(event) => setTeks(event.target.value)}
            placeholder="Tulis pesan…"
            aria-label="Tulis pesan"
            className="field min-w-0 flex-1"
          />
          <button type="submit" aria-label="Kirim pesan" disabled={sending || !teks.trim()}
            className="btn-primary h-12 min-h-12 w-12 shrink-0 px-0">
            <Send size={20} />
          </button>
        </form>
      )}>
      <div className="flex items-center gap-3 rounded-photo bg-cream p-2">
        {item && <ProductImage item={item} className="h-12 w-12 shrink-0 rounded-thumb" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-card text-forest">{item?.nama || 'Barang tidak tersedia'}</p>
          {item && <p className="text-caption text-text-muted">{formatPrice(item.harga)} · {item.status}</p>}
        </div>
        <button
          type="button"
          onClick={() => setLaporkanOpen((prev) => !prev)}
          aria-label="Laporkan percakapan"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip text-danger"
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
            placeholder="Ceritakan apa yang terjadi dalam percakapan ini"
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

      <p className="my-3 text-center text-caption text-text-muted">
        Jaga data pribadi dan pilih tempat umum untuk bertemu.
      </p>
      <div role="log" aria-label="Riwayat percakapan" className="min-h-[min(25dvh,240px)] space-y-2">
        {loading && <p role="status" className="text-caption text-text-muted">Memuat pesan…</p>}
        {failed ? (
          <button className="btn-text w-full" onClick={() => setAttempt((n) => n + 1)}>
            Gagal memuat pesan. Coba lagi
          </button>
        ) : more && !loading && (
          <button className="btn-text w-full" onClick={() => setOffset((n) => n + 50)}>
            Muat pesan sebelumnya
          </button>
        )}
        {!loading && !failed && !isiThread.length && (
          <div className="space-y-2 py-3">
            <p className="text-body text-text-muted">Belum ada pesan. Chat tidak menahan barang.</p>
            {buyer && ['Apakah barang ini masih tersedia?', 'Bisa jelaskan kondisi barangnya?', 'Kapan kita bisa bertemu?'].map((text) => (
              <button type="button" key={text} onClick={() => { setTeks(text); input.current?.focus() }}
                className="block min-h-11 rounded-photo border border-border px-3 py-2 text-left text-body text-forest hover:bg-lime-tint">
                {text}
              </button>
            ))}
          </div>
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
                    ? 'rounded-br-sm bg-forest text-white'
                    : 'rounded-bl-sm bg-frame text-forest'
                }`}
              >
                <p className="whitespace-pre-line text-body [overflow-wrap:anywhere]">{message.teks}</p>
                <p className={'mt-1 flex items-center justify-end gap-1 text-caption tabular-nums ' +
                  (milikku ? 'text-on-forest-muted' : 'text-text-muted')}>
                  {message.waktu}
                  {milikku && (message.dibaca
                    ? <CheckCheck size={16} aria-label="Dibaca" className="text-lime" />
                    : <Check size={15} aria-label="Terkirim" />)}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

    </Sheet>
  )
}
