'use strict';

const { familles, runes } = grammaireRunique;
const sorts = sortsNiveauUn;
const initiation = {
    nom: 'Les quatre éléments',
    consigne: 'Clique au milieu du cercle pour choisir une rune, puis observe ce que son élément fait tout seul. Essaie le feu, la terre, l’eau et l’air dans l’ordre de ton choix avant de composer ton premier sort.',
    phases: [['element']],
    animation: 'initiation',
    dureeAnimation: 1500
};
const observationsInitiation = new Map([
    ['feu', 'Une petite flamme danse au bout de ma baguette.'],
    ['terre', 'Un rocher apparaît et tombe de tout son poids.'],
    ['eau', 'L’eau jaillit de ma baguette et retombe vers le sol.'],
    ['air', 'On devine l’air à ses petites volutes. Il s’agite un instant, puis se mêle à l’air de la salle.']
]);
const listeDefisRuniques = document.querySelector('#labo-defis');
const titreDefiRunique = document.querySelector('#titre-defi');
const consigneDefiRunique = document.querySelector('#consigne-defi');
const vignetteDefiRunique = document.querySelector('#labo-vignette');
const listeEssaisInitiation = document.querySelector('#labo-essais-initiation');
const boutonSuiteInitiation = document.querySelector('#labo-suite-initiation');
const dialogueFinInitiation = document.querySelector('#labo-fin-initiation');
const formulaireRunique = document.querySelector('#labo-composition');
const boutonCompositionSecondaire = document.querySelector('#labo-choisir-composition');
const cerclesRuniques = document.querySelector('#labo-cercles');
const dialogueRune = document.querySelector('#labo-choix-rune');
const titreChoixRune = document.querySelector('#titre-choix-rune');
const optionsRuniques = document.querySelector('#labo-options-runes');
const boutonRetirerRune = document.querySelector('#labo-retirer-rune');
const boutonInvoquer = document.querySelector('#labo-invoquer');
const sceneRunique = document.querySelector('#labo-scene');
const resultatRunique = document.querySelector('#labo-resultat');
const lienSuccesRunique = document.querySelector('#labo-succes');
const grimoireRunique = document.querySelector('#labo-decouvertes');
const bibliothequeRunique = document.querySelector('#labo-bibliotheque');
const boutonReinitialiser = document.querySelector('#labo-reinitialiser');
const dialogueReinitialisation = document.querySelector('#labo-dialogue-reinitialisation');
const erreurReinitialisation = document.querySelector('#labo-erreur-reinitialisation');
const dialogueDecouverte = document.querySelector('#labo-decouverte');
const titreDecouverte = document.querySelector('#titre-decouverte');
const imageDecouverte = document.querySelector('#labo-image-decouverte');
const recetteDecouverte = document.querySelector('#labo-recette-decouverte');
const scienceDecouverte = document.querySelector('#labo-science-decouverte');
const runesDebloquees = document.querySelector('#labo-runes-debloquees');
const boutonSuiteDefi = document.querySelector('#labo-suite-defi');
const dialogueFinParcours = document.querySelector('#labo-fin-parcours');
const animationReduite = window.matchMedia('(prefers-reduced-motion: reduce)');
const elementsAvecIllustrationEchec = new Set(['air', 'eau', 'terre', 'glace']);
let defiRunique;
let compositionSecondaire = false;
let phasesRuniques = [];
let invocationEnCours = false;
let emplacementOuvert = null;
let decouvertesRuniques = lireDecouvertesRuniques();
const ficheSortCatalogue = installerFicheSortRunique(document.querySelector('#labo-fiche-sort'), recettesConnues);

function recettesConnues(sort, registre = decouvertesRuniques) {
    return recettesRuniquesEnregistrees(sort, registre);
}

function prochainDefiADecouvrir() {
    return sorts.find(sort => !recettesConnues(sort).length);
}

function essaisInitiation(registre = decouvertesRuniques) {
    return Array.isArray(registre.initiationElementaire) ? registre.initiationElementaire : [];
}

function initiationTerminee() {
    const essais = essaisInitiation();
    return [...observationsInitiation.keys()].every(id => essais.includes(id));
}

