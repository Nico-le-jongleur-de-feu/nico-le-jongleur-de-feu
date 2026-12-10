'use strict';

const cleProgression = spectacleEldro ? clesEpreuveApprentis.eldro : clesEpreuveApprentis.solo;
const cleStatistiques = 'academie-egeor.statistiques.v1';
const epreuvesDuParcours = spectacleEldro ? epreuvesApprentisEldro : epreuvesApprentis;
const etapes = epreuvesDuParcours.flatMap((epreuve, chapitre) =>
    epreuve.questions.map(question => ({ question, chapitre }))
);
const chapitresRomains = ['I', 'II', 'III', 'IV'];
const runesApprentis = {
    Feu: ['▲', 'feu'],
    Eau: ['▼', 'eau'],
    Terre: ['◆', 'terre'],
    Air: ['≋', 'air'],
    Sphère: ['○', 'forme'],
    Spirale: ['◎', 'forme'],
    Projection: ['➤', 'forme'],
    '?': ['?', 'inconnue']
};

const pageEpreuve = document.querySelector('#page-epreuve');
const parcoursEpreuve = document.querySelector('#parcours');
const listeChapitres = document.querySelector('#chapitres');
const progressionEpreuve = document.querySelector('#progression');
const texteProgression = document.querySelector('#progression-texte');
const suiviEpreuve = document.querySelector('#suivi-epreuve');
let progression = lireProgressionApprenti(cleProgression);

function lireStockage(cle) {
    try {
        return JSON.parse(localStorage.getItem(cle));
    } catch {
        return null;
    }
}

function sauvegarderProgression() {
    try {
        localStorage.setItem(cleProgression, JSON.stringify(progression));
    } catch {
        suiviEpreuve.textContent = 'Ce navigateur ne peut pas conserver ta progression après fermeture.';
    }
}

function noterStatistique(indicateur, valeur = 'total') {
    if (!progression?.statistiques) return;
    try {
        const statistiques = lireStockage(cleStatistiques) ?? {};
        const compteur = statistiques[indicateur] ?? {};
        compteur[valeur] = (compteur[valeur] ?? 0) + 1;
        statistiques[indicateur] = compteur;
        localStorage.setItem(cleStatistiques, JSON.stringify(statistiques));
    } catch {
        // La collecte est facultative et indépendante du parcours.
    }
}

function creerElement(balise, texte, classe) {
    const element = document.createElement(balise);
    if (texte) element.textContent = texte;
    if (classe) element.className = classe;
    return element;
}

function boutonEpreuve(texte, action, classe = 'epreuve-bouton') {
    const bouton = creerElement('button', texte, classe);
    bouton.type = 'button';
    bouton.addEventListener('click', action);
    return bouton;
}

function lienActivites(texte) {
    const lien = creerElement('a', texte);
    lien.href = lienParcoursAcademie('academie-egeor.html#activites');
    return lien;
}

function afficherVue(titre, contenu, { animation, focus = true } = {}) {
    const heading = creerElement('h2', titre);
    heading.tabIndex = -1;
    pageEpreuve.className = animation ? 'epreuve-vue ' + animation : 'epreuve-vue';
    pageEpreuve.replaceChildren(heading, ...contenu);
    if (focus) {
        heading.focus({ preventScroll: true });
        if (parcoursEpreuve.hidden) heading.scrollIntoView({ block: 'nearest' });
        else parcoursEpreuve.scrollIntoView({ block: 'start' });
    }
}

function afficherAccueil(focus = false) {
    parcoursEpreuve.hidden = true;
    const titre = spectacleEldro ? 'Le défi d’Eldro et Egéor' : 'Le défi d’Egéor';
    const message = spectacleEldro
        ? 'Bienvenue, jeune aventurier ! Tu as vu Eldro et Egéor à l’œuvre. À ton tour de montrer ton sens de l’observation, tes connaissances, ton intelligence et ton esprit magique. Es-tu prêt à relever les quatre épreuves de l’Académie ?'
        : 'Bienvenue, jeune aventurier ! Tu souhaites rejoindre mon Académie et devenir apprenti sorcier ? Il te faudra démontrer ton sens de l’observation, tes connaissances, ton intelligence et ton esprit magique. Es-tu prêt à relever mes quatre épreuves ?';

    const consentement = creerElement('details', '', 'epreuve-consentement');
    consentement.append(creerElement('summary', 'Statistiques anonymes'));
    const caseConsentement = creerElement('input');
    caseConsentement.type = 'checkbox';
    const etiquette = creerElement('label');
    etiquette.append(caseConsentement, ' Compter mes réponses et ma progression sur cet appareil.');
    consentement.append(etiquette, creerElement('p', 'Ce réglage est facultatif. Ces compteurs restent dans ce navigateur et ne contiennent pas ton nom.'));

    const commencer = boutonEpreuve('Commencer les épreuves', () => {
        progression = {
            chapitresOuverts: [],
            reponses: {},
            profil: null,
            statistiques: caseConsentement.checked
        };
        sauvegarderProgression();
        noterStatistique('commencees');
        afficherParcours();
    });
    afficherVue(titre, [creerElement('p', message), commencer, consentement], { focus });
}

