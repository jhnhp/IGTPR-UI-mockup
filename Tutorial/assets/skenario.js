/**
 * Tutorial Geoportal IGT-PR - Skenario langkah per role (non-superadmin)
 *
 * Isi diringkas dari "User Manual Pengembangan Lanjutan Geoportal IGT-PR" (Termin II):
 * Bagian I (Umum), II (Operator), dan III (Admin), lalu disesuaikan dengan tampilan mockup.
 *
 * Dipakai oleh:
 *   - Tutorial/index.html dan Tutorial/<role>.html (daftar bab dan langkah),
 *   - salinan halaman mockup di Tutorial/halaman/ (mesin panduan, Tutorial/assets/tutorial.js).
 * Kode di level atas berkas ini tidak boleh memakai jQuery/Bootstrap karena juga dimuat
 * di halaman pilihan role; fungsi bantu (tut*) baru dipanggil di dalam halaman mockup.
 *
 * Bentuk satu langkah:
 *   h      : halaman mockup tempat langkah tampil (nama berkas, mis. 'kompilasi-data.html')
 *   t      : target sorotan: selektor jQuery, fungsi yang mengembalikan elemen, atau array
 *            keduanya (sorotan = gabungan). Kosong = kartu di tengah layar.
 *   j, isi : judul dan isi kartu (HTML); boleh fungsi(tur) untuk teks yang bergantung role
 *   pos    : posisi kartu yang diutamakan: 'bawah' | 'atas' | 'kanan' | 'kiri'
 *   lebar  : kartu lebar (untuk langkah di tengah layar dengan isi panjang)
 *   klik   : true = klik pada bagian yang disorot ikut melanjutkan tutorial
 *   modal  : nama modal tempat target berada; buka = fungsi pembuka modal bila belum terbuka
 *   sebelum / sesudah : fungsi yang dijalankan saat langkah mulai / ditinggalkan
 */

// Halaman mockup yang disalin ke Tutorial/halaman/ (lihat Tutorial/buat-tutorial.py)
var TUTORIAL_HALAMAN = [
    'index.html', 'kompilasi-data.html', 'integrasi-data.html', 'self-assessment.html',
    'unggah-derivatif.html', 'list-data-derivatif.html', 'verifikasi-derivatif.html', 'peta-igt.html'
];

/* ----------------------------------------------------
   Fungsi bantu (dipanggil di dalam halaman mockup)
---------------------------------------------------- */
function tutBukaSidebar() {
    if (window.innerWidth < 992) $('body').addClass('sidebar-show');
}
function tutTutupSidebar() {
    if (window.innerWidth < 992) $('body').removeClass('sidebar-show');
}
function tutBukaDetailPeta() {
    if (!$('#beranda-detail').hasClass('is-buka')) $('#beranda-detail-toggle').trigger('click');
}
function tutBukaDropdown(wadah) {
    var t = document.querySelector(wadah + ' [data-bs-toggle="dropdown"]');
    if (t && window.bootstrap) bootstrap.Dropdown.getOrCreateInstance(t).show();
}
function tutBukaTambah() {
    $('[data-aksi-kepala="tambah"]').first().trigger('click');
}
function tutItemIgt(igt) {
    return $('.igt-komp-item').filter(function() { return $(this).attr('data-igt') === igt; });
}
// Baris berkas pada akordeon Kompilasi/Integrasi Data, mis. tutBaris('Bidang Tanah', 'Terupload')
function tutBaris(igt, status) {
    return tutItemIgt(igt).find('tbody tr').filter(function() {
        return $.trim($(this).find('.igt-pil--status').text()) === status;
    }).first();
}
// Buka akordeon IGT (filter status & pencarian dikosongkan dulu agar barisnya tampil)
function tutBukaItem(igt) {
    var $status = $('#komp-status');
    if ($status.val()) $status.val('').trigger('change');
    var $cari = $('#komp-cari');
    if ($cari.val()) $cari.val('').trigger('input');
    var $item = tutItemIgt(igt);
    if ($item.length && !$item.hasClass('is-open')) $item.find('.igt-komp-item__kepala').trigger('click');
}
function tutKlikAksi(igt, status, aksi) {
    tutBukaItem(igt);
    tutBaris(igt, status).find('[data-komp-aksi="' + aksi + '"]').trigger('click');
}
// Satu bagian form di modal: judul ke-n beserta isian di bawahnya
function tutBagianForm(n) {
    return function() {
        var $judul = $('#crud-modal .igt-crud-form__judul');
        var $awal = $judul.eq(n);
        return $awal.add($awal.nextUntil($judul.eq(n + 1)));
    };
}
// Isian contoh pada form Tambah Data Kompilasi (Tutorial/assets/tambahan.js)
function tutContoh(kunci) {
    if (window.tutWiz) tutWiz.contoh(kunci);
}

/* ----------------------------------------------------
   Potongan teks yang dipakai beberapa role
---------------------------------------------------- */
var TUT_TEKS = {
    tombol: '<p class="tut-kecil">Pindah langkah dengan tombol <strong>Lanjut</strong> atau tombol panah <kbd>&larr;</kbd> <kbd>&rarr;</kbd>. '
        + 'Klik <strong>Lewati tutorial</strong> untuk mengakhiri panduan dan menggunakan mockup secara langsung. '
        + 'Tekan <kbd>Esc</kbd> untuk menyembunyikan panduan sementara dan menjelajahi mockup secara mandiri.</p>',
    caraMasuk: '<ol class="tut-daftar-angka">'
        + '<li>Buka <strong>igtpr.atrbpn.go.id</strong>, lalu klik <strong>Login</strong> di halaman utama.</li>'
        + '<li>Masuk dengan akun <strong>SSO Kementerian ATR/BPN</strong>, yaitu akun ASN yang sama dengan aplikasi internal lainnya.</li>'
        + '<li>Setelah berhasil, Anda langsung diarahkan ke Dashboard seperti halaman ini.</li></ol>',
    alur: function(sorot) {
        var tahap = [
            ['operator', 'Kompilasi', 'Operator mengunggah data melalui menu Kompilasi Data.'],
            ['admin', 'Verifikasi kompilasi', 'Admin/Super Admin memeriksa dan memvalidasi data hingga berstatus Terkompilasi.'],
            ['admin', 'Integrasi', 'Data terkompilasi otomatis masuk Integrasi Data, diperiksa 5 poin kesesuaian hingga Terintegrasi.'],
            ['semua', 'Derivatif', 'Data terintegrasi dapat diolah menjadi data derivatif untuk analisis dan kebijakan.']
        ];
        return '<ol class="tut-alur">' + tahap.map(function(t, i) {
            return '<li class="' + (t[0] === sorot ? 'is-sorot' : '') + '"><span>' + (i + 1) + '</span><div><strong>' + t[1] + '</strong>' + t[2] + '</div></li>';
        }).join('') + '</ol>';
    },
    peta: '<ul class="tut-daftar">'
        + '<li>Klik <strong>provinsi</strong> untuk memperbesar dan melihat kabupaten/kota di dalamnya.</li>'
        + '<li>Klik <strong>kabupaten/kota</strong> untuk melihat rincian di tingkat itu.</li>'
        + '<li>Tombol <strong>Seluruh Indonesia</strong> mengembalikan tampilan nasional.</li></ul>',
    detailPeta: '<p>Panel ini merangkum wilayah yang sedang dilihat beserta daftar tema datanya. Saring daftar dengan kolom <strong>Cari</strong>, '
        + 'pilihan <strong>Jenis IGT</strong>, <strong>Wilayah</strong>, dan <strong>Tahun</strong>.</p>'
        + '<p class="tut-kecil">Saat tampilan diperbesar ke provinsi atau kabupaten/kota, tombol kembali (&#8630;) mengembalikan tampilan ke tingkat sebelumnya. '
        + 'Panel yang telah ditutup dapat dibuka kembali melalui tombol <strong>Detail Informasi</strong> di atas peta.</p>',
    statistikIgt: '<p>Rekap data IGT per jenis (Pertanahan / Tata Ruang), provinsi, kabupaten, jumlah bidang, dan luas (Ha).</p>'
        + '<ul class="tut-daftar">'
        + '<li><strong>Tabel / Grafik</strong>: grafik membandingkan jumlah data provinsi dan kabupaten untuk setiap tema.</li>'
        + '<li><strong>Cari</strong>: menyaring data berdasarkan kata kunci.</li>'
        + '<li><strong>Filter</strong>: tahap data, tahun renaksi, jenis IGT, basis & IGT spesifik, dan wilayah. Klik <strong>Terapkan</strong> untuk menerapkan atau <strong>Reset</strong> untuk mengosongkan filter.</li>'
        + '<li><strong>Data Berdasarkan…</strong> mengubah pengelompokan (IGT, provinsi, kabupaten/kota).</li>'
        + '<li><strong>Unduh Data</strong>: mengunduh data dalam format spreadsheet; <strong>View Full Table</strong>: menampilkan tabel dalam layar penuh.</li></ul>',
    statistikDerivatif: '<p>Rekap data derivatif per layer: provinsi, kabupaten, jumlah bidang, dan luas (Ha).</p>'
        + '<ul class="tut-daftar">'
        + '<li><strong>Cari</strong>: menyaring data berdasarkan nama layer derivatif.</li>'
        + '<li><strong>Tabel / Grafik</strong>: mengganti bentuk tampilan data.</li>'
        + '<li><strong>Filter</strong>: tahun, basis layer (bidang atau kawasan), layer, dan wilayah.</li>'
        + '<li><strong>Data Berdasarkan…</strong> mengubah pengelompokan (direktorat, provinsi, kabupaten/kota).</li>'
        + '<li><strong>Unduh Data</strong>: mengunduh data dalam format spreadsheet; <strong>View Full Table</strong>: menampilkan tabel dalam layar penuh.</li></ul>',
    notifikasi: '<p>Ikon lonceng menampilkan informasi dan pembaruan proses di Geoportal IGT-PR yang berkaitan dengan aktivitas akun Anda. '
        + 'Angka pada lonceng menunjukkan jumlah notifikasi baru.</p>',
    pemetaanAtribut: '<ul class="tut-daftar">'
        + '<li>Atribut bertanda <strong>*</strong> wajib dipetakan.</li>'
        + '<li>Atribut opsional yang tidak dipetakan otomatis diisi “-” (teks) atau 0 (angka).</li>'
        + '<li>Satu kolom SHP hanya boleh dipasangkan ke satu atribut.</li></ul>',
    baselineBidang: '<div class="tut-catatan"><strong>Data berbasis Bidang</strong> dicocokkan dengan baseline bidang tanah (ID bidang atau persentase tumpang susun). '
        + 'Apabila tidak sesuai, sistem menampilkan notifikasi <em>Gagal Unggah</em>.</div>',
    simulasi: '<p class="tut-kecil"><i class="ri-information-line"></i> Pada mockup ini, tombol simpan hanya berupa simulasi dan tidak mengirimkan data apa pun.</p>'
};