function premierDefiRunique() {
    if (!initiationTerminee() && !recettesConnues(sorts[0]).length) return initiation;
    return prochainDefiADecouvrir() ?? sorts.at(-1);
}

function defiAccessible(sort) {
    if (sort === initiation) return true;
    if (sort === sorts[0] && !initiationTerminee() && !recettesConnues(sort).length) return false;
    return recettesConnues(sort).length > 0 || sort === prochainDefiADecouvrir();
}

function runeDisponible(rune) {
    if (!rune.debloqueePar) return true;
    const sort = sorts.find(candidat => candidat.id === rune.debloqueePar);
    return Boolean(sort && recettesConnues(sort).length);
}

function noterDecouverte(sort, recette) {
    // Relire le grimoire pour garder aussi les découvertes faites dans un autre onglet.
    const autresDecouvertes = lireDecouvertesRuniques();
    const avant = recettesConnues(sort).length + recettesConnues(sort, autresDecouvertes).length;
    const registre = { ...autresDecouvertes };
    const essais = [...new Set([...essaisInitiation(), ...essaisInitiation(autresDecouvertes)])];
    if (essais.length) registre.initiationElementaire = essais;
    for (const candidat of sorts) {
        const ids = [
            ...recettesConnues(candidat, autresDecouvertes),
            ...recettesConnues(candidat)
        ].map(connue => connue.id);
        if (candidat === sort) ids.push(recette.id);
        if (ids.length) registre[candidat.id] = [...new Set(ids)];
    }
    return { enregistre: enregistrerProgressionRunique(registre), nouveauSort: avant === 0 };
}

function enregistrerProgressionRunique(registre) {
    decouvertesRuniques = registre;
    try {
        localStorage.setItem(cleGrimoireRunique, JSON.stringify(registre));
        return true;
    } catch {
        return false;
    }
}

function noterEssaiInitiation(id) {
    const progression = lireDecouvertesRuniques();
    return enregistrerProgressionRunique({
        ...decouvertesRuniques,
        ...progression,
        initiationElementaire: [...new Set([...essaisInitiation(), ...essaisInitiation(progression), id])]
    });
}

function afficherInitiation() {
    const visible = defiRunique === initiation;
    listeEssaisInitiation.hidden = !visible;
    boutonSuiteInitiation.hidden = !visible || !initiationTerminee() || invocationEnCours;
    if (!visible) return;

    const essais = essaisInitiation();
    listeEssaisInitiation.replaceChildren(...Array.from(observationsInitiation.keys(), id => {
        const rune = trouverRune(id);
        const essaye = essais.includes(id);
        const entree = elementRunique('li', '', 'labo-essai-initiation');
        const etat = elementRunique('span', essaye ? '✓' : '○', 'labo-etat-essai');
        etat.setAttribute('role', 'img');
        etat.setAttribute('aria-label', essaye ? 'Essayé' : 'À essayer');
        entree.dataset.essaye = String(essaye);
        entree.append(symboleRunique('element', rune), elementRunique('span', rune.nom), etat);
        return entree;
    }));
}

function trouverRecette(sort, phases) {
    return sort.recettes.find(recette => {
        if (recette.phases.length !== phases.length) return false;
        return recette.phases.every((attendue, indice) => {
            const saisie = phases[indice];
            // Comparer l’ensemble des runes de chaque phase, sans déplacer les phases.
            if (saisie.length !== attendue.length) return false;
            const idsAttendus = [...attendue].sort();
            return [...saisie].sort().every((id, i) => id === idsAttendus[i]);
        });
    });
}

