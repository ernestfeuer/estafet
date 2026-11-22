import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  users as dummyUsers,
  items as dummyItems,
  books as dummyBooks,
  requests as dummyRequests,
  transactions as dummyTransactions,
  reviews as dummyReviews,
  threads as dummyThreads,
  messages as dummyMessages,
  TRANSACTION_STEPS,
} from '../data/dummy.js'
import { repo } from '../lib/repo/index.js'

const AppContext = createContext(null)

// Barang ditahan 24 jam setelah pembeli menekan "Pesan".
const HOLD_MS = 24 * 60 * 60 * 1000

const makeId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`

const jamSekarang = () =>
  new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

export function AppProvider({ children }) {
  const [users] = useState(dummyUsers)
  const [items, setItems] = useState([...dummyItems, ...dummyBooks])
  const [requests, setRequests] = useState(dummyRequests)
  const [transactions, setTransactions] = useState(dummyTransactions)
  const [reviews, setReviews] = useState(dummyReviews)
  const [threads, setThreads] = useState(dummyThreads)
  const [messages, setMessages] = useState(dummyMessages)
  const [favorites, setFavorites] = useState(['i5'])
  const [toasts, setToasts] = useState([])
  const [nowTick, setNowTick] = useState(() => Date.now())

  const currentUser = users[0]

  // Pemeriksaan penahanan 24 jam. Dijalankan tiap menit supaya barang
  // otomatis kembali "tersedia" kalau transaksi tidak dilanjutkan.
  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    let dibatalkan = false
    repo.kedaluwarsa(transactions, nowTick).then((expired) => {
      if (dibatalkan || expired.length === 0) return

      const expiredIds = new Set(expired.map((t) => t.id))
      const expiredItemIds = new Set(expired.map((t) => t.itemId))

      setTransactions((prev) =>
        prev.map((t) =>
          expiredIds.has(t.id)
            ? {
                ...t,
                status: 'Dibatalkan',
                alasanBatal: 'Penahanan 24 jam berakhir',
                riwayat: [
                  ...(t.riwayat || []),
                  { status: 'Dibatalkan', oleh: 'sistem', waktu: Date.now() },
                ],
              }
            : t
        )
      )
      setItems((prev) =>
        prev.map((item) =>
          expiredItemIds.has(item.id) && item.status === 'dipesan'
            ? { ...item, status: 'tersedia' }
            : item
        )
      )
    })
    return () => {
      dibatalkan = true
    }
  }, [transactions, nowTick])

  const showToast = useCallback((message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }, [])

  const getUser = useCallback(
    (id) => users.find((u) => u.id === id) || null,
    [users]
  )

  const getItem = useCallback(
    (id) => items.find((i) => i.id === id) || null,
    [items]
  )

  const toggleFavorite = useCallback((itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    )
  }, [])

  // Barang baru masuk sebagai draft lalu ditayangkan lewat aturan yang sama
  // dengan publish_item(): tanpa tiga foto dan pengakuan kondisi, tidak tayang.
  const addItem = useCallback(
    async (newItem) => {
      const id = 'new-' + (Date.now() % 100000)
      const hasil = await repo.publish({
        item: { ...newItem, id, status: 'draft' },
        userId: currentUser.id,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setItems((prev) => [hasil.data, ...prev])
      return hasil.data
    },
    [currentUser.id, showToast]
  )

  const addRequest = useCallback((newRequest) => {
    const id = 'req-' + (Date.now() % 100000)
    const request = { ...newRequest, id, waktu: 'Baru saja', status: 'terbuka' }
    setRequests((prev) => [request, ...prev])
    return request
  }, [])

  const setItemStatus = useCallback((itemId, status) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status } : item))
    )
  }, [])

  // Barang yang sedang dalam transaksi aktif tidak boleh diubah statusnya
  // sepihak dari halaman Barang Saya.
  const adaTransaksiAktif = useCallback(
    (itemId) => Boolean(repo.transaksiAktif(transactions, itemId)),
    [transactions]
  )

  const updateItem = useCallback((itemId, patch) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
    )
  }, [])

  // Hapus hanya untuk barang milik sendiri yang tidak sedang ditransaksikan.
  const deleteItem = useCallback(
    (itemId) => {
      const item = items.find((i) => i.id === itemId)
      if (!item) return false
      if (adaTransaksiAktif(itemId)) return false

      setItems((prev) => prev.filter((i) => i.id !== itemId))
      setFavorites((prev) => prev.filter((id) => id !== itemId))
      return true
    },
    [items, adaTransaksiAktif]
  )

  // "Tanya" hanya membuka percakapan. Tidak mengubah status barang,
  // tidak membuat transaksi. Ini perbaikan bug lama di ItemDetail.
  const startInquiry = useCallback(
    (itemId) => {
      const item = items.find((i) => i.id === itemId)
      if (!item) return null

      const existing = threads.find(
        (t) => t.itemId === itemId && t.buyerId === currentUser.id
      )
      if (existing) return existing

      const thread = {
        id: makeId('th'),
        itemId,
        buyerId: currentUser.id,
        sellerId: item.sellerId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      setThreads((prev) => [thread, ...prev])
      return thread
    },
    [items, threads, currentUser.id]
  )

  const sendMessage = useCallback(
    (threadId, teks) => {
      const isi = String(teks || '').trim()
      if (!threadId || !isi) return null

      const message = {
        id: makeId('msg'),
        threadId,
        senderId: currentUser.id,
        teks: isi,
        waktu: jamSekarang(),
        createdAt: Date.now(),
        dibaca: false,
      }
      setMessages((prev) => [...prev, message])
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, updatedAt: Date.now() } : t))
      )
      return message
    },
    [currentUser.id]
  )

  const markThreadRead = useCallback(
    (threadId) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.threadId === threadId && m.senderId !== currentUser.id
            ? { ...m, dibaca: true }
            : m
        )
      )
    },
    [currentUser.id]
  )

  // "Pesan" menahan barang 24 jam dan membuat transaksi.
  const createOrder = useCallback(
    async (itemId, buyerId) => {
      const item = items.find((i) => i.id === itemId)
      const hasil = await repo.pesan({ item, transactions, userId: buyerId })
      if (!hasil.ok) return null
      // Pembeli yang sama menekan "Pesan" dua kali: pakai transaksi yang ada.
      if (!hasil.data.baru) return hasil.data.transaksi

      const sekarang = Date.now()
      const transaction = {
        id: makeId('tr'),
        itemId,
        buyerId,
        sellerId: item.sellerId,
        status: 'Kesepakatan',
        waktu: sekarang,
        holdExpiresAt: sekarang + HOLD_MS,
        riwayat: [{ status: 'Kesepakatan', oleh: buyerId, waktu: sekarang }],
      }

      setTransactions((prev) => [transaction, ...prev])
      setItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, status: 'dipesan' } : i))
      )
      return transaction
    },
    [items, transactions]
  )

  // Transisi status dengan peran yang jelas:
  // Kesepakatan -> Bertemu (boleh keduanya)
  // Bertemu -> Diserahkan (hanya penjual)
  // Diserahkan -> Selesai (hanya pembeli, lewat "Barang diterima")
  const advanceTransaction = useCallback(
    async (transactionId, actorId) => {
      const transaction = transactions.find((t) => t.id === transactionId)
      const hasil = await repo.majukan({ transaction, userId: actorId })
      if (!hasil.ok) return null

      const nextStatus = hasil.data.ke
      const sekarang = Date.now()
      const updated = {
        ...transaction,
        status: nextStatus,
        waktu: sekarang,
        riwayat: [
          ...(transaction.riwayat || []),
          { status: nextStatus, oleh: actorId, waktu: sekarang },
        ],
      }

      setTransactions((prev) =>
        prev.map((t) => (t.id === transactionId ? updated : t))
      )

      if (nextStatus === 'Selesai') {
        setItems((prev) =>
          prev.map((i) =>
            i.id === transaction.itemId ? { ...i, status: 'terjual' } : i
          )
        )
      }

      return updated
    },
    [transactions]
  )

  const cancelTransaction = useCallback(
    async (transactionId, actorId) => {
      const transaction = transactions.find((t) => t.id === transactionId)
      const hasil = await repo.batal({ transaction, userId: actorId })

      if (!hasil.ok) {
        // Sudah dibatalkan sebelumnya: kembalikan apa adanya supaya riwayat
        // tidak bertambah dua kali.
        if (transaction?.status === 'Dibatalkan') return transaction
        return null
      }

      const sekarang = Date.now()
      const updated = {
        ...transaction,
        status: 'Dibatalkan',
        alasanBatal: 'Dibatalkan pengguna',
        waktu: sekarang,
        riwayat: [
          ...(transaction.riwayat || []),
          { status: 'Dibatalkan', oleh: actorId, waktu: sekarang },
        ],
      }

      setTransactions((prev) =>
        prev.map((t) => (t.id === transactionId ? updated : t))
      )
      setItems((prev) =>
        prev.map((i) =>
          i.id === transaction.itemId && i.status === 'dipesan'
            ? { ...i, status: 'tersedia' }
            : i
        )
      )
      return updated
    },
    [transactions]
  )

  const setTransactionStatus = useCallback((transactionId, status) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === transactionId ? { ...t, status } : t))
    )
  }, [])

  const addReview = useCallback((review) => {
    const id = 'rev-' + (Date.now() % 100000)
    setReviews((prev) => [{ ...review, id, waktu: 'Baru saja' }, ...prev])
  }, [])

  const value = useMemo(
    () => ({
      users,
      currentUser,
      items,
      books: items.filter((i) => i.kategori === 'Buku'),
      requests,
      transactions,
      reviews,
      threads,
      messages,
      favorites,
      toasts,
      transactionSteps: TRANSACTION_STEPS,
      getUser,
      getItem,
      showToast,
      toggleFavorite,
      addItem,
      addRequest,
      setItemStatus,
      startInquiry,
      sendMessage,
      markThreadRead,
      createOrder,
      advanceTransaction,
      cancelTransaction,
      setTransactionStatus,
      addReview,
      updateItem,
      deleteItem,
      adaTransaksiAktif,
    }),
    [
      users,
      currentUser,
      items,
      requests,
      transactions,
      reviews,
      threads,
      messages,
      favorites,
      toasts,
      getUser,
      getItem,
      showToast,
      toggleFavorite,
      addItem,
      addRequest,
      setItemStatus,
      startInquiry,
      sendMessage,
      markThreadRead,
      createOrder,
      advanceTransaction,
      cancelTransaction,
      setTransactionStatus,
      addReview,
      updateItem,
      deleteItem,
      adaTransaksiAktif,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp harus dipakai di dalam AppProvider')
  return context
}