function tutStatus(daftar) {
    return '<ul class="tut-status">' + daftar.map(function(s) {
        return '<li><span class="tut-titik is-' + s[0] + '"></span><div><strong>' + s[1] + '</strong> ' + s[2] + '</div></li>';
    }).join('') + '</ul>';
}

function tutAkhir(ringkas) {
    return '<p>Anda telah mempelajari fungsi utama Geoportal IGT-PR untuk role ini:</p><ul class="tut-daftar tut-daftar--cek">'
        + ringkas.map(function(r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'
        + '<p class="tut-kecil">Mockup tetap dapat dijelajahi secara bebas. Penjelasan selengkapnya tersedia dalam User Manual Pengembangan Lanjutan Geoportal IGT-PR.</p>'
        + '<div class="tut-akhir">'
        + '<button type="button" class="tut-tombol" data-tut="ulang"><i class="ri-restart-line"></i> Ulangi dari awal</button>'
        + '<a class="tut-tombol" href="Tutorial/index.html" target="_top" data-tut-biarkan><i class="ri-user-shared-line"></i> Pilih role lain</a>'
        + '</div>';
}

/* ----------------------------------------------------
   Kumpulan langkah yang dipakai beberapa role
---------------------------------------------------- */
function langkahMenu(halaman, berkas, judul, isi) {
    return { h: halaman, t: 'a.igt-nav__item[href="' + berkas + '"]', pos: 'kanan', klik: true, j: judul, isi: isi,
        klikTeks: 'Klik menu yang disorot untuk membukanya, atau tekan Lanjut untuk melanjutkan.', sebelum: tutBukaSidebar, sesudah: tutTutupSidebar };
}

function langkahNotifikasi() {
    return { h: 'index.html', t: ['.dropdown-notification', '.dropdown-notification .dropdown-menu'], pos: 'kiri', j: 'Notifikasi',
        isi: TUT_TEKS.notifikasi, sebelum: function() { tutBukaDropdown('.dropdown-notification'); } };
}

// Peta IGT (mockup Layanan Peta, peta-igt.html). Analysis & Geoprocessing sengaja tidak dibahas.
function tutPeta(nama) {
    var arg = [].slice.call(arguments, 1);
    return function() {
        if (!window.PetaIgt) return;
        PetaIgt.tutupSemua();
        if (nama) PetaIgt[nama].apply(null, arg);
    };
}
function langkahPetaIgt(dari) {
    var h = 'peta-igt.html';
    return [
        langkahMenu(dari, h, 'Buka Peta IGT',
            '<p><strong>Peta IGT</strong> membuka Layanan Peta Geoportal IGT-PR: yang digunakan untuk menampilkan, menelusuri, dan membandingkan data IGT secara langsung di peta.</p>'
            + '<p class="tut-kecil">Di aplikasi asli, menu ini membuka <strong>igtpr.atrbpn.go.id/layanan</strong> di tab baru. Dalam tutorial ini, menu tersebut membuka halaman tiruannya.</p>'),
        { h: h, t: '#pm-header > div:first', pos: 'bawah', sebelum: tutPeta(), j: 'Layanan Peta IGT-PR',
            isi: '<p>Halaman ini menggunakan akun SSO yang sama dengan Dashboard sehingga Anda tidak perlu login ulang.</p>'
                + '<p>Tautan <strong>Dashboard</strong> pada header mengarahkan Anda kembali ke halaman pengelolaan data.</p>' },
        { h: h, t: '#pm-cari-wrap', pos: 'kiri', sebelum: tutPeta(), j: 'Cari lokasi',
            isi: '<p>Ketik nama provinsi, kabupaten/kota, desa, atau dusun di kolom <strong>Cari lokasi</strong>, lalu pilih salah satu saran yang muncul. Peta akan diperbesar ke lokasi tersebut dan diberi penanda.</p>'
                + '<p class="tut-kecil">Pada mockup, pencarian terbatas pada nama provinsi dan kabupaten/kota, misalnya “Sleman”.</p>' },
        { h: h, t: ['#pm-btn-filter', '#pm-filter-panel'], pos: 'kiri', sebelum: tutPeta('bukaFilter'), j: 'Filter Wilayah Administrasi',
            isi: '<p>Klik ikon di sebelah kiri kolom pencarian untuk membuka filter. Pilih <strong>Provinsi</strong> lalu <strong>Kota/Kabupaten</strong> (opsional), kemudian klik <strong>Terapkan Filter</strong>.</p>'
                + '<p>Peta akan diperbesar ke wilayah tersebut dan layer hanya menampilkan data di dalamnya. <strong>Reset Filter</strong> mengembalikan tampilan ke seluruh Indonesia.</p>' },
        { h: h, t: '#pm-layer', pos: 'kanan', sebelum: tutPeta('aturLayerMgmt', true), j: 'Layer Management',
            isi: '<p>Panel ini memuat daftar layer yang sedang ditampilkan di peta, dikelompokkan per kategori (<strong>IGT Pertanahan</strong>, <strong>IGT Tata Ruang</strong>, dan seterusnya). '
                + 'Angka di samping nama kategori menunjukkan jumlah layer; klik judul kategori untuk menutup atau membukanya.</p>'
                + '<ul class="tut-daftar"><li><strong>Filter Layer</strong> menyaring daftar berdasarkan nama.</li>'
                + '<li>Tombol di kanan atas panel menyembunyikan Layer Management. Panel dapat ditampilkan kembali melalui ikon layer di sebelahnya.</li></ul>' },
        { h: h, t: '#pm-layer-daftar .pm-item:first', pos: 'kanan', sebelum: tutPeta('aturLayerMgmt', true), j: 'Mengatur satu layer',
            isi: '<ul class="tut-daftar">'
                + '<li><strong>Panah atas/bawah</strong> di sebelah kiri mengubah urutan layer. Layer teratas pada daftar ditampilkan paling atas di peta.</li>'
                + '<li><strong>Ikon gaya</strong> membuka pengaturan tampilan layer.</li>'
                + '<li><strong>Ikon mata</strong> menyembunyikan atau menampilkan layer tanpa menghapusnya.</li>'
                + '<li><strong>Ikon titik tiga (⋮)</strong> membuka menu layer.</li></ul>' },
        { h: h, t: ['#pm-layer-daftar .pm-item:first [data-menu]', '#pm-pop-layer'], pos: 'kanan', sebelum: tutPeta('bukaMenuLayer'), j: 'Menu layer',
            isi: '<ul class="tut-daftar">'
                + '<li><strong>Zoom to Fit</strong>: memperbesar peta ke seluruh cakupan data layer.</li>'
                + '<li><strong>View Data Table</strong>: membuka tabel atribut layer.</li>'
                + '<li><strong>Lihat Metadata</strong>: menampilkan keterangan data, seperti penanggung jawab dan tahun pemutakhiran.</li>'
                + '<li><strong>Delete Data Layer</strong>: mengeluarkan layer dari peta. Data aslinya tidak terhapus dan dapat ditambahkan kembali dari katalog.</li></ul>' },
        { h: h, t: '#pm-tabel', pos: 'kanan', sebelum: tutPeta('bukaTabel'), j: 'Data Table',
            isi: '<p>Tabel ini menampilkan atribut layer. Setiap layer di peta memiliki tab tersendiri di bagian atas.</p><ul class="tut-daftar">'
                + '<li><strong>Tampilkan Semua</strong> memunculkan seluruh kolom atribut.</li>'
                + '<li><strong>Filter</strong> menyaring baris berdasarkan kolom dan nilai.</li>'
                + '<li>Centang baris untuk menyorot objeknya di peta. Jumlah baris terpilih ditampilkan di bawah tabel, misalnya “2 dari 39 terpilih”.</li>'
                + '<li>Ikon di kanan atas digunakan untuk memperbesar tabel.</li></ul>' },
        { h: h, t: '#pm-btn-katalog', pos: 'kanan', klik: true, sebelum: tutPeta('aturLayerMgmt', true), j: 'Data Catalogue',
            isi: '<p>Klik <strong>Data Catalogue</strong> untuk memilih data IGT yang ingin ditampilkan di peta.</p>' },
        { h: h, t: '#pm-katalog-kategori', pos: 'kanan', sebelum: tutPeta('bukaKatalog'), j: 'Katalog Data',
            isi: '<p>Katalog berisi data IGT yang tersedia sesuai kewenangan satuan kerja Anda.</p><ul class="tut-daftar">'
                + '<li>Kolom kiri memuat <strong>kategori</strong> beserta jumlah datanya.</li>'
                + '<li>Di atas daftar ada pilihan <strong>urutan</strong> dan kolom <strong>pencarian</strong> nama IGT atau ditjen.</li>'
                + '<li>Tombol <strong>Semua / Basis bidang / Basis kawasan</strong> menyaring daftar menurut basis datanya.</li>'
                + '<li>Data dikelompokkan per ditjen penanggung jawab.</li></ul>' },
        { h: h, t: function() {
                var $k = $('.mk-kartu').filter(function() { return $.trim($(this).find('.mk-nama').text()) === 'Pemanfaatan Tanah'; });
                return $k.length && !$k.hasClass('di-peta') ? $k : $('.mk-kartu:not(.di-peta)').first();
            }, pos: 'bawah', klik: true, sebelum: tutPeta('bukaKatalog'), j: 'Tambahkan pada Peta',
            isi: '<p>Klik <strong>Tambahkan pada Peta</strong> untuk menampilkan data ini. Tombol tersebut berubah menjadi <strong>Hapus dari Peta</strong>, dan layer akan muncul di Layer Management.</p>'
                + '<p class="tut-kecil">Data berbasis bidang baru tampil saat peta diperbesar hingga tingkat zoom 14.</p>' },
        { h: h, t: ['#pm-btn-legend', '#mkLegend'], pos: 'kanan',
            sebelum: function() { tutPeta('pastikanLayer', 'Pemanfaatan Tanah')(); PetaIgt.aturLegend(true); }, j: 'Legend',
            isi: '<p>Ikon di samping Layer Management membuka <strong>Legend</strong>: arti warna dan simbol setiap layer yang tampil.</p>'
                + '<p class="tut-kecil">Klik nama layer untuk menutup atau membuka daftar kelasnya. Layer dengan banyak kelas dilengkapi kolom pencarian.</p>' },
        { h: h, t: ['#pm-btn-aoi', '#pm-pop-aoi'], pos: 'kanan', sebelum: tutPeta('bukaPop', 'pm-btn-aoi'), j: 'Create AOI',
            isi: '<p>AOI (<em>Area of Interest</em>) adalah area yang Anda tentukan sendiri dan ditampilkan sebagai overlay di atas peta, misalnya batas lokasi kegiatan.</p><ul class="tut-daftar">'
                + '<li><strong>Upload AOI</strong>: unggah Shapefile (ZIP), GeoJSON, atau GeoPackage.</li>'
                + '<li><strong>Digitasi AOI</strong>: gambar area langsung di peta.</li></ul>'
                + '<p class="tut-kecil">Overlay hanya ditampilkan di browser Anda dan tidak dikirim ke server.</p>' },
        { h: h, t: '#pm-aoi-upload', pos: 'atas', sebelum: tutPeta('mulaiAlat', 'upload'), j: 'Upload AOI',
            isi: '<p>Klik area unggah atau seret berkas ke area tersebut. Format yang didukung:</p><ul class="tut-daftar">'
                + '<li><strong>Shapefile</strong>: satu berkas .zip, atau .shp + .dbf + .prj dipilih sekaligus.</li>'
                + '<li><strong>GeoJSON</strong> (.geojson/.json) atau <strong>GeoPackage</strong> (.gpkg).</li></ul>'
                + '<p>Setelah diunggah, area ditampilkan di peta dan masuk ke grup <strong>Overlay</strong> pada Layer Management dengan nama berkasnya. '
                + 'Overlay tersebut dapat disembunyikan, diperbesar, atau dihapus melalui menu ⋮.</p>'
                + '<p class="tut-kecil">Pada mockup, isi berkas tidak diproses; peta menampilkan area contoh di bagian tengah.</p>' },
        { h: h, t: '#pm-aoi-digitasi', pos: 'atas', sebelum: function() { tutPeta('mulaiAlat', 'digitasi')(); PetaIgt.contohGambar(); }, j: 'Digitasi AOI',
            isi: '<p>Klik peta untuk menambah titik (minimal 3). Klik titik yang telah dibuat untuk menghapusnya. Beri nama area, lalu klik <strong>Simpan Overlay</strong>: '
                + 'area tersimpan di grup <strong>Overlay</strong> pada Layer Management.</p><p class="tut-kecil">Area contoh telah digambar. Tekan <kbd>Esc</kbd> untuk menyembunyikan panduan dan mencobanya secara langsung.</p>' },
        { h: h, t: ['#pm-btn-ukur', '#pm-pop-ukur'], pos: 'kanan', sebelum: tutPeta('bukaPop', 'pm-btn-ukur'), j: 'Pengukuran',
            isi: '<ul class="tut-daftar"><li><strong>Panjang</strong>: klik titik-titik di peta untuk mengukur panjang garis.</li>'
                + '<li><strong>Luas</strong>: gambar area untuk mengukur luasnya.</li></ul>'
                + '<p>Hasil pengukuran ditampilkan di panel bawah dengan pilihan satuan (meter, kilometer, hektare). Klik <strong>Reset</strong> untuk mengulang pengukuran.</p>' },
        { h: h, t: ['#pm-btn-basemap', '#pm-pop-basemap'], pos: 'kiri', sebelum: tutPeta('bukaPop', 'pm-btn-basemap'), j: 'Change Basemap',
            isi: '<p>Ganti peta dasar sesuai kebutuhan: <strong>Light</strong>, <strong>Liberty</strong>, <strong>Dark</strong>, <strong>Satellite</strong> (citra satelit), '
                + '<strong>Peta Dasar WMS</strong>, atau <strong>Peta Dasar TMI</strong>. Layer data tetap ditampilkan saat basemap diganti.</p>' },
        { h: h, t: '#pm-kontrol', pos: 'atas', sebelum: tutPeta(), j: 'Kontrol peta',
            isi: '<ul class="tut-daftar"><li>Tombol pertama menampilkan <strong>seluruh Indonesia</strong>; tombol berikutnya mengarahkan peta ke <strong>lokasi Anda</strong>.</li>'
                + '<li>Kotak angka menunjukkan <strong>tingkat zoom</strong>; perkecil atau perbesar peta dengan tombol <strong>−</strong> dan <strong>+</strong>.</li>'
                + '<li>Di kiri bawah, ikon kompas mengembalikan arah peta ke utara, dan <strong>Lat/Long</strong> menunjukkan koordinat posisi kursor.</li></ul>' },
        { h: h, t: '#pm-dashboard', pos: 'bawah', klik: true, sebelum: tutPeta(), j: 'Kembali ke Dashboard',
            isi: '<p>Klik <strong>Dashboard</strong> untuk kembali ke halaman pengelolaan data.</p>' }
    ];
}

// Pengajuan data derivatif (Umum & Operator): daftar, form, dan pengiriman
function langkahPengajuanDerivatif(lengkap) {
    var h = 'unggah-derivatif.html';
    var daftar = [
        { h: h, t: '.igt-halaman-info', pos: 'bawah', j: 'Alur pengajuan',
            isi: '<p>Setiap pengajuan diperiksa Admin atau Super Admin terlebih dahulu. Setelah <strong>Disetujui</strong>, data ditayangkan di peta dan dapat digunakan oleh pengguna lain.</p>' },
        { h: h, t: '.igt-crud-kartu', pos: 'atas', j: 'Daftar Unggahan Saya',
            isi: '<ul class="tut-daftar">'
                + '<li><strong>Layer Derivatif</strong> beserta basisnya: <em>Bidang</em> atau <em>Kawasan</em>.</li>'
                + '<li><strong>SLD Style</strong>: gaya simbol peta yang digunakan.</li>'
                + '<li><strong>Fitur</strong>: jumlah objek spasial dalam berkas.</li>'
                + '<li><strong>Status</strong>: Menunggu Verifikasi (kuning), Disetujui (hijau), atau Ditolak (merah).</li>'
                + '<li><strong>Masa Berlaku</strong>: sisa waktu verifikasi. Pengajuan yang melewati masa berlaku akan terhapus secara otomatis.</li>'
                + '<li><strong>Tanggal</strong> unggah dan <strong>Keterangan / Catatan</strong>.</li></ul>'
                + '<p class="tut-kecil">Gunakan pilihan <strong>Status</strong> di atas tabel untuk menampilkan pengajuan dengan status tertentu, misalnya Ditolak.</p>' }
    ];
    if (lengkap) {
        daftar.push({ h: h, t: '.igt-crud-tabel tbody tr:first .igt-aksi', pos: 'kiri', j: 'Aksi pada pengajuan',
            isi: '<ul class="tut-daftar"><li><i class="ri-map-2-line"></i> <strong>Pratinjau</strong>: membuka peta interaktif untuk meninjau sebaran data.</li>'
                + '<li><i class="ri-delete-bin-line"></i> <strong>Hapus</strong>: membatalkan pengajuan yang masih berstatus Menunggu.</li></ul>' });
    }
    return daftar.concat([
        { h: h, t: '[data-aksi-kepala="tambah"]', pos: 'kiri', klik: true, j: 'Ajukan data derivatif baru',
            isi: '<p>Klik <strong>Unggah Data Derivatif</strong> untuk membuka formulir pengajuan.</p>' },
        { h: h, modal: 'unggah-derivatif', buka: tutBukaTambah, t: '#crud-modal .igt-crud-form__baris:eq(0)', j: 'Pilih layer derivatif',
            isi: '<p>Pilih layer sesuai kewenangan akun Anda. Setiap layer berbasis <strong>Bidang</strong> atau <strong>Kawasan</strong>, dan atributnya telah ditetapkan oleh Super Admin.</p>' },
        { h: h, modal: 'unggah-derivatif', buka: tutBukaTambah, t: ['#crud-modal .igt-crud-form__baris:eq(1)', '#crud-modal .igt-crud-form__catatan'], j: 'Unggah SHP & petakan atribut',
            isi: '<p>Unggah berkas SHP dalam format ZIP. Sistem akan membaca kolom berkas, kemudian Anda memetakan kolom SHP ke atribut layer, sebagaimana langkah unggah pada Kompilasi Data:</p>' + TUT_TEKS.pemetaanAtribut },
        { h: h, modal: 'unggah-derivatif', buka: tutBukaTambah, t: ['#crud-modal .igt-crud-form__baris:eq(2)', '#crud-modal .igt-crud-form__baris:eq(3)'], j: 'Pilih SLD & isi keterangan',
            isi: '<p>Pilih <strong>SLD Style</strong> untuk tampilan peta, lalu isi keterangan singkat agar verifikator dapat memahami isi data Anda.</p>' },
        { h: h, modal: 'unggah-derivatif', buka: tutBukaTambah, t: '#crud-modal [data-simpan]', pos: 'atas', j: 'Kirim pengajuan',
            isi: '<p>Klik tombol ini untuk mengunggah data. Status pengajuan menjadi <strong>Menunggu Verifikasi</strong> hingga diperiksa, kemudian berubah menjadi <strong>Disetujui</strong> atau <strong>Ditolak</strong>.</p>'
                + TUT_TEKS.baselineBidang + TUT_TEKS.simulasi }
    ]);
}

function langkahSelfAssessment(perkenalan) {
    var h = 'self-assessment.html';
    var daftar = [];
    if (perkenalan) {
        daftar.push({ h: h, t: '.igt-crud-kosong', pos: 'bawah', j: 'Mulai dengan mengunggah data',
            isi: '<p>Self Assessment digunakan untuk menilai secara mandiri kualitas data IGT terhadap ketentuan sebelum data diajukan secara resmi. Halaman ini akan tetap kosong hingga Anda mengunggah berkas.</p>' });
    }
    return daftar.concat([
        { h: h, t: '[data-aksi-kepala="tambah"]', pos: 'bawah', klik: true, j: 'Tambah data penilaian',
            isi: '<p>Klik <strong>Tambah Data</strong> untuk membuka formulir penilaian.</p>' },
        { h: h, modal: 'self-assessment', buka: tutBukaTambah, t: tutBagianForm(0), j: 'Data IGT',
            isi: '<p>Pilih <strong>Jenis IGT</strong> dan tanggal, unggah <strong>SHP (ZIP)</strong>, lalu pilih <strong>SLD Style</strong> dan <strong>Kategori Metadata</strong>.</p>' },
        { h: h, modal: 'self-assessment', buka: tutBukaTambah, t: tutBagianForm(1), j: 'Atur tampilan',
            isi: '<p>Atur warna isi, warna garis tepi, kolom referensi, dan jenis kategori simbol untuk meninjau tampilan data Anda di peta.</p>' },
        { h: h, modal: 'self-assessment', buka: tutBukaTambah, t: tutBagianForm(2), pos: 'atas', j: 'Jalankan pemeriksaan',
            isi: '<p>Klik <strong>Cek</strong> pada setiap butir: Sistem Proyeksi, Konsistensi Atribut, Kesesuaian Unsur IGD, Konsistensi Topologi, dan Cakupan Wilayah. '
                + 'Hasil pemeriksaan menunjukkan bagian yang perlu diperbaiki sebelum data diajukan.</p><p class="tut-kecil">Klik salah satu tombol Cek untuk melihat contoh hasil pemeriksaan.</p>' }
    ]);
}

/* ----------------------------------------------------
   Role UMUM (User Manual Bagian I)
---------------------------------------------------- */
var TUT_UMUM = [
    { judul: 'Mulai', langkah: [
        { h: 'index.html', lebar: true, j: 'Selamat datang di Geoportal IGT-PR',
            isi: '<p>Panduan ini memperkenalkan fitur Geoportal IGT-PR yang tersedia bagi <strong>Pengguna Umum</strong>. Geoportal IGT-PR merupakan sistem internal Kementerian ATR/BPN '
                + 'untuk mengelola data Informasi Geospasial Tematik (IGT) Pertanahan dan Ruang, mulai dari pengumpulan dan pemeriksaan berjenjang hingga pengelolaan data turunan (derivatif).</p>'
                + '<div class="tut-catatan"><strong>Setiap pegawai ATR/BPN secara otomatis memperoleh role “Umum” saat pertama kali login.</strong> Apabila tugas Anda memerlukan akses untuk mengunggah atau memverifikasi data IGT, '
                + 'ajukan perubahan role akun menjadi Operator atau Admin kepada Super Admin atau Admin di satuan kerja Anda.</div>' + TUT_TEKS.tombol },
        { h: 'index.html', t: '#sidebarMenu', pos: 'kanan', sebelum: tutBukaSidebar, sesudah: tutTutupSidebar, j: 'Menu untuk role Umum',
            isi: '<ul class="tut-daftar">'
                + '<li><strong>Dashboard</strong>: peta sebaran, Data Saya, dan Statistik Derivatif.</li>'
                + '<li><strong>Peta IGT</strong>: Layanan Peta untuk menampilkan dan menelusuri data IGT (terbuka di tab baru).</li>'
                + '<li><strong>Self Assessment</strong>: menilai kualitas data IGT secara mandiri.</li>'
                + '<li><strong>Unggah Data Derivatif</strong>: mengajukan data derivatif dan memantau statusnya.</li></ul>'
                + '<p class="tut-kecil">Menu pengelolaan data (Kompilasi, Integrasi, Verifikasi) tidak ditampilkan karena berada di luar kewenangan role Umum.</p>' }
    ] },
    { judul: 'Dashboard', langkah: [
        { h: 'index.html', t: '#beranda-peta', pos: 'bawah', j: 'Peta sebaran data derivatif',
            isi: '<p>Untuk role Umum, peta mewarnai wilayah berdasarkan jumlah layer derivatif: semakin gelap warnanya, semakin banyak datanya. Arahkan kursor ke suatu wilayah untuk melihat jumlahnya.</p>' + TUT_TEKS.peta },
        { h: 'index.html', t: '#beranda-detail', sebelum: tutBukaDetailPeta, j: 'Panel Detail Informasi', isi: TUT_TEKS.detailPeta },
        { h: 'index.html', t: '#data-saya', j: 'Data Saya',
            isi: '<p>Ringkasan status data derivatif yang Anda ajukan:</p>' + tutStatus([
                ['hijau', 'Disetujui', 'lolos verifikasi dan tayang di peta.'],
                ['kuning', 'Menunggu Verifikasi', 'masih dalam antrean pemeriksaan Admin/Super Admin.'],
                ['merah', 'Ditolak', 'dikembalikan oleh verifikator; baca catatan verifikasi, lalu ajukan kembali.']
            ]) + '<p class="tut-kecil">Klik ruas grafik atau angka status untuk membuka daftar pengajuan dengan status tersebut. Pengajuan yang belum diverifikasi hingga masa berlakunya habis akan kedaluwarsa dan terhapus secara otomatis.</p>' },
        { h: 'index.html', t: '#statistik-derivatif', j: 'Statistik Derivatif', isi: TUT_TEKS.statistikDerivatif },
        langkahNotifikasi(),
        { h: 'index.html', t: ['.dropdown-profile', '.dropdown-profile .dropdown-menu'], pos: 'kiri', j: 'Akun Anda',
            sebelum: function() { tutBukaDropdown('.dropdown-profile'); },
            isi: '<p>Klik foto profil untuk melihat nama dan role akun. Gunakan tombol <strong>Log Out</strong> untuk keluar dari Geoportal.</p>' }
    ] },
    { judul: 'Peta IGT', langkah: langkahPetaIgt('index.html') },
    { judul: 'Unggah Data Derivatif', langkah: [
        langkahMenu('index.html', 'unggah-derivatif.html', 'Buka menu Unggah Data Derivatif',
            '<p>Data derivatif adalah data turunan hasil pengolahan atau analisis lanjutan terhadap data IGT, misalnya kawasan rawan bencana atau sebaran lahan tertentu. '
            + 'Sebagai Pengguna Umum, Anda dapat <strong>mengajukan</strong> data derivatif untuk diverifikasi Admin/Super Admin, serta melihat data derivatif yang sudah disetujui.</p>')
    ].concat(langkahPengajuanDerivatif(true)) },
    { judul: 'Selesai', langkah: [
        { h: 'unggah-derivatif.html', lebar: true, j: 'Tutorial selesai',
            isi: tutAkhir(['Membaca peta sebaran dan Statistik Derivatif di Dashboard.', 'Memantau status pengajuan melalui kartu Data Saya dan notifikasi.',
                'Menampilkan data IGT di Peta IGT: Data Catalogue, Legend, AOI, dan pengukuran.',
                'Mengajukan data derivatif beserta pemetaan atributnya.']) }
    ] }
];

/* ----------------------------------------------------
   Role OPERATOR (User Manual Bagian II)
---------------------------------------------------- */
var TUT_OPERATOR = [
    { judul: 'Mulai', langkah: [
        { h: 'index.html', lebar: true, j: 'Selamat datang, Operator',
            isi: '<p>Panduan ini ditujukan bagi role <strong>Operator</strong>, yang bertugas mengunggah dan mengajukan data IGT sesuai kewenangan direktorat/kanwil/kantah, '
                + 'serta memantau hasil validasi dari Admin/Super Admin. Operator juga dapat mengajukan data derivatif.</p>' + TUT_TEKS.tombol },
        { h: 'index.html', lebar: true, j: 'Alur data IGT', isi: '<p>Berikut gambaran alur data IGT di Geoportal IGT-PR. Tahap yang ditandai menunjukkan peran Anda.</p>' + TUT_TEKS.alur('operator') },
        { h: 'index.html', t: '#sidebarMenu', pos: 'kanan', sebelum: tutBukaSidebar, sesudah: tutTutupSidebar, j: 'Menu untuk Operator',
            isi: '<ul class="tut-daftar">'
                + '<li><strong>Dashboard</strong>: peta, Data Saya, Statistik IGT, dan Statistik Derivatif.</li>'
                + '<li><strong>Kompilasi Data</strong>: mengunggah data IGT dan memantau verifikasinya.</li>'
                + '<li><strong>Integrasi Data</strong>: memantau pemeriksaan integrasi dan mengunduh data terintegrasi.</li>'
                + '<li><strong>Peta IGT</strong>: Layanan Peta untuk menampilkan dan menelusuri data IGT (terbuka di tab baru).</li>'
                + '<li><strong>Self Assessment</strong>: menilai kualitas data secara mandiri.</li>'
                + '<li><strong>Unggah Data Derivatif</strong>: mengajukan data derivatif.</li></ul>' }
    ] },
    { judul: 'Dashboard', langkah: [
        { h: 'index.html', t: '#beranda-peta', pos: 'bawah', j: 'Peta interaktif',
            isi: '<p>Peta menampilkan sebaran data IGT: semakin gelap warnanya, semakin banyak datanya. Arahkan kursor ke suatu wilayah untuk melihat jumlahnya.</p>' + TUT_TEKS.peta },
        { h: 'index.html', t: '#beranda-detail', sebelum: tutBukaDetailPeta, j: 'Panel Detail Informasi', isi: TUT_TEKS.detailPeta },
        { h: 'index.html', t: '#data-saya', j: 'Data Saya',
            isi: '<p>Ringkasan status data yang Anda unggah, dibagi menjadi <strong>Data IGT</strong> dan <strong>Data Derivatif</strong>. Status data IGT:</p>' + tutStatus([
                ['hijau', 'Terintegrasi', 'lolos pemeriksaan integrasi.'],
                ['tosca', 'Terkompilasi', 'lolos verifikasi kompilasi, menunggu integrasi.'],
                ['biru', 'Terupload', 'baru diunggah, menunggu verifikasi.'],
                ['merah', 'Revisi Perbaikan', 'perlu Anda perbaiki.']
            ]) + '<div class="tut-catatan">Apabila terdapat data yang perlu diperbaiki, sistem menampilkan peringatan merah seperti <em>“1 data perlu revisi”</em>. Klik peringatan tersebut untuk membuka data yang dimaksud.</div>' },
        { h: 'index.html', t: '#statistik-igt', j: 'Statistik IGT', isi: TUT_TEKS.statistikIgt },
        { h: 'index.html', t: '#statistik-derivatif', j: 'Statistik Derivatif', isi: TUT_TEKS.statistikDerivatif },
        langkahNotifikasi()
    ] },
    { judul: 'Kompilasi Data', langkah: [
        langkahMenu('index.html', 'kompilasi-data.html', 'Buka Kompilasi Data',
            '<p>Kompilasi Data merupakan tahap pertama dalam alur data IGT. Pada menu ini Anda mengunggah data baru dan memantau hasil pemeriksaannya.</p>'),
        { h: 'kompilasi-data.html', t: '.igt-komp-alat', pos: 'bawah', j: 'Status & penyaring',
            isi: tutStatus([
                ['biru', 'Terupload', 'data yang baru diunggah dan sedang menunggu pemeriksaan (dalam User Manual disebut “Proses”).'],
                ['tosca', 'Terkompilasi', 'sudah diverifikasi dan sesuai ketentuan data kompilasi.'],
                ['merah', 'Revisi Perbaikan', 'ada catatan yang harus Anda perbaiki.']
            ]) + '<p>Saring daftar dengan tab <strong>Renaksi / Service / Monev / Khusus</strong>, pilihan status, kolom <strong>Cari IGT</strong>, dan tahun renaksi.</p>' },
        { h: 'kompilasi-data.html', t: '.igt-komp-item:first .igt-komp-item__kepala', pos: 'bawah', j: 'Satu baris per jenis IGT',
            isi: '<p>Setiap baris merangkum satu jenis IGT, yaitu <strong>Data Belum Diproses</strong>, <strong>Target</strong>, <strong>Realisasi</strong>, <strong>Satuan</strong>, dan persentase capaian. '
                + 'Klik baris untuk menampilkan daftar berkasnya.</p>' },
        { h: 'kompilasi-data.html', t: '#tut-tambah-data', pos: 'kiri', klik: true, j: 'Tambah data baru',
            isi: '<p>Klik <strong>Tambah Data</strong> di kanan atas untuk mulai mengunggah data kompilasi.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: '[data-tut="jenis-igt"]', j: '1. Pilih Jenis IGT',
            isi: '<p>Pilihan Jenis IGT menyesuaikan satuan kerja Anda secara otomatis; hanya jenis data yang menjadi kewenangan Anda yang ditampilkan.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: ['[data-tut="tahun"]', '[data-tut="target"]', '[data-tut="satuan"]'],
            sebelum: function() { tutContoh('igt'); tutContoh('tahun'); }, j: '2. Tahun Renaksi, Target & Satuan',
            isi: '<p>Setelah Jenis IGT dipilih, pilih <strong>Tahun Renaksi</strong> (Rencana Aksi) sebagai acuan target dan periode pelaporan. Selanjutnya, <strong>Target</strong> dan <strong>Satuan</strong> akan terisi secara otomatis.</p>'
                + '<p class="tut-kecil">Sebagai contoh, Jenis IGT telah diisi “Zona Nilai Tanah”. Ubah Tahun Renaksi untuk melihat perubahan Target dan Satuan.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: ['[data-tut="realisasi"]', '[data-tut="tanggal"]'], j: '3. Jumlah Realisasi',
            isi: '<p>Isi jumlah data yang telah selesai atau sedang Anda unggah. Contoh: apabila dari target 10 bidang telah selesai 5 bidang, isi <strong>5</strong>. <strong>Tanggal Upload</strong> ditetapkan secara otomatis oleh sistem.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: ['[data-tut="jenis-data"]', '[data-tut="berkas"]'], j: '4. SHP atau Web Service',
            isi: '<ul class="tut-daftar"><li><strong>SHP</strong>: unggah shapefile dalam format <strong>ZIP</strong>, ukuran maksimal <strong>500 MB</strong>.</li>'
                + '<li><strong>Web Service</strong>: isi URL layanan dan jenisnya (<strong>WMS</strong> atau <strong>WFS</strong>).</li></ul><p class="tut-kecil">Isian formulir menyesuaikan pilihan jenis data.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: '[data-tut="atribut"]', sebelum: function() { tutContoh('periksa'); }, j: '5. Pemeriksaan & mapping atribut',
            isi: '<p>Klik <strong>Periksa Atribut</strong> untuk mencocokkan kolom data dengan ketentuan resmi (Permen ATR/BPN No. 1 Tahun 2025), kemudian klik <strong>Mapping Atribut</strong>.</p>'
                + '<p>Nama kolom yang salah ketik dapat diperbaiki secara langsung. Pada contoh ini, <code>NAMAOBJ</code> seharusnya <code>NAMOBJ</code>: ubah isiannya, klik <strong>Simpan</strong>, lalu klik <strong>Gunakan Mapping Ini</strong>.</p>'
                + '<div class="tut-catatan">Kolom yang masih kosong hanya ditandai sebagai <strong>peringatan</strong> dan tidak menggagalkan unggahan pada tahap kompilasi.</div>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: '[data-tut="sld"]', j: '6. Terapkan SLD',
            isi: '<p>Simbologi (SLD) kini dikelola secara terpusat. Klik <strong>Terapkan SLD</strong> untuk menggunakan style yang disediakan sistem; Anda tidak perlu mengunggah berkas SLD.</p>'
                + '<div class="tut-catatan">Apabila sebagian data tidak tampil setelah SLD diterapkan, isi atribut data tersebut belum sesuai standar. Perbaiki berkas SHP, unggah kembali, lalu terapkan SLD sekali lagi.</div>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: '[data-tut="metadata"]', j: '7. Metadata',
            isi: '<p>Unggah berkas metadata, atau isi metadata melalui <strong>CMS Metadata</strong> yang disediakan sistem. Klik <strong>Preview Metadata</strong> untuk memeriksa isinya, '
                + 'lalu sesuaikan dengan <strong>Edit</strong> atau <strong>Edit XML Mentah</strong>.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: ['[data-tut="dokumen"]', '[data-tut="keterangan"]'], j: '8. Dokumen pendukung & keterangan',
            isi: '<p>Lampirkan dokumen lain yang berkaitan dengan data pada <strong>Dokumen Pendukung Lainnya</strong>, dan isi <strong>Keterangan</strong> untuk membantu proses pemeriksaan.</p>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: ['[data-tut="ringkasan"]', '[data-tut="bidang"]'], pos: 'atas', j: '9. Periksa ringkasan',
            isi: '<p>Sebelum menyimpan, periksa kembali <strong>Ringkasan Data</strong>.</p><div class="tut-catatan"><strong>Khusus data berbasis Bidang:</strong> ID bidang atau geometri harus beririsan (overlap) dengan baseline bidang tanah; '
                + 'apabila tidak, unggahan akan gagal. Geometri yang tersimpan diambil dari baseline, hanya atribut yang diambil dari unggahan Anda. Data berbasis Kawasan tidak memiliki ketentuan ini.</div>' },
        { h: 'kompilasi-data.html', modal: 'tambah-kompilasi', buka: function() { window.tutWiz && tutWiz.buka(); }, t: '#crud-modal [data-simpan]', pos: 'atas', j: '10. Simpan Data',
            isi: '<p>Klik <strong>Simpan Data</strong>. Data akan muncul pada daftar dengan status <strong>Terupload</strong> dan menunggu verifikasi oleh Admin/Super Admin.</p>' + TUT_TEKS.simulasi },
        { h: 'kompilasi-data.html', t: function() { return tutBaris('Zona Nilai Tanah', 'Terupload'); }, pos: 'atas',
            sebelum: function() { tutBukaItem('Zona Nilai Tanah'); }, j: 'Kelola data yang menunggu pemeriksaan',
            isi: '<p>Selama data masih berstatus <strong>Terupload</strong>, Anda dapat:</p><ul class="tut-daftar">'
                + '<li><i class="ri-eye-line"></i> <strong>Detail Data</strong>: melihat isi dan catatan data.</li>'
                + '<li><i class="ri-history-line"></i> <strong>Riwayat Data</strong>: melihat jejak proses data, yang juga tercatat pada riwayat di akun Admin.</li>'
                + '<li><i class="ri-edit-line"></i> <strong>Ubah Data</strong>: memperbaiki atau mengganti berkas.</li></ul>' },
        { h: 'kompilasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terkompilasi'); }, pos: 'bawah',
            sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Setelah berstatus Terkompilasi',
            isi: '<p>Data yang telah <strong>Terkompilasi</strong> tidak dapat diubah. Aksi yang tersedia hanya Detail Data dan Riwayat Data. '
                + 'Berita Acara yang telah ditandatangani dapat diunduh melalui <i class="ri-file-text-line"></i> atau Riwayat.</p><p>Data terkompilasi diteruskan secara otomatis ke tahap <strong>Integrasi Data</strong>.</p>' },
        { h: 'kompilasi-data.html', t: function() { return tutBaris('Penggunaan Tanah', 'Revisi Perbaikan'); }, pos: 'bawah',
            sebelum: function() { tutBukaItem('Penggunaan Tanah'); }, j: 'Jika data perlu revisi',
            isi: '<p>Data berstatus <strong>Revisi Perbaikan</strong> dikembalikan oleh pemeriksa beserta catatan revisi, misalnya: <em>“Atribut KODE_DESA kosong, mohon dilengkapi.”</em></p><ol class="tut-daftar-angka">'
                + '<li>Klik <i class="ri-eye-line"></i> <strong>Detail Data</strong> untuk membaca catatan revisi.</li>'
                + '<li>Klik <i class="ri-edit-line"></i> <strong>Ubah Data</strong>, unggah data yang telah diperbaiki, lalu klik <strong>Submit Data</strong>.</li>'
                + '<li>Data kembali berstatus <strong>Terupload</strong> dan menunggu verifikasi ulang.</li></ol>' },
        { h: 'kompilasi-data.html', t: function() { return tutBaris('Penggunaan Tanah', 'Revisi Perbaikan').find('[data-komp-aksi="edit"]'); }, pos: 'kiri', klik: true,
            sebelum: function() { tutBukaItem('Penggunaan Tanah'); }, j: 'Buka formulir perbaikan',
            isi: '<p>Klik <i class="ri-edit-line"></i> <strong>Ubah Data</strong> pada baris revisi.</p>' },
        { h: 'kompilasi-data.html', modal: 'ubah-data', buka: function() { tutKlikAksi('Penggunaan Tanah', 'Revisi Perbaikan', 'edit'); },
            t: ['#crud-modal .igt-crud-form__baris:has(input[type=file])', '#crud-modal .modal-footer'], pos: 'atas', j: 'Formulir Ubah Data',
            isi: '<p>Unggah kembali SHP yang telah diperbaiki (format ZIP), tambahkan keterangan bila diperlukan, lalu klik <strong>Submit Data</strong>.</p>'
                + '<div class="tut-catatan">Setelah dikirim ulang, data keluar dari daftar revisi, kembali berstatus <strong>Terupload</strong>, dan harus diverifikasi ulang sebelum masuk ke antrean Integrasi Data.</div>' }
    ] },
    { judul: 'Integrasi Data', langkah: [
        langkahMenu('kompilasi-data.html', 'integrasi-data.html', 'Buka Integrasi Data',
            '<p>Data yang telah Terkompilasi secara otomatis masuk ke Integrasi Data untuk diperiksa oleh Admin/Super Admin.</p>'),
        { h: 'integrasi-data.html', t: '.igt-komp-alat', pos: 'bawah', j: 'Status di Integrasi Data',
            isi: tutStatus([
                ['tosca', 'Terkompilasi', 'menunggu pemeriksaan integrasi oleh Admin/Super Admin.'],
                ['hijau', 'Terintegrasi', 'telah memenuhi persyaratan integrasi.']
            ]) + '<p class="tut-kecil">Apabila pemeriksaan integrasi menemukan ketidaksesuaian, data dikembalikan kepada Anda beserta catatan revisi dan diperbaiki dengan langkah yang sama seperti pada Kompilasi Data.</p>' },
        { h: 'integrasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terintegrasi'); }, pos: 'bawah',
            sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Data Terintegrasi',
            isi: '<p>Untuk data <strong>Terintegrasi</strong> Anda dapat:</p><ul class="tut-daftar">'
                + '<li><i class="ri-eye-line"></i> melihat <strong>Detail Data</strong>;</li>'
                + '<li><i class="ri-history-line"></i> membuka <strong>Riwayat</strong> untuk mengunduh Berita Acara;</li>'
                + '<li><i class="ri-file-download-line"></i> <strong>Download SHP</strong> dan <i class="ri-link"></i> menyalin tautan layanan pada kolom Download.</li></ul>' },
        { h: 'integrasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terintegrasi').find('[data-komp-aksi="riwayat"]'); }, pos: 'kiri', klik: true,
            sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Lihat riwayat data',
            isi: '<p>Klik <i class="ri-history-line"></i> <strong>Riwayat</strong> untuk melihat jejak proses data ini.</p>' },
        { h: 'integrasi-data.html', modal: 'riwayat', buka: function() { tutKlikAksi('Bidang Tanah', 'Terintegrasi', 'riwayat'); }, t: '#crud-modal .igt-riwayat', j: 'Riwayat Integrasi',
            isi: '<p>Riwayat mencatat setiap tahap proses data, mulai dari pengunggahan hingga pemrosesan oleh Admin. Berita Acara yang telah ditandatangani juga dapat diunduh dari sini.</p>' }
    ] },
    { judul: 'Peta IGT', langkah: langkahPetaIgt('integrasi-data.html') },
    { judul: 'Data Derivatif', langkah: [
        langkahMenu('index.html', 'unggah-derivatif.html', 'Buka Unggah Data Derivatif',
            '<p>Sebagai Operator, Anda dapat mengajukan data derivatif untuk diverifikasi oleh Admin/Super Admin, serta melihat data derivatif yang telah disetujui.</p>')
    ].concat(langkahPengajuanDerivatif(false)) },
    { judul: 'Selesai', langkah: [
        { h: 'unggah-derivatif.html', lebar: true, j: 'Tutorial selesai',
            isi: tutAkhir(['Memantau data melalui Dashboard, Data Saya, dan notifikasi.', 'Mengunggah data IGT melalui Kompilasi Data, dari Jenis IGT sampai Simpan Data.',
                'Menindaklanjuti data berstatus Revisi Perbaikan.', 'Mengunduh data dan Berita Acara dari Integrasi Data.',
                'Menampilkan data IGT di Peta IGT: Data Catalogue, Legend, AOI, dan pengukuran.', 'Mengajukan data derivatif.']) }
    ] }
];