function construireCercle(famillesPhase, nom) {
    const { cercle, points } = tracerCercleRunique(famillesPhase, nom);
    const emplacements = famillesPhase.map((famille, indice) => {
        const bouton = elementRunique('button', '', 'labo-emplacement');
        bouton.type = 'button';
        bouton.setAttribute('aria-haspopup', 'dialog');
        bouton.setAttribute('aria-controls', dialogueRune.id);
        placerSurCercle(bouton, points[indice]);
        const selection = symboleRunique(famille);
        const libelle = elementRunique('span', '', 'labo-libelle-emplacement');
        bouton.append(selection, libelle);
        cercle.append(bouton);
        const homonymes = famillesPhase.filter(candidate => candidate === famille).length > 1;
        const rang = famillesPhase.slice(0, indice + 1).filter(candidate => candidate === famille).length;
        const nomEmplacement = familles[famille].nom + (homonymes ? ' ' + rang : '');
        const emplacement = { famille, nom: nomEmplacement, bouton, selection, libelle, rune: null };
        bouton.addEventListener('click', () => ouvrirChoixRune(emplacement));
        actualiserEmplacement(emplacement);
        return emplacement;
    });

    return { cercle, emplacements };
}

function afficherParcoursRunique() {
    const boutons = [initiation, ...sorts].filter(defiAccessible).map(sort => {
        const bouton = elementRunique('button', '', 'labo-defi-lien');
        bouton.type = 'button';
        bouton.disabled = invocationEnCours;
        bouton.setAttribute('aria-pressed', String(sort === defiRunique));
        bouton.append(elementRunique('strong', sort.nom));
        bouton.addEventListener('click', () => ouvrirDefiRunique(sort, true));
        return bouton;
    });
    listeDefisRuniques.replaceChildren(...boutons);
}

function afficherIllustrationRunique(image, sort) {
    image.src = sort.illustration;
    image.alt = sort.texteIllustration;
    image.classList.toggle('labo-image-parchemin-integre', sort.parcheminIntegre === true);
}

function ouvrirDefiRunique(sort, focus = false) {
    if (invocationEnCours || !defiAccessible(sort) || sort === defiRunique) return;
    defiRunique = sort;
    compositionSecondaire = false;
    titreDefiRunique.textContent = sort.nom;
    vignetteDefiRunique.parentElement.hidden = sort === initiation;
    if (sort !== initiation) afficherIllustrationRunique(vignetteDefiRunique, sort);
    boutonInvoquer.textContent = sort === initiation ? 'Essayer cet élément' : 'Invoquer le sort';
    preparerCompositionRunique();
    afficherParcoursRunique();
    if (focus) {
        titreDefiRunique.tabIndex = -1;
        titreDefiRunique.focus({ preventScroll: true });
        document.querySelector('#atelier').scrollIntoView({ block: 'start' });
    }
}

function preparerCompositionRunique() {
    const sort = defiRunique;
    const composition = compositionSecondaire ? sort.compositionSecondaire : sort;
    consigneDefiRunique.textContent = composition.consigne;
    definirEtatScene('pret');
    lienSuccesRunique.hidden = true;
    reactionRunique(sort === initiation
        ? 'Place l’élément de ton choix au centre du cercle. Je m’occupe de la baguette !'
        : 'Place tes runes dans le cercle. Je m’occupe de la baguette !');

    cerclesRuniques.replaceChildren();
    phasesRuniques = composition.phases.map((famillesPhase, indice) => {
        const plusieursPhases = composition.phases.length > 1;
        const nom = plusieursPhases ? 'Phase ' + (indice + 1) : 'Cercle runique';
        const { cercle, emplacements } = construireCercle(famillesPhase, nom);
        const phase = elementRunique('div', '', 'labo-phase');
        if (plusieursPhases) phase.append(elementRunique('p', nom, 'labo-phase-nom'));
        phase.append(cercle);
        cerclesRuniques.append(phase);
        return emplacements;
    });
    actualiserComposition();
}

boutonCompositionSecondaire.addEventListener('click', () => {
    compositionSecondaire = !compositionSecondaire;
    preparerCompositionRunique();
});

function afficherFinInitiation() {
    const cartes = dialogueFinInitiation.querySelector('.labo-cartes-initiation');
    const elements = runes.filter(rune => observationsInitiation.has(rune.id));
    cartes.replaceChildren(...elements.map(rune => creerCarteRune(rune, 'li')));
    dialogueFinInitiation.showModal();
    cartes.parentElement.scrollTop = 0;
    document.querySelector('#titre-fin-initiation').focus({ preventScroll: true });
}

