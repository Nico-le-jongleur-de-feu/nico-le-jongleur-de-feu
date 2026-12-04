'use strict';

const parcheminsEgeor = [
    {
        id: 'boule-de-feu', element: 'feu', nom: 'Boule de feu', formule: 'Ignis Spharea',
        image: 'labo-boule-de-feu-parchemin.webp', parcheminIntegre: true,
        sort: 'Invoque une sphère de flammes capable d’illuminer la nuit.',
        enigme: 'Lis les lettres de ton parchemin en allant de la plus petite à la plus grande flamme. Le nom de la créature te révèlera l’ingrédient secret.'
    },
    {
        id: 'souffle-du-dragon', element: 'feu', nom: 'Souffle du dragon', formule: 'Draco Ignis',
        image: 'labo-souffle-du-dragon.webp',
        sort: 'Libère la puissance du souffle d’un dragon. Attention aux sourcils !',
        enigme: 'Compare les créatures et leurs ombres sur ton parchemin. Quelle créature a reçu une ombre qui n’est pas la sienne ? Son nom te guidera vers l’ingrédient secret.'
    },
    {
        id: 'glace', element: 'eau', nom: 'Éclats de glace', formule: 'Glacius Aeternum',
        image: 'grimoire-eclats-de-glace.webp',
        sort: 'Transforme l’eau en cristaux de glace enchantés, même au cœur de l’été.',
        enigme: 'Les vrais flocons de neige ont six branches, ni plus ni moins. Compte les vrais flocons sur ton parchemin, cela te donnera la quantité de l’ingrédient secret en grammes.'
    },
    {
        id: 'vague', element: 'eau', nom: 'Vague déferlante', formule: 'Aqua Maxima',
        image: 'grimoire-vague-deferlante.webp',
        sort: 'Invoque une puissante vague d’eau capable de tout emporter.',
        enigme: 'Repère la goutte la plus sombre. Quel nombre y est rattaché ?  C’est la quantité de l’ingrédient secret en grammes.'
    },
    {
        id: 'vent', element: 'air', nom: 'Tempête de vent', formule: 'Ventus Spiralus',
        image: 'grimoire-tempete-de-vent.webp',
        sort: 'Invoque une puissante tornade. Très pratique pour balayer sans balai !',
        enigme: 'Repère les trois girouettes dont la flèche pointe vers l’orient. Le bon récipient porte les trois symboles de ces girouettes.',
        lienRecipient: true
    },
    {
        id: 'foudre', element: 'air', nom: 'Foudre céleste', formule: 'Fulmen Arcana',
        image: 'grimoire-foudre-celeste.webp',
        sort: 'Fait tomber un puissant éclair. Rien de tel pour recharger ses batteries !',
        enigme: 'Repère les objets qui ne sont pas en métal et qui laissent difficilement passer le courant électrique. On les appelle des isolants. Prends la première lettre du nom de chaque objet isolant et remets ces lettres dans le bon ordre. Le mot secret te révélera à qui appartient le bon récipient.'
    },
    {
        id: 'mur-de-pierres', element: 'terre', nom: 'Mur de pierres', formule: 'Terra Protectum',
        image: 'labo-mur-de-pierres.webp', parcheminIntegre: true,
        sort: 'Dresse un solide mur de pierre pour te protéger des attaques et des regards.',
        enigme: 'Pars du bas du mur et remonte jusqu’au sommet. Chaque pierre porte la somme des deux pierres juste en dessous. Le nombre tout en haut t’indique l’heure à laquelle préparer la potion.'
    },
    {
        id: 'roches-dechainees', element: 'terre', nom: 'Roches déchaînées', formule: 'Petra Ruina',
        image: 'labo-roches-dechainees.webp',
        sort: 'Déchaîne une avalanche de rochers. Attention aux orteils !',
        enigme: 'Lis les pierres de ton parchemin de gauche à droite. Cherche chaque rune dans la table d’Egéor et note sa lettre. Le mot te donnera le moment où préparer la potion.',
        tableRunes: true
    }
];

const runesDechiffrage = [
    ['A', 'Rune à deux branches obliques', 'M7 21V3l11 6M7 10l11 6'],
    ['E', 'Rune à losange sur une tige', 'M8 22V2l11 8-11 8M8 5L3 10l5 5'],
    ['I', 'Rune à deux pointes superposées', 'M7 22V2l10 5-10 5 10 5-10 5Z'],
    ['M', 'Rune en éclair', 'M17 3 6 12h11L7 21'],
    ['N', 'Rune à une pointe', 'M7 22V2l11 7-11 7'],
    ['O', 'Rune à la flèche', 'M12 22V3M5 10l7-7 7 7'],
    ['T', 'Rune au losange et aux deux jambes', 'M12 2l8 8-8 8-8-8 8-8ZM12 18l-7 5m7-5 7 5'],
    ['U', 'Rune aux deux piliers croisés', 'M5 21V3l14 18V3L5 21Z']
];

