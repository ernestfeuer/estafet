import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { repo, namaSumber } from '../lib/repo/index.js'
import { supabase } from '../lib/supabaseClient.js'
import LoadingEstafet from '../components/LoadingEstafet.jsx'

const AppContext = createContext(null)

// Barang ditahan 24 jam setelah pembeli menekan "Pesan".
const HOLD_MS = 24 * 60 * 60 * 1000

const makeId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`

const jamSekarang = () =>
  new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

const demo = namaSumber === 'memori'

// Setiap akun memiliki state dan langganan sendiri. Hasil async yang terlambat
// tetap terikat ke provider lama dan tidak bisa menimpa sesi berikutnya.
export function AppProvider({ children }) {
  const [session, setSession] = useState(demo ? { user: null } : null)

  useEffect(() => {
    if (demo) return
    let active = true
    let changed = false
    const { data } = supabase.auth.onAuthStateChange((event, value) => {
      if (!active || event === 'INITIAL_SESSION') return
      changed = true
      setSession({ user: value?.user || null })
    })
    repo.sesi().then(
      (user) => {
        if (active && !changed) setSession({ user })
      },
      () => {
        if (active && !changed) setSession({ user: null, failed: true })
      }
    )
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  if (!session) return <LoadingEstafet />
  return (
    <AccountData key={session.user?.id || 'guest'} authUser={session.user} sessionFailed={session.failed}>
      {children}
    </AccountData>
  )
}

function AccountData({ children, authUser, sessionFailed }) {
  const [users, setUsers] = useState(demo ? dummyUsers : [])
  const [items, setItems] = useState(demo ? [...dummyItems, ...dummyBooks] : [])
  const [requests, setRequests] = useState(demo ? dummyRequests : [])
  const [transactions, setTransactions] = useState(demo ? dummyTransactions : [])
  const [reviews, setReviews] = useState(demo ? dummyReviews : [])
  const [threads, setThreads] = useState(demo ? dummyThreads : [])
  const [messages, setMessages] = useState(demo ? dummyMessages : [])
  const [notifikasi, setNotifikasi] = useState([])
  const [favorites, setFavorites] = useState(demo ? ['i7'] : [])
  const [toasts, setToasts] = useState([])
  const [nowTick, setNowTick] = useState(() => Date.now())
  const loadVersion = useRef(0)
  const [gagalAwal, setGagalAwal] = useState(false)
  const [memuat, setMuat] = useState(namaSumber === 'supabase')

  // Di mode memori, pengguna pertama dianggap sedang login seperti sebelumnya.
  // Di mode Supabase, identitas diambil dari sesi Auth.
  const currentUser = useMemo(() => {
    if (namaSumber !== 'supabase') return users[0]
    if (!authUser) {
      return {
        id: null,
        nama: 'Tamu',
        avatar: 'gunung',
        jurusan: '-',
        angkatan: 2025,
        kampus: '',
        peran: 'mahasiswa',
        terverifikasi: false,
        statusVerifikasi: 'belum',
        fakultas: null,
        profilLengkap: false,
        rating: 0,
        jumlahTerjual: 0,
      }
    }
    return (
      users.find((u) => u.id === authUser.id) || {
        id: authUser.id,
        nama: authUser.user_metadata?.nama || authUser.email?.split('@')[0] || 'Mahasiswa',
        avatar: 'gunung',
        jurusan: '-',
        angkatan: 2025,
        kampus: '',
        peran: 'mahasiswa',
        terverifikasi: false,
        statusVerifikasi: 'belum',
        fakultas: null,
        profilLengkap: false,
        rating: 0,
        jumlahTerjual: 0,
      }
    )
  }, [users, authUser])

  const navigate = useNavigate()

  // Aksi yang butuh identitas mengarahkan ke halaman masuk, lalu kembali
  // ke halaman sebelumnya setelah pengguna berhasil login atau daftar.
  const mintaLogin = useCallback(() => {
    const tujuan = window.location.pathname + window.location.search
    navigate(`/masuk?redirect=${encodeURIComponent(tujuan)}`)
  }, [navigate])

  const butuhAuth = useCallback(() => {
    if (namaSumber === 'supabase' && !authUser) {
      mintaLogin()
      return false
    }
    return true
  }, [namaSumber, authUser, mintaLogin])

  const showToast = useCallback((message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }, [])

  // Ambil seluruh data dari adapter. Di mode memori adapter mengembalikan
  // null, jadi data contoh apa adanya yang dipakai.
  const muatData = useCallback(async () => {
    const version = ++loadVersion.current
    try {
      const data = await repo.muatSemua(authUser?.id ?? null)
      if (version !== loadVersion.current) return false
      if (!data) return true
      setUsers(data.users)
      setItems(data.items)
      setRequests(data.requests)
      setTransactions(data.transactions)
      setReviews(data.reviews)
      setThreads(data.threads)
      setMessages(data.messages)
      setNotifikasi(data.notifikasi || [])
      setFavorites(data.favorites)
      setGagalAwal(false)
      return true
    } catch {
      showToast('Data belum bisa dimuat. Periksa koneksi dan coba lagi.')
      return false
    }
  }, [authUser?.id, showToast])

  useEffect(() => {
    if (demo) return
    let active = true
    // Tunggu sampai callback Auth selesai sebelum mengakses SDK lagi.
    const timer = setTimeout(async () => {
      const ok = !sessionFailed && await muatData()
      if (active) {
        setGagalAwal(!ok)
        setMuat(false)
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [muatData, sessionFailed])

  // REST dan Realtime bisa mengirim pesan yang sama dalam urutan berbeda.
  const threadIds = useRef(new Set())
  useEffect(() => {
    threadIds.current = new Set(threads.map((thread) => thread.id))
  }, [threads])

  useEffect(() => {
    if (demo || !authUser?.id) return
    let aktif = true
    const berhenti = repo.langgananPesan(async (pesan) => {
      setMessages((prev) => prev.some((m) => m.id === pesan.id) ? prev : [...prev, pesan])
      if (!threadIds.current.has(pesan.threadId)) {
        const hasil = await repo.ambilThread(pesan.threadId)
        if (!aktif || !hasil.ok) return
        setThreads((prev) => prev.some((t) => t.id === hasil.data.id) ? prev : [hasil.data, ...prev])
      }
    }, (id) => {
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, dibaca: true } : m))
    })
    return () => {
      aktif = false
      berhenti()
    }
  }, [authUser?.id])

  // Notifikasi transaksi/verifikasi masuk tanpa refresh, seperti chat.
  useEffect(() => {
    if (demo || !authUser?.id) return
    let timer
    let request
    const berhenti = repo.langgananNotifikasi(authUser.id, (notif) => {
      setNotifikasi((prev) => [notif, ...prev.filter((n) => n.id !== notif.id)].slice(0, 40))
      if (notif.jenis !== 'transaksi' || notif.dibaca) return
      clearTimeout(timer)
      request?.abort()
      request = new AbortController()
      const { signal } = request
      timer = setTimeout(async () => {
        try {
          const { pesanan, status } = await repo.ringkasanPesanan(signal)
          if (signal.aborted) return
          setTransactions(pesanan)
          setItems((prev) => prev.map((item) => status.get(item.id)
            ? { ...item, status: status.get(item.id) } : item))
        } catch {
          if (!signal.aborted) showToast('Pesanan berubah. Muat ulang untuk melihat status terbaru.')
        }
      }, 250)
    })
    return () => {
      berhenti()
      clearTimeout(timer)
      request?.abort()
    }
  }, [authUser?.id, showToast])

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

  const masuk = useCallback(
    async (email, password) => {
      const hasil = await repo.masuk({ email, password })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return false
      }
      return true
    },
    [showToast]
  )

  const daftar = useCallback(
    async ({ email, password, nama }) => {
      const hasil = await repo.daftar({ email, password, nama })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return false
      }
      // Email sudah terpakai: Supabase tidak memberi galat, jadi aplikasi
      // yang mengarahkan pengguna ke mode masuk dengan email terisi.
      if (hasil.data.sudahTerdaftar) {
        showToast(
          'Email ini sudah terdaftar. Masuk dengan kata sandimu, atau pakai “Lanjut dengan Google” bila akunmu dibuat lewat Google.'
        )
        return 'sudah-terdaftar'
      }
      if (hasil.data.butuhKonfirmasi) {
        showToast('Akun dibuat. Konfirmasi email dulu (cek folder spam) sebelum masuk.')
        return 'konfirmasi'
      }
      return true
    },
    [showToast]
  )

  const masukGoogle = useCallback(async () => {
    const hasil = await repo.masukGoogle()
    if (!hasil.ok) {
      showToast(hasil.pesan)
      return false
    }
    // signInWithOAuth mengarahkan browser ke Google; tidak ada state yang
    // perlu diset di sini. onAuthStateChange akan menerima sesi saat balik.
    return true
  }, [showToast])

  const keluar = useCallback(async () => {
    try {
      await repo.keluar()
      if (demo) setFavorites([])
      return true
    } catch {
      showToast('Belum berhasil keluar. Periksa koneksi dan coba lagi.')
      return false
    }
  }, [showToast])

  const kirimUlangKonfirmasi = useCallback(
    async (email) => {
      const hasil = await repo.kirimUlangKonfirmasi({ email })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return false
      }
      showToast('Email konfirmasi dikirim ulang. Cek inbox dan folder spam.')
      return true
    },
    [showToast]
  )

  const simpanProfil = useCallback(
    async (data) => {
      const hasil = await repo.simpanProfil({
        ...data,
        userId: authUser?.id || currentUser.id,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === hasil.data.profil.id ? hasil.data.profil : u))
      )
      return hasil.data.profil
    },
    [authUser, currentUser, showToast]
  )

  const unggahFotoProfil = useCallback(
    async (file) => {
      const hasil = await repo.unggahFotoProfil({
        userId: authUser?.id || currentUser.id,
        file,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      return hasil.data.url
    },
    [authUser, currentUser, showToast]
  )

  const adminKomisi = useCallback(async () => {
    const hasil = await repo.adminKomisi()
    return hasil.ok ? hasil.data : null
  }, [])

  const infoVerifikasi = useCallback(async () => {
    const hasil = await repo.infoVerifikasi()
    if (!hasil.ok) {
      showToast(hasil.pesan)
      return null
    }
    return hasil.data
  }, [showToast])

  const unggahKtm = useCallback(
    async (file) => {
      const hasil = await repo.unggahKtm({
        userId: authUser?.id || currentUser.id,
        file,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      return hasil.data.path
    },
    [authUser, currentUser, showToast]
  )

  const ajukanVerifikasi = useCallback(
    async (data) => {
      const hasil = await repo.ajukanVerifikasi(data)
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === hasil.data.profil.id ? hasil.data.profil : u))
      )
      return hasil.data.profil
    },
    [showToast]
  )

  const simpanDataKampus = useCallback(
    async (data) => {
      const hasil = await repo.simpanDataKampus(data)
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === hasil.data.profil.id ? hasil.data.profil : u))
      )
      return hasil.data.profil
    },
    [showToast]
  )

  const tandaiLengkap = useCallback(async () => {
    const hasil = await repo.tandaiLengkap()
    if (!hasil.ok) showToast(hasil.pesan)
    return hasil.ok
  }, [showToast])

  const daftarVerifikasi = useCallback(async () => {
    const hasil = await repo.daftarVerifikasi()
    return hasil.ok ? hasil.data : null
  }, [])

  const lihatKtm = useCallback(async (path, signal) => {
    const hasil = await repo.lihatKtm({ path, signal })
    return hasil.ok ? hasil.data : null
  }, [])

  const tinjauVerifikasi = useCallback(
    async ({ userId, setuju, catatan }) => {
      const hasil = await repo.tinjauVerifikasi({ userId, setuju, catatan })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      await muatData()
      return hasil.data
    },
    [muatData, showToast]
  )

  const laporkan = useCallback(
    async ({ itemId, alasan }) => {
      const hasil = await repo.laporkan({ itemId, alasan })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      showToast('Laporan terkirim. Pengelola Estafet akan meninjaunya.')
      return hasil.data
    },
    [showToast]
  )

  const daftarLaporan = useCallback(async () => {
    const hasil = await repo.daftarLaporan()
    return hasil.ok ? hasil.data : null
  }, [])

  const tinjauLaporan = useCallback(
    async ({ id, status, catatan }) => {
      const hasil = await repo.tinjauLaporan({ id, status, catatan })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      await muatData()
      return hasil.data
    },
    [muatData, showToast]
  )

  const tandaiKomisiCair = useCallback(
    async (id, cair = true) => {
      const hasil = cair
        ? await repo.tandaiKomisiCair({ id })
        : await repo.batalkanCairKomisi({ id })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      showToast(cair ? 'Komisi ditandai sudah dicairkan.' : 'Status komisi dikembalikan.')
      return hasil.data
    },
    [showToast]
  )

  const daftarBarangReview = useCallback(async () => {
    const hasil = await repo.daftarBarangReview()
    return hasil.ok ? hasil.data : null
  }, [])

  const putuskanBarang = useCallback(
    async ({ id, setuju, catatan }) => {
      const hasil = await repo.putuskanBarang({ id, setuju, catatan })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      await muatData()
      return hasil.data
    },
    [muatData, showToast]
  )

  const bukaKasusLaporan = useCallback(
    async (id, catatan) => {
      const hasil = await repo.bukaKasusLaporan({ id, catatan })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      return hasil.data
    },
    [showToast]
  )

  const ubahAktifPengguna = useCallback(
    async (userId, aktif) => {
      const hasil = await repo.ubahAktifPengguna({ userId, aktif })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      await muatData()
      showToast(aktif ? 'Akun pengguna diaktifkan.' : 'Akun pengguna dinonaktifkan.')
      return hasil.data
    },
    [muatData, showToast]
  )

  const daftarPenggunaAdmin = useCallback(async () => {
    const hasil = await repo.daftarPenggunaAdmin()
    return hasil.ok ? hasil.data : null
  }, [])

  const daftarAdminLog = useCallback(async () => {
    const hasil = await repo.daftarAdminLog()
    return hasil.ok ? hasil.data : null
  }, [])

  const tandaiNotifikasiDibaca = useCallback(
    async (id) => {
      const hasil = await repo.tandaiNotifikasiDibaca({ id })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return false
      }
      setNotifikasi((prev) =>
        prev.map((n) => (!id || n.id === id ? { ...n, dibaca: true } : n))
      )
      return true
    },
    [showToast]
  )

  const jumlahNotifikasiBelumDibaca = useMemo(
    () => notifikasi.filter((n) => !n.dibaca).length,
    [notifikasi]
  )

  // Jumlah chat belum dibaca pada thread tempat pengguna berpartisipasi.
  // Dipakai badge lonceng notifikasi di TopBar.
  const jumlahBelumDibaca = useMemo(() => {
    if (!currentUser.id) return 0
    const threadKu = new Set(
      threads
        .filter((t) => t.buyerId === currentUser.id || t.sellerId === currentUser.id)
        .map((t) => t.id)
    )
    return messages.filter(
      (m) =>
        threadKu.has(m.threadId) && !m.dibaca && m.senderId !== currentUser.id
    ).length
  }, [currentUser.id, threads, messages])

  const getUser = useCallback(
    (id) => users.find((u) => u.id === id) || null,
    [users]
  )

  const getItem = useCallback(
    (id) => items.find((i) => i.id === id) || null,
    [items]
  )

  const favoritTertunda = useRef(new Set())
  const toggleFavorite = useCallback(
    async (itemId) => {
      if (!butuhAuth() || favoritTertunda.current.has(itemId)) return
      const aktif = !favorites.includes(itemId)
      favoritTertunda.current.add(itemId)
      try {
        const hasil = await repo.favorit({ itemId, aktif, userId: currentUser.id })
        if (!hasil.ok) return showToast('Favorit belum tersimpan. Coba lagi.')
        setFavorites((prev) => aktif
          ? [...new Set([...prev, itemId])]
          : prev.filter((id) => id !== itemId))
      } finally {
        favoritTertunda.current.delete(itemId)
      }
    },
    [favorites, currentUser.id, showToast, butuhAuth]
  )

  // Barang baru masuk sebagai draft lalu ditayangkan lewat aturan yang sama
  // dengan publish_item(): tanpa tiga foto dan pengakuan kondisi, tidak tayang.
  const addItem = useCallback(
    async (newItem, fotoFile) => {
      if (!butuhAuth()) return null
      // Data kampus wajib, verifikasi KTM opsional dan bisa dilewati.
      if (!currentUser.profilLengkap) {
        showToast('Lengkapi data kampus dulu sebelum menjual barang')
        navigate('/profil/lengkapi')
        return null
      }
      const hasil = await repo.publish({
        item: { ...newItem, id: 'new-' + (Date.now() % 100000), status: 'draft' },
        userId: currentUser.id,
        fotoFile,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setItems((prev) => [hasil.data, ...prev])
      return hasil.data
    },
    [currentUser.id, currentUser.profilLengkap, showToast, butuhAuth, navigate]
  )

  const addRequest = useCallback(
    async (newRequest) => {
      if (!butuhAuth()) return null
      const hasil = await repo.permintaan({ data: newRequest, userId: currentUser.id })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setRequests((prev) => [hasil.data, ...prev])
      return hasil.data
    },
    [currentUser.id, showToast, butuhAuth]
  )

  const setItemStatus = useCallback(
    async (itemId, status) => {
      const hasil = await repo.statusBarang({ itemId, status })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return false
      }
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, status: hasil.data } : item))
      )
      return true
    },
    [showToast]
  )

  // Barang yang sedang dalam transaksi aktif tidak boleh diubah statusnya
  // sepihak dari halaman Barang Saya.
  const adaTransaksiAktif = useCallback(
    (itemId) => Boolean(repo.transaksiAktif(transactions, itemId)),
    [transactions]
  )

  const updateItem = useCallback(
    async (itemId, patch) => {
      const hasil = await repo.ubahBarang({ itemId, patch })
      if (!hasil.ok) {
        showToast('Perubahan belum tersimpan. Periksa data dan coba lagi.')
        return false
      }
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
      )
      return true
    },
    [showToast]
  )

  // Hapus hanya untuk barang milik sendiri yang tidak sedang ditransaksikan.
  const deleteItem = useCallback(
    async (itemId) => {
      const item = items.find((i) => i.id === itemId)
      if (!item || item.sellerId !== currentUser.id || adaTransaksiAktif(itemId)) return false
      const hasil = await repo.hapusBarang({ itemId })
      if (!hasil.ok) return false

      setItems((prev) => prev.filter((i) => i.id !== itemId))
      setFavorites((prev) => prev.filter((id) => id !== itemId))
      return true
    },
    [items, currentUser.id, adaTransaksiAktif]
  )

  // "Tanya" hanya membuka percakapan. Tidak mengubah status barang,
  // tidak membuat transaksi. Ini perbaikan bug lama di ItemDetail.
  const startInquiry = useCallback(
    async (itemId) => {
      if (!butuhAuth()) return null
      const item = items.find((i) => i.id === itemId)
      if (!item) return null

      const existing = threads.find(
        (t) => t.itemId === itemId && t.buyerId === currentUser.id
      )
      if (existing) return existing

      const hasil = await repo.tanya({
        itemId,
        userId: currentUser.id,
        sellerId: item.sellerId,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setThreads((prev) => [hasil.data, ...prev])
      return hasil.data
    },
    [items, threads, currentUser.id, showToast, butuhAuth]
  )

  const sendMessage = useCallback(
    async (threadId, teks) => {
      if (!butuhAuth()) return null
      const isi = String(teks || '').trim()
      if (!threadId || !isi) return null

      const hasil = await repo.kirimPesan({
        threadId,
        teks: isi,
        userId: currentUser.id,
      })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      setMessages((prev) => prev.some((m) => m.id === hasil.data.id) ? prev : [...prev, hasil.data])
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, updatedAt: Date.now() } : t))
      )
      return hasil.data
    },
    [currentUser.id, showToast, butuhAuth]
  )

  const markThreadRead = useCallback(
    async (threadId, messageIds) => {
      const hasil = await repo.tandaiDibaca({ threadId })
      if (!hasil.ok) {
        showToast('Status baca belum tersimpan.')
        return
      }
      setMessages((prev) =>
        prev.map((m) => messageIds.has(m.id) ? { ...m, dibaca: true } : m)
      )
    },
    [showToast]
  )

  // "Pesan" menahan barang 24 jam dan membuat transaksi.
  const createOrder = useCallback(
    async (itemId, buyerId) => {
      if (!butuhAuth()) return null
      const item = items.find((i) => i.id === itemId)
      const hasil = await repo.pesan({ item, transactions, userId: buyerId })
      if (!hasil.ok) return null
      // Pembeli yang sama menekan "Pesan" dua kali: pakai transaksi yang ada.
      if (!hasil.data.baru) return hasil.data.transaksi

      const sekarang = Date.now()
      const transaction = hasil.data.transaksi || {
        id: makeId('tr'),
        itemId,
        buyerId,
        sellerId: item.sellerId,
        status: 'Kesepakatan',
        metodeBayar: 'QR',
        statusBayar: 'belum',
        dibayarPada: null,
        waktu: sekarang,
        holdExpiresAt: sekarang + HOLD_MS,
        riwayat: [{ status: 'Kesepakatan', oleh: buyerId, waktu: sekarang }],
      }

      setTransactions((prev) => [transaction, ...prev.filter((t) => t.id !== transaction.id)])
      setItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, status: 'dipesan' } : i))
      )
      return transaction
    },
    [items, transactions, butuhAuth]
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

  const bayarQR = useCallback(
    async (transactionId, actorId) => {
      const transaction = transactions.find((t) => t.id === transactionId)
      const hasil = await repo.bayarQR({ transaction, userId: actorId })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      const updated = {
        ...transaction,
        metodeBayar: 'QR',
        statusBayar: 'menunggu',
        dibayarPada: null,
      }
      setTransactions((prev) =>
        prev.map((t) => (t.id === transactionId ? updated : t))
      )
      return updated
    },
    [transactions, showToast]
  )

  const konfirmasiBayarQR = useCallback(
    async (transactionId, actorId) => {
      const transaction = transactions.find((t) => t.id === transactionId)
      const hasil = await repo.konfirmasiBayarQR({ transaction, userId: actorId })
      if (!hasil.ok) {
        showToast(hasil.pesan)
        return null
      }
      const updated = {
        ...transaction,
        statusBayar: 'lunas',
        dibayarPada: Date.now(),
      }
      setTransactions((prev) =>
        prev.map((t) => (t.id === transactionId ? updated : t))
      )
      return updated
    },
    [transactions, showToast]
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

  const addReview = useCallback(
    async (review) => {
      const hasil = await repo.ulasan({ review })
      if (!hasil.ok) {
        showToast('Ulasan belum tersimpan. Coba kirim lagi.')
        return false
      }
      setReviews((prev) => [hasil.data, ...prev.filter((r) => r.id !== hasil.data.id)])
      return true
    },
    [showToast]
  )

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
      authUser,
      memuat,
      gagalAwal,
      namaSumber,
      masuk,
      daftar,
      masukGoogle,
      keluar,
      kirimUlangKonfirmasi,
      mintaLogin,
      butuhAuth,
      simpanProfil,
      jumlahBelumDibaca,
      unggahFotoProfil,
      adminKomisi,
      infoVerifikasi,
      unggahKtm,
      ajukanVerifikasi,
      simpanDataKampus,
      tandaiLengkap,
      daftarVerifikasi,
      lihatKtm,
      tinjauVerifikasi,
      laporkan,
      daftarLaporan,
      tinjauLaporan,
      tandaiKomisiCair,
      daftarBarangReview,
      putuskanBarang,
      bukaKasusLaporan,
      ubahAktifPengguna,
      daftarPenggunaAdmin,
      daftarAdminLog,
      notifikasi,
      jumlahNotifikasiBelumDibaca,
      tandaiNotifikasiDibaca,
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
      bayarQR,
      konfirmasiBayarQR,
      cancelTransaction,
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
      authUser,
      memuat,
      gagalAwal,
      masuk,
      daftar,
      masukGoogle,
      keluar,
      kirimUlangKonfirmasi,
      mintaLogin,
      butuhAuth,
      simpanProfil,
      jumlahBelumDibaca,
      unggahFotoProfil,
      adminKomisi,
      infoVerifikasi,
      unggahKtm,
      ajukanVerifikasi,
      simpanDataKampus,
      tandaiLengkap,
      daftarVerifikasi,
      lihatKtm,
      tinjauVerifikasi,
      laporkan,
      daftarLaporan,
      tinjauLaporan,
      tandaiKomisiCair,
      daftarBarangReview,
      putuskanBarang,
      bukaKasusLaporan,
      ubahAktifPengguna,
      daftarPenggunaAdmin,
      daftarAdminLog,
      notifikasi,
      jumlahNotifikasiBelumDibaca,
      tandaiNotifikasiDibaca,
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
      bayarQR,
      konfirmasiBayarQR,
      cancelTransaction,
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