boutonSuiteInitiation.addEventListener('click', afficherFinInitiation);
document.querySelector('#labo-fermer-initiation').addEventListener('click', () => dialogueFinInitiation.close());
document.querySelector('#labo-creer-premier-sort').addEventListener('click', () => {
    dialogueFinInitiation.close();
    ouvrirDefiRunique(sorts[0], true);
});

function actualiserEmplacement({ nom, rune, bouton, selection, libelle }) {
    dessinerGlyphe(selection, rune);
    libelle.textContent = rune?.nom ?? nom;
    bouton.dataset.rempli = String(Boolean(rune));
    bouton.setAttribute('aria-label', nom + ' : ' + (rune?.nom ?? 'choisir une rune'));
}

function creerCarteRune(rune, balise) {
    const carte = elementRunique(balise, '', 'labo-carte-rune');
    const definition = rune.secondaire ? 'Élément secondaire · ' + rune.definition : rune.definition;
    carte.append(symboleRunique(rune.famille, rune), elementRunique('strong', rune.nom),
        elementRunique('span', definition, 'labo-definition-rune'));
    return carte;
}

function ouvrirChoixRune(emplacement) {
    if (invocationEnCours) return;
    emplacementOuvert = emplacement;
    const famille = emplacement.famille;
    titreChoixRune.textContent = 'Choisir une rune · ' + emplacement.nom;
    const choix = runes.filter(rune => rune.famille === famille && runeDisponible(rune) &&
        (defiRunique !== initiation || observationsInitiation.has(rune.id))).map(rune => {
        const option = creerCarteRune(rune, 'button');
        option.type = 'button';
        option.setAttribute('aria-pressed', String(emplacement.rune === rune));
        option.addEventListener('click', () => choisirRune(rune));
        return option;
    });
    optionsRuniques.replaceChildren(...choix);
    boutonRetirerRune.hidden = !emplacement.rune;
    dialogueRune.showModal();
    (optionsRuniques.querySelector('[aria-pressed="true"]') ?? choix[0]).focus();
}

function choisirRune(rune) {
    emplacementOuvert.rune = rune;
    actualiserEmplacement(emplacementOuvert);
    definirEtatScene('pret');
    lienSuccesRunique.hidden = true;
    actualiserComposition();
    if (defiRunique === initiation) {
        reactionRunique(rune ? 'La rune est en place. Voyons ce que fait cet élément !' : 'Choisis un élément à essayer.');
    } else {
        reactionRunique(boutonInvoquer.disabled
            ? 'Place tes runes dans le cercle. Je m’occupe de la baguette !'
            : 'Les runes sont en place. Prêt à lancer le sort ?');
    }
    dialogueRune.close();
}

document.querySelector('#labo-fermer-choix').addEventListener('click', () => dialogueRune.close());
boutonRetirerRune.addEventListener('click', () => choisirRune(null));
dialogueRune.addEventListener('close', () => {
    if (dialogueRune.open) return;
    emplacementOuvert?.bouton.focus({ preventScroll: true });
    emplacementOuvert = null;
});

function actualiserComposition() {
    const secondaire = defiRunique.compositionSecondaire;
    boutonCompositionSecondaire.hidden = !secondaire || !runeDisponible(trouverRune(secondaire.element));
    boutonCompositionSecondaire.disabled = invocationEnCours;
    boutonCompositionSecondaire.textContent = compositionSecondaire ? 'Composer en trois runes' : 'Composer en deux runes';
    boutonReinitialiser.disabled = invocationEnCours;
    boutonInvoquer.disabled = invocationEnCours || !phasesRuniques.every(phase =>
        phase.every(emplacement => emplacement.rune && runeDisponible(emplacement.rune)));
    afficherInitiation();
}

function definirEtatScene(etat) {
    sceneRunique.removeAttribute('data-egeor-assis');
    sceneRunique.removeAttribute('data-egeor-frissonne');
    sceneRunique.dataset.etat = etat;
}

function reactionRunique(texte) {
    resultatRunique.textContent = 'Egéor · ' + texte;
}