function mettreAJourJauge(chapitre, nombreFranchies) {
    parcoursEpreuve.hidden = false;
    progressionEpreuve.max = etapes.length;
    progressionEpreuve.value = nombreFranchies;
    const libelle = nombreFranchies <= 1 ? ' étape franchie sur ' : ' étapes franchies sur ';
    texteProgression.textContent = nombreFranchies + libelle + etapes.length;

    const reperes = epreuvesDuParcours.map((epreuve, index) => {
        const repere = creerElement('li', '', 'epreuve-repere');
        const chiffre = creerElement('span', chapitresRomains[index], 'epreuve-romain');
        repere.append(chiffre, creerElement('span', epreuve.chapitre));
        if (index === chapitre) repere.setAttribute('aria-current', 'step');
        if (index < chapitre) repere.classList.add('epreuve-repere-termine');
        return repere;
    });
    listeChapitres.replaceChildren(...reperes);
}

function afficherParcours(focus = true) {
    const prochaine = etapes.findIndex(({ question }) => !progression.reponses[question.id]?.validee);
    if (prochaine < 0) {
        mettreAJourJauge(epreuvesDuParcours.length, etapes.length);
        afficherAdmission(focus);
        return;
    }

    const { question, chapitre } = etapes[prochaine];
    mettreAJourJauge(chapitre, prochaine);
    const epreuve = epreuvesDuParcours[chapitre];
    if (!progression.chapitresOuverts.includes(epreuve.chapitre)) {
        const titre = 'Épreuve ' + chapitresRomains[chapitre] + ' · ' + epreuve.titre;
        const ouvrir = boutonEpreuve('Ouvrir cette épreuve', () => {
            progression.chapitresOuverts.push(epreuve.chapitre);
            sauvegarderProgression();
            afficherQuestion(question);
        });
        afficherVue(titre, [creerElement('p', epreuve.introduction), ouvrir], { animation: 'epreuve-tourner', focus });
        return;
    }

    afficherQuestion(question, focus);
}

function ordreDesChoix(question) {
    const ordre = question.choix.map((_, index) => index);
    if (question.bonne === undefined) return ordre;
    for (let index = ordre.length - 1; index > 0; index--) {
        const autre = Math.floor(Math.random() * (index + 1));
        [ordre[index], ordre[autre]] = [ordre[autre], ordre[index]];
    }
    return ordre;
}

function ajouterRunes(parent, noms, sequence = false) {
    const bande = creerElement('span', '', 'epreuve-runes');
    if (!sequence) bande.setAttribute('aria-hidden', 'true');
    for (const nom of noms) {
        const [symbole, element] = runesApprentis[nom];
        const rune = creerElement('span', symbole, 'epreuve-rune rune-' + element);
        if (sequence) {
            rune.setAttribute('aria-hidden', 'true');
            rune.title = nom === '?' ? 'Rune manquante' : nom;
        }
        bande.append(rune);
    }
    if (sequence) {
        const texte = creerElement('span', noms.map(nom => nom === '?' ? 'Rune manquante' : nom).join(', '), 'epreuve-lecteur');
        bande.append(texte);
    }
    parent.append(bande);
}

function detailsDuChoix(choix) {
    return typeof choix === 'string' ? { texte: choix } : choix;
}

