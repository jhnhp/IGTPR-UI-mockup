/* =========================================================
   Landing page Geoportal IGT-PR (mockup)
   Vanilla JS tanpa library: dropdown, drawer, slider berita,
   toast navigasi, dan tombol "catatan perbaikan".
   ========================================================= */
(function () {
    'use strict';

    // Data contoh berita (di aplikasi asli: Berita::whereNotNull('published_at')->latest()->take(9))
    var BERITA = [
        {
            judul: 'Dirjen SPPR Kementerian ATR/BPN di ICI 2025: Dukung Pembangunan Melalui Teknologi Pengukuran untuk Percepat Pemetaan Infrastruktur',
            ringkas: 'Kemajuan teknologi pengukuran menjadi salah satu kunci percepatan pembangunan infrastruktur pertanahan.',
            tanggal: '2026-11-20', gambar: 'berita-blog.webp'
        },
        {
            judul: 'Optimalisasi Pemanfaatan Data Pertanahan dan Ruang melalui Diseminasi RPMK IGT-PR',
            ringkas: 'Di tengah meningkatnya kebutuhan akan data yang akurat dan terintegrasi, pemanfaatan informasi geospasial menjadi penting.',
            tanggal: '2026-11-12', gambar: 'berita-blog2.webp'
        },
        {
            judul: 'Penyelenggaraan IGT Pertanahan dan Ruang dalam Rangka Percepatan Transformasi Digital di Kementerian ATR/BPN',
            ringkas: 'Kementerian ATR/BPN terus mengakselerasi transformasi digital pengelolaan informasi geospasial tematik.',
            tanggal: '2026-10-30', gambar: 'berita-blog3.webp'
        },
        {
            judul: 'Bimbingan Teknis Kompilasi IGT bagi Operator Direktorat',
            ringkas: 'Operator dari unit produksi mempraktikkan unggah data, pemeriksaan proyeksi, dan pengisian metadata.',
            tanggal: '2026-10-14', gambar: 'berita-blog4.webp'
        },
        {
            judul: 'Plugin QGIS IGT-PR Permudah Pengajuan Kompilasi dari Desktop',
            ringkas: 'Unit produksi kini dapat mengajukan kompilasi dan memperbaiki revisi langsung dari QGIS.',
            tanggal: '2026-09-28', gambar: 'berita-blog5.webp'
        },
        {
            judul: 'Rapat Koordinasi Integrasi IGT Lintas Direktorat Jenderal',
            ringkas: 'Penyelarasan atribut dan cakupan wilayah menjadi fokus pembahasan integrasi tahun ini.',
            tanggal: '2026-09-10', gambar: 'berita-blog6.webp'
        }
    ];

    var formatTanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (k === 'text') node.textContent = attrs[k];
            else node.setAttribute(k, attrs[k]);
        });
        (children || []).forEach(function (c) { node.appendChild(c); });
        return node;
    }

    /* ---------- Toast ---------- */
    var toast = document.getElementById('toast');
    var toastTimer;
    function tampilToast(pesan) {
        toast.textContent = pesan;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.hidden = true; }, 2600);
    }

    // Link ke halaman aplikasi asli: di mockup hanya diberi tahu tujuannya
    document.addEventListener('click', function (e) {
        var link = e.target.closest('[data-route]');
        if (!link) return;
        e.preventDefault();
        tampilToast('Mockup: di aplikasi, tautan ini menuju ' + link.getAttribute('data-route'));
    });

    /* ---------- Header: bayangan saat digulir ---------- */
    var header = document.getElementById('site-header');
    function cekGulir() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', cekGulir, { passive: true });
    cekGulir();

    /* ---------- Dropdown Publikasi (klik, keyboard, sentuh) ---------- */
    var toggle = document.querySelector('.dropdown-toggle');
    var menu = document.getElementById(toggle.getAttribute('aria-controls'));

    function setDropdown(buka) {
        toggle.setAttribute('aria-expanded', String(buka));
        menu.hidden = !buka;
    }
    toggle.addEventListener('click', function () {
        var buka = toggle.getAttribute('aria-expanded') !== 'true';
        setDropdown(buka);
        if (buka) menu.querySelector('a').focus();
    });
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.has-dropdown')) setDropdown(false);
    });
    menu.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(menu.querySelectorAll('a'));
        var i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    menu.addEventListener('click', function () { setDropdown(false); });

    /* ---------- Drawer mobile ---------- */
    var menuBtn = document.getElementById('menu-btn');
    var drawer = document.getElementById('drawer');

    function setDrawer(buka) {
        drawer.hidden = !buka;
        menuBtn.setAttribute('aria-expanded', String(buka));
        document.body.style.overflow = buka ? 'hidden' : '';
        if (buka) drawer.querySelector('.drawer__panel a').focus();
        else menuBtn.focus();
    }
    menuBtn.addEventListener('click', function () { setDrawer(true); });
    drawer.addEventListener('click', function (e) {
        if (e.target.closest('[data-close-drawer]')) setDrawer(false);
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!drawer.hidden) setDrawer(false);
        if (toggle.getAttribute('aria-expanded') === 'true') { setDropdown(false); toggle.focus(); }
    });

    /* ---------- Berita (scroll-snap, tanpa Swiper) ---------- */
    var list = document.getElementById('berita-list');
    BERITA.forEach(function (b) {
        var link = el('a', { href: '#', 'data-route': '/berita/' + b.judul.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), text: b.judul });
        list.appendChild(el('article', { class: 'berita' }, [
            el('img', { src: 'assets/img/landing/' + b.gambar, width: '720', height: '450', loading: 'lazy', decoding: 'async', alt: '' }),
            el('div', { class: 'berita__body' }, [
                el('span', { class: 'berita__tag', text: 'Berita Pengelolaan IGT' }),
                el('h3', {}, [link]),
                el('p', { text: b.ringkas }),
                el('div', { class: 'berita__foot' }, [
                    el('time', { datetime: b.tanggal, text: formatTanggal.format(new Date(b.tanggal)) }),
                    el('span', { text: 'Selengkapnya →' })
                ])
            ])
        ]));
    });

    var prev = document.getElementById('berita-prev');
    var next = document.getElementById('berita-next');
    function langkahGeser() {
        var kartu = list.querySelector('.berita');
        return kartu ? kartu.getBoundingClientRect().width + 20 : list.clientWidth;
    }
    function perbaruiTombol() {
        prev.disabled = list.scrollLeft <= 2;
        next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { list.scrollBy({ left: -langkahGeser() }); });
    next.addEventListener('click', function () { list.scrollBy({ left: langkahGeser() }); });
    list.addEventListener('scroll', perbaruiTombol, { passive: true });
    window.addEventListener('resize', perbaruiTombol);
    perbaruiTombol();

    /* ---------- Catatan perbaikan ---------- */
    var tombolCatatan = document.getElementById('toggle-catatan');
    var dibuat = false;
    tombolCatatan.addEventListener('click', function () {
        if (!dibuat) {
            document.querySelectorAll('[data-note]').forEach(function (node, i) {
                var catatan = el('span', { class: 'catatan', role: 'note' });
                catatan.appendChild(el('b', { text: String(i + 1) }));
                catatan.appendChild(document.createTextNode(node.getAttribute('data-note')));
                // <img> tidak bisa punya anak: tempel ke induknya
                (node.tagName === 'IMG' ? node.parentElement : node).appendChild(catatan);
                if (node.tagName === 'IMG') node.parentElement.style.position = 'relative';
            });
            dibuat = true;
        }
        var aktif = document.body.classList.toggle('tampil-catatan');
        tombolCatatan.setAttribute('aria-pressed', String(aktif));
        tombolCatatan.textContent = aktif ? 'Sembunyikan catatan perbaikan' : 'Tampilkan catatan perbaikan';
    });
})();