function afficherGrimoireRunique(sortJoue) {
    const etatRubriques = new Map(Array.from(grimoireRunique.querySelectorAll('details[data-element]'),
        rubrique => [rubrique.dataset.element, rubrique.open]));
    const groupes = new Map(runes.filter(rune => rune.famille === 'element').map(rune => [rune.id, []]));
    groupes.set('mixte', []);
    groupes.set('autres', []);
    for (const sort of sorts) {
        if (recettesConnues(sort).length) groupes.get(rubriqueDuSort(sort)).push(sort);
    }

    const rubriques = [];
    for (const [id, groupe] of groupes) {
        if (!groupe.length) continue;
        const element = trouverRune(id);
        const mixte = id === 'mixte';
        const rubrique = elementRunique('details', '', 'labo-famille-grimoire');
        rubrique.dataset.element = id;
        const entete = elementRunique('summary');
        const titre = elementRunique('span', '', 'labo-titre-element');
        if (element) titre.append(symboleRunique('element', element));
        if (mixte) titre.append(symboleRunique('element', { symbole: '◐' }));
        titre.append(elementRunique('span', element?.nom ?? (mixte ? 'Mixte' : 'Autres sorts')));
        entete.append(titre);

        const pages = elementRunique('ul', '', 'labo-pages-element');
        for (const sort of groupe) {
            const entree = elementRunique('li');
            entree.append(vignetteSortRunique(sort, ficheSortCatalogue));
            pages.append(entree);
        }
        const compteur = elementRunique('span', String(groupe.length), 'labo-compte-element');
        compteur.setAttribute('aria-label', groupe.length + (groupe.length === 1 ? ' sort découvert' : ' sorts découverts'));
        titre.append(compteur);
        rubrique.append(entete, pages);
        rubrique.open = groupe.includes(sortJoue) || etatRubriques.get(id) !== false;
        rubriques.push(rubrique);
    }
    if (!rubriques.length) rubriques.push(elementRunique('p', 'Ton premier sort apparaîtra ici après l’invocation.'));
    grimoireRunique.replaceChildren(...rubriques);
    ficheSortCatalogue.actualiser();
}

function afficherFicheDecouverte(sort, recette) {
    titreDecouverte.textContent = 'Bravo ! Tu as invoqué « ' + sort.nom + ' »';
    afficherIllustrationRunique(imageDecouverte, sort);
    recetteDecouverte.textContent = texteRecette(recette);
    scienceDecouverte.textContent = sort.science;
    const decouvertes = runes.filter(rune => rune.debloqueePar === sort.id);
    runesDebloquees.replaceChildren(...decouvertes.map(rune => {
        const annonce = elementRunique('div', '', 'labo-rune-debloquee');
        const texte = elementRunique('div');
        texte.append(elementRunique('h3', 'Nouvel élément secondaire · ' + rune.nom, 'labo-titre-rubrique'),
            elementRunique('p', rune.decouverte));
        annonce.append(symboleRunique(rune.famille, rune), texte);
        return annonce;
    }));
    const prochain = prochainDefiADecouvrir();
    boutonSuiteDefi.textContent = prochain ? 'Sort suivant' : 'Continuer';
    boutonSuiteDefi.onclick = () => {
        dialogueDecouverte.close();
        if (prochain) ouvrirDefiRunique(prochain, true);
    };
    if (!prochain) dialogueDecouverte.addEventListener('close', afficherFinParcours, { once: true });
    dialogueDecouverte.showModal();
    dialogueDecouverte.querySelector('.labo-fiche-decouverte').scrollTop = 0;
    titreDecouverte.focus({ preventScroll: true });
}

function afficherFinParcours() {
    const registre = lireDecouvertesRuniques();
    const diplomeEnregistre = sorts.every(sort => recettesConnues(sort, registre).length > 0);
    document.querySelector('#labo-voir-diplome').hidden = !diplomeEnregistre;
    document.querySelector('#labo-diplome-non-enregistre').hidden = diplomeEnregistre;
    dialogueFinParcours.showModal();
    document.querySelector('#titre-fin-parcours').focus({ preventScroll: true });
}

document.querySelector('#labo-fermer-decouverte').addEventListener('click', () => dialogueDecouverte.close());
document.querySelector('#labo-ouvrir-grimoire').addEventListener('click', () => dialogueDecouverte.close());