const signesRecipients = {
    lune: ['lune', 'M18 3a9 9 0 1 0 2 15A9 9 0 0 1 18 3Z'],
    spirale: ['spirale', 'M21 12a9 9 0 1 1-9-9 7 7 0 1 1-7 7 5 5 0 1 1 5 5 3 3 0 1 1 3-3'],
    feuille: ['feuille', 'M4 20C3 9 8 4 21 4c-1 12-6 17-17 16Zm0 0L17 8M9 15v-4m4 0h4'],
    soleil: ['soleil', 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'],
    etoile: ['étoile', 'm12 2 2 7 7-4-4 7 5 2-6 1 4 6-7-4-1 5-2-6-6 4 4-6-6-2 6-2-4-6 6 4Z'],
    fleur: ['fleur', 'M12 8c0-7 8-7 7-1 6-1 6 7 1 8 3 5-4 8-7 4-4 5-10 0-7-4-6-1-4-9 1-8 0-6 6-6 5 1Z M14 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z'],
    montagne: ['montagne', 'm2 20 7-12 3 5 4-10 6 17H2Zm11-9 3 2 3-2']
};

const recipientsEgeor = [
    { id: 'chaudron', nom: 'Chaudron de sorcier', signes: ['soleil', 'spirale', 'montagne'] },
    { id: 'coupelle', nom: 'Coupelle runique', signes: ['lune', 'etoile', 'fleur'] },
    { id: 'marmite', nom: 'Marmite enchantée', signes: ['soleil', 'feuille', 'montagne'] },
    { id: 'casserole', nom: 'Casserole de grand-mère', signes: ['lune', 'spirale', 'feuille'] }
];

const cleParchemins = 'academie-egeor.parchemins.v1';
const clePotionEgeor = 'academie-egeor.potion.v1';

function noeudEgeor(balise, texte, classe) {
    const element = document.createElement(balise);
    if (texte) element.textContent = texte;
    if (classe) element.className = classe;
    return element;
}

function glypheEgeor(trait, nom) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('focusable', 'false');
    if (nom) {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', nom);
    } else {
        svg.setAttribute('aria-hidden', 'true');
    }
    const ligne = document.createElementNS(svg.namespaceURI, 'path');
    ligne.setAttribute('d', trait);
    svg.append(ligne);
    return svg;
}