function afficherQuestion(question, focus = true) {
    const evaluee = question.bonne !== undefined;
    let reponse = progression.reponses[question.id];
    if (!reponse || reponse.ordre.length !== question.choix.length) {
        reponse = { ordre: ordreDesChoix(question), erreurs: [], choix: null, validee: false };
        progression.reponses[question.id] = reponse;
        sauvegarderProgression();
    }

    const choix = creerElement('div', '', 'epreuve-choix');
    choix.classList.toggle('epreuve-compagnons', question.id === 'compagnon');
    const commentaire = creerElement('p', '', 'epreuve-commentaire');
    commentaire.setAttribute('role', 'status');
    commentaire.tabIndex = -1;
    const illustration = question.illustration
        ? creerElement('img', '', 'epreuve-illustration')
        : null;
    if (illustration) {
        illustration.hidden = true;
        illustration.alt = question.illustration.alt;
        illustration.decoding = 'async';
    }
    const galerie = question.choix.some(option => option.photos?.length)
        ? creerElement('div', '', 'epreuve-photos-reponse')
        : null;
    if (galerie) {
        galerie.setAttribute('role', 'group');
        galerie.setAttribute('aria-label', 'Photos du spectacle');
    }
    const continuer = boutonEpreuve('Continuer', () => terminerQuestion(question, reponse));

    const options = reponse.ordre.map(index => {
        const option = detailsDuChoix(question.choix[index]);
        const bouton = boutonEpreuve('', () => {
            if (bouton.getAttribute('aria-disabled') === 'true') return;
            if (evaluee && index !== question.bonne) {
                reponse.erreurs.push(index);
            } else {
                reponse.choix = index;
            }
            sauvegarderProgression();
            actualiser();
            if (evaluee && reponse.choix !== null) {
                if (illustration) {
                    commentaire.focus({ preventScroll: true });
                    commentaire.scrollIntoView({ block: 'start' });
                } else {
                    continuer.focus();
                }
            } else if (!evaluee && commentaire.textContent) {
                commentaire.scrollIntoView({ block: galerie ? 'start' : 'nearest' });
            }
        }, 'epreuve-option');
        if (option.image) {
            const image = creerElement('img');
            image.src = option.image;
            image.alt = '';
            image.loading = 'lazy';
            bouton.append(image);
        }
        if (option.runes) ajouterRunes(bouton, option.runes);
        bouton.append(creerElement('span', option.texte));
        choix.append(bouton);
        return { index, bouton };
    });

    function actualiser() {
        for (const { index, bouton } of options) {
            const selectionne = reponse.choix === index;
            const erreur = reponse.erreurs.includes(index);
            bouton.classList.toggle('epreuve-option-selectionnee', selectionne);
            bouton.classList.toggle('epreuve-option-essayee', erreur);
            bouton.setAttribute('aria-pressed', String(selectionne));
            if (evaluee) bouton.setAttribute('aria-disabled', String(erreur || reponse.choix !== null));
        }
        continuer.hidden = reponse.choix === null;
        const choixSelectionne = reponse.choix === null ? null : detailsDuChoix(question.choix[reponse.choix]);
        let texte = '';
        if (evaluee && reponse.choix === question.bonne) {
            texte = 'Bien joué ! ' + question.explication;
        } else if (evaluee && reponse.erreurs.length) {
            texte = 'Essaie encore ! ' + question.piste;
        } else if (!evaluee) {
            texte = choixSelectionne?.reaction ?? '';
        }
        commentaire.textContent = texte ? 'Egéor · ' + texte : '';
        if (illustration && reponse.choix === question.bonne) {
            illustration.src = question.illustration.src;
            illustration.hidden = false;
        }
        if (galerie) {
            const photos = choixSelectionne?.photos ?? [];
            galerie.hidden = photos.length === 0;
            galerie.replaceChildren(...photos.map(({ src, alt }) => {
                const image = creerElement('img');
                image.src = src;
                image.alt = alt;
                image.loading = 'lazy';
                image.decoding = 'async';
                return image;
            }));
        }
    }

    const contenu = [];
    if (!evaluee) contenu.push(creerElement('p', 'Choisis la réponse qui te ressemble.', 'epreuve-note'));
    if (question.sequence) {
        const sequence = creerElement('div', '', 'epreuve-suite');
        ajouterRunes(sequence, question.sequence, true);
        contenu.push(sequence);
    }
    contenu.push(choix, commentaire);
    if (illustration) contenu.push(illustration);
    if (galerie) contenu.push(galerie);
    contenu.push(continuer);
    actualiser();
    afficherVue(question.texte, contenu, { focus });
}

function terminerQuestion(question, reponse) {
    if (reponse.validee || reponse.choix === null) return;
    reponse.validee = true;

    if (['appreciation', 'appreciation-eldro', 'ressenti', 'moment-prefere', 'moment-prefere-eldro', 'element'].includes(question.id)) {
        noterStatistique(question.id, detailsDuChoix(question.choix[reponse.choix]).texte);
    }
    if (epreuvesDuParcours[1].questions.includes(question)) {
        noterStatistique('science.' + question.id, 'reponses');
        if (!reponse.erreurs.length) noterStatistique('science.' + question.id, 'premierEssai');
    }
    if (etapes.every(({ question: etape }) => progression.reponses[etape.id]?.validee)) {
        progression.profil = {
            rang: 'Apprenti sorcier',
            nom: '',
            element: choixDuProfil('element'),
            compagnon: choixDuProfil('compagnon'),
            date: new Date().toISOString(),
            activitesDebloquees: ['laboratoire-runique', 'grimoire-egeor', 'mystere-egeor']
        };
        noterStatistique('terminees');
    }
    sauvegarderProgression();
    afficherParcours();
}

function choixDuProfil(id) {
    const { question } = etapes.find(etape => etape.question.id === id);
    return detailsDuChoix(question.choix[progression.reponses[id].choix]).texte;
}

