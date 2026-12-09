#!/usr/bin/env python3
"""
Tutorial Geoportal IGT-PR - generator berkas tutorial.

Membuat:
  1. Tutorial/halaman/*.html : salinan halaman mockup di root repo, ditambah
       - <base href="../../"> agar aset, data, dan JS tetap memakai folder assets/ di root;
       - skenario.js + peran.js tepat setelah layout bersama (role tutorial dari ?tur=...);
       - tambahan.js + tutorial.js di akhir <body> (penyesuaian per role & mesin panduan).
  2. Tutorial/<role>.html     : satu berkas per role (bilah tutorial + mockup dalam iframe).

Halaman mockup di root tidak diubah. Jalankan ulang setelah halaman mockup atau daftar role berubah:

    python3 Tutorial/buat-tutorial.py

Jangan ubah Tutorial/halaman/*.html dan Tutorial/<role>.html secara manual.
"""
import os
import re

TUTORIAL = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TUTORIAL)
KELUARAN = os.path.join(TUTORIAL, 'halaman')
VERSI = '20261209c'  # cache-busting aset tutorial (naikkan bila CSS/JS tutorial berubah)

# Halaman yang dapat dibuka role non-superadmin (samakan dengan TUTORIAL_HALAMAN di assets/skenario.js)
HALAMAN = ['index.html', 'kompilasi-data.html', 'integrasi-data.html', 'self-assessment.html',
           'unggah-derivatif.html', 'list-data-derivatif.html', 'verifikasi-derivatif.html', 'peta-igt.html']

# Halaman tanpa layout bersama (sidebar/header): hanya skenario.js + tutorial.js yang disisipkan
HALAMAN_MANDIRI = ['peta-igt.html']

# (kunci = nama berkas, judul, lencana) - samakan dengan TUTORIAL_TUR di assets/skenario.js
ROLE = [
    ('umum', 'Tutorial Umum', 'Umum'),
    ('operator', 'Tutorial Operator', 'Operator'),
    ('admin-direktorat', 'Tutorial Admin Direktorat', 'Contoh: Ditjen SPPR'),
    ('admin-kanwil', 'Tutorial Admin Kanwil', 'Contoh: Kanwil DIY'),
    ('admin-kantah', 'Tutorial Admin Kantah', 'Contoh: Kantah Gunungkidul'),
]


def ganti_sekali(teks, lama, baru, nama):
    if teks.count(lama) < 1:
        raise SystemExit('Pola tidak ditemukan di %s: %r' % (nama, lama))
    return teks.replace(lama, baru, 1)


def salin_halaman(nama):
    with open(os.path.join(ROOT, nama), encoding='utf-8') as f:
        html = f.read()

    # Komentar generator halaman root tidak berlaku untuk salinan
    html = html.replace('    <!-- Dibuat oleh tools/buat-halaman.py; ubah generator lalu jalankan ulang -->\n', '')
    html = ganti_sekali(html, '<meta charset="utf-8">',
                        '<meta charset="utf-8">\n'
                        '    <!-- Salinan tutorial dari ' + nama + ', dibuat oleh Tutorial/buat-tutorial.py. Jangan diubah manual. -->\n'
                        '    <base href="../../">', nama)
    html, n = re.subn(r'<title>(.*?)</title>', r'<title>Tutorial · \1</title>', html, count=1)
    if n != 1:
        raise SystemExit('Judul tidak ditemukan di %s' % nama)
    if nama in HALAMAN_MANDIRI:
        # Kartu tutorial memakai ikon Remix Icon, yang tidak dimuat halaman ini
        html = ganti_sekali(html, '</head>',
                            '    <link rel="stylesheet" href="assets/lib/remixicon/fonts/remixicon.css">\n</head>', nama)
    html = ganti_sekali(html, '</head>',
                        '    <link rel="stylesheet" href="Tutorial/assets/tutorial.css?v=%s">\n</head>' % VERSI, nama)
    if nama in HALAMAN_MANDIRI:
        # skenario.js sebelum JS halaman (JS halaman membaca role dari TUTORIAL_TUR)
        html, n = re.subn(r'(\n(\s*)<script src="assets/js/pages/)',
                          r'\n\2<!-- Tutorial: skenario (sebelum JS halaman) -->'
                          r'\n\2<script src="Tutorial/assets/skenario.js?v=%s"></script>\1' % VERSI, html, count=1)
        if n != 1:
            raise SystemExit('Script halaman tidak ditemukan di %s' % nama)
        html = ganti_sekali(html, '</body>',
                            '<!-- Tutorial: mesin panduan -->\n'
                            '<script src="Tutorial/assets/tutorial.js?v=%s"></script>\n</body>' % VERSI, nama)
        with open(os.path.join(KELUARAN, nama), 'w', encoding='utf-8') as f:
            f.write(html)
        return
    html, n = re.subn(r'(<script src="assets/js/core/layout\.js[^"]*"></script>)',
                      r'\1\n    <!-- Tutorial: skenario & role (sebelum JS halaman) -->'
                      r'\n    <script src="Tutorial/assets/skenario.js?v=%s"></script>'
                      r'\n    <script src="Tutorial/assets/peran.js?v=%s"></script>' % (VERSI, VERSI), html, count=1)
    if n != 1:
        raise SystemExit('Script layout.js tidak ditemukan di %s' % nama)
    html = ganti_sekali(html, '</body>',
                        '    <!-- Tutorial: penyesuaian per role & mesin panduan -->\n'
                        '    <script src="Tutorial/assets/tambahan.js?v=%s"></script>\n'
                        '    <script src="Tutorial/assets/tutorial.js?v=%s"></script>\n</body>' % (VERSI, VERSI), nama)

    with open(os.path.join(KELUARAN, nama), 'w', encoding='utf-8') as f:
        f.write(html)


