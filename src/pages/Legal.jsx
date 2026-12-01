import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Page from '../components/Page.jsx'

// Dua halaman legal: Kebijakan Privasi dan Syarat & Ketentuan.
// Isinya sengaja jujur soal status prototipe: server dan akun sudah aktif,
// tetapi pembayaran masih simulasi QR tanpa gateway. Bagian yang akan
// berubah saat rilis ditandai dengan "Setelah versi online aktif".
const TERAKHIR = '22 November 2026'

const ISI = {
  privasi: {
    judul: 'Kebijakan Privasi',
    ringkas:
      'Kami hanya memakai data yang benar-benar dibutuhkan untuk mempertemukan penjual dan pembeli di kampus.',
    bagian: [
      {
        judul: 'Data yang diproses saat ini',
        poin: [
          'Versi prototipe ini belum punya server. Semua data yang kamu isi (barang, chat, transaksi) hanya tersimpan di memori peramban di perangkatmu dan hilang saat halaman dimuat ulang.',
          'Data contoh mahasiswa pada aplikasi ini adalah fiktif dan dipakai untuk memperagakan alur.',
        ],
      },
      {
        judul: 'Data yang akan diproses setelah versi online aktif',
        poin: [
          'Identitas kampus: nama, jurusan, angkatan, dan status verifikasi.',
          'Isi pasang iklan: nama barang, harga, kondisi, foto, dan lokasi serah-terima.',
          'Pesan chat antar pengguna dan riwayat transaksi.',
          'Data teknis secukupnya untuk menjaga layanan tetap aman, misalnya catatan masuk.',
        ],
      },
      {
        judul: 'Yang tidak kami lakukan',
        poin: [
          'Tidak menjual atau membagikan data pribadimu ke pengiklan.',
          'Tidak melacak lokasi secara terus-menerus. Jarak yang tampil hanya perkiraan kasar, bukan titik GPS.',
          'Tidak membaca pesan chat untuk tujuan komersial.',
        ],
      },
      {
        judul: 'Foto dan pesan',
        poin: [
          'Foto kondisi barang ditampilkan ke pengguna lain karena memang itu tujuan unggahannya.',
          'Pesan chat hanya bisa dibaca kamu dan lawan bicaramu.',
          'Jangan pernah mengirim nomor rekening, kata sandi, atau foto KTP lewat chat.',
        ],
      },
      {
        judul: 'Hakmu',
        poin: [
          'Meminta salinan data yang kamu berikan.',
          'Meminta penghapusan akun beserta data yang melekat padanya.',
          'Melaporkan iklan atau pengguna yang melanggar aturan.',
        ],
      },
      {
        judul: 'Masa penyimpanan',
        poin: [
          'Data transaksi disimpan selama diperlukan untuk menyelesaikan sengketa dan memenuhi kewajiban hukum.',
          'Data yang tidak lagi diperlukan akan dihapus.',
        ],
      },
    ],
  },
  ketentuan: {
    judul: 'Syarat & Ketentuan',
    ringkas:
      'Estafet mempertemukan mahasiswa yang ingin mengestafetkan barang. Uang dan barang berpindah langsung antar pengguna, bukan lewat kami.',
    bagian: [
      {
        judul: 'Peran Estafet',
        poin: [
          'Estafet adalah papan pertemuan, bukan toko. Kami tidak memegang uang, tidak mengirim barang, dan tidak menjamin kualitas barang.',
          'Kesepakatan harga, waktu, dan tempat serah-terima dibuat langsung oleh penjual dan pembeli.',
        ],
      },
      {
        judul: 'Kewajiban penjual',
        poin: [
          'Mengunggah foto barang yang benar-benar milikmu, termasuk bagian yang lecet atau rusak.',
          'Menuliskan kekurangan barang secara jujur. Menyembunyikan kerusakan adalah pelanggaran.',
          'Menyerahkan barang sesuai kondisi yang dijanjikan.',
        ],
      },
      {
        judul: 'Kewajiban pembeli',
        poin: [
          'Memeriksa barang saat serah-terima, sebelum menekan "Barang diterima".',
          'Membayar sesuai kesepakatan.',
          'Tidak menekan "Barang diterima" sebelum barang benar-benar diterima.',
        ],
      },
      {
        judul: 'Penahanan dan pembatalan',
        poin: [
          'Setelah kamu menekan "Pesan", barang ditahan untukmu selama 24 jam.',
          'Kalau tidak ada kabar sampai batas waktu, pesanan batal otomatis dan barang kembali tersedia.',
          'Pembatalan sepihak tidak bisa dilakukan setelah penjual menandai barang sudah diserahkan.',
        ],
      },
      {
        judul: 'Pembayaran QR (simulasi)',
        poin: [
          'Estafet menampilkan QRIS contoh sebagai kode pembayaran untuk simulasi. Jangan memakainya untuk transfer uang sungguhan.',
          'Tidak ada dana yang benar-benar berpindah melalui Estafet. Pembayaran riil, bila ada, dilakukan langsung antar pengguna di luar aplikasi.',
          'Status "sudah bayar" hanya dicatat setelah pembeli menandainya dan penjual mengonfirmasi.',
          'Komisi yang ditampilkan adalah simulasi untuk keperluan demo, bukan biaya yang benar-benar dipungut.',
        ],
      },
      {
        judul: 'Barang yang dilarang',
        poin: [
          'Senjata, obat terlarang, dan barang yang melanggar hukum.',
          'Barang hasil curian atau barang yang bukan milikmu.',
          'Dokumen palsu, ijazah, dan surat resmi.',
          'Hewan hidup, obat keras, serta barang dewasa.',
        ],
      },
      {
        judul: 'Sengketa',
        poin: [
          'Bicarakan dulu lewat chat. Sebagian besar masalah selesai di tahap ini.',
          'Kalau tidak selesai, laporkan lewat menu Profil dengan menyertakan bukti chat dan foto.',
          'Pelanggaran berulang berakibat peringatan sampai pemblokiran akun.',
        ],
      },
      {
        judul: 'Perubahan ketentuan',
        poin: [
          'Ketentuan bisa diperbarui. Perubahan penting akan diberitahukan di aplikasi.',
          'Dengan terus memakai Estafet, kamu dianggap menyetujui ketentuan yang berlaku.',
        ],
      },
    ],
  },
}

