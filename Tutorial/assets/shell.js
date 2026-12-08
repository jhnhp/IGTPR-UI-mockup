/**
 * Tutorial Geoportal IGT-PR - Halaman pilihan role & berkas per role
 *
 * - Tutorial/index.html    : kartu pilihan role (#tut-role-grid), dibuat dari TUTORIAL_TUR.
 * - Tutorial/<role>.html   : <body data-tur="<role>">; bilah atas + daftar materi, dan mockup
 *                            (Tutorial/halaman/*.html) di dalam <iframe>. Kemajuan diterima
 *                            dari iframe lewat postMessage dan disimpan di localStorage.
 */
(function() {
    'use strict';

    var KUNCI_PROGRES = 'igtpr-tutorial-progres';
    var TUR = window.TUTORIAL_TUR || {};
    var GRUP = [
        { judul: 'Umum & Operator', sub: 'Pengguna tanpa penugasan khusus dan pengunggah data.', tur: ['umum', 'operator'] }
        // Tutorial Admin (admin-direktorat/kanwil/kantah.html) tetap ada, tetapi tidak ditampilkan di halaman ini
    ];

    function esc(v) {
        return String(v === undefined || v === null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function bacaProgres() {
        try { return JSON.parse(localStorage.getItem(KUNCI_PROGRES)) || {}; } catch (e) { return {}; }
    }

    function simpanProgres(kunci, data) {
        try {
            var semua = bacaProgres();
            semua[kunci] = data;
            localStorage.setItem(KUNCI_PROGRES, JSON.stringify(semua));
        } catch (e) {}
    }

    function ratakan(tur) {
        var hasil = [];
        tur.bab.forEach(function(b, bi) {
            b.langkah.forEach(function(l) { hasil.push({ h: l.h, j: l.j, babIdx: bi, babJudul: b.judul }); });
        });
        return hasil;
    }

    function judulLangkah(tur, l) {
        return typeof l.j === 'function' ? l.j(tur) : l.j;
    }

    /* ----------------------------------------------------
       Halaman pilihan role
    ---------------------------------------------------- */
    function renderPilihan(wadah) {
        var progres = bacaProgres();
        wadah.innerHTML = GRUP.map(function(g) {
            return '<div class="tut-grup"><h2 class="tut-hub__h2">' + esc(g.judul) + '</h2><p class="tut-hub__sub">' + esc(g.sub) + '</p>'
                + '<div class="tut-role-grid">' + g.tur.map(function(kunci) {
                    var tur = TUR[kunci];
                    if (!tur) return '';
                    var total = tutJumlahLangkah(tur);
                    var menit = Math.max(5, Math.round(total * 20 / 60));
                    var p = progres[kunci];
                    var status = 'Mulai tutorial';
                    var lebar = 0;
                    if (p && p.dilewati) { status = 'Dilewati · Mulai tutorial'; }
                    else if (p && p.selesai) { status = 'Ulangi tutorial'; lebar = 100; }
                    else if (p && p.idx > 0) { status = 'Lanjutkan langkah ' + (p.idx + 1); lebar = (p.idx + 1) / total * 100; }
                    return '<a class="tut-role is-' + tur.warna + '" href="' + kunci + '.html">'
                        + '<div class="tut-role__kepala"><span class="tut-role__ikon"><i class="' + tur.ikon + '"></i></span>'
                        + '<div><span class="tut-role__nama">' + esc(tur.judul) + '</span><span class="tut-role__berkas">Tutorial/' + kunci + '.html</span></div></div>'
                        + '<p class="tut-role__ringkas">' + esc(tur.ringkas) + '</p>'
                        + '<ul class="tut-role__bab">' + tur.bab.map(function(b) { return '<li>' + esc(b.judul) + '</li>'; }).join('') + '</ul>'
                        + (lebar ? '<div class="tut-role__progres" aria-hidden="true"><span style="width:' + lebar.toFixed(1) + '%"></span></div>' : '')
                        + '<div class="tut-role__kaki"><span class="tut-role__meta">' + tur.bab.length + ' bab &middot; ' + total + ' langkah &middot; ±' + menit + ' menit</span>'
                        + '<span class="tut-role__aksi">' + status + ' <i class="ri-arrow-right-line"></i></span></div>'
                        + '</a>';
                }).join('') + '</div></div>';
        }).join('');
    }

    /* ----------------------------------------------------
       Berkas per role
    ---------------------------------------------------- */
    function initRole(kunci) {
        var tur = TUR[kunci];
        if (!tur) return;
        var langkah = ratakan(tur);
        var total = langkah.length;
        var bingkai = document.getElementById('tut-bingkai');
        var materi = document.getElementById('tut-materi');
        var tombolMateri = document.getElementById('tut-btn-materi');
        var sekarang = 0;
        var halamanBingkai = null;

        document.body.classList.add('is-' + tur.warna);

        function srcLangkah(i) {
            return 'halaman/' + langkah[i].h + '?tur=' + encodeURIComponent(kunci) + '&langkah=' + i;
        }

        function perbarui(i, selesai, dilewati) {
            sekarang = Math.min(Math.max(i, 0), total - 1);
            var l = langkah[sekarang];
            document.getElementById('tut-bab').textContent = 'Bab ' + (l.babIdx + 1) + ' dari ' + tur.bab.length + ' · ' + l.babJudul;
            document.getElementById('tut-hitung').textContent = dilewati ? 'Dilewati' : (selesai ? 'Selesai' : 'Langkah ' + (sekarang + 1) + ' / ' + total);
            document.getElementById('tut-trek').style.width = (selesai ? 100 : (sekarang + 1) / total * 100) + '%';
            var tombol = materi.querySelectorAll('[data-idx]');
            for (var k = 0; k < tombol.length; k++) {
                var n = parseInt(tombol[k].getAttribute('data-idx'), 10);
                tombol[k].classList.toggle('is-aktif', n === sekarang && !selesai);
                tombol[k].classList.toggle('is-lewat', n < sekarang || !!selesai);
                tombol[k].querySelector('i').className = (n < sekarang || selesai) ? 'ri-checkbox-circle-fill' : (n === sekarang ? 'ri-play-circle-fill' : 'ri-checkbox-blank-circle-line');
                if (n === sekarang) tombol[k].setAttribute('aria-current', 'step'); else tombol[k].removeAttribute('aria-current');
            }
            simpanProgres(kunci, { idx: sekarang, total: total, selesai: !!selesai, dilewati: !!dilewati });
        }

        function lompat(i) {
            if (i < 0 || i >= total) return;
            bukaMateri(false);
            if (halamanBingkai === langkah[i].h && bingkai.contentWindow) {
                bingkai.contentWindow.postMessage({ igtTutorial: 1, tipe: 'lompat', idx: i }, '*');
            } else {
                halamanBingkai = langkah[i].h;
                bingkai.src = srcLangkah(i);
            }
            perbarui(i);
        }

        function bukaMateri(buka) {
            materi.classList.toggle('is-buka', buka);
            materi.setAttribute('aria-hidden', buka ? 'false' : 'true');
            tombolMateri.setAttribute('aria-expanded', buka ? 'true' : 'false');
            if (buka) {
                var aktif = materi.querySelector('.is-aktif');
                if (aktif) aktif.scrollIntoView({ block: 'center' });
            }
        }

        // Daftar materi
        var html = '';
        var i = 0;
        tur.bab.forEach(function(b, bi) {
            html += '<li class="tut-materi__bab"><div class="tut-materi__bab-judul">' + (bi + 1) + '. ' + esc(b.judul) + '<span>' + b.langkah.length + ' langkah</span></div><ol class="tut-materi__langkah">';
            b.langkah.forEach(function(l) {
                html += '<li><button type="button" data-idx="' + i + '"><i class="ri-checkbox-blank-circle-line"></i><span>' + judulLangkah(tur, l) + '</span></button></li>';
                i++;
            });
            html += '</ol></li>';
        });
        materi.querySelector('.tut-materi__daftar').innerHTML = html;
        materi.addEventListener('click', function(e) {
            var b = e.target.closest('[data-idx]');
            if (b) lompat(parseInt(b.getAttribute('data-idx'), 10));
            if (e.target.closest('.tut-materi__tutup')) bukaMateri(false);
        });
        tombolMateri.addEventListener('click', function() { bukaMateri(!materi.classList.contains('is-buka')); });
        document.getElementById('tut-btn-ulang').addEventListener('click', function() { lompat(0); });
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') bukaMateri(false); });

        // Pesan dari mockup di dalam iframe
        window.addEventListener('message', function(e) {
            var d = e.data;
            if (!d || d.igtTutorial !== 1 || d.tur !== kunci || e.source !== bingkai.contentWindow) return;
            if (d.halaman) halamanBingkai = d.halaman;
            if (d.tipe === 'selesai') perbarui(d.idx, true);
            else if (d.tipe === 'lewati') perbarui(d.idx, true, true);
            else if (typeof d.idx === 'number') perbarui(d.idx);
        });
        // Langkah awal: ?langkah=N, lalu kemajuan tersimpan, lalu langkah pertama
        var m = /[?&]langkah=(\d+)/.exec(location.search);
        var progres = bacaProgres()[kunci];
        var awal = m ? parseInt(m[1], 10) : (progres && !progres.selesai && progres.total === total ? progres.idx : 0);
        awal = Math.min(Math.max(awal || 0, 0), total - 1);
        halamanBingkai = langkah[awal].h;
        bingkai.src = srcLangkah(awal);
        perbarui(awal);
    }

    var grid = document.getElementById('tut-role-grid');
    if (grid) renderPilihan(grid);
    var kunciRole = document.body.getAttribute('data-tur');
    if (kunciRole) initRole(kunciRole);
})();
