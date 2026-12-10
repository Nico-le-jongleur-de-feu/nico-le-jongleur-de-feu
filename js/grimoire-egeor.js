'use strict';

(() => {
    const livre = document.querySelector('#grimoire-livre');
    const commandes = livre.querySelector('.grimoire-commandes');
    const precedente = commandes.querySelector('.grimoire-precedente');
    const suivante = commandes.querySelector('.grimoire-suivante');
    const pagination = document.querySelector('#grimoire-pagination');
    const feuillet = livre.querySelector('.grimoire-feuillet');
    const pageUnique = matchMedia('(max-width: 760px)');
    const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)');
    const { familles, runes } = grammaireRunique;
    const sorts = sortsNiveauUn;
    const dialogueRune = document.querySelector('#grimoire-fiche-rune');
    const titreRune = document.querySelector('#grimoire-fiche-rune-titre');
    const dialogueParchemin = document.querySelector('#grimoire-fiche-parchemin');
    const titreParchemin = document.querySelector('#grimoire-fiche-parchemin-titre');
    const formulaireParchemin = document.querySelector('#grimoire-formule-parchemin');
    const retourParchemin = document.querySelector('#grimoire-retour-parchemin');
    const dialogueDiplome = document.querySelector('#grimoire-fiche-diplome');
    const titreDiplome = document.querySelector('#grimoire-fiche-diplome-titre');
    const listeDiplomes = document.querySelector('#grimoire-diplomes');
    const parcheminsEnMemoire = new Set();
    const casesParSort = new Map();
    const compteursParElement = [];
    const sortsParPage = 12;
    let recettesParSort = new Map();
    let runeAffichee;
    let parcheminAffiche;
    let diplomeAffiche;
    let profilApprenti;
    let dernierNomDiplome;
    let diplomesObtenus = new Set();
    const ficheSort = installerFicheSortRunique(document.querySelector('#grimoire-fiche-sort'),
        sort => recettesParSort.get(sort.id));
    const preparerFormulaireDiplome = installerFormulaireDiplome(
        document.querySelector('#grimoire-formulaire-diplome'),
        nom => {
            const id = diplomeAffiche;
            if (!diplomesObtenus.has(id)) return null;
            const profil = { nom, date: new Date().toISOString() };
            if (id === 'apprenti') {
                profil.element = profilApprenti.element;
                profil.compagnon = profilApprenti.compagnon;
                if (Number.isFinite(Date.parse(profilApprenti.date))) profil.date = profilApprenti.date;
            }
            return {
                nomFichier: diplomesAcademie[id].nomFichier,
                generer: portrait => creerDiplomeAcademie(id, profil, portrait)
            };
        },
        nom => { dernierNomDiplome = nom; }
    );

    preparerPagesSorts();
    const casesParRune = preparerCatalogueRunes();
    preparerCatalogueCercles();
    const cartesParchemins = preparerPagesParchemins();
    const pages = Array.from(livre.querySelectorAll('.grimoire-page'));
    const ouvertures = [];
    const pagesDeGauche = new Set(['runes', 'parchemins']);
    for (let debut = 0; debut < pages.length;) {
        let fin = debut + 1;
        if (fin < pages.length && !pagesDeGauche.has(pages[fin].id)) fin++;
        ouvertures.push([debut, fin]);
        debut = fin;
    }
    for (const lien of livre.querySelectorAll('#sommaire .grimoire-sommaire a')) {
        lien.querySelector('span').textContent = indiceDuLien(lien.hash) + 1;
    }

    let indice = indiceDuLien(location.hash);
    let animation;

    function indiceDuLien(lien) {
        return Math.max(0, pages.findIndex(page => '#' + page.id === lien));
    }

    function noeud(balise, texte, classe) {
        const element = document.createElement(balise);
        if (texte) element.textContent = texte;
        if (classe) element.className = classe;
        return element;
    }

    function caseVide(classe) {
        const caseLibre = noeud('li', '', classe);
        caseLibre.setAttribute('aria-hidden', 'true');
        return caseLibre;
    }

    function paire(terme, description) {
        const groupe = noeud('div');
        groupe.append(noeud('dt', terme), noeud('dd', description));
        return groupe;
    }

    function portrait(source, description) {
        const image = noeud('img', '', 'grimoire-portrait');
        image.src = source;
        image.alt = description;
        image.width = 600;
        image.height = 600;
        image.loading = 'lazy';
        return image;
    }

    function lireEpreuve() {
        const parcoursActuel = lireProgressionApprenti(spectacleEldro ? clesEpreuveApprentis.eldro : clesEpreuveApprentis.solo);
        const autreParcours = lireProgressionApprenti(spectacleEldro ? clesEpreuveApprentis.solo : clesEpreuveApprentis.eldro);
        if (parcoursActuel?.profil) return parcoursActuel;
        if (autreParcours?.profil) return autreParcours;
        return parcoursActuel ?? autreParcours;
    }

    function preparerPagesSorts() {
        const index = document.querySelector('#grimoire-index-sorts');
        const suites = document.querySelector('#runes');
        const groupes = new Map(runes.filter(rune => rune.famille === 'element').map(rune => [rune.id, []]));
        groupes.set('mixte', []);
        groupes.set('autres', []);
        for (const sort of sorts) groupes.get(rubriqueDuSort(sort)).push(sort);

        for (const [rubrique, groupe] of groupes) {
            if (!groupe.length) continue;
            const nom = trouverRune(rubrique)?.nom ?? (rubrique === 'mixte' ? 'Mixte' : 'Autres sorts');
            const entree = noeud('li');
            const lien = noeud('a', nom);
            lien.href = '#sorts-' + rubrique;
            const compteur = noeud('span', '', 'grimoire-compteur-element');
            compteur.setAttribute('aria-hidden', 'true');
            lien.append(compteur);
            entree.append(lien);
            index.append(entree);
            compteursParElement.push({ nom, groupe, lien, compteur });

            for (let debut = 0; debut < groupe.length; debut += sortsParPage) {
                const rang = debut / sortsParPage + 1;
                const id = 'sorts-' + rubrique + (rang > 1 ? '-' + rang : '');
                const titre = groupe.length > sortsParPage ? nom + ' · ' + rang : nom;
                const page = noeud('section', '', 'grimoire-page grimoire-page-sorts');
                page.id = id;
                page.hidden = true;
                page.tabIndex = -1;
                const enTete = noeud('h2', titre);
                enTete.id = 'titre-' + id;
                page.setAttribute('aria-labelledby', enTete.id);
                const planche = noeud('ul', '', 'grimoire-planche-sorts');
                for (let place = 0; place < sortsParPage; place++) {
                    const sort = groupe[debut + place];
                    const caseSort = caseVide('grimoire-case-vide');
                    if (sort) casesParSort.set(sort.id, caseSort);
                    planche.append(caseSort);
                }
                const retour = noeud('a', '← Tous les éléments', 'grimoire-action');
                retour.href = '#sorts';
                page.append(enTete, planche, retour);
                suites.before(page);
            }
        }
    }

    function afficherSorts(connus) {
        recettesParSort = new Map(connus.map(({ sort, recettes }) => [sort.id, recettes]));
        for (const { nom, groupe, lien, compteur } of compteursParElement) {
            const nombre = groupe.filter(sort => recettesParSort.has(sort.id)).length;
            const statut = nombre > 1 ? ' sorts découverts sur ' : ' sort découvert sur ';
            compteur.textContent = nombre + ' / ' + groupe.length;
            lien.setAttribute('aria-label', nom + ', ' + nombre + statut + groupe.length);
        }
        for (const sort of sorts) {
            const caseSort = casesParSort.get(sort.id);
            const connu = recettesParSort.has(sort.id);
            if (connu === caseSort.hasChildNodes()) continue;
            caseSort.classList.toggle('grimoire-case-vide', !connu);
            if (connu) {
                caseSort.removeAttribute('aria-hidden');
                caseSort.append(vignetteSortRunique(sort, ficheSort));
            } else {
                caseSort.replaceChildren();
                caseSort.setAttribute('aria-hidden', 'true');
            }
        }
        ficheSort.actualiser();
    }

    function ouvrirFicheRune(rune) {
        runeAffichee = rune;
        titreRune.textContent = rune.nom;
        document.querySelector('#grimoire-fiche-rune-symbole').replaceChildren(symboleRunique(rune.famille, rune));
        document.querySelector('#grimoire-fiche-rune-famille').textContent =
            rune.secondaire ? 'Élément secondaire' : familles[rune.famille].nom;
        document.querySelector('#grimoire-fiche-rune-definition').textContent = rune.definition;
        dialogueRune.showModal();
        dialogueRune.scrollTop = 0;
        titreRune.focus({ preventScroll: true });
    }

    function preparerCatalogueRunes() {
        const catalogue = document.querySelector('#grimoire-runes');
        const cases = new Map();
        const ordre = ['element', 'mouvement', 'forme', 'modificateur'];
        for (const id of ordre) {
            const titre = noeud('h3', id === 'element' ? 'Éléments' : familles[id].pluriel);
            titre.id = 'grimoire-famille-' + id;
            catalogue.append(titre);

            const runesFamille = runes.filter(rune => rune.famille === id);
            const planches = id === 'element' ? [
                { groupe: runesFamille.filter(rune => !rune.secondaire) },
                { groupe: runesFamille.filter(rune => rune.secondaire), minimum: 4 }
            ] : [{ groupe: runesFamille, minimum: runesFamille.length + 1 }];

            for (const { groupe, minimum = 0 } of planches) {
                const liste = noeud('ul', '', 'grimoire-planche-runes');
                liste.classList.toggle('grimoire-planche-elements', id === 'element');
                liste.setAttribute('aria-labelledby', titre.id);
                for (const rune of groupe) {
                    const emplacement = caseVide('grimoire-case-rune-libre');
                    cases.set(rune, emplacement);
                    liste.append(emplacement);
                }
                for (let index = groupe.length; index < minimum; index++) liste.append(caseVide('grimoire-case-rune-libre'));
                catalogue.append(liste);
            }
        }
        return cases;
    }

    function afficherRunes(idsConnus) {
        for (const [rune, emplacement] of casesParRune) {
            const disponible = !rune.debloqueePar || idsConnus.has(rune.debloqueePar);
            if (disponible === emplacement.hasChildNodes()) continue;
            emplacement.classList.toggle('grimoire-case-rune-libre', !disponible);
            if (disponible) {
                const bouton = noeud('button', '', 'grimoire-vignette-rune');
                bouton.type = 'button';
                bouton.title = rune.nom;
                bouton.setAttribute('aria-label', rune.nom);
                bouton.setAttribute('aria-haspopup', 'dialog');
                bouton.setAttribute('aria-controls', dialogueRune.id);
                bouton.append(symboleRunique(rune.famille, rune));
                bouton.addEventListener('click', () => ouvrirFicheRune(rune));
                emplacement.removeAttribute('aria-hidden');
                emplacement.append(bouton);
            } else {
                emplacement.replaceChildren();
                emplacement.setAttribute('aria-hidden', 'true');
                if (runeAffichee === rune && dialogueRune.open) dialogueRune.close();
            }
        }
    }

    function diagrammeCercle(nombre) {
        const cercle = noeud('span', '', 'grimoire-cercle-runique');
        cercle.setAttribute('aria-hidden', 'true');
        const espaceSvg = 'http://www.w3.org/2000/svg';
        const dessin = document.createElementNS(espaceSvg, 'svg');
        dessin.setAttribute('viewBox', '0 0 100 100');
        const sommets = pointsDuCercle(nombre);
        const contour = document.createElementNS(espaceSvg, 'circle');
        contour.setAttribute('cx', 50);
        contour.setAttribute('cy', 50);
        contour.setAttribute('r', 42);
        dessin.append(contour);
        for (const [origine, destination] of liaisonsDuCercle(nombre)) {
            const ligne = document.createElementNS(espaceSvg, 'line');
            ligne.setAttribute('x1', sommets[origine].x);
            ligne.setAttribute('y1', sommets[origine].y);
            ligne.setAttribute('x2', sommets[destination].x);
            ligne.setAttribute('y2', sommets[destination].y);
            dessin.append(ligne);
        }
        for (const { x, y } of sommets) {
            const sommet = document.createElementNS(espaceSvg, 'circle');
            sommet.setAttribute('cx', x);
            sommet.setAttribute('cy', y);
            sommet.setAttribute('r', 5);
            sommet.classList.add('grimoire-sommet');
            dessin.append(sommet);
        }
        cercle.append(dessin);
        return cercle;
    }

    function preparerCatalogueCercles() {
        const liste = document.querySelector('#grimoire-cercles');
        const nombres = new Set([1]);
        for (const { recettes } of sorts) {
            for (const recette of recettes) {
                for (const phase of recette.phases) nombres.add(phase.length);
            }
        }
        for (const nombre of [...nombres].sort((a, b) => a - b)) {
            const entree = noeud('li', '', 'grimoire-vignette-cercle');
            entree.append(diagrammeCercle(nombre), noeud('span', nombre + (nombre > 1 ? ' runes' : ' rune')));
            liste.append(entree);
        }
        const capacite = Math.max(12, Math.ceil(nombres.size / 3) * 3);
        for (let index = nombres.size; index < capacite; index++) liste.append(caseVide('grimoire-case-cercle-libre'));
    }

    function preparerPagesParchemins() {
        const cartes = new Map();
        const parcheminsParPage = 4;
        const suite = document.querySelector('#potion');
        let liste = document.querySelector('#parchemins .grimoire-parchemins');
        for (const [index, parchemin] of parcheminsEgeor.entries()) {
            if (index && index % parcheminsParPage === 0) {
                const page = noeud('section', '', 'grimoire-page');
                page.id = 'parchemins-' + (index / parcheminsParPage + 1);
                page.hidden = true;
                page.tabIndex = -1;
                const titre = noeud('h2', 'Parchemins');
                titre.id = 'titre-' + page.id;
                page.setAttribute('aria-labelledby', titre.id);
                liste = noeud('ul', '', 'grimoire-parchemins');
                page.append(titre, liste);
                suite.before(page);
            }
            const entree = noeud('li');
            const bouton = noeud('button', '', 'grimoire-vignette-parchemin');
            bouton.type = 'button';
            bouton.setAttribute('aria-haspopup', 'dialog');
            bouton.setAttribute('aria-controls', dialogueParchemin.id);
            const visuel = noeud('span', '', 'grimoire-vignette-parchemin-visuel');
            visuel.setAttribute('aria-hidden', 'true');
            const etat = noeud('span', '', 'grimoire-etat-parchemin');
            bouton.append(visuel, noeud('span', parchemin.nom, 'grimoire-nom-parchemin'), etat);
            bouton.addEventListener('click', () => ouvrirFicheParchemin(parchemin));
            entree.append(bouton);
            liste.append(entree);
            cartes.set(parchemin.id, { bouton, visuel, etat });
        }
        return cartes;
    }

    function lireParcheminsDuGrimoire() {
        return new Set([...lireParcheminsEgeor(), ...parcheminsEnMemoire]);
    }

    function afficherParchemins(ouverts) {
        for (const parchemin of parcheminsEgeor) {
            const { bouton, visuel, etat } = cartesParchemins.get(parchemin.id);
            const ouvert = ouverts.has(parchemin.id);
            const valeur = ouvert ? 'oui' : 'non';
            if (bouton.dataset.ouvert === valeur) continue;
            bouton.dataset.ouvert = valeur;
            visuel.replaceChildren(faceParcheminEgeor(parchemin, ouvert));
            etat.textContent = ouvert ? '' : 'Scellé';
            if (dialogueParchemin.open && parchemin === parcheminAffiche) {
                afficherEtatFicheParchemin(ouvert);
                if (ouvert) retourParchemin.textContent = 'Le parchemin est révélé.';
            }
        }
    }

    function afficherEtatFicheParchemin(ouvert) {
        const formulaireActif = formulaireParchemin.contains(document.activeElement);
        formulaireParchemin.hidden = ouvert;
        dialogueParchemin.dataset.ouvert = ouvert ? 'oui' : 'non';
        document.querySelector('#grimoire-fiche-parchemin-visuel').replaceChildren(
            ouvert ? lienParcheminCompletEgeor(parcheminAffiche) : faceParcheminEgeor(parcheminAffiche, false)
        );
        if (ouvert && formulaireActif) titreParchemin.focus({ preventScroll: true });
    }

    function ouvrirFicheParchemin(parchemin) {
        parcheminAffiche = parchemin;
        titreParchemin.textContent = parchemin.nom;
        document.querySelector('#grimoire-fiche-parchemin-image').src = 'Images/' + parchemin.image;
        document.querySelector('#grimoire-fiche-parchemin-description').textContent = parchemin.sort;
        document.querySelector('#grimoire-fiche-parchemin-enigme').replaceChildren(
            enigmeParcheminEgeor(parchemin, { lienRecipients: 'mystere-egeor.html#recipient-potion', niveauTitre: 'h3' })
        );
        formulaireParchemin.reset();
        retourParchemin.textContent = '';
        afficherEtatFicheParchemin(cartesParchemins.get(parchemin.id).bouton.dataset.ouvert === 'oui');
        dialogueParchemin.showModal();
        dialogueParchemin.scrollTop = 0;
        titreParchemin.focus({ preventScroll: true });
    }

    function afficherPotion(reussie) {
        const panneau = document.querySelector('#grimoire-potion');
        panneau.replaceChildren();
        if (reussie) {
            panneau.append(portrait('Images/mystere-potion-de-jouvence.webp', 'Une potion rouge et orange luminescente'),
                noeud('p', 'Bravo, tu as réussi à créer la potion de jouvence !', 'grimoire-accomplissement'));
        } else {
            panneau.append(noeud('p', 'Les énigmes des parchemins te guideront vers la recette. Une fois préparée, ta potion apparaîtra sur cette page.'));
        }
    }

    function ouvrirDiplome(id) {
        if (!diplomesObtenus.has(id)) return;
        const diplome = diplomesAcademie[id];
        diplomeAffiche = id;
        dialogueDiplome.dataset.diplome = id;
        titreDiplome.textContent = diplome.titre;
        document.querySelector('#grimoire-fiche-diplome-sceau').textContent = diplome.symbole;
        preparerFormulaireDiplome(dernierNomDiplome ?? profilApprenti?.nom ?? '');
        dialogueDiplome.showModal();
        dialogueDiplome.scrollTop = 0;
        titreDiplome.focus({ preventScroll: true });
    }

    function afficherDiplomes(epreuve, laboratoireReussi, potion) {
        profilApprenti = epreuve?.profil;
        const acquis = new Set();
        if (profilApprenti) acquis.add('apprenti');
        if (laboratoireReussi) acquis.add('elementaliste');
        if (potion) acquis.add('alchimiste');
        if (acquis.size === 3) acquis.add('sorcier');
        if (listeDiplomes.childElementCount && acquis.size === diplomesObtenus.size &&
            [...acquis].every(id => diplomesObtenus.has(id))) return;
        diplomesObtenus = acquis;
        if (dialogueDiplome.open && !acquis.has(diplomeAffiche)) dialogueDiplome.close();

        const elements = [];
        for (const [id, diplome] of Object.entries(diplomesAcademie)) {
            const obtenu = acquis.has(id);
            const entree = noeud('li');
            const carte = noeud(obtenu ? 'button' : 'div', '', 'grimoire-carte-diplome');
            carte.dataset.diplome = id;
            const sceau = noeud('span', diplome.symbole, 'grimoire-sceau-diplome');
            sceau.setAttribute('aria-hidden', 'true');
            const texte = noeud('span', '', 'grimoire-texte-diplome');
            const condition = noeud('span', '', 'grimoire-condition-diplome');
            texte.append(noeud('strong', diplome.titre), condition);
            if (obtenu) {
                carte.type = 'button';
                carte.setAttribute('aria-haspopup', 'dialog');
                carte.setAttribute('aria-controls', dialogueDiplome.id);
                carte.addEventListener('click', () => ouvrirDiplome(id));
                sceau.append(noeud('span', '✓', 'grimoire-coche-diplome'));
                condition.textContent = 'Obtenu pour avoir ' + diplome.motifObtention + '.';
            } else if (diplome.lien) {
                const lien = noeud('a', diplome.condition);
                lien.href = lienParcoursAcademie(diplome.lien);
                condition.append('Pour l’obtenir, tu dois ', lien, '.');
            } else {
                condition.textContent = 'Pour le décrocher, tu dois ' + diplome.condition + '.';
            }
            carte.append(sceau, texte);
            entree.append(carte);
            elements.push(entree);
        }
        listeDiplomes.replaceChildren(...elements);
    }

    function afficherProgression() {
        const registre = lireDecouvertesRuniques();
        const connus = sorts.map(sort => ({ sort, recettes: recettesRuniquesEnregistrees(sort, registre) }))
            .filter(({ recettes }) => recettes.length);
        const idsConnus = new Set(connus.map(({ sort }) => sort.id));
        const parchemins = lireParcheminsDuGrimoire();
        const potion = lirePotionEgeor();
        const epreuve = lireEpreuve();
        document.querySelector('#grimoire-bilan').replaceChildren(
            paire('Sorts découverts', connus.length + ' sur ' + sorts.length),
            paire('Parchemins révélés', parchemins.size + ' sur ' + parcheminsEgeor.length),
            paire('Potion de jouvence', potion ? 'Réussie' : 'À préparer'),
            paire('Épreuve des apprentis', epreuve?.profil ? 'Terminée' : epreuve ? 'En cours' : 'À commencer')
        );
        afficherSorts(connus);
        afficherRunes(idsConnus);
        afficherParchemins(parchemins);
        afficherPotion(potion);
        afficherDiplomes(epreuve, sorts.length > 0 && connus.length === sorts.length, potion);
    }

    function pagesOuvertes(index = indice) {
        if (pageUnique.matches) return [index, index + 1];
        return ouvertures.find(([debut, fin]) => index >= debut && index < fin);
    }

    function animerFeuillet(sens) {
        animation?.cancel();
        if (mouvementReduit.matches) return;
        feuillet.hidden = false;
        feuillet.dataset.sens = sens > 0 ? 'avant' : 'arriere';
        const mobile = pageUnique.matches;
        const angle = sens > 0 ? -1 : 1;
        animation = feuillet.animate(mobile
            ? [{ opacity: 0.65 }, { opacity: 0, transform: 'translateX(' + angle * 9 + '%) skewY(2deg)' }]
            : [{ opacity: 1, transform: 'rotateY(0)' }, { opacity: 0.65, offset: 0.62, transform: 'rotateY(' + angle * 99 + 'deg)' },
                { opacity: 0, transform: 'rotateY(' + angle * 167 + 'deg)' }],
        { duration: mobile ? 220 : 490, easing: 'ease-in-out' });
        animation.onfinish = () => { feuillet.hidden = true; };
    }

    function afficherPages() {
        const [debut, fin] = pagesOuvertes();
        for (const [index, page] of pages.entries()) {
            const masquer = index < debut || index >= fin;
            page.classList.toggle('grimoire-page-droite', !masquer && index > debut);
            if (page.hidden === masquer) continue;
            page.hidden = masquer;
            if (!masquer) page.scrollTop = 0;
        }
        precedente.setAttribute('aria-disabled', String(debut === 0));
        suivante.setAttribute('aria-disabled', String(fin === pages.length));
        const numero = debut + 1;
        pagination.textContent = (numero === fin ? 'Page ' + numero : 'Pages ' + numero + '–' + fin) + ' / ' + pages.length;
    }

    function ouvrirPage(index, viserPage = false) {
        if (index < 0 || index >= pages.length) return;
        const [avant] = pagesOuvertes();
        indice = index;
        if (pagesOuvertes()[0] !== avant) animerFeuillet(indice - avant);
        afficherPages();
        history.replaceState(null, '', '#' + pages[indice].id);
        if (viserPage) pages[indice].focus({ preventScroll: true });
        if (livre.getBoundingClientRect().top < 83) livre.scrollIntoView({ block: 'start' });
    }

    function tourner(sens) {
        const [debut, fin] = pagesOuvertes();
        const cible = sens > 0 ? fin : debut - 1;
        if (cible >= 0 && cible < pages.length) ouvrirPage(pagesOuvertes(cible)[0]);
    }

    precedente.addEventListener('click', () => tourner(-1));
    suivante.addEventListener('click', () => tourner(1));
    dialogueDiplome.addEventListener('close', () => {
        if (dialogueDiplome.open) return;
        diplomeAffiche = undefined;
        preparerFormulaireDiplome();
    });
    formulaireParchemin.addEventListener('submit', evenement => {
        evenement.preventDefault();
        const champ = formulaireParchemin.elements.formule;
        const parchemin = parcheminParFormuleEgeor(champ.value);
        if (parchemin !== parcheminAffiche) {
            retourParchemin.textContent = 'Le sceau reste fermé. Relis la formule inscrite sur ce parchemin et essaie encore.';
            champ.focus();
            return;
        }
        if (!enregistrerParcheminEgeor(parchemin.id, lireParcheminsDuGrimoire())) parcheminsEnMemoire.add(parchemin.id);
        formulaireParchemin.reset();
        afficherProgression();
    });
    livre.addEventListener('click', evenement => {
        const lien = evenement.target.closest('a[href^="#"]');
        if (!lien || evenement.altKey || evenement.ctrlKey || evenement.metaKey || evenement.shiftKey) return;
        evenement.preventDefault();
        ouvrirPage(indiceDuLien(lien.hash), true);
    });
    livre.addEventListener('keydown', evenement => {
        if (evenement.altKey || evenement.ctrlKey || evenement.metaKey || evenement.shiftKey) return;
        if (evenement.key !== 'ArrowLeft' && evenement.key !== 'ArrowRight') return;
        evenement.preventDefault();
        tourner(evenement.key === 'ArrowLeft' ? -1 : 1);
    });
    pageUnique.addEventListener('change', () => {
        animation?.cancel();
        feuillet.hidden = true;
        afficherPages();
    });
    mouvementReduit.addEventListener('change', () => {
        animation?.cancel();
        feuillet.hidden = true;
    });
    window.addEventListener('hashchange', () => {
        indice = indiceDuLien(location.hash);
        afficherPages();
    });
    window.addEventListener('storage', evenement => {
        if ([null, cleGrimoireRunique, cleParchemins, clePotionEgeor, ...Object.values(clesEpreuveApprentis)].includes(evenement.key)) afficherProgression();
    });
    window.addEventListener('pageshow', evenement => {
        if (evenement.persisted) afficherProgression();
    });

    afficherProgression();
    afficherPages();
    commandes.hidden = false;
})();