export default function Legal({ kind = 'privasi' }) {
  const isi = ISI[kind] || ISI.privasi

  return (
    <Page width="medium" bare>
      <div className="flex items-center gap-2">
        <Link
          to="/profil"
          aria-label="Kembali ke profil"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface text-forest shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-title text-forest">{isi.judul}</h1>
          <p className="mt-0.5 text-caption text-text-muted">
            Terakhir diperbarui {TERAKHIR}
          </p>
        </div>
      </div>

      <p className="mt-3 rounded-photo bg-lime-tint p-4 text-body text-forest">
        {isi.ringkas}
      </p>

      <div className="mt-4 space-y-4">
        {isi.bagian.map((bagian) => (
          <section key={bagian.judul} className="card p-4">
            <h2 className="text-card text-forest">{bagian.judul}</h2>
            <ul className="mt-2 space-y-2">
              {bagian.poin.map((teks) => (
                <li
                  key={teks}
                  className="flex gap-2 text-body text-text-muted"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-chip bg-lime" />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-4 rounded-photo bg-cream p-4 text-caption text-text-muted">
        Ada pertanyaan soal privasi atau ketentuan ini? Sampaikan lewat menu
        Profil. Halaman ini akan diperbarui sebelum aplikasi dirilis di toko
        aplikasi.
      </p>

      <div className="mt-4 flex flex-wrap gap-2 pb-2">
        <Link to="/privasi" className="btn-secondary flex-1">
          Kebijakan Privasi
        </Link>
        <Link to="/ketentuan" className="btn-secondary flex-1">
          Syarat & Ketentuan
        </Link>
      </div>
    </Page>
  )
}