/* ----------------------------------------------------
   Role ADMIN (User Manual Bagian III), tiga contoh cakupan
---------------------------------------------------- */
function tutBabAdmin() {
    return [
        { judul: 'Mulai', langkah: [
            { h: 'index.html', lebar: true, j: 'Selamat datang, Admin',
                isi: function(tur) {
                    return '<p>Panduan ini untuk role <strong>Admin</strong>, dengan contoh akun <strong>' + tur.akun + '</strong>.</p>'
                        + '<p>Alur dan tampilan Admin hampir sama dengan Super Admin. Perbedaannya, data yang dapat dilihat dan dikelola terbatas pada kewenangan ' + tur.lingkup + '. '
                        + 'Admin juga tidak memiliki menu CMS maupun fitur <em>Edit Data (Super Admin)</em>.</p>' + TUT_TEKS.tombol;
                } },
            { h: 'index.html', lebar: true, j: 'Alur data IGT', isi: '<p>Berikut gambaran alur data IGT di Geoportal IGT-PR. Tahap yang ditandai menunjukkan peran Admin.</p>' + TUT_TEKS.alur('admin') },
            { h: 'index.html', j: 'Cara masuk', isi: TUT_TEKS.caraMasuk },
            { h: 'index.html', t: '#igt-role-alert-bar', pos: 'bawah', j: 'Penanda role & cakupan data',
                isi: function(tur) { return '<p>Bilah ini menandai role dan cakupan data Anda: <strong>' + tur.kunci + '</strong>. ' + tur.penjelasanKunci + '</p>'; } },
            { h: 'index.html', t: '#sidebarMenu', pos: 'kanan', sebelum: tutBukaSidebar, sesudah: tutTutupSidebar, j: 'Menu untuk Admin',
                isi: '<ul class="tut-daftar">'
                    + '<li><strong>Dashboard</strong>: peta, ringkasan, statistik, Leader Board, dan Aktivitas Log.</li>'
                    + '<li><strong>Data IGT</strong>: Kompilasi Data dan Integrasi Data untuk memverifikasi, Peta IGT, serta Self Assessment.</li>'
                    + '<li><strong>Data Derivatif</strong>: List, Unggah, dan Verifikasi Data Derivatif.</li></ul>'
                    + '<p class="tut-kecil">Menu Master Data, Style Peta, Analisis & Layanan, Pengguna & Akses, dan CMS hanya tersedia untuk Super Admin.</p>' }
        ] },
        { judul: 'Dashboard', langkah: [
            { h: 'index.html', t: '#beranda-peta', pos: 'bawah', j: 'Peta interaktif',
                isi: function(tur) {
                    return '<p>Peta menyajikan sebaran data dan mendukung penjelajahan bertingkat: <strong>nasional</strong>, <strong>provinsi</strong>, hingga <strong>kabupaten/kota</strong>. '
                        + 'Klik suatu wilayah untuk memperbesar tampilan; filter wilayah akan menyesuaikan secara otomatis.</p><div class="tut-catatan">' + tur.peta + '</div>';
                } },
            { h: 'index.html', t: '#beranda-detail', sebelum: tutBukaDetailPeta, j: 'Panel Detail Informasi', isi: TUT_TEKS.detailPeta },
            { h: 'index.html', t: '#status-data', pos: 'bawah', j: 'Usulan Input Data',
                isi: '<p>Jumlah berkas usulan terhadap jumlah tema IGT, beserta rincian statusnya:</p>' + tutStatus([
                    ['hijau', 'Terintegrasi', 'selesai diverifikasi dan diintegrasikan.'],
                    ['tosca', 'Terkompilasi', 'telah melalui tahap kompilasi.'],
                    ['biru', 'Terupload', 'baru diunggah, menunggu verifikasi.'],
                    ['merah', 'Revisi Perbaikan', 'perlu diperbaiki oleh Operator.']
                ]) + '<p class="tut-kecil">Pilih periode pada menu <strong>Semua Tahun</strong>. Klik angka, ruas grafik, atau status untuk membuka rinciannya.</p>' },
            { h: 'index.html', modal: 'usulan', buka: function() { if (typeof openUsulanModal === 'function') openUsulanModal('all'); },
                t: ['#modal-usulan-data .igt-modal-header', '#modal-usulan-data .igt-modal-toolbar'], pos: 'bawah', j: 'Daftar Usulan Input Data',
                isi: '<p>Rincian seluruh usulan. Gunakan tab status, jumlah baris, filter tahun, dan kolom pencarian untuk menyaring data. Tabel memuat direktorat, IGT, jenis data, tanggal, status, aksi, dan unduhan.</p>' },
            { h: 'index.html', t: '#integrasi-kompilasi', pos: 'bawah', j: 'Kompilasi Integrasi',
                isi: '<p>Perbandingan jumlah layer IGT yang <strong>Terintegrasi</strong> dengan seluruh layer IGT. Grafik batang menunjukkan perkembangan layer terkompilasi dan terintegrasi dari Januari sampai Desember. '
                    + 'Klik angka atau batang grafik untuk melihat daftarnya.</p>' },
            { h: 'index.html', t: '#statistik-igt', j: 'Statistik IGT', isi: TUT_TEKS.statistikIgt },
            { h: 'index.html', t: ['#leader-board .igt-card__head', '#leader-board-segment'], pos: 'bawah', j: 'Leader Board',
                isi: '<p>Pemeringkatan dalam tiga kategori:</p><ul class="tut-daftar">'
                    + '<li><strong>Capaian Renaksi</strong>: peringkat direktorat berdasarkan persentase realisasi terhadap target.</li>'
                    + '<li><strong>Frekuensi Akses IGT</strong>: IGT yang paling sering diakses melalui Plugin QGIS dan aplikasi Geoportal.</li>'
                    + '<li><strong>Frekuensi Login Pengguna</strong>: satuan kerja (direktorat, kanwil, kantah) yang paling aktif login.</li></ul>'
                    + '<p class="tut-kecil">Data dapat disaring berdasarkan kata kunci, jenis IGT, bulan, dan tahun.</p>' },
            { h: 'index.html', t: '#leader-board-detail-wrap', pos: 'atas', j: 'Tabel detail Leader Board',
                isi: '<p>Tabel ini memuat seluruh data untuk kategori yang dipilih. Gunakan kolom pencarian dan pengaturan jumlah baris per halaman; rekapitulasinya dapat diunduh dalam format spreadsheet.</p>' },
            { h: 'index.html', t: '#statistik-derivatif', j: 'Statistik Derivatif', isi: TUT_TEKS.statistikDerivatif },
            { h: 'index.html', t: '#aktivitas-log', j: 'Aktivitas Log',
                isi: '<p>Rekam jejak (audit trail) aktivitas pengguna: nama user, jenis aktivitas (misalnya Verifikasi Terkompilasi dan Proses Pengajuan Kompilasi), serta waktu aktivitas hingga satuan detik.</p>'
                    + '<p class="tut-kecil">Tersedia tampilan tabel/grafik, pencarian, filter tanggal, pengelompokan data, Unduh Data, dan View Full Table.</p>' },
            langkahNotifikasi()
        ] },
        { judul: 'Kompilasi Data', langkah: [
            langkahMenu('index.html', 'kompilasi-data.html', 'Buka Kompilasi Data',
                '<p>Sebagai Admin, Anda memvalidasi data yang diunggah Operator sebelum data masuk ke tahap Integrasi.</p>'),
            { h: 'kompilasi-data.html', t: '.igt-komp-alat', pos: 'bawah', j: 'Status di Kompilasi Data',
                isi: function(tur) {
                    return tutStatus([
                        ['biru', 'Terupload', 'baru diunggah oleh Operator dan menunggu verifikasi Anda (dalam User Manual disebut “Proses”).'],
                        ['tosca', 'Terkompilasi', 'telah sesuai dengan ketentuan data kompilasi.'],
                        ['merah', 'Revisi Perbaikan', 'dikembalikan ke Operator untuk diperbaiki.']
                    ]) + '<p class="tut-kecil">Pada aplikasi sebenarnya, daftar hanya memuat data kewenangan ' + tur.lingkup + '. Mockup ini menampilkan contoh data dari beberapa satuan kerja.</p>';
                } },
            { h: 'kompilasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terupload'); }, pos: 'bawah',
                sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Data menunggu verifikasi',
                isi: '<p>Baris berstatus <strong>Terupload</strong> adalah unggahan Operator yang belum diperiksa. Aksi Admin:</p><ul class="tut-daftar">'
                    + '<li><i class="ri-eye-line"></i> <strong>Detail & Verifikasi Data</strong></li>'
                    + '<li><i class="ri-history-line"></i> <strong>Riwayat</strong>, termasuk Berita Acara</li>'
                    + '<li><i class="ri-file-text-line"></i> <strong>Berita Acara</strong>: mengunduh BA dan mengunggah BA yang telah ditandatangani</li>'
                    + '<li><i class="ri-delete-bin-line"></i> <strong>Hapus Data</strong> yang tidak diperlukan</li></ul>' },
            { h: 'kompilasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terupload').find('[data-komp-aksi="verifikasi"]'); }, pos: 'kiri', klik: true,
                sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Buka formulir verifikasi',
                isi: '<p>Klik <i class="ri-eye-line"></i> untuk meninjau data sebelum melakukan verifikasi.</p>' },
            { h: 'kompilasi-data.html', modal: 'verifikasi-kompilasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terupload', 'verifikasi'); }, t: tutBagianForm(0), j: 'Tinjau data unggahan',
                isi: '<p>Periksa identitas data: jenis IGT, satuan kerja, tanggal, jenis data, berkas SHP, SLD, dan keterangan dari Operator.</p>' },
            { h: 'kompilasi-data.html', modal: 'verifikasi-kompilasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terupload', 'verifikasi'); }, t: '#crud-modal .igt-crud-cek', j: 'Periksa butir kompilasi',
                isi: '<p>Klik <strong>Cek</strong> pada setiap butir pemeriksaan kompilasi: Sistem Proyeksi, Skala / Batas Administrasi Wilayah, Kode Referensi, Meta Data, dan Atribut Data.</p><p class="tut-kecil">Klik salah satu tombol Cek untuk melihat contoh hasil pemeriksaan.</p>' },
            { h: 'kompilasi-data.html', modal: 'verifikasi-kompilasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terupload', 'verifikasi'); },
                t: ['#crud-modal .igt-crud-form__baris:has(textarea)', '#crud-modal .modal-footer'], pos: 'atas', j: 'Jika data perlu diperbaiki',
                isi: '<p>Isi <strong>Catatan Revisi</strong>, lalu klik <strong>Revisi</strong>. Data dikembalikan ke Operator dengan status <strong>Revisi Perbaikan</strong>.</p>'
                    + '<div class="tut-catatan">Admin tidak memiliki fitur <em>Edit Data (Super Admin)</em>. Perbaikan data dilakukan oleh Operator dengan mengunggah ulang melalui alur revisi.</div>' },
            { h: 'kompilasi-data.html', modal: 'verifikasi-kompilasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terupload', 'verifikasi'); }, t: '#crud-modal [data-simpan]', pos: 'atas', j: 'Verifikasi Data',
                isi: '<p>Apabila seluruh butir telah sesuai, klik <strong>Verifikasi Data</strong>. Setelah muncul notifikasi <em>Data Berhasil Dikompilasi</em>, status berubah menjadi <strong>Terkompilasi</strong> '
                    + 'dan data secara otomatis masuk ke antrean Integrasi Data.</p>' + TUT_TEKS.simulasi },
            { h: 'kompilasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terkompilasi').find('[data-komp-aksi="riwayat"], [data-komp-aksi="ba"], [data-komp-aksi="hapus"]'); }, pos: 'kiri',
                sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Riwayat, Berita Acara & Hapus',
                isi: '<ul class="tut-daftar">'
                    + '<li><i class="ri-history-line"></i> <strong>Riwayat</strong>: mengunduh dan mengedit Berita Acara hasil kompilasi.</li>'
                    + '<li><i class="ri-file-text-line"></i> <strong>Berita Acara</strong>: mengunggah BA yang telah ditandatangani.</li>'
                    + '<li><i class="ri-delete-bin-line"></i> <strong>Hapus Data</strong>: menghapus data yang tidak diperlukan.</li></ul>' }
        ] },
        { judul: 'Integrasi Data', langkah: [
            langkahMenu('kompilasi-data.html', 'integrasi-data.html', 'Buka Integrasi Data',
                '<p>Data berstatus Terkompilasi dari satuan kerja Anda secara otomatis masuk ke Integrasi Data untuk melalui 5 poin pemeriksaan kesesuaian.</p>'),
            { h: 'integrasi-data.html', t: '.igt-komp-alat', pos: 'bawah', j: 'Status di Integrasi Data',
                isi: tutStatus([
                    ['tosca', 'Terkompilasi', 'lolos tahap kompilasi, menunggu pemeriksaan integrasi.'],
                    ['hijau', 'Terintegrasi', 'telah sesuai dengan persyaratan integrasi.']
                ]) + '<p class="tut-kecil">Data yang belum sesuai dikembalikan ke Operator dengan catatan revisi (Revisi Integrasi).</p>' },
            { h: 'integrasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terkompilasi').find('[data-komp-aksi="verifikasi"]'); }, pos: 'kiri', klik: true,
                sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Buka halaman verifikasi',
                isi: '<p>Klik <i class="ri-eye-line"></i> pada data <strong>Terkompilasi</strong> untuk membuka halaman verifikasi integrasi.</p>' },
            { h: 'integrasi-data.html', modal: 'verifikasi-integrasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terkompilasi', 'verifikasi'); }, t: '#crud-modal .igt-crud-cek', j: '5 poin pemeriksaan integrasi',
                isi: '<ol class="tut-daftar-angka">'
                    + '<li><strong>Kesesuaian Unsur IGD</strong>: memastikan posisi poligon tidak menyimpang, misalnya berada di laut atau di luar wilayah Indonesia. Data berbasis Bidang juga diperiksa terhadap baseline.</li>'
                    + '<li><strong>Konsistensi Atribut</strong>: sistem memeriksa ketentuan setiap field dan penamaan wilayah administrasi; pemeriksaan manual juga dapat dilakukan pada tabel menggunakan filter dan pengurutan.</li>'
                    + '<li><strong>Konsistensi Topologi</strong>: data masuk antrean pemeriksaan melalui Plugin QGIS; hasilnya tersinkronisasi secara otomatis ke halaman ini.</li>'
                    + '<li><strong>Kelengkapan Metadata</strong>: kolom hijau sudah terisi, merah belum.</li>'
                    + '<li><strong>Cakupan Wilayah</strong>: memastikan data berada pada wilayah yang sesuai.</li></ol>'
                    + '<p class="tut-kecil">Setiap poin diberi hasil <strong>Tidak Sesuai</strong>, <strong>Sesuai Dengan Syarat</strong>, atau <strong>Sesuai</strong>.</p>' },
            { h: 'integrasi-data.html', modal: 'verifikasi-integrasi', buka: function() { tutKlikAksi('Bidang Tanah', 'Terkompilasi', 'verifikasi'); },
                t: ['#crud-modal .igt-crud-form__baris:has(textarea)', '#crud-modal .modal-footer'], pos: 'atas', j: 'Revisi atau Verifikasi',
                isi: '<p>Apabila masih terdapat poin yang belum sesuai, isi catatan lalu klik <strong>Revisi</strong>; data akan dikembalikan ke Operator. '
                    + 'Apabila seluruh poin telah sesuai, klik <strong>Verifikasi Data</strong>: status berubah menjadi <strong>Terintegrasi</strong>.</p>' },
            { h: 'integrasi-data.html', t: function() { return tutBaris('Bidang Tanah', 'Terintegrasi').find('[data-komp-aksi="unduh"], [data-komp-aksi="link"]'); }, pos: 'kiri',
                sebelum: function() { tutBukaItem('Bidang Tanah'); }, j: 'Download SHP & Link View Layer',
                isi: '<p>Untuk data <strong>Terintegrasi</strong> tersedia <i class="ri-file-download-line"></i> <strong>Download SHP</strong> dan <i class="ri-link"></i> <strong>Link View Layer</strong>. '
                    + 'Aksi Riwayat (edit BA), Hapus Data, dan unggah BA bertanda tangan juga tetap tersedia.</p>' }
        ] },
        { judul: 'Data Derivatif', langkah: [
            langkahMenu('integrasi-data.html', 'list-data-derivatif.html', 'Buka List Data Derivatif',
                '<p>Data derivatif adalah data sekunder hasil pengolahan, pemodelan, atau analisis lanjutan terhadap satu atau beberapa IGT, misalnya untuk evaluasi tumpang tindih. '
                + 'Admin mengelola layer derivatif kewenangannya melalui tiga menu: List, Unggah, dan Verifikasi.</p>'),
            { h: 'list-data-derivatif.html', t: '.igt-crud-kartu', pos: 'atas', j: 'List Data Derivatif',
                isi: '<p>Daftar layer derivatif berstatus <strong>Disetujui</strong>. Setiap layer merupakan gabungan (merge) dari beberapa unggahan; setiap unggahan disebut <strong>batch</strong>.</p>' },
            { h: 'list-data-derivatif.html', t: '.igt-crud-tabel tbody tr:first [data-aksi-index="1"]', pos: 'kiri', klik: true, j: 'Lihat Batch',
                isi: '<p><i class="ri-map-2-line"></i> <strong>Pratinjau</strong> membuka peta layer. Klik <i class="ri-stack-line"></i> <strong>Lihat Batch</strong> untuk melihat unggahan penyusunnya.</p>' },
            { h: 'list-data-derivatif.html', modal: 'batch', buka: function() { $('.igt-crud-tabel tbody tr:first [data-aksi-index="1"]').trigger('click'); }, t: '#crud-modal .igt-table-wrap', j: 'Rincian batch',
                isi: '<p>Rincian setiap batch: pengunggah, SLD, jumlah fitur, dan waktu verifikasi. Pada aplikasi sebenarnya, setiap batch dapat dipratinjau, diedit, atau dihapus.</p>' },
            langkahMenu('list-data-derivatif.html', 'unggah-derivatif.html', 'Unggah Data Derivatif (jalur cepat)',
                '<p>Bagi Admin, menu ini merupakan jalur cepat: data yang menjadi kewenangan Anda langsung ditayangkan tanpa verifikasi tambahan.</p>'),
            { h: 'unggah-derivatif.html', t: '[data-aksi-kepala="tambah"]', pos: 'kiri', klik: true, j: 'Unggah data derivatif',
                isi: '<p>Klik tombol ini untuk membuka formulir unggah data derivatif.</p>' },
            { h: 'unggah-derivatif.html', modal: 'unggah-derivatif', buka: tutBukaTambah, t: ['#crud-modal .igt-crud-form__baris:eq(0)', '#crud-modal .igt-crud-form__baris:eq(1)', '#crud-modal .igt-crud-form__catatan'],
                j: 'Layer, SHP & pemetaan atribut',
                isi: '<p>Pilih layer derivatif, unggah SHP (ZIP), lalu atur pemetaan atribut dan klik <strong>Terapkan Pemetaan</strong>.</p>' + TUT_TEKS.pemetaanAtribut },
            { h: 'unggah-derivatif.html', modal: 'unggah-derivatif', buka: tutBukaTambah, t: '#crud-modal [data-simpan]', pos: 'atas', j: 'Unggah dan Tayangkan',
                isi: '<p>Klik <strong>Unggah dan Tayangkan</strong>. Apabila data sesuai, status langsung menjadi <strong>Disetujui</strong> tanpa menunggu verifikasi.</p>' + TUT_TEKS.baselineBidang },
            langkahMenu('unggah-derivatif.html', 'verifikasi-derivatif.html', 'Buka Verifikasi Derivatif',
                '<p>Pengajuan data derivatif dari Operator dan Pengguna Umum di satuan kerja Anda masuk ke menu ini untuk diperiksa.</p>'),
            { h: 'verifikasi-derivatif.html', t: '.igt-crud-tabs', pos: 'bawah', j: 'Dua sumber pengajuan',
                isi: '<p><strong>Pengajuan Internal</strong> berasal dari Operator, Umum, dan Admin; <strong>Layanan Publik</strong> berasal dari masyarakat atau badan usaha melalui portal publik.</p>' },
            { h: 'verifikasi-derivatif.html', t: '.igt-crud-tabel', pos: 'atas', j: 'Daftar pengajuan',
                isi: '<p>Periksa pengunggah, layer, SLD, jumlah fitur, status, dan <strong>Masa Berlaku</strong>. Gunakan pilihan Status di atas tabel untuk menyaring daftar.</p>'
                    + '<div class="tut-catatan">Pengajuan yang belum diverifikasi hingga masa berlakunya habis akan terhapus secara otomatis oleh sistem.</div>' },
            { h: 'verifikasi-derivatif.html', t: '.igt-crud-tabel tbody tr:first [data-aksi-index="0"]', pos: 'kiri', klik: true, j: 'Periksa pengajuan',
                isi: '<p>Klik <strong>Periksa</strong> untuk membuka detail pengajuan.</p>' },
            { h: 'verifikasi-derivatif.html', modal: 'periksa', buka: function() { $('.igt-crud-tabel tbody tr:first [data-aksi-index="0"]').trigger('click'); }, t: tutBagianForm(0),
                j: 'Tinjau pemetaan atribut',
                isi: '<p>Cocokkan pemetaan kolom SHP pengunggah dengan atribut layer derivatif, beserta SLD yang dipakai.</p>' },
            { h: 'verifikasi-derivatif.html', modal: 'periksa', buka: function() { $('.igt-crud-tabel tbody tr:first [data-aksi-index="0"]').trigger('click'); }, t: [tutBagianForm(1), '#crud-modal .modal-footer'],
                pos: 'atas', j: 'Putuskan verifikasi',
                isi: '<p>Pilih <strong>Setujui Pengajuan</strong> atau <strong>Tolak Pengajuan</strong>, isi catatan bila diperlukan, lalu klik <strong>Simpan Keputusan Verifikasi</strong>.</p>' + TUT_TEKS.simulasi }
        ] },
        { judul: 'Selesai', langkah: [
            { h: 'verifikasi-derivatif.html', lebar: true, j: 'Tutorial selesai',
                isi: tutAkhir(['Membaca Dashboard: peta, Usulan Input Data, statistik, Leader Board, dan Aktivitas Log.', 'Memverifikasi data di Kompilasi Data hingga Terkompilasi.',
                    'Memeriksa 5 poin integrasi, lalu merevisi atau memverifikasi data.', 'Mengelola List, Unggah, dan Verifikasi Data Derivatif.']) }
        ] }
    ];
}

