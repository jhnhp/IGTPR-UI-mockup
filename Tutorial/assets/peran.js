/**
 * Tutorial Geoportal IGT-PR - Terapkan role tutorial pada salinan halaman mockup.
 *
 * Dimuat tepat setelah assets/js/core/layout.js (dan skenario.js), sebelum JS halaman,
 * sehingga JS halaman langsung membaca currentActiveRole milik tutorial.
 * Role dibaca dari URL (?tur=operator) dan TIDAK disimpan ke localStorage, agar role
 * pilihan di mockup utama tidak ikut berubah.
 */
(function() {
    var m = /[?&]tur=([^&#]+)/.exec(location.search);
    var kunci = m ? decodeURIComponent(m[1]) : '';
    var tur = window.TUTORIAL_TUR && TUTORIAL_TUR[kunci];
    document.body.classList.add('tut-mode');
    if (!tur) return;

    var peran = tur.peran;
    currentActiveRole = peran;
    $('.igt-role-opsi').removeClass('is-active').filter('[data-role="' + peran + '"]').addClass('is-active');
    renderSidebarNav(peran);
    // Di tutorial, menu Peta IGT membuka mockup Layanan Peta (aplikasi asli: tab baru)
    $('a.igt-nav__item').filter(function() { return $(this).attr('href') === URL_PETA_IGT; })
        .attr('href', 'peta-igt.html').removeAttr('target rel').find('.igt-nav__luar').remove();
    updateSidebarProfile(peran);
    updateRoleAlertBanner(peran);
    // Selesaikan animasi banner agar posisi sorotan langkah pertama tidak bergeser
    $('#igt-role-alert-bar').stop(true, true).show();

    var admin = ['sppr', 'kanwil-diy', 'kantah-gunungkidul'].indexOf(peran) !== -1;
    document.body.classList.add('tut-peran-' + peran, admin ? 'tut-admin' : 'tut-bukan-admin');
})();
