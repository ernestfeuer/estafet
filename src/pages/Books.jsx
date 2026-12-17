import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MapPin } from 'lucide-react'
import Page from '../components/Page.jsx'
import ProductImage from '../components/ProductImage.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { MAJORS } from '../data/dummy.js'
import { formatPrice, formatDistance } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

const SEMESTERS = ['Semua', '1', '2', '3', '4', '5', '6', '7', '8']

export default function Books() {
  const { books } = useApp()
  const [jurusan, setJurusan] = useState('Semua')
  const [semester, setSemester] = useState('Semua')

  const visibleBooks = books.filter((book) => {
    if (book.status === 'draft') return false
    if (jurusan !== 'Semua' && book.jurusan !== jurusan) return false
    if (semester !== 'Semua' && String(book.semester) !== semester) return false
    return true
  })

  return (
    <Page>
      <div className="flex items-center gap-2">
        <Link
          to="/"
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-forest transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-title text-forest">Buku</h1>
          <p className="mt-0.5 text-caption text-text-muted">
            Cari buku sesuai jurusan dan semestermu.
          </p>
        </div>
      </div>

      <section className="mt-4 lg:mt-6">
        <p className="label">Jurusan</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={jurusan === 'Semua'} onClick={() => setJurusan('Semua')}
            className={`chip ${jurusan === 'Semua' ? 'chip-active' : 'chip-idle'}`}
          >
            Semua jurusan
          </button>
          {MAJORS.map((major) => (
            <button
              key={major}
              type="button"
              aria-pressed={jurusan === major} onClick={() => setJurusan(major)}
              className={`chip ${jurusan === major ? 'chip-active' : 'chip-idle'}`}
            >
              {major}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <p className="label">Semester</p>
        {/* py-1 memberi ruang agar area sentuh chip yang diperluas tidak terpotong overflow-x.
            Di desktop chip dibungkus, tidak digulir. */}
        <div className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          {SEMESTERS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={semester === value} onClick={() => setSemester(value)}
              className={`chip shrink-0 ${semester === value ? 'chip-active' : 'chip-idle'}`}
            >
              {value === 'Semua' ? 'Semua semester' : `Semester ${value}`}
            </button>
          ))}
        </div>
      </section>

      {visibleBooks.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            art="search"
            title="Belum ada buku yang cocok"
            description="Pasang permintaan, siapa tahu ada yang punya."
            action={
              <Link to="/dicari" className="btn-primary">
                Ke Papan Dicari
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:mt-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleBooks.map((book) => (
            <Link
              key={book.id}
              to={`/barang/${book.id}`}
              className="card flex gap-3 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/25"
            >
              <div className="h-28 w-20 shrink-0 overflow-hidden rounded-thumb bg-cream">
                <ProductImage item={book} className="h-full w-full !bg-cream !object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 text-card text-forest">{book.nama}</h2>
                <p className="mt-1 text-caption text-text-muted">
                  {book.mataKuliah} · Semester {book.semester}
                </p>
                <p className="mt-1 text-price text-forest">{formatPrice(book.harga)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-chip bg-lime-tint px-2 py-0.5 text-caption font-semibold text-forest">
                    {book.kondisi}
                  </span>
                  <span className="inline-flex items-center gap-1 text-caption text-text-muted">
                    <MapPin size={13} strokeWidth={2} />
                    {formatDistance(book.jarakM)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Page>
  )
}
