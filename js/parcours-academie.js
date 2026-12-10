'use strict';

const spectacleEldro = new URLSearchParams(location.search).get('spectacle') === 'eldro';
const clesEpreuveApprentis = {
    solo: 'academie-egeor.epreuve.v1',
    eldro: 'academie-egeor.epreuve.eldro.v1'
};

function lireProgressionApprenti(cle) {
    try {
        const sauvegarde = JSON.parse(localStorage.getItem(cle));
        return sauvegarde?.reponses && Array.isArray(sauvegarde.chapitresOuverts) ? sauvegarde : null;
    } catch {
        return null;
    }
}

function lienParcoursAcademie(chemin) {
    if (!spectacleEldro) return chemin;

    const url = new URL(chemin, document.baseURI);
    url.searchParams.set('spectacle', 'eldro');
    return url.href;
}

if (spectacleEldro) {
    const pages = ['academie-egeor', 'epreuve-des-apprentis', 'laboratoire-runique', 'mystere-egeor',
        'grimoire-egeor', 'hibou-egeor'];
    const selecteur = pages.map(page => 'main a[href^="' + page + '.html"]').join(', ');
    for (const lien of document.querySelectorAll(selecteur)) {
        lien.href = lienParcoursAcademie(lien.getAttribute('href'));
    }
}
