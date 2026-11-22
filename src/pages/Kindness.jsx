import { Link } from 'react-router-dom'
import { ArrowLeft, Gift, HandHeart } from 'lucide-react'
import Page from '../components/Page.jsx'
import ProductImage from '../components/ProductImage.jsx'
import StatusChip from '../components/StatusChip.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { donationPartners } from '../data/dummy.js'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function Kindness() {
  const { items } = useApp()
  const donatedItems = items.filter((item) => item.status === 'didonasikan')

  return (
    <Page width="medium">
      <div className="flex items-center gap-2">
        <Link
          to="/profil"
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface text-forest shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-title text-forest">Estafet Kebaikan</h1>
          <p className="mt-0.5 text-caption text-text-muted">
            Barang yang disalurkan ke program amal kampus.
          </p>
        </div>
      </div>

      <section className="relative mt-4 overflow-hidden rounded-banner bg-lime-tint p-5 text-center lg:mt-6 lg:p-8">
        <span className="absolute -right-8 -top-10 h-24 w-24 rounded-chip bg-lime/40 lg:-right-6 lg:-top-14 lg:h-40 lg:w-40" />
        <span className="absolute -bottom-12 -left-6 h-20 w-20 rounded-chip bg-lime/30 lg:-bottom-16 lg:h-32 lg:w-32" />

        <div className="relative lg:flex lg:items-center lg:gap-8 lg:text-left">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-chip bg-lime text-forest lg:mx-0 lg:h-16 lg:w-16">
            <HandHeart size={24} strokeWidth={2} />
          </span>
          <div>
            <p className="mt-3 text-[32px] font-extrabold leading-none text-forest lg:mt-0">
              {donatedItems.length}
            </p>
            <p className="mt-1 text-body text-forest">barang sudah didonasikan</p>
          </div>
          <p className="mx-auto mt-2 max-w-[300px] text-caption text-text-muted lg:ml-auto lg:mr-0 lg:mt-0 lg:max-w-[320px] lg:text-right">
            Barang yang tidak terjual lebih dari 30 hari disalurkan ke program amal kampus.
          </p>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-section text-forest">Mitra penerima</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {donationPartners.map((partner) => (
            <article key={partner.id} className="card flex items-center gap-3 p-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
                <Gift size={20} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-card text-forest">{partner.nama}</p>
                <p className="text-caption text-text-muted">{partner.keterangan}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-section text-forest">Barang yang disalurkan</h2>
        {donatedItems.length === 0 ? (
          <div className="mt-2">
            <EmptyState
              art="handoff"
              title="Belum ada barang yang disalurkan"
              description="Nyalakan donasi otomatis saat memasang barang untuk ikut program ini."
            />
          </div>
        ) : (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {donatedItems.map((item) => (
              <article key={item.id} className="card flex items-center gap-3 p-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-thumb bg-lime-tint">
                  <ProductImage item={item} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-card text-forest">{item.nama}</p>
                  <p className="text-price text-forest">{formatPrice(item.harga)}</p>
                  <div className="mt-1">
                    <StatusChip status={item.status} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </Page>
  )
}
