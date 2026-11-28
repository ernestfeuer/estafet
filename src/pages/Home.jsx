import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Armchair,
  ArrowRight,
  BookOpen,
  LayoutGrid,
  Plug,
  Search,
  Shapes,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import TopBar from '../components/TopBar.jsx'
import ItemCard from '../components/ItemCard.jsx'
import FilterSheet from '../components/FilterSheet.jsx'
import { CATEGORIES } from '../data/dummy.js'
import { useApp } from '../context/AppContext.jsx'

const DEFAULT_FILTER = { jarakM: 0, urutan: 'terbaru', kondisi: '' }

const CATEGORY_ICONS = {
  Semua: LayoutGrid,
  Furnitur: Armchair,
  Elektronik: Plug,
  Dapur: Utensils,
  Buku: BookOpen,
  Lainnya: Shapes,
}

function BannerArt() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="h-20 w-20 shrink-0 lg:h-28 lg:w-28"
      aria-hidden="true"
    >
      <path d="M30 20 L52 10 L74 20 L52 30 Z" fill="#14301A" />
      <rect x="44" y="22" width="16" height="10" rx="4" fill="#14301A" />
      <path d="M70 22 V36" stroke="#14301A" strokeWidth="3" strokeLinecap="round" />
      <rect x="14" y="46" width="40" height="10" rx="4" fill="#14301A" />
      <rect x="18" y="54" width="32" height="20" rx="5" fill="#FFFFFF" />
      <path d="M18 62 H50" stroke="#A4CF3A" strokeWidth="3" />
    </svg>
  )
}

export default function Home() {
  const { items } = useApp()
  const navigate = useNavigate()

  // Kata kunci bisa datang dari kolom cari di sidebar lewat parameter ?q=.
  const [searchParams] = useSearchParams()
  const qDariSidenav = searchParams.get('q') || ''

  const [keyword, setKeyword] = useState(qDariSidenav)
  const [category, setCategory] = useState('Semua')
  const [filter, setFilter] = useState(DEFAULT_FILTER)
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    if (qDariSidenav) setKeyword(qDariSidenav)
  }, [qDariSidenav])

  const visibleItems = useMemo(() => {
    const query = keyword.trim().toLowerCase()

    const filtered = items.filter((item) => {
      if (category !== 'Semua' && item.kategori !== category) return false
      if (query && !item.nama.toLowerCase().includes(query)) return false
      if (filter.jarakM && item.jarakM > filter.jarakM) return false
      if (filter.kondisi && item.kondisi !== filter.kondisi) return false
      return true
    })

    if (filter.urutan === 'terendah') {
      return [...filtered].sort((a, b) => a.harga - b.harga)
    }
    if (filter.urutan === 'tertinggi') {
      return [...filtered].sort((a, b) => b.harga - a.harga)
    }
    return filtered
  }, [items, keyword, category, filter])

  // Kategori sekarang hanya menyaring di tempat. Halaman Buku punya
  // jalurnya sendiri supaya chip tidak melempar pengguna ke halaman lain.
  const onSelectCategory = (name) => {
    setCategory(name)
  }

  return (
    <Page>
      <TopBar />

      <section className="relative mt-4 overflow-hidden rounded-banner bg-lime p-4 lg:mt-6 lg:p-8">
        <span className="absolute -right-8 -top-10 h-28 w-28 rounded-chip bg-white/30 lg:-right-10 lg:-top-16 lg:h-48 lg:w-48" />
        <span className="absolute -bottom-12 right-8 h-24 w-24 rounded-chip bg-white/20 lg:-bottom-20 lg:right-24 lg:h-40 lg:w-40" />

        <div className="relative flex items-start gap-2 lg:items-center lg:gap-10">
          <div className="min-w-0 flex-1">
            <p className="inline-flex rounded-chip bg-forest px-2.5 py-1 text-caption font-bold text-white">
              Musim wisuda
            </p>
            <h1 className="mt-2 text-section leading-snug text-forest lg:mt-3 lg:max-w-[640px] lg:text-title">
              23 hari lagi menuju masa wisuda!
            </h1>
            <p className="mt-1 text-body text-forest lg:mt-2 lg:max-w-[560px]">
              Waktunya oper barang lamamu ke adik tingkat. Berbagi manfaat, kurangi beban
              pindahan.
            </p>
          </div>
          <BannerArt />
        </div>
      </section>

      <div className="mt-4 flex h-[52px] items-center rounded-chip bg-surface shadow-float lg:mt-6 lg:h-14 lg:max-w-[680px]">
        <Search size={20} strokeWidth={2} className="ml-4 shrink-0 text-text-muted" />
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari barang kos atau buku..."
          aria-label="Cari barang kos atau buku"
          className="h-full w-full min-w-0 bg-transparent px-3 text-body text-forest placeholder:text-text-muted focus:outline-none"
        />
        <span className="h-6 w-px bg-border" />
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          aria-label="Filter"
          className="flex h-full w-14 shrink-0 items-center justify-center rounded-r-chip text-forest transition-colors duration-150 hover:bg-lime-tint"
        >
          <SlidersHorizontal size={20} strokeWidth={2} />
        </button>
      </div>

      {/* py-1 memberi ruang agar area sentuh chip yang diperluas tidak terpotong overflow-x.
          Di desktop chip dibungkus ke baris baru, bukan digulir. */}
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
        {CATEGORIES.map((name) => {
          const active = category === name
          const Icon = CATEGORY_ICONS[name] || Shapes
          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelectCategory(name)}
              className={`chip shrink-0 ${active ? 'chip-active' : 'chip-idle'}`}
            >
              <Icon size={16} strokeWidth={2} />
              {name}
            </button>
          )
        })}
      </div>

      {/* Jalur khusus buku: cari per jurusan dan semester */}
      <Link
        to="/buku"
        className="mt-3 flex items-center gap-3 rounded-photo border border-border bg-surface p-3 transition-colors duration-150 hover:bg-lime-tint"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
          <BookOpen size={20} strokeWidth={2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-card text-forest">Buku kuliah semester ini</span>
          <span className="block text-caption text-text-muted">
            Cari sesuai jurusan dan semestermu
          </span>
        </span>
        <ArrowRight size={18} strokeWidth={2} className="shrink-0 text-forest" />
      </Link>

      <div className="mt-5 lg:mt-8">
        <h2 className="text-section text-forest lg:text-title">Terbaru di dekatmu</h2>
      </div>
      {visibleItems.length === 0 ? (
        <div className="card mt-4 p-6 text-center">
          <p className="text-body text-text-muted">
            Belum ada barang yang cocok. Pasang permintaan, siapa tahu ada yang punya.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dicari')}
            className="btn-primary mt-4 lg:mx-auto lg:max-w-[280px]"
          >
            Ke Papan Dicari
          </button>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 lg:mt-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
          {visibleItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filter={filter}
        onChange={setFilter}
        onReset={() => setFilter(DEFAULT_FILTER)}
      />
    </Page>
  )
}
