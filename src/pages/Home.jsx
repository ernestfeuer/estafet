import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Armchair,
  ChevronRight,
  X,
  BookOpen,
  LayoutGrid,
  Plug,
  Search,
  Shapes,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import BannerCarousel from '../components/BannerCarousel.jsx'
import InstallApp from '../components/InstallApp.jsx'
import TopBar from '../components/TopBar.jsx'
import ItemCard from '../components/ItemCard.jsx'
import FilterSheet from '../components/FilterSheet.jsx'
import { CATEGORIES, CONDITIONS } from '../data/dummy.js'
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

export default function Home() {
  const { items } = useApp()
  const navigate = useNavigate()

  const [params, setParams] = useSearchParams()
  const keyword = params.get('q') || ''
  const category = CATEGORIES.find((name) => name === params.get('kategori')) || 'Semua'
  const filter = {
    jarakM: [500, 1000, 2000].find((n) => String(n) === params.get('jarakM')) || 0,
    kondisi: CONDITIONS.find((value) => value === params.get('kondisi')) || '',
    urutan: ['terendah', 'tertinggi'].includes(params.get('urutan')) ? params.get('urutan') : 'terbaru',
  }
  const [draft, setDraft] = useState(null)
  const jumlahFilter = [filter.jarakM, filter.kondisi, filter.urutan !== 'terbaru'].filter(Boolean).length
  const mencari = Boolean(keyword.trim() || jumlahFilter || category !== 'Semua')

  function update(values) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (!value || value === DEFAULT_FILTER[key] || (key === 'kategori' && value === 'Semua')) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    setParams(next, { replace: true })
  }

  const reset = () => update({ ...DEFAULT_FILTER, kategori: 'Semua', q: '' })
  const query = keyword.trim().toLowerCase()
  const visibleItems = items.filter((item) => {
    if (item.status === 'draft') return false
    if (category !== 'Semua' && item.kategori !== category) return false
    if (query && ![item.nama, item.kategori, item.jurusan].some((text) => text?.toLowerCase().includes(query))) return false
    if (filter.jarakM && item.jarakM > filter.jarakM) return false
    if (filter.kondisi && item.kondisi !== filter.kondisi) return false
    return true
  })
  if (filter.urutan === 'terendah') visibleItems.sort((a, b) => a.harga - b.harga)
  if (filter.urutan === 'tertinggi') visibleItems.sort((a, b) => b.harga - a.harga)

  return (
    <Page>
      <TopBar>
        <div role="search" className="order-last flex h-12 w-full items-center rounded-photo border border-forest/20 bg-surface focus-within:border-forest focus-within:ring-2 focus-within:ring-lime lg:order-first lg:h-[52px] lg:flex-1">
          <Search size={20} className="ml-4 shrink-0 text-text-muted" />
          <input
            value={keyword}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="Cari barang atau buku"
            aria-label="Cari barang, buku, atau jurusan"
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-body text-forest placeholder:text-text-muted focus:outline-none"
          />
          {keyword && (
            <button type="button" aria-label="Hapus pencarian" onClick={() => update({ q: '' })}
              className="grid h-11 w-11 shrink-0 place-items-center text-text-muted">
              <X size={18} />
            </button>
          )}
          <span className="h-6 w-px bg-border" />
          <button
            type="button"
            onClick={() => setDraft(filter)}
            aria-label={jumlahFilter ? `Filter, ${jumlahFilter} aktif` : 'Filter'}
            className="flex h-full shrink-0 items-center justify-center gap-2 rounded-r-photo px-3 lg:px-5 text-body font-semibold text-forest hover:bg-lime-tint"
          >
            <SlidersHorizontal size={20} />
            <span className="hidden lg:inline">Filter</span>
            {jumlahFilter > 0 && <span className="rounded-chip bg-lime px-2 text-caption">{jumlahFilter}</span>}
          </button>
        </div>
      </TopBar>

      {!mencari && <BannerCarousel />}

      {/* py-1 memberi ruang agar area sentuh chip yang diperluas tidak terpotong overflow-x.
          Di desktop chip dibungkus ke baris baru, bukan digulir. */}
      <div className="-mx-4 mt-3 flex no-scrollbar gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
        {CATEGORIES.map((name) => {
          const active = category === name
          const Icon = CATEGORY_ICONS[name] || Shapes
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => update({ kategori: name })}
              className={`chip shrink-0 ${active ? 'chip-active' : 'chip-idle'}`}
            >
              <Icon size={16} strokeWidth={2} />
              {name}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 lg:mt-5">
        <h1 className="text-section text-forest lg:text-title" aria-live="polite">
          {mencari ? `${visibleItems.length} hasil` : 'Jelajahi barang'}
        </h1>
        {mencari && (
          <button type="button" onClick={reset} className="tap-44 text-body font-semibold text-forest underline">
            Reset semua
          </button>
        )}
        {(!mencari || category === 'Buku') && (
          <Link to="/buku" className="tap-44 inline-flex items-center gap-1 text-caption font-bold text-forest hover:underline lg:text-body">
            <BookOpen className="hidden sm:block" size={17} /> Buku per jurusan <ChevronRight size={16} />
          </Link>
        )}
      </div>
      {jumlahFilter > 0 && (
        <p className="mt-2 text-body text-text-muted">
          {[filter.kondisi, filter.jarakM && `Maksimal ${filter.jarakM} m`,
            filter.urutan === 'terendah' && 'Harga terendah',
            filter.urutan === 'tertinggi' && 'Harga tertinggi'].filter(Boolean).join(' · ')}
        </p>
      )}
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
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:gap-y-8 xl:grid-cols-4">
          {visibleItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {!mencari && <InstallApp />}
      <FilterSheet
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        filter={draft || filter}
        onChange={setDraft}
        onReset={() => setDraft(DEFAULT_FILTER)}
        onApply={() => {
          update(draft)
          setDraft(null)
        }}
      />
    </Page>
  )
}
