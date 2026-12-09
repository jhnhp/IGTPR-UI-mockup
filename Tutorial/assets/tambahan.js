/**
 * Tutorial Geoportal IGT-PR - Penyesuaian mockup yang hanya berlaku di salinan tutorial
 *
 * Mockup utama dibuat dari sudut pandang Superadmin. Agar tutorial sesuai User Manual
 * (Bagian I-III), salinan tutorial menambahkan:
 *   - notifikasi contoh sesuai role (lonceng di header);
 *   - aksi tabel Kompilasi/Integrasi sesuai kewenangan:
 *       Operator: Detail Data, Riwayat, Ubah Data (hanya status Terupload / Revisi Perbaikan),
 *                 Berita Acara (setelah Terkompilasi); tanpa Hapus.
 *       Admin   : tanpa "Edit Data (Super Admin)"; form verifikasi punya tombol Revisi.
 *   - Kompilasi Data (Operator): tombol "Tambah Data" + formulir unggah lengkap (simulasi).
 * Dimuat setelah JS halaman dan sebelum tutorial.js.
 */
(function($) {
    'use strict';

    var m = /[?&]tur=([^&#]+)/.exec(location.search);
    var tur = m && window.TUTORIAL_TUR ? TUTORIAL_TUR[decodeURIComponent(m[1])] : null;
    var peran = window.currentActiveRole;
    var isOperator = peran === 'operator';
    var isAdmin = ['sppr', 'kanwil-diy', 'kantah-gunungkidul'].indexOf(peran) !== -1;
    var jenisHalaman = document.body.getAttribute('data-halaman');

    function esc(v) {
        return String(v === undefined || v === null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function toast(pesan, jenis) {
        if (typeof window.toastMockup === 'function') window.toastMockup(pesan, jenis);
    }

    /* ----------------------------------------------------
       Notifikasi contoh per role
    ---------------------------------------------------- */
    if (tur && tur.notifikasi) {
        /* Struktur item sama dengan notifikasi asli (lihat templateNotifItem di layout.js) */
        var logo = $('.dropdown-notification .avatar img').first().attr('src') || 'assets/img/geoportalLogo.png';
        $('#notif').html(tur.notifikasi.map(function(n) {
            return '<li class="list-group-item"><div class="avatar online"><img src="' + logo + '" alt=""></div>'
                + '<div class="list-group-body"><p>' + n[2] + '</p><span>' + esc(n[3]) + '</span></div></li>';
        }).join(''));
        $('.igt-header-badge').text(tur.notifikasi.length);
    }

    /* ----------------------------------------------------
       Kompilasi & Integrasi Data: aksi sesuai kewenangan role
    ---------------------------------------------------- */
    function sesuaikanAksi() {
        $('#komp-daftar tbody tr').each(function() {
            var status = $.trim($(this).find('.igt-pil--status').text());
            var $aksi = $(this).find('.igt-aksi').first();
            if (isOperator) {
                var bisaUbah = status === 'Terupload' || status === 'Revisi Perbaikan';
                $aksi.find('[data-komp-aksi="verifikasi"]').attr('title', 'Detail Data');
                $aksi.find('[data-komp-aksi="edit"]').attr('title', 'Ubah Data').toggle(bisaUbah);
                $aksi.find('[data-komp-aksi="ba"]').attr('title', 'Unduh Berita Acara').toggle(status === 'Terkompilasi' || status === 'Terintegrasi');
                $aksi.find('[data-komp-aksi="hapus"]').remove();
            } else if (isAdmin) {
                var perluVerifikasi = status === 'Terupload' || (jenisHalaman === 'integrasi' && status === 'Terkompilasi');
                $aksi.find('[data-komp-aksi="verifikasi"]').attr('title', perluVerifikasi ? 'Detail & Verifikasi Data' : 'Detail Data');
                $aksi.find('[data-komp-aksi="ba"]').attr('title', 'Berita Acara (unduh / unggah BA bertanda tangan)');
                $aksi.find('[data-komp-aksi="edit"]').remove();
            }
        });
    }

    if (typeof window.renderKompilasi === 'function') {
        var renderAsli = window.renderKompilasi;
        window.renderKompilasi = function() {
            var hasil = renderAsli.apply(this, arguments);
            sesuaikanAksi();
            return hasil;
        };
    }

    // Operator: ikon mata membuka Detail Data (hanya baca), bukan form verifikasi
    if (isOperator && typeof window.bukaVerifikasi === 'function') {
        window.bukaVerifikasi = function(b) {
            var bisaUbah = b.status === 'Terupload' || b.status === 'Revisi Perbaikan';
            var catatan = b.status === 'Revisi Perbaikan' ? 'Catatan revisi dari pemeriksa: ' + b.catatan
                : (b.status === 'Terupload' ? 'Data belum diperiksa Admin. Keterangan: ' + b.catatan : 'Keterangan: ' + b.catatan);
            var $m = window.bukaModal({
                judul: 'Detail Data', lebar: 'modal-lg', simpan: false, batal: 'Tutup', nilai: b,
                tombolLain: bisaUbah ? '<button type="button" class="btn btn-outline-primary" data-tut-ubah><i class="ri-edit-line"></i> Ubah Data</button>' : '',
                fields: [
                    { tipe: 'judul', label: 'Data IGT' },
                    { key: 'igt', label: 'Jenis IGT', tipe: 'info', lebar: 'setengah' },
                    { key: 'direktorat', label: 'Satuan Kerja', tipe: 'info', lebar: 'setengah' },
                    { key: 'tanggal', label: 'Tanggal Upload', tipe: 'info', lebar: 'setengah' },
                    { key: 'jenis', label: 'Jenis Data', tipe: 'info', lebar: 'setengah' },
                    { key: 'status', label: 'Status', tipe: 'info', lebar: 'setengah' },
                    { label: 'File SHP', tipe: 'info', isi: (b.igt || '').toUpperCase().replace(/\s+/g, '_') + '.zip', lebar: 'setengah' },
                    { tipe: 'judul', label: 'Catatan' },
                    { tipe: 'catatan', label: catatan }
                ]
            });
            $m.on('click', '[data-tut-ubah]', function() {
                var idx = window.berkasHalaman().indexOf(b);
                $m.one('hidden.bs.modal', function() {
                    $('#komp-daftar [data-komp-aksi="edit"][data-idx="' + idx + '"]').trigger('click');
                });
                bootstrap.Modal.getInstance($m[0]).hide();
            });
            return $m;
        };
    }

    // Penyesuaian judul & tombol modal bawaan mockup
    if (typeof window.bukaModal === 'function') {
        var bukaModalAsli = window.bukaModal;
        window.bukaModal = function(opsi) {
            opsi = $.extend({}, opsi);
            var judul = opsi.judul || '';
            if (isOperator && /\(Superadmin\)/.test(judul)) {
                opsi.judul = 'Ubah Data';
                opsi.simpan = 'Submit Data';
                opsi.pesanSimpan = 'Perbaikan terkirim; data kembali menunggu verifikasi';
            }
            if (isAdmin && (judul === 'Verifikasi Data Kompilasi' || judul === 'Verifikasi Data Integrasi')) {
                var integrasi = judul === 'Verifikasi Data Integrasi';
                opsi.simpan = 'Verifikasi Data';
                opsi.pesanSimpan = integrasi ? 'Data terverifikasi: status menjadi Terintegrasi' : 'Data Berhasil Dikompilasi: status menjadi Terkompilasi';
                opsi.tombolLain = '<button type="button" class="btn btn-outline-danger" data-tut-revisi><i class="ri-arrow-go-back-line"></i> Revisi</button>';
            }
            var $m = bukaModalAsli.call(this, opsi);
            if ($m && $m.length) {
                $m.on('click', '[data-tut-revisi]', function() {
                    bootstrap.Modal.getInstance($m[0]).hide();
                    toast('Catatan revisi disimpan; data dikembalikan ke Operator', 'info');
                });
            }
            return $m;
        };
    }

    /* ----------------------------------------------------
       Kompilasi Data (Operator): Tambah Data
       Urutan isian mengikuti User Manual 2.3.1 langkah 2-10.
    ---------------------------------------------------- */
    function igtKewenangan() {
        var data = ((window.MOCKUP_DATA || {}).dataSaya || {}).operator || {};
        var hasil = [];
        (data.igt || []).forEach(function(b) { if (hasil.indexOf(b.igt) === -1) hasil.push(b.igt); });
        return hasil.sort();
    }

    function targetIgt(igt, tahun) {
        return ((window.MOCKUP_DATA || {}).targetIgt || []).filter(function(t) {
            return t.igt === igt && (tahun === undefined || String(t.tahun) === String(tahun));
        });
    }

    function hariIni() {
        var d = new Date();
        return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
    }

    function baris(kunci, label, wajib, isi, bantuan, setengah) {
        return '<div class="igt-crud-form__baris' + (setengah ? ' is-setengah' : '') + '" data-tut="' + kunci + '">'
            + '<span class="igt-crud-form__label">' + label + (wajib ? ' <span class="igt-wajib">*</span>' : '') + '</span>' + isi
            + (bantuan ? '<small class="igt-crud-form__bantuan">' + bantuan + '</small>' : '') + '</div>';
    }

    function radio(nama, opsi) {
        return '<div class="igt-crud-form__radio">' + opsi.map(function(o, i) {
            return '<label class="form-check form-check-inline"><input class="form-check-input" type="radio" name="' + nama + '" value="' + o[0] + '"'
                + (i === 0 ? ' checked' : '') + ' data-wiz="' + nama + '"> ' + o[1] + '</label>';
        }).join('') + '</div>';
    }

    function formTambah() {
        var opsiIgt = igtKewenangan().map(function(o) { return '<option>' + esc(o) + '</option>'; }).join('');
        return '<form class="igt-crud-form tut-wiz" onsubmit="return false">'
            + '<div class="igt-crud-form__judul">Data IGT</div>'
            + baris('jenis-igt', 'Jenis IGT', true, '<select class="form-select" data-wiz="igt"><option value="">Silahkan Pilih</option>' + opsiIgt + '</select>',
                'Hanya jenis IGT yang menjadi kewenangan satuan kerja Anda.', true)
            + baris('tahun', 'Tahun Renaksi', true, '<select class="form-select" data-wiz="tahun" disabled><option value="">Pilih Jenis IGT terlebih dahulu</option></select>',
                'Acuan target capaian dan periode pelaporan.', true)
            + baris('target', 'Target', false, '<div class="igt-crud-form__info" data-wiz="target">-</div>', 'Terisi otomatis setelah Tahun Renaksi dipilih.', true)
            + baris('satuan', 'Satuan', false, '<div class="igt-crud-form__info" data-wiz="satuan">-</div>', null, true)
            + baris('realisasi', 'Jumlah Realisasi', true, '<input type="number" min="0" class="form-control" data-wiz="realisasi" placeholder="Contoh: 5">',
                'Jumlah data yang sudah selesai atau sedang diunggah.', true)
            + baris('tanggal', 'Tanggal Upload', false, '<div class="igt-crud-form__info">' + hariIni() + ' <small class="text-muted">(otomatis)</small></div>', null, true)
            + '<div class="igt-crud-form__judul">Berkas Data</div>'
            + baris('jenis-data', 'Jenis Data', true, radio('jenis', [['shp', 'Shapefile (SHP)'], ['ws', 'Web Service']]))
            + '<div class="igt-crud-form__baris" data-tut="berkas">'
            + '<div class="tut-wiz-shp"><span class="igt-crud-form__label">File SHP (ZIP) <span class="igt-wajib">*</span></span><input type="file" class="form-control" accept=".zip">'
            + '<small class="igt-crud-form__bantuan">Wajib berbentuk ZIP, ukuran maksimal 500 MB.</small></div>'
            + '<div class="tut-wiz-ws" hidden><div class="tut-wiz-dua">'
            + '<div><span class="igt-crud-form__label">URL Web Service <span class="igt-wajib">*</span></span><input type="url" class="form-control" placeholder="https://.../geoserver/ows"></div>'
            + '<div><span class="igt-crud-form__label">Jenis Layanan <span class="igt-wajib">*</span></span><select class="form-select"><option>WMS</option><option>WFS</option></select></div>'
            + '</div></div></div>'
            + baris('atribut', 'Pemeriksaan Atribut', true,
                '<div class="tut-wiz-alat"><button type="button" class="igt-btn" data-wiz="periksa"><i class="ri-search-eye-line"></i> Periksa Atribut</button>'
                + '<button type="button" class="igt-btn" data-wiz="mapping" disabled><i class="ri-git-merge-line"></i> Mapping Atribut</button>'
                + '<span class="tut-wiz-status" data-wiz="status-atribut">Belum diperiksa</span></div>'
                + '<div class="tut-wiz-mapping" hidden>'
                + '<div class="igt-table-wrap"><table class="igt-table"><thead><tr><th>Kolom acuan</th><th>Kolom pada data Anda</th><th>Status</th><th></th></tr></thead><tbody>'
                + '<tr data-wiz="baris-typo"><td><code>NAMOBJ</code></td><td><input type="text" class="form-control form-control-sm" value="NAMAOBJ" data-wiz="kolom"></td>'
                + '<td data-wiz="status-kolom"><span class="igt-pil igt-pil--merah">Belum sesuai</span></td>'
                + '<td><button type="button" class="igt-aksi__teks igt-aksi--biru" data-wiz="simpan-kolom">Simpan</button></td></tr>'
                + '<tr><td><code>KODE_DESA</code></td><td>KODE_DESA</td><td><span class="igt-pil igt-pil--hijau">Sesuai</span></td><td></td></tr>'
                + '<tr><td><code>LUAS_HA</code></td><td>LUAS_HA</td><td><span class="igt-pil igt-pil--kuning">Sesuai &middot; 12 baris kosong</span></td><td></td></tr>'
                + '<tr><td><code>TAHUN</code></td><td>TAHUN</td><td><span class="igt-pil igt-pil--hijau">Sesuai</span></td><td></td></tr>'
                + '</tbody></table></div>'
                + '<div class="tut-wiz-catatan"><i class="ri-alert-line"></i> Kolom kosong hanya peringatan dan tidak menggagalkan unggahan pada tahap kompilasi.</div>'
                + '<button type="button" class="igt-btn igt-btn--primary" data-wiz="gunakan" disabled>Gunakan Mapping Ini</button>'
                + '</div>',
                'Kolom dicocokkan dengan ketentuan Permen ATR/BPN No. 1 Tahun 2025.')
            + baris('sld', 'Simbologi (SLD)', true,
                '<div class="tut-wiz-alat"><button type="button" class="igt-btn" data-wiz="sld"><i class="ri-palette-line"></i> Terapkan SLD</button>'
                + '<span class="tut-wiz-status" data-wiz="status-sld">Belum diterapkan</span></div>',
                'SLD dikelola secara terpusat; Anda tidak perlu mengunggah berkas SLD.')
            + '<div class="igt-crud-form__judul">Metadata & Pendukung</div>'
            + baris('metadata', 'Metadata', true,
                radio('meta', [['berkas', 'Unggah berkas metadata (XML)'], ['cms', 'Isi melalui CMS Metadata']])
                + '<input type="file" class="form-control mt-2" accept=".xml">'
                + '<div class="tut-wiz-alat mt-2"><button type="button" class="igt-btn" data-wiz="preview-meta"><i class="ri-eye-line"></i> Preview Metadata</button>'
                + '<button type="button" class="igt-btn" data-wiz="ubah-meta" disabled><i class="ri-edit-line"></i> Edit</button>'
                + '<button type="button" class="igt-btn" data-wiz="ubah-meta" disabled><i class="ri-code-s-slash-line"></i> Edit XML Mentah</button></div>'
                + '<dl class="tut-wiz-meta" hidden><dt>Judul</dt><dd data-wiz="meta-judul">-</dd><dt>Organisasi</dt><dd>Kementerian ATR/BPN</dd>'
                + '<dt>Sistem referensi</dt><dd>EPSG:4326</dd><dt>Standar</dt><dd>ISO 19115:2003/19139</dd></dl>')
            + baris('dokumen', 'Dokumen Pendukung Lainnya', false, '<input type="file" class="form-control">', 'Opsional, mis. surat pengantar.', true)
            + baris('keterangan', 'Keterangan', false, '<textarea class="form-control" rows="2" placeholder="Catatan untuk pemeriksa"></textarea>', null, true)
            + '<div class="igt-crud-form__judul">Ringkasan Data</div>'
            + '<div class="igt-crud-form__baris" data-tut="ringkasan"><table class="igt-table tut-wiz-ringkas"><tbody>'
            + '<tr><th>Jenis IGT</th><td data-wiz="r-igt">-</td><th>Tahun Renaksi</th><td data-wiz="r-tahun">-</td></tr>'
            + '<tr><th>Target / Realisasi</th><td data-wiz="r-capaian">-</td><th>Jenis Data</th><td data-wiz="r-jenis">Shapefile (SHP)</td></tr>'
            + '<tr><th>Atribut</th><td data-wiz="r-atribut">Belum diperiksa</td><th>SLD</th><td data-wiz="r-sld">Belum diterapkan</td></tr>'
            + '</tbody></table></div>'
            + '<div class="igt-crud-form__catatan" data-tut="bidang"><strong>Khusus data berbasis Bidang:</strong> id bidang atau geometri harus sesuai (overlap) dengan baseline bidang tanah; '
            + 'jika tidak, unggahan gagal. Geometri yang tersimpan diambil dari baseline, hanya atribut yang diambil dari unggahan Anda.</div>'
            + '</form>';
    }

    function ringkas($m) {
        var igt = $m.find('[data-wiz="igt"]').val();
        var tahun = $m.find('[data-wiz="tahun"]').val();
        var target = $m.find('[data-wiz="target"]').text();
        var real = $m.find('[data-wiz="realisasi"]').val();
        $m.find('[data-wiz="r-igt"]').text(igt || '-');
        $m.find('[data-wiz="r-tahun"]').text(tahun || '-');
        $m.find('[data-wiz="r-capaian"]').text(target !== '-' ? target + ' / ' + (real || 0) : '-');
        $m.find('[data-wiz="r-jenis"]').text($m.find('[data-wiz="jenis"]:checked').val() === 'ws' ? 'Web Service' : 'Shapefile (SHP)');
        $m.find('[data-wiz="r-atribut"]').text($m.find('[data-wiz="status-atribut"]').text());
        $m.find('[data-wiz="r-sld"]').text($m.find('[data-wiz="status-sld"]').text());
        $m.find('[data-wiz="meta-judul"]').text(igt ? igt + (tahun ? ' ' + tahun : '') : '-');
    }

    function bukaFormTambah() {
        var $m = window.bukaModal({
            judul: 'Tambah Data Kompilasi', lebar: 'modal-xl', isi: formTambah(), simpan: 'Simpan Data', batal: 'Batal',
            pesanSimpan: 'Data berhasil disimpan dengan status Terupload'
        });
        $m.attr('data-tut-modal', 'tambah-kompilasi');

        $m.on('change', '[data-wiz="igt"]', function() {
            var tahun = targetIgt($(this).val()).map(function(t) { return t.tahun; }).sort().reverse();
            $m.find('[data-wiz="tahun"]').prop('disabled', !tahun.length)
                .html('<option value="">' + (tahun.length ? 'Pilih Tahun Renaksi' : 'Pilih Jenis IGT terlebih dahulu') + '</option>'
                    + tahun.map(function(t) { return '<option>' + t + '</option>'; }).join(''));
            $m.find('[data-wiz="target"], [data-wiz="satuan"]').text('-');
            ringkas($m);
        });
        $m.on('change', '[data-wiz="tahun"]', function() {
            var t = targetIgt($m.find('[data-wiz="igt"]').val(), $(this).val())[0];
            $m.find('[data-wiz="target"]').text(t ? t.target : '-');
            $m.find('[data-wiz="satuan"]').text(t ? t.satuan : '-');
            ringkas($m);
        });
        $m.on('input', '[data-wiz="realisasi"]', function() { ringkas($m); });
        $m.on('change', '[data-wiz="jenis"]', function() {
            var ws = this.value === 'ws';
            $m.find('.tut-wiz-shp').prop('hidden', ws);
            $m.find('.tut-wiz-ws').prop('hidden', !ws);
            ringkas($m);
        });
        $m.on('click', '[data-wiz="periksa"]', function() {
            $m.find('[data-wiz="mapping"]').prop('disabled', false);
            $m.find('[data-wiz="status-atribut"]').text('1 kolom belum sesuai').attr('class', 'tut-wiz-status is-kuning');
            $m.find('.tut-wiz-mapping').prop('hidden', false);
            ringkas($m);
        });
        $m.on('click', '[data-wiz="mapping"]', function() {
            var el = $m.find('.tut-wiz-mapping').prop('hidden', false)[0];
            el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
        $m.on('click', '[data-wiz="simpan-kolom"]', function() {
            var nilai = $.trim($m.find('[data-wiz="kolom"]').val()).toUpperCase();
            if (nilai !== 'NAMOBJ') {
                toast('Nama kolom harus sama dengan kolom acuan: NAMOBJ', 'info');
                return;
            }
            $m.find('[data-wiz="status-kolom"]').html('<span class="igt-pil igt-pil--hijau">Sesuai</span>');
            $m.find('[data-wiz="gunakan"]').prop('disabled', false);
            $m.find('[data-wiz="status-atribut"]').text('Semua kolom sesuai').attr('class', 'tut-wiz-status is-hijau');
            ringkas($m);
        });
        $m.on('click', '[data-wiz="gunakan"]', function() {
            $m.find('[data-wiz="status-atribut"]').text('Mapping digunakan').attr('class', 'tut-wiz-status is-hijau');
            $(this).prop('disabled', true).text('Mapping digunakan');
            ringkas($m);
        });
        $m.on('click', '[data-wiz="sld"]', function() {
            var igt = $m.find('[data-wiz="igt"]').val() || 'IGT';
            $m.find('[data-wiz="status-sld"]').text('SLD ' + igt + ' diterapkan').attr('class', 'tut-wiz-status is-hijau');
            ringkas($m);
        });
        $m.on('click', '[data-wiz="preview-meta"]', function() {
            $m.find('.tut-wiz-meta').prop('hidden', false);
            $m.find('[data-wiz="ubah-meta"]').prop('disabled', false);
            ringkas($m);
        });
        $m.on('click', '[data-wiz="ubah-meta"]', function() {
            toast('Metadata dapat disunting di sini (simulasi)', 'info');
        });
        return $m;
    }

    if (isOperator && jenisHalaman === 'kompilasi') {
        $('.igt-halaman-kepala').first().append('<div class="igt-halaman-kepala__aksi"><button type="button" class="igt-btn igt-btn--primary" id="tut-tambah-data">'
            + '<i class="ri-add-line"></i> Tambah Data</button></div>');
        $(document).on('click', '#tut-tambah-data', bukaFormTambah);
    }

    // Dipakai skenario.js untuk mengisi contoh saat tutorial berjalan
    window.tutWiz = {
        buka: function() {
            if (!$('#crud-modal[data-tut-modal="tambah-kompilasi"]').length) bukaFormTambah();
        },
        contoh: function(kunci) {
            var $m = $('#crud-modal[data-tut-modal="tambah-kompilasi"]');
            if (!$m.length) return;
            if (kunci === 'igt') {
                var $igt = $m.find('[data-wiz="igt"]');
                if (!$igt.val()) $igt.val('Zona Nilai Tanah').trigger('change');
            } else if (kunci === 'tahun') {
                var $tahun = $m.find('[data-wiz="tahun"]');
                if (!$tahun.val() && $tahun.find('option').length > 1) $tahun.val($tahun.find('option').eq(1).val()).trigger('change');
            } else if (kunci === 'periksa') {
                if ($m.find('.tut-wiz-mapping').prop('hidden')) $m.find('[data-wiz="periksa"]').trigger('click');
            }
        }
    };
})(jQuery);
