/**
 * Tutorial Geoportal IGT-PR - Mesin panduan langkah demi langkah
 *
 * Berjalan di salinan halaman mockup (Tutorial/halaman/*.html). Langkah diambil dari
 * TUTORIAL_TUR (skenario.js); tutorial & nomor langkah dibawa lewat URL
 * (?tur=operator&langkah=5), jadi tidak bergantung pada localStorage dan tetap jalan
 * saat dibuka langsung dari berkas (file://).
 *
 * Saat dimuat di dalam berkas role (Tutorial/<role>.html), kemajuan dikirim ke halaman
 * induk lewat postMessage ({ igtTutorial: 1, tipe: 'langkah', idx, total, ... }) dan
 * induk dapat meminta lompat langkah ({ igtTutorial: 1, tipe: 'lompat', idx }).
 *
 * Catatan <base href="../../">: semua alamat relatif di salinan halaman mengarah ke root
 * mockup. Klik tautan halaman mockup dicegat di sini dan diarahkan ke salinan tutorial.
 */
(function($) {
    'use strict';

    var TUR = window.TUTORIAL_TUR || {};
    var param = new URLSearchParams(location.search);
    var kunciTur = param.get('tur');
    var tur = TUR[kunciTur] || null;
    var halamanIni = location.pathname.split('/').pop() || 'index.html';
    var diBingkai = window.parent && window.parent !== window;

    // Langkah diratakan (bab -> langkah) dengan info bab
    var daftar = [];
    if (tur) {
        tur.bab.forEach(function(b, bi) {
            b.langkah.forEach(function(l) { daftar.push($.extend({ babIdx: bi, babJudul: b.judul, babTotal: tur.bab.length }, l)); });
        });
    }
    var idx = Math.min(Math.max(parseInt(param.get('langkah'), 10) || 0, 0), Math.max(daftar.length - 1, 0));

    var aktif = null;       // langkah yang sedang tampil
    var token = 0;          // menandai transisi terbaru (transisi lama dibatalkan)
    var modalKunci = null;  // nama modal tutorial yang sedang terbuka
    var $target = $();
    var tampil = false;
    var rafId = null;
    var jedaTampil = null;

    /* ----------------------------------------------------
       Elemen lapisan
    ---------------------------------------------------- */
    var $tirai = ['atas', 'bawah', 'kiri', 'kanan'].map(function(sisi) {
        return $('<div class="tut-tirai tut-tirai--' + sisi + '" aria-hidden="true"></div>');
    });
    var $cincin = $('<div class="tut-cincin" aria-hidden="true"></div>');
    var $kartu = $('<div class="tut-kartu" role="dialog" aria-modal="false" aria-labelledby="tut-kartu-judul"></div>');
    var $pil = $('<button type="button" class="tut-pil"></button>');

    function pasangLapisan() {
        $('body').append($tirai, $cincin, $kartu, $pil);
        $tirai.forEach(function($t) {
            $t.on('click', function() {
                $kartu.removeClass('is-goyang');
                void $kartu[0].offsetWidth;
                $kartu.addClass('is-goyang');
            });
        });
    }

    /* ----------------------------------------------------
       Utilitas
    ---------------------------------------------------- */
    function jeda(ms) {
        return new Promise(function(selesai) { setTimeout(selesai, ms); });
    }

    function esc(v) {
        return String(v === undefined || v === null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function nilai(v) {
        return typeof v === 'function' ? v(tur) : v;
    }

    function jalankan(fn) {
        if (typeof fn !== 'function') return;
        try { fn(tur); } catch (e) { if (window.console) console.warn('[Tutorial]', e); }
    }

    function kirimInduk(data) {
        if (!diBingkai) return;
        try { window.parent.postMessage($.extend({ igtTutorial: 1, tur: kunciTur }, data), '*'); } catch (e) {}
    }

    // Alamat salinan halaman tutorial (relatif terhadap halaman ini, bukan <base>)
    function urlHalaman(berkas, i, kueri) {
        var p = new URLSearchParams(kueri || '');
        if (kunciTur) p.set('tur', kunciTur);
        p.set('langkah', i);
        return new URL(berkas + '?' + p.toString(), location.href).href;
    }

    function toast(pesan) {
        $('.tut-toast').remove();
        var $t = $('<div class="tut-toast" role="status"><i class="ri-information-line"></i><span>' + esc(pesan) + '</span></div>');
        $('body').append($t);
        setTimeout(function() { $t.addClass('is-tampil'); }, 10);
        setTimeout(function() { $t.removeClass('is-tampil'); setTimeout(function() { $t.remove(); }, 300); }, 3200);
    }

    /* ----------------------------------------------------
       Target sorotan
    ---------------------------------------------------- */
    function cariTarget(t) {
        if (!t) return $();
        if (Array.isArray(t)) {
            return t.reduce(function(hasil, x) { return hasil.add(cariTarget(x)); }, $());
        }
        try {
            return $(typeof t === 'function' ? t() : t);
        } catch (e) {
            return $();
        }
    }

    function terlihat(el) {
        if (!el || !el.getBoundingClientRect || !document.body.contains(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.width < 2 && r.height < 2) return false;
        for (var n = el; n && n !== document.body; n = n.parentElement) {
            var gaya = getComputedStyle(n);
            if (gaya.display === 'none' || gaya.visibility === 'hidden' || parseFloat(gaya.opacity) < 0.05) return false;
        }
        return true;
    }

    function rectGabungan($el) {
        var r = null;
        $el.each(function() {
            if (!terlihat(this)) return;
            var b = this.getBoundingClientRect();
            if (!r) r = { top: b.top, left: b.left, right: b.right, bottom: b.bottom };
            else {
                r.top = Math.min(r.top, b.top);
                r.left = Math.min(r.left, b.left);
                r.right = Math.max(r.right, b.right);
                r.bottom = Math.max(r.bottom, b.bottom);
            }
        });
        return r;
    }

    function tungguTarget(s, t) {
        if (!s.t) return Promise.resolve($());
        var batas = Date.now() + (s.tunggu || 4000);
        return new Promise(function(selesai) {
            (function cek() {
                if (t !== token) return selesai($());
                var $el = cariTarget(s.t).filter(function() { return terlihat(this); });
                if ($el.length) return selesai($el);
                if (Date.now() > batas) return selesai($());
                setTimeout(cek, 120);
            })();
        });
    }

    // Wadah bergulir terdekat: vertikal (bawaan) atau mendatar (mis. tabel lebar di layar sempit)
    function wadahGulir(el, mendatar) {
        for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
            var o = getComputedStyle(p)[mendatar ? 'overflowX' : 'overflowY'];
            var lebih = mendatar ? p.scrollWidth > p.clientWidth + 2 : p.scrollHeight > p.clientHeight + 2;
            if ((o === 'auto' || o === 'scroll') && lebih) return p;
        }
        return null;
    }

    // Layar sempit: kartu selebar layar menempel di atas/bawah, tidak di samping target
    function layarSempit() {
        return document.documentElement.clientWidth < 576;
    }

    // Geser wadah mendatar agar target yang tersembunyi di kanan/kiri masuk bidang pandang
    function gulirMendatar(el) {
        var wadah = wadahGulir(el, true);
        if (!wadah) return;
        var w = wadah.getBoundingClientRect();
        var b = el.getBoundingClientRect();
        if (b.left >= w.left && b.right <= w.right) return;
        wadah.scrollTo({ left: wadah.scrollLeft + b.left - w.left - Math.max(0, (w.width - b.width) / 2), behavior: 'smooth' });
    }

    // Gulir agar target terlihat (header mockup tetap di atas setinggi ±72px).
    // Di layar sempit target diletakkan di bagian atas agar tidak tertutup kartu di bawah.
    function gulirKe($el) {
        var el = $el.filter(function() { return terlihat(this); })[0];
        if (!el) return;
        gulirMendatar(el);
        var r = rectGabungan($el);
        if (!r) return;
        var vh = window.innerHeight;
        var atasAman = 84;
        var sempit = layarSempit();
        var batasBawah = sempit ? vh - $kartu.outerHeight() - 26 : vh - 16;
        if (r.top >= atasAman && r.bottom <= batasBawah) return;
        var tinggi = r.bottom - r.top;
        var keAtas = sempit || tinggi > vh - atasAman - 40;
        if (wadahGulir(el)) {
            el.scrollIntoView({ block: keAtas || tinggi > vh * 0.6 ? 'start' : 'center', inline: 'nearest', behavior: 'smooth' });
            return;
        }
        var y = window.pageYOffset + r.top - (keAtas ? atasAman : Math.max(atasAman, (vh - tinggi) / 2));
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }

    /* ----------------------------------------------------
       Modal & dropdown
    ---------------------------------------------------- */
    function modalTerbuka() {
        if ($('#crud-modal.show').length) return true;
        return $('.igt-modal-backdrop').filter(function() { return $(this).css('display') !== 'none'; }).length > 0;
    }

    function tutupModal() {
        var el = document.getElementById('crud-modal');
        if (el && window.bootstrap) {
            var m = bootstrap.Modal.getInstance(el);
            if (m) m.hide();
        }
        $('.igt-modal-backdrop').filter(function() { return $(this).css('display') !== 'none'; }).find('.igt-modal-close').first().trigger('click');
        modalKunci = null;
        return jeda(380);
    }

    function siapkanModal(s) {
        var terbuka = modalTerbuka();
        if (!s.modal) return terbuka ? tutupModal() : Promise.resolve();
        // Modal yang dibuka pengguna lewat langkah "klik" dianggap modal langkah ini
        if (terbuka && (modalKunci === s.modal || modalKunci === null)) {
            modalKunci = s.modal;
            return Promise.resolve();
        }
        return (terbuka ? tutupModal() : Promise.resolve()).then(function() {
            if (!s.buka) return;
            jalankan(s.buka);
            modalKunci = s.modal;
            return jeda(420);
        });
    }

    function tutupDropdown() {
        if (!window.bootstrap) return;
        $('[data-bs-toggle="dropdown"].show').each(function() {
            var d = bootstrap.Dropdown.getInstance(this);
            if (d) d.hide();
        });
    }

    /* ----------------------------------------------------
       Kartu langkah
    ---------------------------------------------------- */
    function renderKartu(s, i) {
        var n = daftar.length;
        var akhir = i === n - 1;
        var tombolUtama = i === 0 ? 'Mulai <i class="ri-arrow-right-line"></i>'
            : (akhir ? 'Selesai <i class="ri-check-line"></i>' : 'Lanjut <i class="ri-arrow-right-line"></i>');
        $kartu.toggleClass('is-lebar', !!s.lebar).html(
            '<div class="tut-kartu__kepala">'
            + '<span class="tut-kartu__bab"><i class="ri-book-open-line"></i> Bab ' + (s.babIdx + 1) + ' dari ' + s.babTotal + ' &middot; ' + esc(s.babJudul) + '</span>'
            + '<button type="button" class="tut-kartu__tutup" data-tut="tutup" title="Sembunyikan panduan (Esc)" aria-label="Sembunyikan panduan"><i class="ri-close-line"></i></button>'
            + '</div>'
            + '<h3 class="tut-kartu__judul" id="tut-kartu-judul">' + nilai(s.j) + '</h3>'
            + '<div class="tut-kartu__isi">' + (nilai(s.isi) || '') + '</div>'
            + (s.klik ? '<div class="tut-kartu__klik"><i class="ri-cursor-line"></i><span>' + esc(s.klikTeks || 'Klik bagian yang disorot, atau tekan Lanjut untuk melanjutkan.') + '</span></div>' : '')
            + '<div class="tut-kartu__kaki">'
            + '<div class="tut-kartu__progres" aria-hidden="true"><span style="width:' + ((i + 1) / n * 100).toFixed(1) + '%"></span></div>'
            + '<div class="tut-kartu__baris">'
            + '<div class="tut-kartu__kiri"><span class="tut-kartu__hitung">Langkah ' + (i + 1) + ' / ' + n + '</span>'
            + (!akhir ? '<button type="button" class="tut-lewati" data-tut="lewati" title="Akhiri tutorial dan tutup panduan">Lewati tutorial <i class="ri-skip-forward-line"></i></button>' : '')
            + '</div>'
            + '<div class="tut-kartu__tombol">'
            + (i > 0 ? '<button type="button" class="tut-tombol" data-tut="mundur"><i class="ri-arrow-left-line"></i> Sebelumnya</button>' : '')
            + '<button type="button" class="tut-tombol tut-tombol--utama" data-tut="' + (akhir ? 'selesai' : 'maju') + '">' + tombolUtama + '</button>'
            + '</div></div></div>'
        );
    }

    function tampilkanLapisan() {
        tampil = true;
        $('body').addClass('tut-tampil');
        $pil.removeClass('is-tampil');
        $kartu.removeClass('is-tampil');
        clearTimeout(jedaTampil);
        // Kartu dimunculkan setelah gulir halus selesai agar tidak meloncat-loncat
        jedaTampil = setTimeout(function() { $kartu.addClass('is-tampil'); }, !$target.length ? 60 : (layarSempit() ? 550 : 320));
        if (!rafId) loop();
    }

    function sembunyikanLapisan() {
        tampil = false;
        clearTimeout(jedaTampil);
        $('body').removeClass('tut-tampil');
        $kartu.removeClass('is-tampil');
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        $tirai.forEach(function($t) { $t.css({ width: 0, height: 0 }); });
        $cincin.css({ width: 0, height: 0 });
    }

    /* ----------------------------------------------------
       Posisi sorotan & kartu (diikuti tiap frame: gulir, ubah ukuran, animasi)
    ---------------------------------------------------- */
    function kotak($el, x, y, w, h) {
        $el.css({ left: x, top: y, width: Math.max(0, w), height: Math.max(0, h) });
    }

    function loop() {
        rafId = requestAnimationFrame(loop);
        posisikan();
    }

    function posisikan() {
        if (!tampil) return;
        var vw = document.documentElement.clientWidth;
        var vh = window.innerHeight;
        var r = $target.length ? rectGabungan($target) : null;
        var pad = 6;
        if (r) {
            r = {
                left: Math.max(r.left - pad, 2), top: Math.max(r.top - pad, 2),
                right: Math.min(r.right + pad, vw - 2), bottom: Math.min(r.bottom + pad, vh - 2)
            };
            if (r.right - r.left < 4 || r.bottom - r.top < 4) r = null; // target di luar layar (mis. saat bergulir)
        }

        if (!r) {
            kotak($tirai[0], 0, 0, vw, vh);
            kotak($tirai[1], 0, 0, 0, 0);
            kotak($tirai[2], 0, 0, 0, 0);
            kotak($tirai[3], 0, 0, 0, 0);
            $cincin.css({ width: 0, height: 0, opacity: 0 });
        } else {
            kotak($tirai[0], 0, 0, vw, r.top);
            kotak($tirai[1], 0, r.bottom, vw, vh - r.bottom);
            kotak($tirai[2], 0, r.top, r.left, r.bottom - r.top);
            kotak($tirai[3], r.right, r.top, vw - r.right, r.bottom - r.top);
            $cincin.css({ left: r.left, top: r.top, width: r.right - r.left, height: r.bottom - r.top, opacity: 1 });
        }
        posisikanKartu(r, vw, vh);
    }

    function posisikanKartu(r, vw, vh) {
        var w = $kartu.outerWidth();
        var h = $kartu.outerHeight();
        var m = 12;
        var jarak = 14;
        var x, y;

        if (!r) {
            // Tanpa target: tengah layar
            x = (vw - w) / 2;
            y = (vh - h) / 2;
        } else if (vw < 576) {
            // Layar sempit: kartu menempel di bawah; pindah ke atas bila di bawah akan menutupi target
            x = (vw - w) / 2;
            if (r.bottom + jarak + h <= vh - m) y = vh - h - m;
            else if (r.top - jarak - h >= m) y = m;
            else y = r.top >= vh / 2 ? m : vh - h - m;
        } else {
            var urutan = [aktif && aktif.pos, 'bawah', 'atas', 'kanan', 'kiri'].filter(function(p, i, a) { return p && a.indexOf(p) === i; });
            var cx = (r.left + r.right) / 2;
            var cy = (r.top + r.bottom) / 2;
            var pilihan = null;
            for (var i = 0; i < urutan.length && !pilihan; i++) {
                var p = urutan[i];
                if (p === 'bawah' && r.bottom + jarak + h <= vh - m) pilihan = { x: cx - w / 2, y: r.bottom + jarak };
                else if (p === 'atas' && r.top - jarak - h >= m) pilihan = { x: cx - w / 2, y: r.top - jarak - h };
                else if (p === 'kanan' && r.right + jarak + w <= vw - m) pilihan = { x: r.right + jarak, y: cy - h / 2 };
                else if (p === 'kiri' && r.left - jarak - w >= m) pilihan = { x: r.left - jarak - w, y: cy - h / 2 };
            }
            if (!pilihan) {
                // Target hampir selebar layar: kartu di pojok bawah, menjauhi pusat target
                pilihan = { x: cx > vw / 2 ? m : vw - w - m, y: vh - h - m };
            }
            x = pilihan.x;
            y = pilihan.y;
        }
        x = Math.min(Math.max(x, m), Math.max(m, vw - w - m));
        y = Math.min(Math.max(y, m), Math.max(m, vh - h - m));
        $kartu.css({ left: Math.round(x), top: Math.round(y) });
    }

    /* ----------------------------------------------------
       Navigasi langkah
    ---------------------------------------------------- */
    function keLangkah(i) {
        if (!tur || i < 0 || i >= daftar.length) return;
        var s = daftar[i];
        if (s.h !== halamanIni) {
            token++;
            if (aktif) jalankan(aktif.sesudah);
            aktif = null;
            idx = i;
            sembunyikanLapisan();
            kirimInduk({ tipe: 'pindah', idx: i, total: daftar.length, halaman: s.h });
            location.href = urlHalaman(s.h, i);
            return;
        }
        tampilkanLangkah(i);
    }

    function tampilkanLangkah(i) {
        var t = ++token;
        if (aktif) jalankan(aktif.sesudah);
        aktif = null;
        idx = i;
        var s = daftar[i];
        kirimInduk({ tipe: 'langkah', idx: i, total: daftar.length, halaman: halamanIni, bab: s.babIdx });

        // Kartu lama disembunyikan selama persiapan (modal dibuka/ditutup, target ditunggu)
        $kartu.removeClass('is-tampil');
        tutupDropdown();
        siapkanModal(s).then(function() {
            if (t !== token) return null;
            jalankan(s.sebelum);
            return tungguTarget(s, t);
        }).then(function($el) {
            if (t !== token) return;
            aktif = s;
            $target = $el || $();
            renderKartu(s, i);
            if ($target.length) gulirKe($target);
            tampilkanLapisan();
            setTimeout(function() {
                if (t === token) $kartu.find('[data-tut="maju"], [data-tut="selesai"]').first().trigger('focus');
            }, 380);
        });
    }

    function maju() {
        if (idx >= daftar.length - 1) selesai();
        else keLangkah(idx + 1);
    }

    function mundur() {
        keLangkah(idx - 1);
    }

    // Pengguna merasa sudah paham: akhiri tutorial (dianggap selesai), mockup bebas dipakai
    function lewatiTutorial() {
        token++;
        if (aktif) jalankan(aktif.sesudah);
        aktif = null;
        sembunyikanLapisan();
        kirimInduk({ tipe: 'lewati', idx: idx, total: daftar.length, halaman: halamanIni });
        tampilkanPil('<i class="ri-skip-forward-line"></i> Tutorial dilewati &middot; <u>Mulai dari awal</u>', function() { keLangkah(0); });
    }

    function selesai() {
        token++;
        if (aktif) jalankan(aktif.sesudah);
        aktif = null;
        sembunyikanLapisan();
        kirimInduk({ tipe: 'selesai', idx: idx, total: daftar.length, halaman: halamanIni });
        tampilkanPil('<i class="ri-check-double-line"></i> Tutorial selesai &middot; <u>Ulangi dari awal</u>', function() { keLangkah(0); });
    }

    // Sembunyikan panduan sementara; pengguna bebas mencoba mockup
    function sembunyikan() {
        token++;
        if (aktif) jalankan(aktif.sesudah);
        aktif = null;
        sembunyikanLapisan();
        tampilkanPil('<i class="ri-guide-line"></i> Tampilkan panduan <span>Langkah ' + (idx + 1) + ' / ' + daftar.length + '</span>', function() { keLangkah(idx); });
    }

    function tampilkanPil(html, aksi) {
        $pil.html(html).off('click').on('click', function() {
            $pil.removeClass('is-tampil');
            aksi();
        }).addClass('is-tampil');
    }

    // Halaman ini bukan halaman langkah aktif: pengguna sedang menjelajah bebas
    function modeBebas() {
        tampilkanPil('<i class="ri-compass-discover-line"></i> Mode jelajah bebas &middot; <u>Kembali ke langkah ' + (idx + 1) + '</u>', function() { keLangkah(idx); });
    }

    /* ----------------------------------------------------
       Tautan halaman mockup -> salinan tutorial
    ---------------------------------------------------- */
    function bukaHalaman(berkas, kueri, dariKlikLangkah) {
        if (TUTORIAL_HALAMAN.indexOf(berkas) === -1) {
            toast('Halaman ini tidak termasuk dalam tutorial' + (tur ? ' role ' + tur.nama : '') + '.');
            return;
        }
        var berikut = daftar[idx + 1];
        var i = dariKlikLangkah && berikut && berikut.h === berkas ? idx + 1 : idx;
        if (aktif) jalankan(aktif.sesudah);
        token++;
        aktif = null;
        sembunyikanLapisan();
        kirimInduk({ tipe: 'pindah', idx: i, total: daftar.length, halaman: berkas });
        location.href = urlHalaman(berkas, i, kueri);
    }

    function dalamTarget(el) {
        return $target.toArray().some(function(t) { return t === el || t.contains(el); });
    }

    // Fase capture: berjalan sebelum handler halaman
    window.addEventListener('click', function(e) {
        var el = e.target;
        if (!(el instanceof Element) || el.closest('.tut-kartu, .tut-pil')) return;
        var klikLangkah = !!(tampil && aktif && aktif.klik && dalamTarget(el));

        var a = el.closest('a[href]');
        if (a && !a.hasAttribute('data-tut-biarkan')) {
            var href = a.getAttribute('href') || '';
            if (href.charAt(0) === '#') {
                // Dengan <base>, href="#" akan membuka root mockup; cegah tanpa menghentikan handler lain
                e.preventDefault();
            } else if (!/^(javascript|mailto|tel):/i.test(href)) {
                var akar = document.baseURI.replace(/[^/]*$/, '');
                var sisa = a.href.indexOf(akar) === 0 ? a.href.slice(akar.length) : null;
                var cocok = sisa !== null && /^([\w-]+\.html)(\?[^#]*)?/.exec(sisa);
                if (cocok) {
                    e.preventDefault();
                    bukaHalaman(cocok[1], cocok[2] ? cocok[2].slice(1) : '', klikLangkah);
                    return;
                }
            }
        }

        if (klikLangkah) {
            var langkahKlik = idx;
            var tunda = aktif.jedaKlik || 450;
            setTimeout(function() { if (idx === langkahKlik && aktif) maju(); }, tunda);
        }
    }, true);

    // Aksi tabel 'link:halaman.html' (crud.js) memakai location.href; arahkan ke salinan tutorial
    window.IGTTutorial = {
        bukaHalaman: function(alamat) {
            var m = /^([\w-]+\.html)(?:\?(.*))?$/.exec(alamat || '');
            if (m) bukaHalaman(m[1], m[2] || '', false);
        },
        keLangkah: keLangkah,
        sembunyikan: sembunyikan
    };
    if (typeof window.jalankanAksi === 'function') {
        var jalankanAksiAsli = window.jalankanAksi;
        window.jalankanAksi = function(aksi) {
            if (typeof aksi === 'string' && aksi.indexOf('link:') === 0) {
                window.IGTTutorial.bukaHalaman(aksi.slice(5));
                return;
            }
            return jalankanAksiAsli.apply(this, arguments);
        };
    }

    /* ----------------------------------------------------
       Kendali kartu, keyboard, dan pesan dari halaman induk
    ---------------------------------------------------- */
    $kartu.on('click', '[data-tut]', function() {
        var aksi = $(this).attr('data-tut');
        if (aksi === 'maju') maju();
        else if (aksi === 'mundur') mundur();
        else if (aksi === 'selesai') selesai();
        else if (aksi === 'tutup') sembunyikan();
        else if (aksi === 'lewati') lewatiTutorial();
        else if (aksi === 'ulang') keLangkah(0);
    });

    $(document).on('keydown', function(e) {
        if (!tampil) return;
        var tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); maju(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); if (idx > 0) mundur(); }
        else if (e.key === 'Escape') { sembunyikan(); }
    });

    window.addEventListener('message', function(e) {
        var d = e.data;
        if (!d || d.igtTutorial !== 1 || e.source !== window.parent) return;
        if (d.tipe === 'lompat' && typeof d.idx === 'number') {
            $pil.removeClass('is-tampil');
            keLangkah(d.idx);
        } else if (d.tipe === 'sembunyikan') {
            sembunyikan();
        }
    });

    /* ----------------------------------------------------
       Mulai
    ---------------------------------------------------- */
    function mulai() {
        pasangLapisan();
        if (!tur) {
            tampilkanPil('<i class="ri-guide-line"></i> Pilih tutorial role terlebih dahulu', function() {
                window.top.location.href = new URL('../index.html', location.href).href;
            });
            return;
        }
        kirimInduk({ tipe: 'siap', idx: idx, total: daftar.length, halaman: halamanIni });
        if (daftar[idx] && daftar[idx].h === halamanIni) tampilkanLangkah(idx);
        else modeBebas();
    }

    // Beri waktu JS halaman (peta, tabel) selesai merender lebih dulu
    $(function() { setTimeout(mulai, 350); });
})(jQuery);