/* ----------------------------------------------------
   Daftar tutorial (kunci = nama berkas Tutorial/<kunci>.html)
---------------------------------------------------- */
var TUTORIAL_TUR = {
    'umum': {
        peran: 'umum', nama: 'Umum', judul: 'Pengguna Umum', ikon: 'ri-team-line', warna: 'abu',
        ringkas: 'Akun pegawai ATR/BPN tanpa penugasan khusus. Dapat melihat informasi umum dan mengajukan data derivatif.',
        notifikasi: [
            ['ri-checkbox-circle-line', 'hijau', 'Pengajuan derivatif <strong>Sebaran Lahan Pertanian Organik</strong> disetujui.', '2 jam lalu'],
            ['ri-time-line', 'kuning', '<strong>Jalur Evakuasi Tsunami Pesisir Selatan</strong> sedang diperiksa Admin.', '1 hari lalu']
        ],
        bab: TUT_UMUM
    },
    'operator': {
        peran: 'operator', nama: 'Operator', judul: 'Operator', ikon: 'ri-user-line', warna: 'biru',
        ringkas: 'Mengunggah dan mengajukan data IGT sesuai kewenangan direktorat/kanwil/kantah, serta memantau hasil validasi Admin.',
        notifikasi: [
            ['ri-error-warning-line', 'merah', 'Data <strong>Penggunaan Tanah</strong> perlu revisi: atribut KODE_DESA kosong.', '1 jam lalu'],
            ['ri-checkbox-circle-line', 'hijau', 'Data <strong>Hak Atas Tanah</strong> berstatus Terintegrasi.', '3 hari lalu'],
            ['ri-time-line', 'kuning', 'Derivatif <strong>Zona Nilai Tanah Kelas Tinggi</strong> sedang diperiksa Admin.', '4 hari lalu']
        ],
        bab: TUT_OPERATOR
    },
    'admin-direktorat': {
        peran: 'sppr', nama: 'Admin Direktorat', judul: 'Admin Direktorat', ikon: 'ri-compass-3-line', warna: 'tosca',
        akun: 'Admin Ditjen SPPR', lingkup: 'direktorat Anda (contoh: tema dan direktorat pengampu di lingkungan Ditjen SPPR)',
        kunci: 'Filter SPPR Aktif', penjelasanKunci: 'Angka dan daftar di dashboard otomatis terfilter pada tema dan direktorat pengampu Anda.',
        peta: 'Peta tetap menampilkan seluruh Indonesia, tetapi angka dan daftar IGT hanya untuk tema yang diampu direktorat Anda.',
        ringkas: 'Memverifikasi data kompilasi, integrasi, dan derivatif untuk tema yang diampu direktorat. Contoh: Ditjen SPPR.',
        bab: tutBabAdmin()
    },
    'admin-kanwil': {
        peran: 'kanwil-diy', nama: 'Admin Kanwil', judul: 'Admin Kanwil', ikon: 'ri-map-pin-user-line', warna: 'oranye',
        akun: 'Admin Kanwil BPN D.I. Yogyakarta', lingkup: 'kanwil Anda (contoh: wilayah Provinsi D.I. Yogyakarta)',
        kunci: 'Wilayah Terkunci (DIY)', penjelasanKunci: 'Data secara otomatis terfilter pada Provinsi D.I. Yogyakarta; data provinsi lain tidak dapat diakses.',
        peta: 'Peta secara otomatis diperbesar dan dikunci pada Provinsi D.I. Yogyakarta; kabupaten/kota di dalamnya tetap dapat dipilih.',
        ringkas: 'Memverifikasi data dalam wilayah satu provinsi. Contoh: Kanwil BPN D.I. Yogyakarta.',
        bab: tutBabAdmin()
    },
    'admin-kantah': {
        peran: 'kantah-gunungkidul', nama: 'Admin Kantah', judul: 'Admin Kantah', ikon: 'ri-building-line', warna: 'hijau',
        akun: 'Admin Kantah Kabupaten Gunungkidul', lingkup: 'kantah Anda (contoh: wilayah Kabupaten Gunungkidul)',
        kunci: 'Wilayah Terkunci (Gunungkidul)', penjelasanKunci: 'Data secara otomatis terfilter pada Kabupaten Gunungkidul; data wilayah lain tidak dapat diakses.',
        peta: 'Peta secara otomatis diperbesar ke Kabupaten Gunungkidul dan pilihan wilayah lain dikunci.',
        ringkas: 'Memverifikasi data dalam wilayah satu kabupaten/kota. Contoh: Kantah Kabupaten Gunungkidul.',
        bab: tutBabAdmin()
    }
};
['admin-direktorat', 'admin-kanwil', 'admin-kantah'].forEach(function(k) {
    var notif = [
        ['ri-upload-cloud-2-line', 'biru', 'Operator mengunggah data <strong>Bidang Tanah</strong>; menunggu verifikasi kompilasi.', '30 menit lalu'],
        ['ri-git-merge-line', 'tosca', 'Data <strong>Bidang Tanah</strong> masuk antrean Integrasi Data.', '5 jam lalu'],
        ['ri-time-line', 'kuning', '2 pengajuan derivatif menunggu verifikasi.', '1 hari lalu']
    ];
    TUTORIAL_TUR[k].notifikasi = notif;
});

// Jumlah langkah per tutorial (dipakai halaman pilihan role & berkas role)
function tutJumlahLangkah(tur) {
    return tur.bab.reduce(function(n, b) { return n + b.langkah.length; }, 0);
}
