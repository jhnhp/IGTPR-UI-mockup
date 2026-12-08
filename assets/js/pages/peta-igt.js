/**
 * Mockup Peta IGT (Layanan Peta) - interaksi halaman peta-igt.html
 *
 * Meniru Layanan Peta Geoportal IGT-PR (igtpr.atrbpn.go.id/layanan) untuk akun internal:
 * Layer Management + Data Catalogue, Legend, pencarian lokasi, Filter Wilayah Administrasi,
 * menu layer (Zoom to Fit, View Data Table, Lihat Metadata, Delete Data Layer), Create AOI,
 * Pengukuran, Change Basemap, dan kontrol peta. Analysis & Geoprocessing hanya ditampilkan.
 * Semua data contoh; tidak ada yang dikirim ke server.
 *
 * API untuk tutorial: window.PetaIgt (lihat bagian paling bawah).
 */
(function() {
    'use strict';

    var SVG = {
        "IcLayerStyle": "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M5.99999 11.997L2.46849 8.543C0.515485 6.5895 0.515485 3.4175 2.46449 1.468C3.40899 0.522998 4.66449 0.00299835 5.99999 0.00299835C7.33549 0.00299835 8.59099 0.522998 9.53549 1.4675C11.4845 3.417 11.4845 6.589 9.53549 8.5385L5.99999 11.997ZM5.99999 1.0035C4.93149 1.0035 3.92699 1.4195 3.17149 2.175C1.61199 3.7345 1.61199 6.272 3.17149 7.832L5.99999 10.598L8.83249 7.828C10.388 6.2725 10.3875 3.7345 8.82849 2.175C8.07248 1.4195 7.06799 1.0035 5.99999 1.0035ZM5.62099 7.5005H3.49999V5.379L5.93949 2.94C6.52449 2.355 7.47549 2.355 8.06049 2.94C8.34349 3.223 8.49999 3.6 8.49999 4.0005C8.49999 4.401 8.34349 4.778 8.06049 5.0615L5.62099 7.5005ZM4.49999 6.5005H5.20698L7.35349 4.354C7.44799 4.2595 7.49999 4.134 7.49999 4.0005C7.49999 3.867 7.44799 3.7415 7.35349 3.647C7.15799 3.4515 6.84199 3.452 6.64649 3.647L4.49999 5.793V6.5005Z\" fill=\"#484A4A\"/></svg>",
        "IcEye": "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M11.9105 5.5905C11.4715 4.6305 9.74999 1.5 6 1.5C2.25 1.5 0.528497 4.6305 0.0894966 5.5905C0.0305658 5.71915 6.10352e-05 5.85899 6.10352e-05 6.0005C6.10352e-05 6.142 0.0305658 6.28185 0.0894966 6.4105C0.528497 7.3695 2.25 10.5 6 10.5C9.74999 10.5 11.4715 7.3695 11.9105 6.4095C11.9693 6.28099 11.9998 6.14132 11.9998 6C11.9998 5.85867 11.9693 5.719 11.9105 5.5905ZM6 9.5C2.8465 9.5 1.375 6.817 0.999996 6.0055C1.375 5.183 2.8465 2.5 6 2.5C9.14599 2.5 10.618 5.1715 11 6C10.618 6.8285 9.14599 9.5 6 9.5Z\" fill=\"#484A4A\"/><path d=\"M6 3.5C5.50555 3.5 5.0222 3.64662 4.61108 3.92133C4.19995 4.19603 3.87952 4.58647 3.6903 5.04329C3.50108 5.5001 3.45157 6.00277 3.54804 6.48772C3.6445 6.97267 3.8826 7.41813 4.23223 7.76776C4.58187 8.11739 5.02732 8.35549 5.51228 8.45196C5.99723 8.54842 6.49989 8.49891 6.95671 8.30969C7.41352 8.12047 7.80397 7.80004 8.07868 7.38892C8.35338 6.9778 8.5 6.49445 8.5 6C8.49921 5.3372 8.23556 4.70178 7.76689 4.23311C7.29822 3.76444 6.6628 3.50079 6 3.5ZM6 7.49999C5.70333 7.49999 5.41332 7.41202 5.16665 7.2472C4.91997 7.08238 4.72771 6.84811 4.61418 6.57402C4.50065 6.29993 4.47095 5.99833 4.52882 5.70736C4.5867 5.41639 4.72956 5.14912 4.93934 4.93934C5.14912 4.72956 5.41639 4.5867 5.70737 4.52882C5.99834 4.47094 6.29994 4.50065 6.57403 4.61418C6.84812 4.72771 7.08238 4.91997 7.24721 5.16664C7.41203 5.41332 7.5 5.70332 7.5 6C7.5 6.39782 7.34197 6.77935 7.06066 7.06066C6.77936 7.34196 6.39783 7.49999 6 7.49999Z\" fill=\"#484A4A\"/></svg>",
        "IcEyeStroke": "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g clip-path=\"url(#clip0_3550_552)\"><path d=\"M11.9105 5.5905C11.4274 4.54286 10.7199 3.61426 9.83799 2.8705L11.354 1.3545L10.6465 0.6465L8.99999 2.2915C8.08868 1.76436 7.05275 1.49105 6 1.5C2.25 1.5 0.528497 4.6305 0.0894966 5.5905C0.0305658 5.71915 6.10352e-05 5.859 6.10352e-05 6.0005C6.10352e-05 6.14201 0.0305658 6.28185 0.0894966 6.4105C0.572564 7.45815 1.28011 8.38674 2.162 9.1305L0.646496 10.6465L1.3535 11.3535L3 9.7085C3.91131 10.2356 4.94724 10.509 6 10.5C9.74999 10.5 11.4715 7.3695 11.9105 6.4095C11.9693 6.281 11.9998 6.14133 11.9998 6C11.9998 5.85868 11.9693 5.71901 11.9105 5.5905ZM0.999996 6.0055C1.375 5.183 2.8465 2.5 6 2.5C6.78479 2.49541 7.55932 2.6785 8.25899 3.034L7.37649 3.9165C6.89646 3.5978 6.32095 3.455 5.74761 3.51232C5.17427 3.56965 4.63843 3.82357 4.231 4.231C3.82356 4.63843 3.56964 5.17428 3.51232 5.74762C3.45499 6.32096 3.5978 6.89647 3.9165 7.3765L2.877 8.416C2.07718 7.7647 1.43543 6.94054 0.999996 6.0055ZM7.49999 6C7.49999 6.39783 7.34196 6.77936 7.06066 7.06066C6.77935 7.34197 6.39782 7.5 6 7.5C5.77725 7.49914 5.55759 7.44786 5.3575 7.35L7.34999 5.3575C7.44785 5.5576 7.49913 5.77726 7.49999 6ZM4.5 6C4.5 5.60218 4.65803 5.22065 4.93934 4.93934C5.22064 4.65804 5.60217 4.5 6 4.5C6.22274 4.50086 6.4424 4.55215 6.6425 4.65L4.65 6.6425C4.55214 6.4424 4.50086 6.22275 4.5 6ZM6 9.5C5.2152 9.50459 4.44067 9.3215 3.741 8.966L4.6235 8.0835C5.10353 8.4022 5.67904 8.545 6.25238 8.48768C6.82572 8.43036 7.36156 8.17643 7.76899 7.769C8.17643 7.36157 8.43035 6.82572 8.48767 6.25239C8.545 5.67905 8.40219 5.10354 8.08349 4.6235L9.12249 3.5845C9.92388 4.23641 10.566 5.06253 11 6C10.618 6.8285 9.14599 9.5 6 9.5Z\" fill=\"#484A4A\"/></g><defs><clipPath id=\"clip0_3550_552\"><rect width=\"12\" height=\"12\" fill=\"white\"/></clipPath></defs></svg>",
        "IcLayerMenu": "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g clip-path=\"url(#clip0_3550_503)\"><path d=\"M6 2C6.55229 2 7 1.55228 7 1C7 0.447715 6.55229 0 6 0C5.44772 0 5 0.447715 5 1C5 1.55228 5.44772 2 6 2Z\" fill=\"#484A4A\"/><path d=\"M6 7C6.55229 7 7 6.55228 7 6C7 5.44771 6.55229 5 6 5C5.44772 5 5 5.44771 5 6C5 6.55228 5.44772 7 6 7Z\" fill=\"#484A4A\"/><path d=\"M6 12C6.55229 12 7 11.5523 7 11C7 10.4477 6.55229 10 6 10C5.44772 10 5 10.4477 5 11C5 11.5523 5.44772 12 6 12Z\" fill=\"#484A4A\"/></g><defs><clipPath id=\"clip0_3550_503\"><rect width=\"12\" height=\"12\" fill=\"white\"/></clipPath></defs></svg>",
        "IcChevUp": "<svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M10.0003 6.83852C9.78146 6.83814 9.5647 6.88101 9.36248 6.96467C9.16026 7.04834 8.97657 7.17114 8.82197 7.32602L4.41113 11.7377L5.58947 12.916L10.0003 8.50519L14.4111 12.916L15.5895 11.7377L11.1786 7.32685C11.0241 7.17182 10.8404 7.04887 10.6382 6.96506C10.436 6.88125 10.2192 6.83825 10.0003 6.83852Z\" fill=\"currentColor\"/></svg>",
        "IcRuler": "<svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g clip-path=\"url(#clip0_1068_21255)\"><path d=\"M8.33301 0C6.95467 0 5.83301 1.12167 5.83301 2.5V17.5C5.83301 18.8783 6.95467 20 8.33301 20H14.1663V0L8.33301 0ZM8.33301 18.3333C7.87301 18.3333 7.49967 17.96 7.49967 17.5V2.5C7.49967 2.04 7.87301 1.66667 8.33301 1.66667H12.4997V4.16667H9.99967V5.83333H12.4997V7.5H9.99967V9.16667H12.4997V10.8333H9.99967V12.5H12.4997V14.1667H9.99967V15.8333H12.4997V18.3333H8.33301Z\" fill=\"currentColor\"/></g><defs><clipPath id=\"clip0_1068_21255\"><rect width=\"20\" height=\"20\" fill=\"white\"/></clipPath></defs></svg>",
        "IcRulerCorner": "<svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 14 14\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g clip-path=\"url(#clip0_656_3823)\"><path d=\"M5.83333 8.16667V0H1.75C0.785167 0 0 0.785167 0 1.75V12.25C0 13.2148 0.785167 14 1.75 14H12.25C13.2148 14 14 13.2148 14 12.25V8.16667H5.83333ZM12.8333 12.25C12.8333 12.572 12.572 12.8333 12.25 12.8333H1.75C1.42858 12.8333 1.16667 12.572 1.16667 12.25V1.75C1.16667 1.428 1.42858 1.16667 1.75 1.16667H4.66667V3.5H2.91667V4.66667H4.66667V5.83333H2.91667V7H4.66667V8.16667H2.91667V9.33333H4.66667V11.0833H5.83333V9.33333H7V11.0833H8.16667V9.33333H9.33333V11.0833H10.5V9.33333H12.8333V12.25Z\" fill=\"#484A4A\"/></g><defs><clipPath id=\"clip0_656_3823\"><rect width=\"16\" height=\"16\" fill=\"white\"/></clipPath></defs></svg>",
        "IcTableLayer": "<svg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g clip-path=\"url(#clip0_1315_52280)\"><path d=\"M0.942667 0L0 0.942667L2.862 3.80467L1.33333 5.33333H4.66667C4.84348 5.33333 5.01305 5.2631 5.13807 5.13807C5.2631 5.01305 5.33333 4.84348 5.33333 4.66667V1.33333L3.80467 2.862L0.942667 0Z\" fill=\"#484A4A\"/><path d=\"M14.668 10.666H11.3346C11.1578 10.666 10.9883 10.7363 10.8632 10.8613C10.7382 10.9863 10.668 11.1559 10.668 11.3327V14.666L12.1966 13.1373L15.0586 15.9993L16.0013 15.0567L13.1393 12.1947L14.668 10.666Z\" fill=\"#484A4A\"/><path d=\"M11.3346 5.33333H14.668L13.1393 3.80467L16.0013 0.942667L15.0586 0L12.1966 2.862L10.668 1.33333V4.66667C10.668 4.84348 10.7382 5.01305 10.8632 5.13807C10.9883 5.2631 11.1578 5.33333 11.3346 5.33333Z\" fill=\"#484A4A\"/><path d=\"M4.66667 10.666H1.33333L2.862 12.1947L0 15.0567L0.942667 15.9993L3.80467 13.1373L5.33333 14.666V11.3327C5.33333 11.1559 5.2631 10.9863 5.13807 10.8613C5.01305 10.7363 4.84348 10.666 4.66667 10.666Z\" fill=\"#484A4A\"/></g><defs><clipPath id=\"clip0_1315_52280\"><rect width=\"16\" height=\"16\" fill=\"white\"/></clipPath></defs></svg>"
    };

    var $ = function(sel, akar) { return (akar || document).querySelector(sel); };
    var $$ = function(sel, akar) { return Array.prototype.slice.call((akar || document).querySelectorAll(sel)); };
    function esc(t) {
        return String(t === undefined || t === null ? '' : t).replace(/[&<>"]/g, function(c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    /* ----------------------------------------------------
       Role: tutorial (?tur=) > role mockup (localStorage) > superadmin.
       Umum = role "Internal Umum" di Layanan Peta: tanpa menu Geoprocessing.
    ---------------------------------------------------- */
    function roleAktif() {
        var m = /[?&]tur=([^&#]+)/.exec(location.search);
        var tur = m && window.TUTORIAL_TUR && window.TUTORIAL_TUR[decodeURIComponent(m[1])];
        if (tur) return tur.peran;
        try { return localStorage.getItem('igtpr-mockup-role') || 'superadmin'; } catch (e) { return 'superadmin'; }
    }
    var ROLE = roleAktif();

    var toastJeda = null;
    function toast(pesan) {
        var el = $('#pm-toast');
        el.textContent = pesan;
        el.classList.add('is-tampil');
        clearTimeout(toastJeda);
        toastJeda = setTimeout(function() { el.classList.remove('is-tampil'); }, 2800);
    }

    /* ----------------------------------------------------
       Peta & basemap (style sama dengan aplikasi: OpenFreeMap / ArcGIS)
    ---------------------------------------------------- */
    function gayaRaster(url, atribusi) {
        return { version: 8, sources: { dasar: { type: 'raster', tiles: [url], tileSize: 256, attribution: atribusi || '' } },
            layers: [{ id: 'dasar', type: 'raster', source: 'dasar' }] };
    }
    var BASEMAP = {
        light: 'https://tiles.openfreemap.org/styles/positron',
        liberty: 'https://tiles.openfreemap.org/styles/liberty',
        dark: 'https://tiles.openfreemap.org/styles/fiord',
        satellite: gayaRaster('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'),
        // Peta Dasar WMS/TMI adalah layanan internal ATR/BPN; di mockup diganti peta OSM
        wms: gayaRaster('https://tile.openstreetmap.org/{z}/{x}/{y}.png'),
        tmi: gayaRaster('https://tile.openstreetmap.org/{z}/{x}/{y}.png')
    };
    var GAYA_CADANGAN = { version: 8, sources: {}, layers: [{ id: 'latar', type: 'background', paint: { 'background-color': '#E8EAE8' } }] };
    var basemapAktif = 'light';
    var BATAS_INDONESIA = [[94.5, -11.5], [141.5, 6.5]];

    var peta = new maplibregl.Map({
        container: 'pm-peta',
        style: BASEMAP.light,
        bounds: BATAS_INDONESIA,
        fitBoundsOptions: { padding: { top: 60, bottom: 60, left: 320, right: 40 } },
        attributionControl: false
    });
    var gayaGagal = false;
    peta.on('error', function(e) {
        // Tanpa internet: pakai latar polos agar layer contoh tetap tampil
        if (!gayaGagal && !peta.isStyleLoaded() && e && e.error && /style|fetch|Failed/i.test(String(e.error.message || e.error))) {
            gayaGagal = true;
            peta.setStyle(GAYA_CADANGAN);
        }
    });
    peta.on('style.load', pasangLapisData);

    /* ----------------------------------------------------
       Data contoh per IGT: sebagian provinsi, kelas dari legenda
    ---------------------------------------------------- */
    // Contoh legenda nyata dari GeoServer produksi (GetLegendGraphic, format JSON)
    var LEGENDA = [
    { nama: "Bidang Tanah", kelas: [["Terdaftar", "#FFC832", "#ffac32"], ["Belum Terdaftar", "#73AA46", "#5a9436"]] },
    { nama: "RDTR Kawasan Perbatasan Negara", kelas: [["Badan Air", "#97DBF2", null], ["Badan Jalan", "#EB1E1E", null], ["Cagar Alam", "#4646A5", null], ["Cagar Alam Laut", "#5A5AC3", null], ["Cagar Budaya", "#FF37CD", null], ["Campuran Intensitas Menengah/Sedang", "#F0731F", null], ["Campuran Intensitas Tinggi", "#F05500", null], ["Daerah Perlindungan Adat Maritim", "#1EB97D", null], ["Daerah Perlindungan Budaya Maritim", "#37D27D", null], ["Ekosistem Mangrove", "#2D966E", null], ["Hortikultura", "#E6FF4B", null], ["Hutan Adat", "#056941", null], ["Hutan Lindung", "#325F28", null], ["Hutan Produksi Tetap", "#80B538", null], ["Hutan Produksi yang dapat Dikonversi", "#9BE137", null], ["Imbuhan Air Tanah", "#CD8764", null], ["Instalasi Pengolahan Air Limbah (IPAL)", "#FFE687", null], ["Instalasi Pengolahan Air Minum (IPAM)", "#FFC869", null], ["Jalur Hijau", "#10F500", null], ["Kawasan Konservasi Perairan", "#50F57D", null], ["Kawasan Peruntukan Industri", "#690000", null], ["Keunikan Batuan dan Fosil", "#968796", null], ["Keunikan Bentang Alam", "#B58796", null], ["Keunikan Proses Geologi", "#D287B4", null], ["Lindung Gambut", "#696900", null], ["Panas Bumi", "#CC0000", null], ["Pariwisata", "#FFA6FF", null], ["Pemakaman", "#59FF00", null], ["Pembangkitan Tenaga Listrik", "#00FFCD", null], ["Pengelolaan Persampahan", "#D69C38", null], ["Pengembangan Nuklir", "#87001F", null], ["Perdagangan dan Jasa Skala Kota", "#FF6363", null], ["Perdagangan dan Jasa Skala SWP", "#FFA5A5", null], ["Perdagangan dan Jasa Skala WP", "#FF8282", null], ["Pergaraman", "#B59678", null], ["Pergudangan", "#383838", null], ["Perikanan Budi Daya", "#82BAD1", null], ["Perikanan Tangkap", "#639CD1", null], ["Perkantoran", "#9B9B9B", null], ["Perkebunan", "#AFAF37", null], ["Perkebunan Rakyat", "#9CC79C", null], ["Perlindungan Setempat", "#05D6D6", null], ["Pertahanan dan Keamanan", "#9C00FF", null], ["Pertambangan Batubara", "#7D91AF", null], ["Pertambangan Mineral Bukan Logam", "#415573", null], ["Pertambangan Mineral Logam", "#2D415F", null], ["Pertambangan Mineral Radioaktif", "#192D4B", null], ["Pertambangan Minyak dan Gas Bumi", "#9CB0CC", null], ["Perumahan Kepadatan Rendah", "#FFFA4B", null], ["Perumahan Kepadatan Sangat Rendah", "#FFFF9B", null], ["Perumahan Kepadatan Sangat Tinggi", "#FFBE00", null], ["Perumahan Kepadatan Sedang", "#FFF005", null], ["Perumahan Kepadatan Tinggi", "#FFDC00", null], ["Peruntukan Pertambangan Batuan", "#5E7391", null], ["Peternakan", "#BAEBBA", null], ["Pos Lintas Batas Negara", "#CD37FF", null], ["Rimba Kota", "#37550A", null], ["Ruang Terbuka Non Hijau", "#006969", null], ["SPU Skala Kecamatan", "#9C339C", null], ["SPU Skala Kelurahan", "#B94BB9", null], ["SPU Skala Kota", "#7D197D", null], ["SPU Skala RW", "#D764D7", null], ["Suaka Margasatwa", "#6E6EE0", null], ["Suaka Margasatwa Laut", "#8282FF", null], ["Suaka Pesisir", "#45B5BF", null], ["Suaka Pulau Kecil", "#78CDD2", null], ["Taman Buru", "#4696FF", null], ["Taman Hutan Raya", "#B9A6FF", null], ["Taman Kecamatan", "#458700", null], ["Taman Kelurahan", "#4BA600", null], ["Taman Kota", "#406900", null], ["Taman Nasional", "#9B87FF", null], ["Taman Pesisir", "#A1E6DA", null], ["Taman Pulau Kecil", "#C7F0E6", null], ["Taman RT", "#52E000", null], ["Taman RW", "#51C200", null], ["Taman Wisata Alam", "#D1BFFF", null], ["Taman Wisata Alam Laut", "#E5D1FF", null], ["Tanaman Pangan", "#C7F545", null], ["Tempat Evakuasi Akhir", "#FF386A", null], ["Tempat Evakuasi Sementara", "#FF699B", null], ["Transportasi", "#D63800", null]] },
  ];
    var PROVINSI = (window.INDONESIA_GEOJSON || { features: [] }).features;
    var WILAYAH = window.PETA_IGT_WILAYAH || {};

    function legendaIgt(igt) {
        var l = LEGENDA.filter(function(x) { return x.nama === igt.nama; })[0];
        return l ? l.kelas : [['Single symbol', igt.warna, null]];
    }

    function dataIgt(igt) {
        var kelas = legendaIgt(igt);
        var fitur = [];
        PROVINSI.forEach(function(f, i) {
            if ((i + igt.no) % 3 !== 0) return;
            var k = kelas[(i + igt.no) % kelas.length];
            fitur.push({ type: 'Feature', id: fitur.length + 1, geometry: f.geometry,
                properties: { provinsi: f.properties.nama, kelas: k[0], warna: k[1] } });
        });
        return { type: 'FeatureCollection', features: fitur };
    }

    function batasFitur(fc) {
        var b = [180, 90, -180, -90];
        (function jalan(c) {
            if (typeof c[0] === 'number') {
                b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]);
                b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]);
            } else c.forEach(jalan);
        })(fc.features.map(function(f) { return f.geometry.coordinates; }));
        return [[b[0], b[1]], [b[2], b[3]]];
    }

    /* ----------------------------------------------------
       Layer aktif (urutan = urutan di Layer Management; indeks 0 tampil paling atas)
    ---------------------------------------------------- */
    var aktif = [];      // { igt, data, tampil }
    var overlay = [];    // { id, nama, data, tampil }
    var filterProv = '';
    var katalog = null;

    function idLapis(no) { return 'igt-' + no; }

    function pasangSatu(l) {
        var id = idLapis(l.igt.no);
        if (!peta.getSource(id)) peta.addSource(id, { type: 'geojson', data: l.data });
        if (!peta.getLayer(id)) {
            peta.addLayer({ id: id, type: 'fill', source: id, paint: { 'fill-color': ['get', 'warna'], 'fill-opacity': 0.55 } });
            peta.addLayer({ id: id + '-garis', type: 'line', source: id, paint: { 'line-color': ['get', 'warna'], 'line-width': 0.8 } });
        }
        var tampil = l.tampil ? 'visible' : 'none';
        peta.setLayoutProperty(id, 'visibility', tampil);
        peta.setLayoutProperty(id + '-garis', 'visibility', tampil);
        var saring = filterProv ? ['==', ['get', 'provinsi'], filterProv] : null;
        peta.setFilter(id, saring);
        peta.setFilter(id + '-garis', saring);
    }

    function pasangOverlay(o) {
        if (!peta.getSource(o.id)) peta.addSource(o.id, { type: 'geojson', data: o.data });
        if (!peta.getLayer(o.id)) {
            peta.addLayer({ id: o.id, type: 'fill', source: o.id, paint: { 'fill-color': '#E07031', 'fill-opacity': 0.25 } });
            peta.addLayer({ id: o.id + '-garis', type: 'line', source: o.id, paint: { 'line-color': '#E07031', 'line-width': 2 } });
        }
        var tampil = o.tampil ? 'visible' : 'none';
        peta.setLayoutProperty(o.id, 'visibility', tampil);
        peta.setLayoutProperty(o.id + '-garis', 'visibility', tampil);
    }

    // Susun ulang urutan gambar sesuai daftar (paling atas daftar = paling atas peta)
    function urutkanPeta() {
        aktif.slice().reverse().forEach(function(l) {
            var id = idLapis(l.igt.no);
            if (peta.getLayer(id)) { peta.moveLayer(id); peta.moveLayer(id + '-garis'); }
        });
        overlay.forEach(function(o) {
            if (peta.getLayer(o.id)) { peta.moveLayer(o.id); peta.moveLayer(o.id + '-garis'); }
        });
        ['pm-sorot', 'pm-wilayah', 'pm-gambar-isi', 'pm-gambar-garis', 'pm-gambar-titik'].forEach(function(id) {
            if (peta.getLayer(id)) peta.moveLayer(id);
        });
    }

    function pasangLapisData() {
        aktif.forEach(pasangSatu);
        overlay.forEach(pasangOverlay);
        if (!peta.getSource('pm-sorot')) peta.addSource('pm-sorot', { type: 'geojson', data: kosong() });
        if (!peta.getLayer('pm-sorot')) peta.addLayer({ id: 'pm-sorot', type: 'line', source: 'pm-sorot', paint: { 'line-color': '#0F4069', 'line-width': 3 } });
        if (!peta.getSource('pm-wilayah')) peta.addSource('pm-wilayah', { type: 'geojson', data: kosong() });
        if (!peta.getLayer('pm-wilayah')) peta.addLayer({ id: 'pm-wilayah', type: 'line', source: 'pm-wilayah', paint: { 'line-color': '#D35E2C', 'line-width': 2, 'line-dasharray': [2, 1] } });
        pasangLapisGambar();
        urutkanPeta();
        aturWilayahDiPeta();
    }

    function kosong() { return { type: 'FeatureCollection', features: [] }; }
    function siap(fn) { if (peta.isStyleLoaded()) fn(); else peta.once('idle', fn); }

    function tambahLayer(igt) {
        if (aktif.some(function(l) { return l.igt.no === igt.no; })) return;
        igt.diPeta = true;
        var l = { igt: igt, data: dataIgt(igt), tampil: true };
        aktif.unshift(l);
        siap(function() { pasangSatu(l); urutkanPeta(); });
        gambarDaftar();
        gambarLegenda();
        if (katalog) katalog.gambar();
    }

    function hapusLayer(no) {
        var l = aktif.filter(function(x) { return x.igt.no === no; })[0];
        if (!l) return;
        l.igt.diPeta = false;
        aktif = aktif.filter(function(x) { return x !== l; });
        var id = idLapis(no);
        [id + '-garis', id].forEach(function(x) { if (peta.getLayer(x)) peta.removeLayer(x); });
        if (peta.getSource(id)) peta.removeSource(id);
        gambarDaftar();
        gambarLegenda();
        if (katalog) katalog.gambar();
        if (tabelNo === no) tutupPanel('pm-tabel');
    }

    function tampilLayer(no) {
        var l = aktif.filter(function(x) { return x.igt.no === no; })[0];
        if (!l) return;
        l.tampil = !l.tampil;
        siap(function() { pasangSatu(l); });
        gambarDaftar();
    }

    function geserLayer(no, arah) {
        var i = aktif.findIndex(function(x) { return x.igt.no === no; });
        var kat = aktif[i].igt.kategori;
        var j = i + arah;
        while (j >= 0 && j < aktif.length && aktif[j].igt.kategori !== kat) j += arah;
        if (j < 0 || j >= aktif.length) return;
        var t = aktif[i]; aktif[i] = aktif[j]; aktif[j] = t;
        urutkanPeta();
        gambarDaftar();
        gambarLegenda();
    }

    function zoomLayer(no) {
        var l = aktif.filter(function(x) { return x.igt.no === no; })[0];
        if (l) peta.fitBounds(batasFitur(l.data), { padding: 60, duration: 800 });
    }

    /* ----------------------------------------------------
       Layer Management
    ---------------------------------------------------- */
    var URUTAN_KATEGORI = ['IGT Pertanahan', 'IGT Tata Ruang', 'IGT Derivatif', 'IGT Lainnya'];
    var grupLipat = {};
    var TITIK_SERET = '<svg viewBox="0 0 6 10" width="6" height="10" aria-hidden="true"><g fill="currentColor"><circle cx="1" cy="1" r="1"/><circle cx="5" cy="1" r="1"/><circle cx="1" cy="5" r="1"/><circle cx="5" cy="5" r="1"/><circle cx="1" cy="9" r="1"/><circle cx="5" cy="9" r="1"/></g></svg>';
    var PANAH_ATAS = '<svg viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 6.5 5 2l4 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var PANAH_BAWAH = '<svg viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 1.5 5 6l4-4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function itemLayer(nama, jenis, tampil, data, urut) {
        return '<div class="pm-item' + (tampil ? '' : ' is-sembunyi') + '" ' + data + '>'
            + (urut ? '<div class="pm-urut"><span class="pm-urut__seret" title="Tarik untuk memindahkan urutan layer">' + TITIK_SERET + '</span>'
                + '<span class="pm-urut__panah"><button type="button" data-geser="-1" title="Pindahkan ke atas (tampil di paling atas peta)"' + (urut.atas ? '' : ' disabled') + '>' + PANAH_ATAS + '</button>'
                + '<button type="button" data-geser="1" title="Pindahkan ke bawah (tertutup layer di atasnya)"' + (urut.bawah ? '' : ' disabled') + '>' + PANAH_BAWAH + '</button></span></div>' : '')
            + '<div class="pm-item__nama"><h4 title="' + esc(nama) + '">' + esc(nama) + '</h4><p>' + jenis + '</p></div>'
            + '<div class="pm-item__aksi">'
            + (urut ? '<button type="button" class="pm-ikon-btn" data-gaya title="Pengaturan tampilan">' + SVG.IcLayerStyle + '</button>' : '')
            + '<button type="button" class="pm-ikon-btn" data-mata title="' + (tampil ? 'Sembunyikan' : 'Tampilkan') + '">' + (tampil ? SVG.IcEye : SVG.IcEyeStroke) + '</button>'
            + '<button type="button" class="pm-ikon-btn" data-menu title="Layer Menu">' + SVG.IcLayerMenu + '</button>'
            + '</div></div>';
    }

    function grup(kunci, judul, isi, jumlah) {
        return '<div class="pm-grup' + (grupLipat[kunci] ? ' is-lipat' : '') + '" data-grup="' + esc(kunci) + '">'
            + '<button type="button" class="pm-grup__kepala"><b>' + esc(judul) + '</b><span class="pm-grup__jml">' + jumlah + '</span>'
            + '<span class="pm-grup__panah">' + SVG.IcChevUp + '</span></button>'
            + '<div class="pm-grup__isi">' + isi + '</div></div>';
    }

    function gambarDaftar() {
        var cari = ($('#pm-layer-filter').value || '').trim().toLowerCase();
        var cocok = function(nama) { return !cari || nama.toLowerCase().indexOf(cari) !== -1; };
        var html = URUTAN_KATEGORI.map(function(kat) {
            var isi = aktif.filter(function(l) { return l.igt.kategori === kat; });
            if (!isi.length) return '';
            var tampil = isi.filter(function(l) { return cocok(l.igt.nama); });
            return grup(kat, kat, tampil.map(function(l, i) {
                return itemLayer(l.igt.nama, 'Raster', l.tampil, 'data-no="' + l.igt.no + '"', cari ? null : { atas: i > 0, bawah: i < tampil.length - 1 });
            }).join(''), isi.length);
        }).join('');
        var ov = overlay.filter(function(o) { return cocok(o.nama); });
        if (overlay.length) {
            html += grup('overlay', 'Overlay', ov.map(function(o) {
                return itemLayer(o.nama, 'Polygon', o.tampil, 'data-overlay="' + o.id + '"', null);
            }).join(''), overlay.length);
        }
        if (!aktif.length && !overlay.length) {
            html = '<div class="pm-kosong">Belum ada layer di peta.<br>Buka <b>Data Catalogue</b> untuk menambahkan IGT.</div>';
        }
        $('#pm-layer-daftar').innerHTML = html;
    }

    $('#pm-layer-daftar').addEventListener('click', function(e) {
        var kepala = e.target.closest('.pm-grup__kepala');
        if (kepala) {
            var g = kepala.parentElement;
            grupLipat[g.getAttribute('data-grup')] = !g.classList.contains('is-lipat');
            g.classList.toggle('is-lipat');
            return;
        }
        var item = e.target.closest('.pm-item');
        if (!item) return;
        var no = item.hasAttribute('data-no') ? +item.getAttribute('data-no') : null;
        var ov = item.getAttribute('data-overlay');
        var b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-geser')) geserLayer(no, +b.getAttribute('data-geser'));
        else if (b.hasAttribute('data-mata')) {
            if (no !== null) tampilLayer(no);
            else { var o = overlay.filter(function(x) { return x.id === ov; })[0]; o.tampil = !o.tampil; siap(function() { pasangOverlay(o); }); gambarDaftar(); }
        } else if (b.hasAttribute('data-menu')) bukaMenuLayer(b, no, ov);
        else if (b.hasAttribute('data-gaya')) toast('Pengaturan tampilan (warna & opacity) tersedia untuk layer vektor.');
    });
    $('#pm-layer-filter').addEventListener('input', gambarDaftar);

    /* ----------------------------------------------------
       Popover (menu layer & menu toolbar)
    ---------------------------------------------------- */
    var popAktif = null;
    function tutupPop() {
        $$('.pm-pop.is-buka').forEach(function(p) { p.classList.remove('is-buka'); });
        popAktif = null;
    }
    function bukaPop(id, jangkar, posisi) {
        var pop = $('#' + id);
        if (popAktif === id) { tutupPop(); return; }
        tutupPop();
        pop.classList.add('is-buka');
        popAktif = id;
        var r = jangkar.getBoundingClientRect();
        var w = pop.offsetWidth, h = pop.offsetHeight;
        var x, y;
        if (posisi === 'atas') { x = r.left + r.width / 2 - w / 2; y = r.top - h - 8; }
        else { x = r.right + 6; y = r.top; }
        x = Math.max(8, Math.min(x, innerWidth - w - 8));
        y = Math.max(8, Math.min(y, innerHeight - h - 8));
        pop.style.left = x + 'px';
        pop.style.top = y + 'px';
    }

    var menuNo = null, menuOverlay = null;
    function bukaMenuLayer(jangkar, no, ov) {
        menuNo = no; menuOverlay = ov || null;
        var pop = $('#pm-pop-layer');
        $('[data-aksi="tabel"]', pop).hidden = !!ov;
        $('[data-aksi="metadata"]', pop).hidden = !!ov;
        $('[data-aksi="hapus"]', pop).textContent = ov ? 'Delete Overlay' : 'Delete Data Layer';
        bukaPop('pm-pop-layer', jangkar, 'kanan');
    }
    $('#pm-pop-layer').addEventListener('click', function(e) {
        var b = e.target.closest('[data-aksi]');
        if (!b) return;
        var aksi = b.getAttribute('data-aksi');
        tutupPop();
        if (menuOverlay) {
            var o = overlay.filter(function(x) { return x.id === menuOverlay; })[0];
            if (aksi === 'zoom') peta.fitBounds(batasFitur(o.data), { padding: 80, duration: 800 });
            if (aksi === 'hapus') hapusOverlay(o.id);
            return;
        }
        if (aksi === 'zoom') zoomLayer(menuNo);
        else if (aksi === 'tabel') bukaTabel(menuNo);
        else if (aksi === 'metadata') bukaMetadata(menuNo);
        else if (aksi === 'hapus') hapusLayer(menuNo);
    });

    document.addEventListener('mousedown', function(e) {
        // Klik pada kartu tutorial tidak menutup menu yang sedang dibahas
        if (e.target.closest('.tut-kartu, .tut-pil')) return;
        if (popAktif && !e.target.closest('.pm-pop') && !e.target.closest('[data-menu]') && !e.target.closest('#pm-toolbar button')) tutupPop();
        if (!e.target.closest('#pm-saran') && !e.target.closest('#pm-cari')) $('#pm-saran').classList.remove('is-buka');
    });

    /* ----------------------------------------------------
       Panel mengambang
    ---------------------------------------------------- */
    function bukaPanel(id) { $('#' + id).classList.add('is-buka'); }
    function tutupPanel(id) {
        $('#' + id).classList.remove('is-buka');
        if (id === 'pm-ukur' || id === 'pm-aoi-digitasi') hentikanGambar();
        if (id === 'pm-filter-panel') aturTombolFilter();
        if (id === 'pm-tabel') { tabelNo = null; aturSorot(kosong()); }
    }
    document.addEventListener('click', function(e) {
        var t = e.target.closest('[data-tutup]');
        if (t) tutupPanel(t.getAttribute('data-tutup'));
    });

    /* ----------------------------------------------------
       Tab kiri: Layer Management & Legend
    ---------------------------------------------------- */
    function aturTab(btn, aktifkan) {
        var d = $('#' + btn + ' > div');
        d.classList.remove('bg-[#AFD4DA]');
        d.classList.toggle('bg-primary-gray', !aktifkan);
        d.classList.toggle('pm-tab-aktif', !!aktifkan);
    }
    function aturLayerMgmt(buka) {
        document.body.classList.toggle('pm-layer-tutup', !buka);
        aturTab('pm-btn-layer', buka);
    }
    function aturLegend(buka) {
        $('#mkLegend').classList.toggle('tutup', !buka);
        document.body.classList.toggle('pm-legend-buka', !!buka);
        aturTab('pm-btn-legend', buka);
    }
    $('#pm-btn-layer').addEventListener('click', function() { aturLayerMgmt(document.body.classList.contains('pm-layer-tutup')); });
    $('#pm-layer-tutup').addEventListener('click', function() { aturLayerMgmt(false); });
    $('#pm-btn-legend').addEventListener('click', function() { aturLegend($('#mkLegend').classList.contains('tutup')); });
    $('#mkLegendTutup').addEventListener('click', function() { aturLegend(false); });

    function gambarLegenda() {
        var isi = $('#mkLegendIsi');
        if (!aktif.length) { isi.innerHTML = '<div class="lg-kosong" style="padding:8px 0">Tambahkan layer untuk melihat legend.</div>'; return; }
        isi.innerHTML = aktif.map(function(l) {
            var kelas = legendaIgt(l.igt);
            var panjang = kelas.length > 12;
            return '<div class="lg-lapis" data-no="' + l.igt.no + '"><button type="button" class="lg-judul"><span><b>' + esc(l.igt.nama) + '</b><small>Raster' + (kelas.length > 1 ? ' (WMS) · ' + kelas.length + ' kelas' : '') + '</small></span><span class="panah">⌄</span></button>'
                + (panjang ? '<input class="lg-cari" placeholder="Cari kelas…">' : '')
                + '<div class="lg-kelas' + (panjang ? ' panjang' : '') + '">' + barisLegenda(kelas, '') + '</div></div>';
        }).join('');
    }
    function barisLegenda(kelas, q) {
        var d = kelas.filter(function(k) { return k[0].toLowerCase().indexOf(q.toLowerCase()) !== -1; });
        return d.length ? d.map(function(k) {
            return '<div class="lg-baris"><i style="background:' + k[1] + (k[2] ? ';border-color:' + k[2] : '') + '"></i><span>' + esc(k[0]) + '</span></div>';
        }).join('') : '<div class="lg-kosong">Tidak ada kelas yang cocok.</div>';
    }
    $('#mkLegendIsi').addEventListener('click', function(e) {
        var j = e.target.closest('.lg-judul');
        if (j) j.parentElement.classList.toggle('lipat');
    });
    $('#mkLegendIsi').addEventListener('input', function(e) {
        if (!e.target.classList.contains('lg-cari')) return;
        var lapis = e.target.closest('.lg-lapis');
        var l = aktif.filter(function(x) { return x.igt.no === +lapis.getAttribute('data-no'); })[0];
        $('.lg-kelas', lapis).innerHTML = barisLegenda(legendaIgt(l.igt), e.target.value.trim());
    });

    /* ----------------------------------------------------
       Data Catalogue (modal)
    ---------------------------------------------------- */
    var modalKatalog = $('#mockKatalog');
    function bukaKatalog() { tutupPop(); modalKatalog.hidden = false; }
    function tutupKatalog() { modalKatalog.hidden = true; }
    $('#pm-btn-katalog').addEventListener('click', bukaKatalog);
    modalKatalog.addEventListener('click', function(e) {
        // Kartu katalog digambar ulang saat tombolnya diklik; target lama sudah lepas dari dokumen
        if (!document.contains(e.target)) return;
        if (e.target.closest('button.hover\\:scale-110') || !e.target.closest('[id^="headlessui-dialog-panel"]')) tutupKatalog();
    });

    /* ----------------------------------------------------
       Pencarian lokasi
    ---------------------------------------------------- */
    var DAFTAR_LOKASI = [];
    Object.keys(WILAYAH).forEach(function(p) {
        if (WILAYAH[p].b) DAFTAR_LOKASI.push({ nama: p, sub: 'Provinsi', b: WILAYAH[p].b });
        Object.keys(WILAYAH[p].kab).forEach(function(k) { DAFTAR_LOKASI.push({ nama: k, sub: 'Kab/Kota · ' + p, b: WILAYAH[p].kab[k] }); });
    });
    var penanda = null;
    function terbangKe(b, nama) {
        peta.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 80, maxZoom: 11, duration: 900 });
        if (penanda) penanda.remove();
        penanda = new maplibregl.Marker({ color: '#D35E2C' }).setLngLat([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]).addTo(peta);
        $('#pm-cari').value = nama;
        $('#pm-saran').classList.remove('is-buka');
    }
    function saranLokasi() {
        var q = $('#pm-cari').value.trim().toLowerCase();
        var saran = $('#pm-saran');
        if (q.length < 2) { saran.classList.remove('is-buka'); return; }
        var hasil = DAFTAR_LOKASI.filter(function(l) { return l.nama.toLowerCase().indexOf(q) !== -1; }).slice(0, 8);
        saran.innerHTML = hasil.length ? hasil.map(function(l, i) {
            return '<button type="button" data-i="' + DAFTAR_LOKASI.indexOf(l) + '">' + esc(l.nama) + '<small>' + esc(l.sub) + '</small></button>';
        }).join('') : '<div style="padding:8px;color:#777674">Lokasi tidak ditemukan. Di mockup, pencarian terbatas pada nama provinsi dan kabupaten/kota.</div>';
        var r = $('#pm-cari').getBoundingClientRect();
        saran.style.left = r.left + 'px';
        saran.style.top = (r.bottom + 6) + 'px';
        saran.style.width = Math.max(r.width, 240) + 'px';
        saran.classList.add('is-buka');
    }
    $('#pm-cari').addEventListener('input', saranLokasi);
    $('#pm-cari').addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { var b = $('#pm-saran button'); if (b) b.click(); }
    });
    $('#pm-saran').addEventListener('click', function(e) {
        var b = e.target.closest('button[data-i]');
        if (b) { var l = DAFTAR_LOKASI[+b.getAttribute('data-i')]; terbangKe(l.b, l.nama); }
    });

    /* ----------------------------------------------------
       Filter Wilayah Administrasi
    ---------------------------------------------------- */
    var selProv = $('#pm-filter-prov'), selKab = $('#pm-filter-kab');
    Object.keys(WILAYAH).sort().forEach(function(p) { selProv.insertAdjacentHTML('beforeend', '<option>' + esc(p) + '</option>'); });
    selProv.addEventListener('change', function() {
        var p = selProv.value;
        selKab.innerHTML = '<option value="">Pilih Kota/Kabupaten</option>' + (p ? Object.keys(WILAYAH[p].kab).sort().map(function(k) { return '<option>' + esc(k) + '</option>'; }).join('') : '');
        selKab.disabled = !p;
    });
    var filterKab = '';
    function aturTombolFilter() {
        var b = $('#pm-btn-filter');
        var nyala = filterProv || $('#pm-filter-panel').classList.contains('is-buka');
        b.style.background = nyala ? '#AFD4DA' : '';
        b.style.borderColor = nyala ? '#AFD4DA' : '';
    }
    function aturWilayahDiPeta() {
        if (!peta.getSource('pm-wilayah')) return;
        var f = filterProv ? PROVINSI.filter(function(x) { return x.properties.nama === filterProv; }) : [];
        peta.getSource('pm-wilayah').setData({ type: 'FeatureCollection', features: f });
    }
    function terapkanFilter() {
        filterProv = selProv.value;
        filterKab = selKab.value;
        if (!filterProv) { toast('Pilih provinsi terlebih dahulu.'); return; }
        siap(function() { aktif.forEach(pasangSatu); aturWilayahDiPeta(); });
        var b = filterKab ? WILAYAH[filterProv].kab[filterKab] : WILAYAH[filterProv].b;
        peta.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 80, duration: 900 });
        var info = $('#pm-filter-aktif');
        info.textContent = 'Filter aktif: ' + (filterKab ? filterKab + ', ' : '') + filterProv;
        info.classList.add('is-tampil');
        aturTombolFilter();
    }
    function resetFilter() {
        filterProv = filterKab = '';
        selProv.value = '';
        selProv.dispatchEvent(new Event('change'));
        $('#pm-filter-aktif').classList.remove('is-tampil');
        siap(function() { aktif.forEach(pasangSatu); aturWilayahDiPeta(); });
        peta.fitBounds(BATAS_INDONESIA, { padding: 40, duration: 900 });
        aturTombolFilter();
    }
    $('#pm-btn-filter').addEventListener('click', function() {
        var p = $('#pm-filter-panel');
        if (p.classList.contains('is-buka')) tutupPanel('pm-filter-panel');
        else { bukaPanel('pm-filter-panel'); aturTombolFilter(); }
    });
    $('#pm-filter-terapkan').addEventListener('click', terapkanFilter);
    $('#pm-filter-reset').addEventListener('click', resetFilter);

    /* ----------------------------------------------------
       Data Table
    ---------------------------------------------------- */
    var tabelNo = null, tabelSemua = false, terpilih = {};
    var KOLOM = ['Namobj', 'Namakanwil', 'Namakantah', 'Wadmpr', 'Wadmkk', 'Luas (Ha)'];
    function barisTabel(l) {
        var baris = [];
        l.data.features.forEach(function(f) {
            var p = f.properties.provinsi;
            var kab = Object.keys((WILAYAH[p] || { kab: {} }).kab).slice(0, 3);
            kab.forEach(function(k, i) {
                baris.push({ fitur: f, sel: [f.properties.kelas === 'Single symbol' ? l.igt.nama : f.properties.kelas, 'Kanwil BPN Provinsi ' + p, 'Kantah ' + k, p, k,
                    ((f.id * 137 + i * 59) % 900 + 12.5).toFixed(2)] });
            });
        });
        return baris;
    }
    function gambarTabel() {
        var l = aktif.filter(function(x) { return x.igt.no === tabelNo; })[0];
        if (!l) return;
        $('#pm-tabel-tab').innerHTML = aktif.map(function(x) {
            return '<button type="button" class="pm-tombol pm-tombol--garis' + (x.igt.no === tabelNo ? ' is-aktif' : '') + '" data-tab="' + x.igt.no + '">' + SVG.IcTableLayer + ' ' + esc(x.igt.nama) + '</button>';
        }).join('');
        var kolom = tabelSemua ? KOLOM : KOLOM.slice(0, 4);
        $('#pm-tabel-kepala').innerHTML = '<tr><th style="width:32px"><input type="checkbox" id="pm-tabel-semua-cek" aria-label="Pilih semua"></th><th>No</th>' + kolom.map(function(k) { return '<th>' + k + '</th>'; }).join('') + '</tr>';
        var q = ($('#pm-tabel-nilai').value || '').trim().toLowerCase();
        var ki = KOLOM.indexOf($('#pm-tabel-kolom').value);
        var semua = barisTabel(l);
        var baris = semua.map(function(b, i) { b.i = i; return b; }).filter(function(b) {
            if (!q) return true;
            return (ki >= 0 ? [b.sel[ki]] : b.sel).some(function(v) { return String(v).toLowerCase().indexOf(q) !== -1; });
        });
        var pilih = terpilih[tabelNo] || {};
        $('#pm-tabel-isi').innerHTML = baris.map(function(b) {
            return '<tr data-i="' + b.i + '" class="' + (pilih[b.i] ? 'is-pilih' : '') + '"><td><input type="checkbox"' + (pilih[b.i] ? ' checked' : '') + ' aria-label="Pilih baris"></td><td>' + (b.i + 1) + '</td>'
                + b.sel.slice(0, kolom.length).map(function(v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>';
        }).join('') || '<tr><td colspan="8" style="text-align:center;color:#777674;padding:24px">Tidak ada data yang cocok.</td></tr>';
        var n = Object.keys(pilih).filter(function(k) { return pilih[k]; }).length;
        $('#pm-tabel-pilih').textContent = n + ' dari ' + semua.length + ' terpilih';
        aturSorot({ type: 'FeatureCollection', features: semua.filter(function(b) { return pilih[b.i]; }).map(function(b) { return b.fitur; }) });
    }
    function aturSorot(fc) { if (peta.getSource('pm-sorot')) peta.getSource('pm-sorot').setData(fc); }
    function bukaTabel(no) {
        tabelNo = no;
        var sel = $('#pm-tabel-kolom');
        if (!sel.options.length) sel.innerHTML = '<option value="">Semua kolom</option>' + KOLOM.map(function(k) { return '<option>' + k + '</option>'; }).join('');
        bukaPanel('pm-tabel');
        gambarTabel();
    }
    $('#pm-tabel-tab').addEventListener('click', function(e) {
        var b = e.target.closest('[data-tab]');
        if (b) { tabelNo = +b.getAttribute('data-tab'); gambarTabel(); }
    });
    $('#pm-tabel-isi').addEventListener('click', function(e) {
        var tr = e.target.closest('tr[data-i]');
        if (!tr) return;
        var pilih = terpilih[tabelNo] = terpilih[tabelNo] || {};
        var i = tr.getAttribute('data-i');
        pilih[i] = !pilih[i];
        gambarTabel();
    });
    $('#pm-tabel-kepala').addEventListener('change', function(e) {
        if (e.target.id !== 'pm-tabel-semua-cek') return;
        var pilih = terpilih[tabelNo] = {};
        if (e.target.checked) $$('#pm-tabel-isi tr[data-i]').forEach(function(tr) { pilih[tr.getAttribute('data-i')] = true; });
        gambarTabel();
    });
    $('#pm-tabel-semua').addEventListener('click', function() { tabelSemua = !tabelSemua; this.classList.toggle('is-aktif', tabelSemua); gambarTabel(); });
    $('#pm-tabel-filter').addEventListener('click', function() { this.classList.toggle('is-aktif'); $('#pm-tabel-saring').classList.toggle('is-tampil'); });
    $('#pm-tabel-nilai').addEventListener('input', gambarTabel);
    $('#pm-tabel-kolom').addEventListener('change', gambarTabel);
    $('#pm-tabel-besar').addEventListener('click', function() { $('#pm-tabel').classList.toggle('is-besar'); });

    /* ----------------------------------------------------
       Metadata
    ---------------------------------------------------- */
    function bukaMetadata(no) {
        var l = aktif.filter(function(x) { return x.igt.no === no; })[0];
        if (!l) return;
        var i = l.igt;
        $('#pm-metadata-isi').innerHTML = '<dl>'
            + '<dt>Judul</dt><dd>' + esc(i.nama) + '</dd>'
            + '<dt>Ringkasan</dt><dd>Informasi Geospasial Tematik ' + esc(i.nama) + ' hasil integrasi data satuan kerja di lingkungan Kementerian ATR/BPN.</dd>'
            + '<dt>Penanggung jawab</dt><dd>' + esc(i.ditjen) + '</dd>'
            + '<dt>Basis data</dt><dd>' + (i.basis === 'bidang' ? 'Bidang' : 'Kawasan') + '</dd>'
            + '<dt>Tahun pemutakhiran</dt><dd>' + i.tahun + '</dd>'
            + '<dt>Sistem referensi</dt><dd>EPSG:4326 (WGS 84)</dd>'
            + '<dt>Format layanan</dt><dd>WMS / WFS</dd>'
            + '</dl><p class="pm-panel__ket">Contoh isi metadata. Di aplikasi asli, isi diambil dari berkas metadata IGT yang terintegrasi.</p>';
        bukaPanel('pm-metadata');
    }

    /* ----------------------------------------------------
       Toolbar bawah
    ---------------------------------------------------- */
    // Teks tombol dibungkus agar bisa disembunyikan lewat tombol ciutkan
    $$('#pm-toolbar button').forEach(function(b) {
        Array.prototype.slice.call(b.childNodes).forEach(function(n) {
            if (n.nodeType === 3 && n.textContent.trim()) {
                var s = document.createElement('span');
                s.className = 'pm-label-alat';
                s.textContent = n.textContent.trim();
                b.replaceChild(s, n);
            }
        });
    });
    if (ROLE === 'umum') {
        var gp = $('#pm-btn-geoprocessing');
        (gp.parentElement.tagName === 'DIV' && gp.parentElement.children.length === 1 ? gp.parentElement : gp).style.display = 'none';
    }
    var POP_TOOLBAR = { 'pm-btn-analysis': 'pm-pop-analysis', 'pm-btn-geoprocessing': 'pm-pop-geoprocessing', 'pm-btn-aoi': 'pm-pop-aoi', 'pm-btn-ukur': 'pm-pop-ukur', 'pm-btn-basemap': 'pm-pop-basemap' };
    Object.keys(POP_TOOLBAR).forEach(function(id) {
        $('#' + id).addEventListener('click', function() { bukaPop(POP_TOOLBAR[id], this, 'atas'); });
    });
    $('#pm-btn-ciut').addEventListener('click', function() {
        var ciut = !document.body.classList.contains('pm-alat-ciut');
        document.body.classList.toggle('pm-alat-ciut', ciut);
        $$('.pm-label-alat').forEach(function(s) { s.style.display = ciut ? 'none' : ''; });
        var svg = $('svg', this);
        if (svg) svg.classList.toggle('rotate-180', !ciut);
    });
    $$('[data-belum]').forEach(function(b) {
        b.addEventListener('click', function() { tutupPop(); toast('Analysis dan Geoprocessing tidak disimulasikan di mockup ini.'); });
    });
    $('#pm-pop-basemap').addEventListener('click', function(e) {
        var b = e.target.closest('[data-basemap]');
        if (!b) return;
        basemapAktif = b.getAttribute('data-basemap');
        $$('#pm-pop-basemap [data-basemap]').forEach(function(x) { x.classList.toggle('is-aktif', x === b); });
        tutupPop();
        gayaGagal = false;
        peta.setStyle(BASEMAP[basemapAktif]);
        if (basemapAktif === 'wms' || basemapAktif === 'tmi') toast('Peta Dasar internal ATR/BPN; di mockup ditampilkan dengan peta OpenStreetMap.');
    });
    $('[data-basemap="light"]').classList.add('is-aktif');
    $('#pm-pop-aoi').addEventListener('click', function(e) {
        var b = e.target.closest('[data-alat]');
        if (!b) return;
        tutupPop();
        mulaiAlat(b.getAttribute('data-alat'));
    });
    $('#pm-pop-ukur').addEventListener('click', function(e) {
        var b = e.target.closest('[data-alat]');
        if (!b) return;
        tutupPop();
        mulaiAlat(b.getAttribute('data-alat'));
    });

    /* ----------------------------------------------------
       Menggambar di peta: Pengukuran (panjang/luas) & Digitasi AOI
    ---------------------------------------------------- */
    var mode = null, titik = [];
    var SATUAN = { panjang: [['Meter', 'm', 1], ['Kilometer', 'km', 1000]], luas: [['Meter²', 'm²', 1], ['Hektar', 'ha', 1e4], ['Kilometer²', 'km²', 1e6]] };

    function jarak(a, b) {
        var R = 6371008.8, r = Math.PI / 180;
        var dLat = (b[1] - a[1]) * r, dLng = (b[0] - a[0]) * r;
        var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return 2 * R * Math.asin(Math.sqrt(h));
    }
    function luas(t) {
        if (t.length < 3) return 0;
        var R = 6371008.8, r = Math.PI / 180, s = 0;
        for (var i = 0; i < t.length; i++) {
            var a = t[i], b = t[(i + 1) % t.length];
            s += (b[0] - a[0]) * r * (2 + Math.sin(a[1] * r) + Math.sin(b[1] * r));
        }
        return Math.abs(s * R * R / 2);
    }
    function formatLuas(m2) { return m2 >= 1e6 ? (m2 / 1e6).toFixed(2) + ' km²' : m2 >= 1e4 ? (m2 / 1e4).toFixed(2) + ' ha' : m2.toFixed(0) + ' m²'; }

    function pasangLapisGambar() {
        if (!peta.getSource('pm-gambar')) peta.addSource('pm-gambar', { type: 'geojson', data: kosong() });
        if (!peta.getLayer('pm-gambar-isi')) peta.addLayer({ id: 'pm-gambar-isi', type: 'fill', source: 'pm-gambar', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#D35E2C', 'fill-opacity': 0.15 } });
        if (!peta.getLayer('pm-gambar-garis')) peta.addLayer({ id: 'pm-gambar-garis', type: 'line', source: 'pm-gambar', filter: ['!=', '$type', 'Point'], paint: { 'line-color': '#D35E2C', 'line-width': 2, 'line-dasharray': [2, 1] } });
        if (!peta.getLayer('pm-gambar-titik')) peta.addLayer({ id: 'pm-gambar-titik', type: 'circle', source: 'pm-gambar', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-color': '#D35E2C', 'circle-stroke-width': 2 } });
        perbaruiGambar();
    }
    function perbaruiGambar() {
        if (!peta.getSource('pm-gambar')) return;
        var f = titik.map(function(t) { return { type: 'Feature', geometry: { type: 'Point', coordinates: t }, properties: {} }; });
        var poligon = mode === 'luas' || mode === 'digitasi';
        if (titik.length >= 2) {
            f.push({ type: 'Feature', properties: {}, geometry: poligon && titik.length >= 3
                ? { type: 'Polygon', coordinates: [titik.concat([titik[0]])] }
                : { type: 'LineString', coordinates: titik } });
        }
        peta.getSource('pm-gambar').setData({ type: 'FeatureCollection', features: f });
        if (mode === 'panjang' || mode === 'luas') {
            var nilai = mode === 'panjang'
                ? titik.slice(1).reduce(function(s, t, i) { return s + jarak(titik[i], t); }, 0)
                : luas(titik);
            var sat = SATUAN[mode][$('#pm-ukur-satuan').selectedIndex] || SATUAN[mode][0];
            var v = nilai / sat[2];
            $('#pm-ukur-nilai').textContent = v === 0 ? '0' : v.toFixed(2);
            $('#pm-ukur-satuan-label').textContent = sat[1];
        }
        if (mode === 'digitasi') {
            $('#pm-digitasi-info').textContent = titik.length >= 3 ? 'Luas ' + formatLuas(luas(titik)) + ' · ' + titik.length + ' titik' : 'Arahkan (+) · Min. 3 titik';
            $('#pm-digitasi-simpan').disabled = titik.length < 3;
        }
    }
    function hentikanGambar() {
        mode = null;
        titik = [];
        peta.getCanvas().classList.remove('pm-mode-gambar');
        peta.doubleClickZoom.enable();
        perbaruiGambar();
    }
    function mulaiAlat(nama) {
        ['pm-ukur', 'pm-aoi-upload', 'pm-aoi-digitasi'].forEach(function(id) { $('#' + id).classList.remove('is-buka'); });
        hentikanGambar();
        if (nama === 'upload') { bukaPanel('pm-aoi-upload'); return; }
        mode = nama;
        peta.getCanvas().classList.add('pm-mode-gambar');
        peta.doubleClickZoom.disable();
        if (nama === 'digitasi') {
            $('#pm-digitasi-nama').value = 'Digitasi AOI ' + (overlay.length + 1);
            bukaPanel('pm-aoi-digitasi');
        } else {
            $('#pm-ukur-judul').textContent = nama === 'panjang' ? 'Panjang' : 'Luas';
            $('#pm-ukur-ikon').innerHTML = nama === 'panjang' ? SVG.IcRuler : SVG.IcRulerCorner;
            $('#pm-ukur-ket').textContent = nama === 'panjang' ? 'Gambar garis pada peta untuk memulai pengukuran panjang.' : 'Gambar area pada peta untuk memulai pengukuran luas.';
            $('#pm-ukur-satuan').innerHTML = SATUAN[nama].map(function(s) { return '<option>' + s[0] + '</option>'; }).join('');
            bukaPanel('pm-ukur');
        }
        perbaruiGambar();
    }
    peta.on('click', function(e) {
        if (!mode) return;
        var p = [e.lngLat.lng, e.lngLat.lat];
        if (mode === 'digitasi') {
            // Klik titik yang sudah ada untuk menghapusnya
            var dekat = titik.findIndex(function(t) { var q = peta.project(t); return Math.abs(q.x - e.point.x) < 8 && Math.abs(q.y - e.point.y) < 8; });
            if (dekat !== -1) { titik.splice(dekat, 1); perbaruiGambar(); return; }
        }
        titik.push(p);
        perbaruiGambar();
    });
    $('#pm-ukur-satuan').addEventListener('change', perbaruiGambar);
    $('#pm-ukur-reset').addEventListener('click', function() { titik = []; perbaruiGambar(); });

    var nomorOverlay = 0;
    function tambahOverlay(nama, coords) {
        var o = { id: 'overlay-' + (++nomorOverlay), nama: nama, tampil: true,
            data: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [coords] } }] } };
        overlay.push(o);
        siap(function() { pasangOverlay(o); urutkanPeta(); });
        aturLayerMgmt(true);
        gambarDaftar();
        return o;
    }
    function hapusOverlay(id) {
        overlay = overlay.filter(function(o) { return o.id !== id; });
        [id + '-garis', id].forEach(function(x) { if (peta.getLayer(x)) peta.removeLayer(x); });
        if (peta.getSource(id)) peta.removeSource(id);
        gambarDaftar();
    }
    $('#pm-digitasi-simpan').addEventListener('click', function() {
        var nama = $('#pm-digitasi-nama').value.trim();
        if (!nama) { toast('Nama tidak boleh kosong.'); return; }
        tambahOverlay(nama, titik.concat([titik[0]]));
        tutupPanel('pm-aoi-digitasi');
        toast('Overlay "' + nama + '" ditambahkan ke Layer Management.');
    });
    var FORMAT_AOI = /\.(zip|shp|dbf|prj|geojson|json|gpkg)$/i;
    function unggahAoi(berkas) {
        var f = Array.prototype.slice.call(berkas || []).filter(function(x) { return FORMAT_AOI.test(x.name); })[0];
        if (!f) { toast('Format tidak didukung. Gunakan Shapefile (.zip), GeoJSON, atau GeoPackage.'); return; }
        // Berkas tidak dibaca: overlay contoh berbentuk persegi di tengah peta
        var c = peta.getCenter(), d = Math.max(0.02, 30 / Math.pow(2, peta.getZoom()));
        tambahOverlay(f.name.replace(/\.[^.]+$/, ''), [[c.lng - d, c.lat - d], [c.lng + d, c.lat - d], [c.lng + d, c.lat + d], [c.lng - d, c.lat + d], [c.lng - d, c.lat - d]]);
        tutupPanel('pm-aoi-upload');
        toast('Simulasi: isi berkas tidak dibaca, overlay contoh ditampilkan.');
    }
    $('#pm-aoi-file').addEventListener('change', function() {
        if (this.files && this.files.length) unggahAoi(this.files);
        this.value = '';
    });
    var zonaDrop = $('#pm-aoi-drop');
    ['dragenter', 'dragover'].forEach(function(n) {
        zonaDrop.addEventListener(n, function(e) { e.preventDefault(); zonaDrop.classList.add('is-seret'); });
    });
    ['dragleave', 'drop'].forEach(function(n) {
        zonaDrop.addEventListener(n, function(e) { e.preventDefault(); zonaDrop.classList.remove('is-seret'); });
    });
    zonaDrop.addEventListener('drop', function(e) { unggahAoi(e.dataTransfer && e.dataTransfer.files); });

    /* ----------------------------------------------------
       Tab kanan (Analysis Result & Geoprocessing Queue): hanya penanda
    ---------------------------------------------------- */
    ['pm-btn-hasil', 'pm-btn-antrean'].forEach(function(id) {
        $('#' + id).addEventListener('click', function() { toast(id === 'pm-btn-hasil' ? 'Analysis Result: belum ada hasil analisis.' : 'Geoprocessing Queue: belum ada antrean proses.'); });
    });
    $('#pm-profil').addEventListener('click', function() { toast('Akun SSO ATR/BPN yang sedang masuk.'); });

    /* ----------------------------------------------------
       Kontrol peta: zoom, lokasi saya, seluruh Indonesia, kompas, koordinat
    ---------------------------------------------------- */
    var kontrol = $$('#pm-kontrol button');
    var kotakZoom = $$('#pm-kontrol *').filter(function(el) { return !el.children.length && /^\d+(\.\d+)?$/.test(el.textContent.trim()); })[0];
    if (kontrol.length >= 4) {
        kontrol[0].title = 'Tampilkan seluruh Indonesia';
        kontrol[1].title = 'Lokasi saya';
        kontrol[kontrol.length - 2].title = 'Perkecil';
        kontrol[kontrol.length - 1].title = 'Perbesar';
        kontrol[0].addEventListener('click', function() { peta.fitBounds(BATAS_INDONESIA, { padding: 40, duration: 800 }); });
        kontrol[1].addEventListener('click', function() { peta.flyTo({ center: [106.822968, -6.19552], zoom: 13.5 }); toast('Simulasi: lokasi Anda (Jakarta).'); });
        kontrol[kontrol.length - 2].addEventListener('click', function() { peta.zoomOut(); });
        kontrol[kontrol.length - 1].addEventListener('click', function() { peta.zoomIn(); });
    }
    function perbaruiZoom() { if (kotakZoom) kotakZoom.textContent = peta.getZoom().toFixed(2).replace(/\.?0+$/, ''); }
    peta.on('zoom', perbaruiZoom);
    peta.on('load', perbaruiZoom);
    var kompas = $('#pm-kompas button');
    if (kompas) {
        kompas.title = 'Arahkan ke utara';
        kompas.addEventListener('click', function() { peta.resetNorthPitch(); });
    }
    peta.on('mousemove', function(e) {
        $('#pm-lat').textContent = 'Lat ' + e.lngLat.lat;
        $('#pm-lng').textContent = 'Long ' + e.lngLat.lng;
    });

    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape') return;
        tutupPop();
        if (!modalKatalog.hidden) tutupKatalog();
    });


    /* ----------------------------------------------------
       Katalog Data: disalin dari IGTPR-2025/docs/mockup/geoportal.html (39 IGT Dasar),
       tombol Tambahkan/Hapus pada Peta dihubungkan ke Layer Management.
    ---------------------------------------------------- */
    function pasangKatalog(tambahLayer, hapusLayer) {
    
      // 39 IGT Dasar Pertanahan dan Ruang (sumber: 39igt.png).
      // [no, nama, ditjen, basis, ikon, tahun]. Tahun = contoh.
      const PPTR = "Ditjen Pengendalian dan Penertiban Tanah dan Ruang", SPPR = "Ditjen Survei dan Pemetaan Pertanahan dan Ruang",
            PA = "Ditjen Penataan Agraria", PHPT = "Ditjen Penetapan Hak dan Pendaftaran Tanah", PSKP = "Ditjen Penanganan Sengketa dan Konflik Pertanahan",
            PTPP = "Ditjen Pengadaan Tanah dan Pengembangan Pertanahan", TR = "Ditjen Tata Ruang";
      const DATA = [
        [1, "Bidang Tanah", SPPR, "bidang", "petak", 2026], [2, "Penguasaan Tanah", SPPR, "bidang", "bendera", 2025], [3, "Pemilikan Tanah", SPPR, "bidang", "kunci", 2025],
        [4, "Penggunaan Tanah", SPPR, "bidang", "rumah", 2025], [5, "Pemanfaatan Tanah", SPPR, "bidang", "pohon", 2025],
        [6, "Sebaran Lokasi Pemberdayaan Tanah Masyarakat", PA, "bidang", "orang", 2024], [7, "Pertimbangan Teknis Pertanahan", PA, "bidang", "ceklis", 2025], [8, "Inventarisasi Tanah Kritis", PA, "bidang", "gunung", 2025],
        [9, "Tanah Terindikasi Terlantar", PPTR, "bidang", "peringatan", 2025], [10, "Indikasi Pelanggaran Pemanfaatan Ruang", PPTR, "bidang", "larangan", 2024],
        [11, "Hak Atas Tanah", PHPT, "bidang", "dokumen", 2026],
        [12, "Informasi Mengenai Sengketa, Konflik, dan Perkara Pertanahan", PSKP, "bidang", "palu", 2025],
        [13, "Potensi Subjek Konsolidasi Tanah", PTPP, "bidang", "grup", 2024], [14, "Nilai Bidang Tanah", PTPP, "bidang", "koin", 2026], [15, "Desain Konsolidasi Tanah", PTPP, "bidang", "desain", 2024], [16, "Hasil Penerapan Desain Konsolidasi Tanah", PTPP, "bidang", "desainCek", 2024],
        [17, "RTRW Nasional", TR, "kawasan", "globe", 2024], [18, "RTRW Provinsi", TR, "kawasan", "peta", 2024], [19, "RTRW Kabupaten", TR, "kawasan", "petaPin", 2025], [20, "RTRW Kota", TR, "kawasan", "kota", 2025],
        [21, "RDTR Kawasan Perbatasan Negara", TR, "kawasan", "perbatasan", 2026], [22, "RTR Pulau/Kepulauan", TR, "kawasan", "pulau", 2024], [23, "RTR Kawasan Strategis Nasional", TR, "kawasan", "bintang", 2024],
        [24, "RDTR Kabupaten/Kota", TR, "kawasan", "gedung", 2026], [25, "KKPR", TR, "kawasan", "stempel", 2025],
        [26, "Lahan Baku Sawah", PA, "kawasan", "padi", 2026], [27, "Kemampuan Tanah", PA, "kawasan", "lapisan", 2025, { privat: true }], [28, "Neraca Penatagunaan Tanah", PA, "kawasan", "timbangan", 2024],
        [29, "Persebaran Pulau-Pulau Kecil Terluar di Indonesia", PA, "kawasan", "pulauBendera", 2024], [30, "Sebaran Tanah Objek Reforma Agraria", PA, "kawasan", "tunas", 2024], [31, "Analisa Tanah Objek Reforma Agraria", PA, "kawasan", "analisa", 2024],
        [32, "Potensi Objek Redistribusi Tanah", PA, "kawasan", "redistribusi", 2024], [33, "Potensi WP3WT", PA, "kawasan", "ombak", 2024], [34, "Tanah Timbul", PA, "kawasan", "timbul", 2023],
        [35, "Unsur Dasar Pertanahan", SPPR, "kawasan", "lapis", 2025],
        [36, "Lahan Sawah Dilindungi", PPTR, "kawasan", "perisai", 2025], [37, "Kawasan Terindikasi Terlantar", PPTR, "kawasan", "pagar", 2025],
        [38, "Zona Nilai Tanah", PTPP, "kawasan", "harga", 2026], [39, "Sebaran Potensi Pengembangan Pertanahan", PTPP, "kawasan", "grafik", 2025],
      ];
      // Ikon garis 24x24 + warna aksen
      const IKON = {
        petak: ["M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z", "#B7791F"],
        bendera: ["M5 21V4M5 4h11l-2 4 2 4H5M2 21h8", "#D6336C"],
        kunci: ["M8 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM11 10h10M18 10v3M21 10v3", "#AE3EC9"],
        rumah: ["M3 11l9-7 9 7M5 9.5V21h14V9.5M10 21v-6h4v6", "#E67700"],
        pohon: ["M12 21v-6M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 21h8", "#2F9E44"],
        orang: ["M9 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 21v-2a6 6 0 0 1 12 0v2M16 3.5a3 3 0 0 1 0 5.5M18 21v-2a6 6 0 0 0-3-5.2", "#1098AD"],
        ceklis: ["M9 3h6v3H9zM6 5H5v16h14V5h-1M8.5 13l2.5 2.5 4.5-5", "#1971C2"],
        gunung: ["M2 20 9 8l4 6 3-4 6 10zM9 8l1.5 4M16 10l-1 3", "#A0522D"],
        peringatan: ["M12 3 2 21h20zM12 10v5M12 18v.5", "#495057"],
        larangan: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8", "#E03131"],
        dokumen: ["M6 2h9l4 4v16H6zM14 2v5h5M9 11h7M9 14h7M9 17h4", "#0C8599"],
        palu: ["M14 4l6 6M11 7l6 6M12.5 5.5l-6 6 4 4 6-6M8.5 13.5 3 19l2 2 5.5-5.5M14 21h7", "#C92A2A"],
        grup: ["M8 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 14v-1a4 4 0 0 1 8 0v1M13 14v-1a4 4 0 0 1 8 0v1M3 18h18M3 22h18", "#5F3DC4"],
        harga: ["M3 12V3h9l9 9-9 9zM7.5 7.5h.01M14 10l-4 4M10.5 10h.01M13.5 14h.01", "#E03131"],
        desain: ["M3 3h18v18H3zM3 9h18M9 9v12M15 15h6M15 9v12", "#7048E8"],
        desainCek: ["M3 3h18v18H3zM3 9h18M9 9v12M12 16l2 2 4-4", "#37B24D"],
        globe: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9M12 3C9.5 5.5 8.2 8.5 8.2 12s1.3 6.5 3.8 9", "#1864AB"],
        petaPin: ["M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v5M18 21s-3-2.6-3-5a3 3 0 0 1 6 0c0 2.4-3 5-3 5zM18 16v.01", "#E8590C"],
        kota: ["M2 21h20M4 21V10l4-3v14M8 21V5h6v16M14 21V9h6v12M10 8h2M10 11h2M10 14h2M16 12h2M16 15h2", "#3B5BDB"],
        pulauBendera: ["M2 19c2 0 2-1.5 4-1.5S8 19 10 19s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M6 16c1-2.5 3-4 6-4s5 1.5 6 4M12 12V3M12 3h6l-1.5 2L18 7h-6", "#C92A2A"],
        pagar: ["M4 21V7l2-3 2 3v14M16 21V7l2-3 2 3v14M8 10h8M8 16h8M12 12v2", "#868E96"],
        koin: ["M12 11c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 8v4c0 1.7 3.6 3 8 3s8-1.3 8-3V8M4 12v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4", "#F08C00"],
        peta: ["M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14", "#C2255C"],
        perbatasan: ["M3 21h18M12 21V5M12 5h7l-2 3 2 3h-7M2 15l3-2 3 2 3-2", "#495057"],
        pulau: ["M2 19c2 0 2-1.5 4-1.5S8 19 10 19s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M7 15c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5M12 10.5V5M12 5c-2 0-3.5 1-4 2.5M12 5c2 0 3.5 1 4 2.5", "#0B7285"],
        bintang: ["M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z", "#F08C00"],
        gedung: ["M3 21h18M5 21V8h5v13M14 21V4h5v17M7 11h1M7 14h1M7 17h1M16 7h1M16 10h1M16 13h1", "#1971C2"],
        stempel: ["M9 3h6l-1 7h-4zM5 14h14v3H5zM4 21h16M12 10v4", "#9C36B5"],
        padi: ["M12 21V9M12 9c-3 0-5-2-5-5 3 0 5 2 5 5zM12 13c3 0 5-2 5-5-3 0-5 2-5 5zM12 17c-3 0-5-2-5-5 3 0 5 2 5 5zM5 21h14", "#2B8A3E"],
        lapisan: ["M3 6h18M3 11c3 0 3 2 6 2s3-2 6-2 3 2 6 2M3 18h18M7 3v3M17 15v3", "#2F9E44"],
        timbangan: ["M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8", "#7048E8"],
        tunas: ["M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6zM6 21h12", "#862E9C"],
        analisa: ["M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15 15l6 6M7 12v-2M10 12V7M13 12V9", "#1864AB"],
        redistribusi: ["M3 3h7v7H3zM14 14h7v7h-7zM10 6.5h4a3 3 0 0 1 3 3V14M14 17.5h-4a3 3 0 0 1-3-3V10", "#9C36B5"],
        ombak: ["M2 8c2 0 2-1.5 4-1.5S8 8 10 8s2-1.5 4-1.5S16 8 18 8s2-1.5 4-1.5M2 13c2 0 2-1.5 4-1.5S8 13 10 13s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5", "#1C7ED6"],
        timbul: ["M2 19c2 0 2-1.5 4-1.5S8 19 10 19s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M5 15c1-4 4-7 7-7s6 3 7 7", "#D9480F"],
        lapis: ["M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 18l10 5 10-5", "#0B7285"],
        perisai: ["M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM12 17v-6M12 11c-2 0-3-1.5-3-3 2 0 3 1.5 3 3zM12 13c2 0 3-1.5 3-3-2 0-3 1.5-3 3z", "#37B24D"],
        grafik: ["M3 3v18h18M7 16l4-5 3 3 5-7", "#2B8A3E"],
      };
      // Kategori aplikasi: Ditjen Tata Ruang -> IGT Tata Ruang; lainnya -> IGT Pertanahan.
      const urutan = ["IGT Pertanahan", "IGT Tata Ruang", "IGT Derivatif", "IGT Lainnya"];
      const IGT = Object.fromEntries(urutan.map((k) => [k, []]));
      DATA.forEach(([no, nama, ditjen, basis, ikon, tahun, opsi = {}]) =>
        IGT[ditjen === TR ? "IGT Tata Ruang" : "IGT Pertanahan"].push({ no, nama, ditjen, basis, ikon, tahun, ...opsi, kategori: ditjen === TR ? "IGT Tata Ruang" : "IGT Pertanahan", warna: (IKON[ikon] || [0, "#6C7174"])[1], diPeta: false }));
    
      let kategori = urutan[0], cari = "", urut = "az", basis = "semua";
      const WARNA_BASIS = { bidang: "#E8890C", kawasan: "#2F9E44" };
      const modal = document.getElementById("mockKatalog");
      const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      const sorot = (t) => { if (!cari) return esc(t); const i = t.toLowerCase().indexOf(cari); return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + cari.length)) + "</mark>" + esc(t.slice(i + cari.length)); };
      const ikon = (k) => { const [d, w] = IKON[k] || ["M4 4h16v16H4z", "#6C7174"];
        return `<div class="mk-ikon" style="background:${w}1A;color:${w}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></div>`; };
    
      const grid = [...modal.querySelectorAll("button")].find((b) => b.textContent.trim() === "Tambahkan pada Peta").closest(".overflow-y-auto");
      const daftar = document.createElement("div"); daftar.className = "mk-daftar"; grid.replaceWith(daftar);
      const wadahUrut = modal.querySelector(".w-32.md\\:w-36");
      if (wadahUrut) {
        wadahUrut.innerHTML = '<select class="mk-urut"><option value="az">Urutkan (A–Z)</option><option value="no">Nomor IGT</option><option value="baru">Terbaru diperbarui</option></select>';
        wadahUrut.querySelector("select").onchange = (e) => { urut = e.target.value; gambar(); };
      }
      const inputCari = modal.querySelector('input[placeholder="Cari Data Layer"]');
      inputCari.placeholder = "Cari IGT atau Ditjen…";
      inputCari.addEventListener("input", () => { cari = inputCari.value.trim().toLowerCase(); gambar(); });
      const tombolKategori = () => [...modal.querySelectorAll("button")].filter((b) => urutan.includes(b.dataset.kat || b.textContent.trim()));
      tombolKategori().forEach((b) => { b.dataset.kat = b.textContent.trim(); b.addEventListener("click", () => { kategori = b.dataset.kat; cari = ""; inputCari.value = ""; gambar(); }); });
      const judul = [...modal.querySelectorAll("h2")].find((h) => urutan.includes(h.textContent.trim()));
    
      const baris = (i) => `<div class="mk-kartu ${i.diPeta ? "di-peta" : ""}" title="${esc(i.nama)}${i.basis === "bidang" ? " · tampil mulai zoom 14" : ""}">
          <div class="mk-kepala">${ikon(i.ikon)}<div class="mk-judul"><div class="mk-nama">${sorot(i.nama)}</div>${cari ? `<div class="mk-dir">${sorot(i.ditjen)}</div>` : ""}
            <div class="mk-chip"><span class="${i.basis}">${i.basis === "bidang" ? "Bidang" : "Kawasan"}</span></div></div></div>
          <button class="mk-tambah ${i.diPeta ? "hapus" : ""}" data-no="${i.no}">${i.diPeta ? "Hapus dari Peta" : "Tambahkan pada Peta"}</button></div>`;
      const urutkan = (l) => [...l].sort(urut === "baru" ? (a, b) => b.tahun - a.tahun || a.nama.localeCompare(b.nama) : urut === "no" ? (a, b) => a.no - b.no : (a, b) => a.nama.localeCompare(b.nama));
      // Dikelompokkan per Ditjen, urutan Ditjen mengikuti nomor IGT pertamanya
      const perDitjen = (l) => { l = l.filter((i) => basis === "semua" || i.basis === basis); if (!l.length) return '<div class="mk-kosong"><b>Tidak ada IGT dengan basis ini</b></div>'; const g = new Map(); [...l].sort((a, b) => a.no - b.no).forEach((i) => g.set(i.ditjen, [...(g.get(i.ditjen) || []), i])); return [...g].map(([d, isi]) => `<div class="mk-grup">${esc(d.replace("Ditjen ", "Ditjen "))} <span class="n">${isi.length}</span></div>` + urutkan(isi).map(baris).join("")).join(""); };
    
      const saring = (l) => { const n = (b) => l.filter((i) => b === "semua" || i.basis === b).length;
        return `<div class="mk-saring">${[["semua", "Semua"], ["bidang", "Basis bidang"], ["kawasan", "Basis kawasan"]].map(([k, t]) => `<button data-basis="${k}" class="${basis === k ? "aktif" : ""}">${k !== "semua" ? `<span class="mk-titik" style="background:${WARNA_BASIS[k]}"></span>` : ""}${t} · ${n(k)}</button>`).join("")}</div>`; };
      function gambar() {
        tombolKategori().forEach((b) => {
          const kat = b.dataset.kat, aktif = !cari && kat === kategori;
          b.innerHTML = `${esc(kat)}<span class="mk-jml">${IGT[kat].length}</span>`;
          b.className = b.getAttribute("role") === "tab"
            ? "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium " + (aktif ? "bg-[#AFD4DA] text-[#48809C] border-[#AFD4DA]" : "border-secondary-gray hover:bg-[#DFE0DF]")
            : "text-start text-xs font-medium p-2 hover:bg-[#DFE0DF] rounded-xs " + (aktif ? "bg-[#AFD4DA] text-[#48809C]" : "");
        });
        if (cari) {
          const hasil = urutan.flatMap((k) => IGT[k]).filter((i) => (i.nama + " " + i.ditjen).toLowerCase().includes(cari));
          if (judul) judul.textContent = `Hasil pencarian "${inputCari.value.trim()}" · ${hasil.length} IGT`;
          daftar.innerHTML = hasil.length ? saring(hasil) + perDitjen(hasil) : `<div class="mk-kosong"><b>Tidak ada IGT yang cocok</b>Coba kata kunci lain.</div>`;
        } else {
          if (judul) judul.textContent = kategori;
          daftar.innerHTML = IGT[kategori].length ? saring(IGT[kategori]) + perDitjen(IGT[kategori])
            : `<div class="mk-kosong"><b>Belum ada IGT terintegrasi di kategori ini</b>IGT akan muncul di sini setelah integrasinya disetujui.</div>`;
        }
        daftar.querySelectorAll("[data-basis]").forEach((t) => t.onclick = () => { basis = t.dataset.basis; gambar(); });
        daftar.querySelectorAll(".mk-tambah").forEach((t) => t.onclick = () => { const i = urutan.flatMap((k) => IGT[k]).find((x) => x.no === +t.dataset.no); if (i.diPeta) hapusLayer(i.no); else tambahLayer(i); });
      }
      gambar();
      return { IGT, urutan, gambar, IKON, esc };
    }

    /* ----------------------------------------------------
       Mulai
    ---------------------------------------------------- */
    katalog = pasangKatalog(tambahLayer, hapusLayer);
    // Penanda bagian katalog (dipakai tutorial)
    var isiKatalog = $('[id^="headlessui-dialog-panel"] .border.border-secondary-gray.rounded-xs.flex');
    if (isiKatalog && isiKatalog.children.length >= 3) {
        isiKatalog.children[1].id = 'pm-katalog-kategori';
        isiKatalog.children[2].children[0].id = 'pm-katalog-alat';
    }
    aturLayerMgmt(true);
    aturTab('pm-btn-legend', false);
    var awal = katalog.IGT['IGT Pertanahan'].filter(function(i) { return i.nama === 'Bidang Tanah'; })[0];
    if (awal) tambahLayer(awal);
    gambarLegenda();

    window.PetaIgt = {
        peta: peta,
        bukaKatalog: bukaKatalog,
        tutupKatalog: tutupKatalog,
        aturLegend: aturLegend,
        aturLayerMgmt: aturLayerMgmt,
        // Buka menu (⋮) layer pertama di Layer Management
        bukaMenuLayer: function() {
            var b = $('#pm-layer-daftar [data-no] [data-menu]');
            if (b) bukaMenuLayer(b, +b.closest('[data-no]').getAttribute('data-no'), null);
        },
        bukaPop: function(idTombol) { var b = $('#' + idTombol); if (b && POP_TOOLBAR[idTombol] && popAktif !== POP_TOOLBAR[idTombol]) bukaPop(POP_TOOLBAR[idTombol], b, 'atas'); },
        bukaFilter: function() { bukaPanel('pm-filter-panel'); aturTombolFilter(); },
        bukaTabel: function() { if (aktif[0]) bukaTabel(aktif[0].igt.no); },
        bukaMetadata: function() { if (aktif[0]) bukaMetadata(aktif[0].igt.no); },
        mulaiAlat: mulaiAlat,
        // Tambahkan layer contoh bila baru ada layer awal (untuk langkah yang membahas beberapa layer)
        pastikanLayer: function(nama) {
            if (aktif.length > 1) return;
            var igt = katalog.urutan.reduce(function(h, k) { return h.concat(katalog.IGT[k]); }, []).filter(function(i) { return i.nama === nama; })[0];
            if (igt) tambahLayer(igt);
        },
        // Titik contoh di sekitar tengah peta untuk alat gambar yang sedang aktif
        contohGambar: function() {
            if (!mode || titik.length) return;
            // Di kanan peta agar tidak tertutup kartu tutorial dan panel alat
            var w = peta.getCanvas().clientWidth, h = peta.getCanvas().clientHeight;
            titik = [[0.64, 0.26], [0.8, 0.22], [0.84, 0.46], [0.68, 0.52]].map(function(p) {
                var ll = peta.unproject([p[0] * w, p[1] * h]);
                return [ll.lng, ll.lat];
            });
            if (mode === 'panjang') titik = titik.slice(0, 3);
            perbaruiGambar();
        },
        tutupSemua: function() {
            tutupPop();
            tutupKatalog();
            ['pm-filter-panel', 'pm-tabel', 'pm-metadata', 'pm-ukur', 'pm-aoi-upload', 'pm-aoi-digitasi'].forEach(tutupPanel);
            $('#pm-saran').classList.remove('is-buka');
        }
    };
})();