boutonReinitialiser.addEventListener('click', () => {
    erreurReinitialisation.hidden = true;
    dialogueReinitialisation.showModal();
});

dialogueReinitialisation.addEventListener('submit', evenement => {
    if (evenement.submitter?.value !== 'reinitialiser') return;
    evenement.preventDefault();

    try {
        localStorage.removeItem(cleGrimoireRunique);
    } catch {
        erreurReinitialisation.hidden = false;
        return;
    }

    dialogueReinitialisation.close();
    decouvertesRuniques = {};
    defiRunique = null;
    afficherGrimoireRunique();
    afficherBibliothequeRunique();
    ouvrirDefiRunique(initiation, true);
    reactionRunique('Choisis un élément pour recommencer ton apprentissage.');
});

function afficherBibliothequeRunique() {
    const rubriquesOuvertes = new Set(Array.from(bibliothequeRunique.querySelectorAll('details[open] > summary'),
        resume => resume.textContent));
    const rubriques = [];
    for (const [famille, { pluriel }] of Object.entries(familles)) {
        const disponibles = runes.filter(rune => rune.famille === famille && runeDisponible(rune));
        rubriques.push([pluriel, disponibles.filter(rune => !rune.secondaire)]);
        const secondaires = disponibles.filter(rune => rune.secondaire);
        if (secondaires.length) rubriques.push(['Éléments secondaires', secondaires]);
    }
    bibliothequeRunique.replaceChildren(...rubriques.map(([titre, disponibles]) => {
        const rubrique = elementRunique('details', '', 'labo-famille-grimoire');
        rubrique.open = rubriquesOuvertes.has(titre);
        rubrique.append(elementRunique('summary', titre));
        const liste = elementRunique('ul', '', 'labo-liste-runes');
        for (const rune of disponibles) {
            const entree = elementRunique('li');
            const texte = elementRunique('div');
            texte.append(elementRunique('strong', rune.nom), elementRunique('span', rune.definition, 'labo-definition-rune'));
            entree.append(symboleRunique(rune.famille, rune), texte);
            liste.append(entree);
        }
        rubrique.append(liste);
        return rubrique;
    }));
}

function attendreAnimationRunique(duree) {
    return new Promise(resolve => setTimeout(resolve, animationReduite.matches ? 0 : duree));
}

function chargerIllustrationEgeor(element) {
    const fichier = new URL('Images/labo-egeor-echec-' + element + '.webp', document.baseURI).href;
    sceneRunique.style.setProperty('--illustration-reaction', 'url("' + fichier + '")');
    const illustration = new Image();
    illustration.src = fichier;
}

function preparerEchecRunique(elements) {
    const candidats = [...new Set(elements)];
    const index = candidats.length > 1 ? Math.floor(Math.random() * candidats.length) : 0;
    const element = candidats[index] ?? '';
    if (elementsAvecIllustrationEchec.has(element)) {
        chargerIllustrationEgeor(element);
    }
    return element;
}