BERKAS_ROLE = '''<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <!-- Dibuat oleh Tutorial/buat-tutorial.py. Isi langkah ada di Tutorial/assets/skenario.js. -->
    <link rel="icon" type="image/x-icon" href="../assets/img/geoportalLogo.ico">
    <title>{judul} · Geoportal IGT-PR</title>
    <link rel="stylesheet" href="../assets/lib/remixicon/fonts/remixicon.css">
    <link rel="stylesheet" href="assets/shell.css?v={versi}">
</head>
<body class="tut-shell" data-tur="{kunci}">
    <header class="tut-bar">
        <a class="tut-bar__kembali" href="index.html" title="Kembali ke pilihan role"><i class="ri-arrow-left-line"></i><span>Pilih role</span></a>
        <div class="tut-bar__judul">
            <img src="../assets/img/geoportalLogo.png" alt="">
            <div><strong>{judul}<span class="tut-bar__lencana">{lencana}</span></strong><small id="tut-bab">Memuat…</small></div>
        </div>
        <div class="tut-bar__progres">
            <div class="tut-bar__trek" aria-hidden="true"><span id="tut-trek"></span></div>
            <span class="tut-bar__hitung" id="tut-hitung" aria-live="polite"></span>
        </div>
        <div class="tut-bar__aksi">
            <button type="button" class="tut-bar__tombol" id="tut-btn-ulang" title="Ulangi dari langkah pertama"><i class="ri-restart-line"></i><span>Ulangi</span></button>
            <button type="button" class="tut-bar__tombol tut-bar__tombol--utama" id="tut-btn-materi" aria-expanded="false" aria-controls="tut-materi"><i class="ri-list-check-2"></i><span>Daftar materi</span></button>
        </div>
    </header>
    <div class="tut-shell__isi">
        <iframe id="tut-bingkai" title="Mockup Geoportal IGT-PR dengan panduan {judul_kecil}"></iframe>
        <aside class="tut-materi" id="tut-materi" aria-label="Daftar materi" aria-hidden="true">
            <div class="tut-materi__kepala">
                <div><strong>Daftar materi</strong><small>Klik langkah untuk melompat</small></div>
                <button type="button" class="tut-materi__tutup" aria-label="Tutup daftar materi"><i class="ri-close-line"></i></button>
            </div>
            <ol class="tut-materi__daftar"></ol>
        </aside>
    </div>
    <script src="assets/skenario.js?v={versi}"></script>
    <script src="assets/shell.js?v={versi}"></script>
</body>
</html>
'''


def tulis_berkas_role(kunci, judul, lencana):
    isi = BERKAS_ROLE.format(kunci=kunci, judul=judul, lencana=lencana, versi=VERSI, judul_kecil=judul[0].lower() + judul[1:])
    with open(os.path.join(TUTORIAL, kunci + '.html'), 'w', encoding='utf-8') as f:
        f.write(isi)


def samakan_versi_pilihan_role():
    jalur = os.path.join(TUTORIAL, 'index.html')
    with open(jalur, encoding='utf-8') as f:
        html = f.read()
    baru = re.sub(r'(assets/(?:shell\.css|skenario\.js|shell\.js)\?v=)[0-9a-z]+', r'\g<1>' + VERSI, html)
    if baru != html:
        with open(jalur, 'w', encoding='utf-8') as f:
            f.write(baru)


def main():
    os.makedirs(KELUARAN, exist_ok=True)
    for nama in HALAMAN:
        salin_halaman(nama)
        print('halaman/' + nama)
    for kunci, judul, lencana in ROLE:
        tulis_berkas_role(kunci, judul, lencana)
        print(kunci + '.html')
    samakan_versi_pilihan_role()


if __name__ == '__main__':
    main()