function afficherAdmission(focus) {
    const profil = progression.profil;
    const sceau = creerElement('div', '', 'epreuve-celebration');
    sceau.setAttribute('aria-hidden', 'true');
    for (const symbole of ['✦', '✧', '◆', '✧', '✦']) {
        sceau.append(creerElement('span', symbole));
    }

    const message = creerElement('p', 'Félicitations ! Tu as fait preuve d’observation, de curiosité et d’intelligence. Je suis fier de t’accueillir officiellement dans mon Académie. À partir de ce jour, tu portes le titre d’apprenti sorcier !');
    const score = etapes.filter(({ question }) => question.bonne !== undefined);
    const auPremierEssai = score.filter(({ question }) => !progression.reponses[question.id].erreurs.length).length;
    const bilan = creerElement('p', auPremierEssai + ' bonnes réponses du premier coup sur ' + score.length + '.', 'epreuve-note');

    const attributs = creerElement('dl', '', 'epreuve-profil');
    for (const [intitule, valeur] of [['Ton élément', profil.element], ['Ton compagnon', profil.compagnon]]) {
        const paire = creerElement('div');
        paire.append(creerElement('dt', intitule), creerElement('dd', valeur));
        attributs.append(paire);
    }

    // Emplacement réservé à une future vidéo d’Egéor.
    const emplacementVideo = creerElement('div');
    emplacementVideo.id = 'video-admission';
    emplacementVideo.hidden = true;

    const formulaire = creerElement('form', '', 'epreuve-diplome');
    const titreDiplome = creerElement('h3', 'Ton diplôme');
    const label = creerElement('label', 'Ton prénom ou ton nom de sorcier');
    label.htmlFor = 'nom-apprenti';
    const champ = creerElement('input');
    champ.id = 'nom-apprenti';
    champ.name = 'nom';
    champ.type = 'text';
    champ.maxLength = 60;
    champ.required = true;
    champ.autocomplete = 'off';
    champ.value = profil.nom;
    champ.addEventListener('input', () => {
        profil.nom = champ.value.trim();
        sauvegarderProgression();
    });
    const usage = creerElement('p', 'Ce nom sert à personnaliser ton diplôme et reste sur cet appareil.', 'epreuve-note');
    usage.id = 'usage-nom-apprenti';
    champ.setAttribute('aria-describedby', usage.id);
    const titrePhoto = creerElement('label', 'Ta photo (facultative)');
    titrePhoto.htmlFor = 'photo-apprenti';
    const photo = creerElement('input');
    photo.id = 'photo-apprenti';
    photo.name = 'photo';
    photo.type = 'file';
    photo.accept = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
    const usagePhoto = creerElement('p', 'Le site n’envoie ni ne conserve ta photo. Elle apparaît uniquement dans le diplôme PDF que tu télécharges. Formats acceptés : JPG, PNG ou WebP.', 'epreuve-note');
    usagePhoto.id = 'usage-photo-apprenti';
    photo.setAttribute('aria-describedby', usagePhoto.id);

    const telecharger = creerElement('button', 'Télécharger mon diplôme (PDF)', 'epreuve-bouton');
    telecharger.type = 'submit';
    const resultat = creerElement('p', '', 'epreuve-commentaire');
    resultat.setAttribute('role', 'status');
    const retirerPhoto = creerElement('button', 'Retirer la photo', 'epreuve-bouton-discret epreuve-retirer-photo');
    retirerPhoto.type = 'button';
    retirerPhoto.dataset.retirerPhoto = '';
    retirerPhoto.hidden = true;
    formulaire.append(titreDiplome, label, champ, usage, titrePhoto, photo, retirerPhoto, usagePhoto, telecharger, resultat);
    installerFormulaireDiplome(formulaire, nom => {
        const profilDiplome = { ...profil, nom };
        return {
            nomFichier: 'diplome-apprenti-sorcier-egeor.pdf',
            generer: portrait => creerDiplomeApprenti(profilDiplome, portrait)
        };
    }, () => noterStatistique('diplomes'));

    const actions = creerElement('div', '', 'epreuve-actions');
    const rejouer = boutonEpreuve('Repasser les épreuves', () => {
        if (!window.confirm('Recommencer les épreuves et remplacer la progression de cet appareil ?')) return;
        progression = null;
        sauvegarderProgression();
        afficherAccueil(true);
    }, 'epreuve-bouton-discret');
    actions.append(lienActivites('Découvrir les autres activités'), rejouer);

    afficherVue('Bienvenue à l’Académie !', [sceau, message, bilan, attributs, emplacementVideo, formulaire, actions], { animation: 'epreuve-tourner', focus });
}

if (progression) afficherParcours(false);
else afficherAccueil();