function normaliserFormule(texte) {
    return texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function lireParcheminsEgeor() {
    try {
        const ids = JSON.parse(localStorage.getItem(cleParchemins));
        return Array.isArray(ids) ? ids.filter(id => parcheminsEgeor.some(carte => carte.id === id)) : [];
    } catch {
        return [];
    }
}

function parcheminParFormuleEgeor(saisie) {
    const formule = normaliserFormule(saisie);
    return parcheminsEgeor.find(candidat => normaliserFormule(candidat.formule) === formule);
}

function enregistrerParcheminEgeor(id, ouverts) {
    for (const autreId of lireParcheminsEgeor()) ouverts.add(autreId);
    ouverts.add(id);
    try {
        localStorage.setItem(cleParchemins, JSON.stringify([...ouverts]));
        return true;
    } catch {
        // La collection reste lisible dans cet onglet si le stockage est bloqué.
        return false;
    }
}

function lirePotionEgeor() {
    try {
        return localStorage.getItem(clePotionEgeor) === 'reussie';
    } catch {
        return false;
    }
}

function tableDechiffrageEgeor() {
    const tableau = noeudEgeor('dl', '', 'mystere-runes');
    tableau.setAttribute('aria-label', 'Correspondance entre les runes et les lettres');
    for (const [lettre, nom, trait] of runesDechiffrage) {
        const paire = noeudEgeor('div');
        const rune = noeudEgeor('dt');
        rune.append(glypheEgeor(trait, nom));
        paire.append(rune, noeudEgeor('dd', lettre));
        tableau.append(paire);
    }
    return tableau;
}

function enigmeParcheminEgeor(parchemin, { lienRecipients = '#recipient-potion', niveauTitre = 'h4' } = {}) {
    const enigme = noeudEgeor('div', '', 'mystere-enigme');
    enigme.append(noeudEgeor(niveauTitre, 'L’énigme du parchemin'), noeudEgeor('p', parchemin.enigme));
    if (parchemin.tableRunes) enigme.append(tableDechiffrageEgeor());
    if (parchemin.lienRecipient) {
        const lien = noeudEgeor('a', 'Comparer les récipients');
        lien.href = lienRecipients;
        enigme.append(lien);
    }
    return enigme;
}

function cheminParcheminEgeor(parchemin) {
    return 'Images/parchemins-egeor/' + parchemin.id + '.webp';
}

function faceParcheminEgeor(parchemin, ouvert) {
    const face = noeudEgeor('span', '', 'mystere-face-parchemin');
    if (ouvert) {
        const image = noeudEgeor('img');
        image.loading = 'lazy';
        image.width = 1056;
        image.height = 1489;
        image.alt = 'Parchemin « ' + parchemin.nom + ' » et ses indices';
        image.src = cheminParcheminEgeor(parchemin);
        face.append(image);
    } else {
        face.classList.add('mystere-face-scellee');
        const cachet = noeudEgeor('span', '✦', 'mystere-cachet-magique');
        cachet.setAttribute('aria-hidden', 'true');
        face.append(cachet);
    }
    return face;
}

function lienParcheminCompletEgeor(parchemin) {
    const lien = noeudEgeor('a', '', 'mystere-parchemin-complet');
    lien.href = cheminParcheminEgeor(parchemin);
    lien.target = '_blank';
    lien.rel = 'noopener';
    lien.append(faceParcheminEgeor(parchemin, true), noeudEgeor('span', 'Voir en grand', 'mystere-action-parchemin'));
    return lien;
}

function installerCollectionEgeor(formulaire) {
    const cartes = new Map();
    const ouverts = new Set(lireParcheminsEgeor());
    const registre = document.querySelector('#mystere-parchemins');
    const retour = document.querySelector('#mystere-formule-retour');
    const saisie = formulaire.elements.formule;

    for (const parchemin of parcheminsEgeor) {
        const carte = noeudEgeor('article', '', 'mystere-carte');
        carte.id = 'parchemin-' + parchemin.id;
        const entete = noeudEgeor('div', '', 'mystere-carte-entete');
        const portrait = noeudEgeor('div', '', 'mystere-portrait');
        const image = noeudEgeor('img');
        image.src = 'Images/' + parchemin.image;
        image.alt = '';
        image.loading = 'lazy';
        image.width = image.height = 480;
        if (parchemin.parcheminIntegre) image.classList.add('mystere-image-parchemin-integre');
        portrait.append(image);
        const texte = noeudEgeor('div');
        const titre = noeudEgeor('h3', parchemin.nom);
        titre.tabIndex = -1;
        const etat = noeudEgeor('p', 'Scellé', 'mystere-etat');
        texte.append(titre, noeudEgeor('p', parchemin.sort), etat);
        entete.append(portrait, texte);
        const cadre = noeudEgeor('div', '', 'mystere-cadre-parchemin');
        const scelle = noeudEgeor('a', '', 'mystere-parchemin-scelle');
        scelle.href = '#formule-magique';
        scelle.setAttribute('aria-label', 'Saisir la formule · ' + parchemin.nom);
        scelle.append(faceParcheminEgeor(parchemin, false), noeudEgeor('span', 'Saisir la formule', 'mystere-action-parchemin'));
        cadre.append(scelle);
        carte.append(entete, enigmeParcheminEgeor(parchemin), cadre);
        registre.querySelector('#parchemins-' + parchemin.element).append(carte);
        cartes.set(parchemin.id, { carte, titre, etat, cadre, parchemin });
    }

    function montrerParchemin(id) {
        const { carte, etat, cadre, parchemin } = cartes.get(id);
        if (carte.dataset.ouvert === 'oui') return;
        carte.dataset.ouvert = 'oui';
        etat.textContent = 'Ouvert';
        cadre.replaceChildren(lienParcheminCompletEgeor(parchemin));
    }

    for (const id of ouverts) montrerParchemin(id);

    formulaire.addEventListener('submit', evenement => {
        evenement.preventDefault();
        const parchemin = parcheminParFormuleEgeor(saisie.value);
        if (!parchemin) {
            retour.textContent = 'Le sceau reste fermé. Relis la formule inscrite sur ton parchemin et essaie encore.';
            saisie.focus();
            return;
        }
        enregistrerParcheminEgeor(parchemin.id, ouverts);
        for (const id of ouverts) montrerParchemin(id);
        retour.textContent = 'Parchemin ouvert · ' + parchemin.nom;
        formulaire.reset();
        const { carte, titre } = cartes.get(parchemin.id);
        titre.focus({ preventScroll: true });
        carte.scrollIntoView({ block: 'start' });
    });

    window.addEventListener('storage', evenement => {
        if (evenement.key !== cleParchemins) return;
        for (const id of lireParcheminsEgeor()) {
            ouverts.add(id);
            montrerParchemin(id);
        }
    });
    formulaire.hidden = false;
}

function installerPotionEgeor(formulaire) {
    const choix = document.querySelector('#mystere-recipients');
    for (const recipient of recipientsEgeor) {
        const carte = noeudEgeor('label', '', 'mystere-recipient mystere-recipient-' + recipient.id);
        const bouton = noeudEgeor('input');
        bouton.type = 'radio';
        bouton.name = 'recipient';
        bouton.value = recipient.id;
        bouton.required = true;
        const visuel = noeudEgeor('span', '', 'mystere-recipient-visuel');
        const image = noeudEgeor('img');
        image.src = 'Images/mystere-' + recipient.id + '.webp';
        image.alt = '';
        image.width = image.height = 360;
        image.loading = 'lazy';
        const gravure = noeudEgeor('span', '', 'mystere-gravure');
        gravure.setAttribute('role', 'img');
        gravure.setAttribute('aria-label', 'Symboles gravés · ' + recipient.signes.map(id => signesRecipients[id][0]).join(', '));
        for (const id of recipient.signes) gravure.append(glypheEgeor(signesRecipients[id][1]));
        visuel.append(image, gravure);
        carte.append(bouton, visuel, noeudEgeor('span', recipient.nom, 'mystere-recipient-nom'));
        choix.append(carte);
    }

    const preparation = document.querySelector('#mystere-preparation');
    const scene = document.querySelector('#mystere-scene-potion');
    const pot = document.querySelector('#mystere-pot-scene');
    const potChoisi = document.querySelector('#mystere-pot-choisi');
    const details = document.querySelector('#mystere-choix-preparation');
    const retour = document.querySelector('#mystere-potion-retour');
    const reussite = document.querySelector('#mystere-potion-reussie');
    const lienDiplome = document.querySelector('#mystere-voir-diplome');
    const diplomeNonEnregistre = document.querySelector('#mystere-diplome-non-enregistre');
    const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');
    let finPreparation;

    preparation.addEventListener('close', () => {
        if (!preparation.open) clearTimeout(finPreparation);
    });

    formulaire.addEventListener('submit', evenement => {
        evenement.preventDefault();
        if (preparation.open || reussite.open) return;
        const reponses = new FormData(formulaire);
        const recipient = recipientsEgeor.find(option => option.id === reponses.get('recipient'));
        const heure = formulaire.querySelector('input[name="heure"]:checked');
        if (!recipient || !heure) return;

        const visuel = choix.querySelector('.mystere-recipient-' + recipient.id + ' .mystere-recipient-visuel').cloneNode(true);
        visuel.querySelector('img').loading = 'eager';
        pot.className = 'mystere-pot-scene mystere-recipient-' + recipient.id;
        potChoisi.replaceChildren(visuel);
        scene.dataset.heure = heure.value;
        scene.dataset.etape = 'preparation';
        details.textContent = recipient.nom + ' · ' + heure.labels[0].textContent.trim();
        retour.textContent = 'La potion commence à bouillonner…';
        preparation.showModal();
        preparation.querySelector('h2').focus({ preventScroll: true });

        const bonneRecette = reponses.get('ingredient') === 'licorne' && reponses.get('quantite') === '5' &&
            recipient.id === 'casserole' && heure.value === 'minuit';
        if (bonneRecette) reussite.querySelector('img').loading = 'eager';
        clearTimeout(finPreparation);
        finPreparation = setTimeout(() => {
            if (!preparation.open) return;
            if (bonneRecette) {
                try {
                    localStorage.setItem(clePotionEgeor, 'reussie');
                } catch {
                    // La potion peut réussir même si le navigateur bloque le stockage.
                }
                const diplomeEnregistre = lirePotionEgeor();
                lienDiplome.hidden = !diplomeEnregistre;
                diplomeNonEnregistre.hidden = diplomeEnregistre;
                preparation.close();
                reussite.showModal();
                reussite.querySelector('h2').focus({ preventScroll: true });
                return;
            }
            scene.dataset.etape = 'echec';
            retour.textContent = 'Pouf ! Egéor est couvert de suie. Reprends tes indices et essaie une autre recette.';
        }, mouvementReduit.matches ? 750 : 1500);
    });
    formulaire.hidden = false;
}

const formulaireCollectionEgeor = document.querySelector('#mystere-formule');
const formulairePotionEgeor = document.querySelector('#mystere-potion');
if (formulaireCollectionEgeor) installerCollectionEgeor(formulaireCollectionEgeor);
if (formulairePotionEgeor) installerPotionEgeor(formulairePotionEgeor);
