import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Page from '../components/Page.jsx'

const ISI = {
  privasi: {
    judul: 'Kebijakan Privasi',
    tanggal: '17 Desember 2026',
    ringkas:
      'Estafet menggunakan data akun, iklan, dan percakapan untuk mempertemukan penjual dan pembeli serta membantu pengelola meninjau laporan.',
    bagian: [
      {
        judul: 'Akun dan penyimpanan',
        poin: [
          'Pada layanan online, Supabase mengelola sesi masuk dan menyimpan data akun serta aktivitasmu. Menutup atau memuat ulang halaman tidak menghapus data tersebut.',
          'Jika kamu masuk dengan Google, informasi akun seperti nama dan email digunakan untuk membuat atau mengenali akun Estafet.',
          'Mode demo memakai data contoh. Jangan masukkan identitas asli saat mencoba demo.',
        ],
      },
      {
        judul: 'Yang terlihat oleh orang lain',
        poin: [
          'Nama, foto profil, informasi kampus, status verifikasi dan ulasan dapat terlihat oleh pengguna lain.',
          'Iklan, foto barang, harga, kondisi, dan lokasi serah terima dapat dilihat pengunjung. Hindari mencantumkan alamat rumah atau data pribadi di iklan.',
        ],
      },
      {
        judul: 'Verifikasi mahasiswa',
        poin: [
          'Verifikasi bersifat opsional. Pengelola mencocokkan nama, NIM dan informasi kampus dengan foto KTM. Tutupi informasi lain sebelum mengunggah.',
          'Sistem menyimpan hasil pengolahan NIM untuk mengecek duplikasi serta empat karakter terakhirnya. NIM lengkap dapat tetap terlihat pada foto.',
          'Foto KTM disimpan terpisah dari foto iklan di penyimpanan privat dengan akses untuk pemilik dan admin. Menutup pratinjau tidak menghapus berkas di server.',
        ],
      },
      {
        judul: 'Percakapan, transaksi, dan laporan',
        poin: [
          'Pesan disimpan agar kedua pihak dapat melanjutkan percakapan. Riwayat transaksi mencatat barang, pihak yang terlibat, dan perkembangan pesanan.',
          'Jangan kirim kata sandi, kode masuk, atau foto dokumen identitas melalui chat.',
          'Pengelola dapat memeriksa isi laporan dan identitas pelapor untuk menindaklanjuti masalah.',
        ],
      },
      {
        judul: 'Mengelola informasi',
        poin: [
          'Kamu dapat memperbarui data profil dan mengelola iklan melalui menu Profil.',
          'Pilih “Laporkan barang ini” pada halaman barang untuk melaporkan iklan yang bermasalah.',
        ],
      },
    ],
  },
  ketentuan: {
    judul: 'Syarat & Ketentuan',
    tanggal: '17 Desember 2026',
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
          'Jika memungkinkan, bicarakan masalah dengan lawan transaksi melalui chat.',
          'Gunakan tombol “Laporkan percakapan” di chat atau “Laporkan barang ini” di halaman barang. Jelaskan kejadian tanpa mencantumkan data pribadi.',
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
    <Page width="reading" bare>
      <div className="flex items-center gap-2">
        <Link
          to="/profil"
          aria-label="Kembali ke profil"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-forest transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-title text-forest">{isi.judul}</h1>
          <p className="mt-0.5 text-caption text-text-muted">
            Terakhir diperbarui {isi.tanggal}
          </p>
        </div>
      </div>

      <p className="mt-3 rounded-photo bg-lime-tint p-4 text-body text-forest">
        {isi.ringkas}
      </p>

      <div className="mt-5 divide-y divide-border rounded-card border border-border bg-surface px-5 sm:px-7">
        {isi.bagian.map((bagian) => (
          <section key={bagian.judul} className="py-5">
            <h2 className="text-card text-forest">{bagian.judul}</h2>
            <ul className="mt-2 space-y-2">
              {bagian.poin.map((teks) => (
                <li
                  key={teks}
                  className="flex gap-3 text-body leading-6 text-text-muted"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-chip bg-lime" />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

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
