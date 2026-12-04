'use strict';

function vignetteSortRunique(sort, fiche) {
    const bouton = elementRunique('button', '', 'grimoire-vignette-sort');
    bouton.type = 'button';
    bouton.setAttribute('aria-haspopup', 'dialog');
    bouton.setAttribute('aria-controls', fiche.id);

    const cadre = elementRunique('span', '', 'grimoire-image-vignette');
    const image = elementRunique('img');
    image.src = sort.illustration;
    image.alt = '';
    image.width = image.height = 600;
    image.loading = 'lazy';
    cadre.append(image);
    bouton.append(cadre, elementRunique('span', sort.nom, 'grimoire-nom-sort'));
    bouton.addEventListener('click', () => fiche.ouvrir(sort));
    return bouton;
}

function cercleDeRecette(phase, nom) {
    const runesDePhase = phase.map(trouverRune);
    const { cercle, points } = tracerCercleRunique(runesDePhase.map(rune => rune.famille), nom);
    for (const [index, rune] of runesDePhase.entries()) {
        const emplacement = elementRunique('span', '', 'labo-emplacement grimoire-rune-fiche');
        emplacement.dataset.rempli = 'true';
        placerSurCercle(emplacement, points[index]);
        emplacement.append(symboleRunique(rune.famille, rune),
            elementRunique('span', rune.nom, 'labo-libelle-emplacement'));
        cercle.append(emplacement);
    }
    return cercle;
}

function combinaisonSortRunique(recette) {
    const fiche = elementRunique('div', '', 'grimoire-combinaison');
    const cercles = elementRunique('div', '', 'grimoire-cercles-fiche');
    for (const [index, phase] of recette.phases.entries()) {
        const plusieursPhases = recette.phases.length > 1;
        const nom = plusieursPhases ? 'Phase ' + (index + 1) : 'Cercle runique';
        const bloc = elementRunique('div', '', 'grimoire-phase-fiche');
        if (plusieursPhases) bloc.append(elementRunique('p', nom));
        bloc.append(cercleDeRecette(phase, nom));
        cercles.append(bloc);
    }
    fiche.append(cercles, elementRunique('p', texteRecette(recette), 'grimoire-formule-sort'));
    return fiche;
}

function installerFicheSortRunique(dialogue, lireRecettes) {
    const entete = elementRunique('div', '', 'grimoire-fiche-entete');
    const image = elementRunique('img');
    image.alt = '';
    image.width = image.height = 600;
    const titre = elementRunique('h2');
    titre.id = dialogue.getAttribute('aria-labelledby');
    titre.tabIndex = -1;
    const formulaire = elementRunique('form');
    formulaire.method = 'dialog';
    const fermer = elementRunique('button', '×', 'grimoire-fermer-fiche');
    fermer.type = 'submit';
    fermer.setAttribute('aria-label', 'Fermer la fiche');
    formulaire.append(fermer);
    entete.append(image, titre, formulaire);

    const contenu = elementRunique('div', '', 'grimoire-fiche-contenu');
    const recettes = elementRunique('div');
    const titreRecettes = elementRunique('h3');
    const combinaisons = elementRunique('div');
    recettes.append(titreRecettes, combinaisons);
    const secret = elementRunique('div', '', 'grimoire-secret-sort');
    const science = elementRunique('p');
    secret.append(elementRunique('h3', 'Le secret scientifique d’Egéor'), science);
    contenu.append(recettes, secret);
    dialogue.append(entete, contenu);

    let sortAffiche;

    function afficherCombinaisons(connues) {
        titreRecettes.textContent = connues.length > 1 ? 'Combinaisons découvertes' : 'Combinaison runique';
        combinaisons.replaceChildren(...connues.map(combinaisonSortRunique));
    }

    function ouvrir(sort) {
        const connues = lireRecettes(sort);
        if (!connues?.length || dialogue.open) return;
        sortAffiche = sort;
        titre.textContent = sort.nom;
        image.src = sort.illustration;
        science.textContent = sort.science;
        afficherCombinaisons(connues);
        dialogue.showModal();
        dialogue.scrollTop = 0;
        titre.focus({ preventScroll: true });
    }

    function actualiser() {
        if (!dialogue.open) return;
        const connues = lireRecettes(sortAffiche);
        if (connues?.length) afficherCombinaisons(connues);
        else dialogue.close();
    }

    return { id: dialogue.id, ouvrir, actualiser };
}