formulaireRunique.addEventListener('submit', async evenement => {
    evenement.preventDefault();
    if (boutonInvoquer.disabled) return;
    const sort = defiRunique;
    const exerciceInitiation = sort === initiation;
    const emplacements = phasesRuniques.flat();
    const runesChoisies = emplacements.map(emplacement => emplacement.rune);
    const resultat = phasesRuniques.map(phase => phase.map(emplacement => emplacement.rune.id));
    const recette = exerciceInitiation ? null : trouverRecette(sort, resultat);

    invocationEnCours = true;
    for (const { bouton } of emplacements) bouton.disabled = true;
    actualiserComposition();
    afficherParcoursRunique();

    const elements = runesChoisies.filter(rune => rune.famille === 'element').map(rune => rune.id);
    const elementEchec = recette || exerciceInitiation ? null : preparerEchecRunique(elements);
    const delaiPoseTerre = elementEchec === 'terre' && !animationReduite.matches ? 150 : 0;
    const delaiFrisson = recette ? (sort.frissonApres ?? 0) : 0;
    if (delaiFrisson) chargerIllustrationEgeor('glace');
    const forme = runesChoisies.find(rune => rune.famille === 'forme')?.id;
    sceneRunique.dataset.element = elements[0] ?? '';
    sceneRunique.dataset.forme = forme ?? '';
    sceneRunique.dataset.animation = sort.animation;
    lienSuccesRunique.hidden = true;
    definirEtatScene('incantation');
    reactionRunique('Concentrons-nous… Les runes s’éveillent !');
    sceneRunique.scrollIntoView({ block: 'nearest' });
    await attendreAnimationRunique(680);

    let finInitiation = false;
    let nouveauSort = false;
    if (exerciceInitiation) {
        definirEtatScene('reussi');
        const element = elements[0];
        const initiationDejaTerminee = initiationTerminee();
        const enregistre = noterEssaiInitiation(element);
        const terminee = initiationTerminee();
        finInitiation = terminee && !initiationDejaTerminee;
        afficherInitiation();
        reactionRunique(observationsInitiation.get(element) + (terminee
            ? ' Tu as essayé les quatre éléments. À toi de créer la Boule de feu !'
            : ' Éléments essayés : ' + essaisInitiation().length + ' sur ' + observationsInitiation.size + '.') +
            (enregistre ? '' : ' Ta progression est gardée tant que cette page reste ouverte.'));
    } else if (recette) {
        definirEtatScene('reussi');
        const decouverte = noterDecouverte(sort, recette);
        nouveauSort = decouverte.nouveauSort;
        afficherGrimoireRunique(sort);
        if (runes.some(rune => rune.debloqueePar === sort.id)) afficherBibliothequeRunique();
        if (delaiFrisson) {
            reactionRunique('La neige envahit le laboratoire !');
            await attendreAnimationRunique(delaiFrisson);
            sceneRunique.setAttribute('data-egeor-frissonne', '');
        }
        reactionRunique(sort.reussite + (decouverte.enregistre ? '' : ' Ton grimoire gardera cette recette tant que la page reste ouverte.'));
        lienSuccesRunique.hidden = false;
    } else {
        sceneRunique.dataset.element = elementEchec;
        definirEtatScene('echec');
        const cleElements = [...elements].sort().join('+');
        const rates = sort.rates?.[cleElements];
        const precision = runesChoisies.filter(rune => rune.famille !== 'element')
            .map(rune => rates?.[rune.id]).find(Boolean);
        reactionRunique(precision ?? rates?.defaut ?? sort.rates?.defaut ??
            'Ce mélange ne donne pas le sort attendu. Essaie une autre combinaison !');
        if (elementEchec === 'terre') {
            if (delaiPoseTerre) await attendreAnimationRunique(delaiPoseTerre);
            sceneRunique.setAttribute('data-egeor-assis', '');
        }
    }

    const dureeReussite = exerciceInitiation ? initiation.dureeAnimation : (sort.dureeDecouverte ?? 900);
    const dureeEffet = recette || exerciceInitiation ? dureeReussite - delaiFrisson : 900 - delaiPoseTerre;
    await attendreAnimationRunique(dureeEffet);
    invocationEnCours = false;
    for (const { bouton } of emplacements) bouton.disabled = false;
    actualiserComposition();
    afficherParcoursRunique();
    if (document.activeElement === document.body) boutonInvoquer.focus({ preventScroll: true });
    if (finInitiation) afficherFinInitiation();
    if (nouveauSort) afficherFicheDecouverte(sort, recette);
});

window.addEventListener('storage', evenement => {
    if (evenement.key !== cleGrimoireRunique) return;
    if (evenement.newValue === null) {
        // Annuler aussi une éventuelle invocation en cours dans cet onglet.
        window.location.reload();
        return;
    }
    decouvertesRuniques = lireDecouvertesRuniques();
    afficherGrimoireRunique();
    afficherBibliothequeRunique();
    afficherParcoursRunique();
    if (compositionSecondaire && !invocationEnCours && !runeDisponible(trouverRune(defiRunique.compositionSecondaire.element))) {
        compositionSecondaire = false;
        preparerCompositionRunique();
    } else {
        actualiserComposition();
    }
});

ouvrirDefiRunique(premierDefiRunique());
afficherGrimoireRunique();
afficherBibliothequeRunique();
