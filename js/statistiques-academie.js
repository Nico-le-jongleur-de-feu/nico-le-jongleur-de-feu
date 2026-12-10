'use strict';

const statistiquesAcademie = (() => {
    // Renseigner l’URL du collecteur uniquement lors de l’activation du service.
    const collecteurPublic = '';
    const collecteur = location.origin === 'http://127.0.0.1:17840'
        ? '/statistiques/evenement' : collecteurPublic;
    const cleAccord = 'academie-egeor.accord-statistiques.v1';
    const cleCompteursEpreuve = 'academie-egeor.statistiques.v1';

    function accordDonne() {
        try {
            return localStorage.getItem(cleAccord) === 'oui';
        } catch {
            return false;
        }
    }

    function envoyer(evenement, detail) {
        if (!collecteur) return;
        fetch(collecteur, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ evenement, detail }),
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true
        }).catch(() => {
            // Une statistique manquante n’empêche jamais de continuer le jeu.
        });
    }

    function noter(evenement, detail = 'total') {
        if (accordDonne()) envoyer(evenement, detail);
    }

    function noterEpreuve(evenement, detail) {
        try {
            const compteurs = JSON.parse(localStorage.getItem(cleCompteursEpreuve)) ?? {};
            const details = compteurs[evenement] ?? {};
            details[detail] = (details[detail] ?? 0) + 1;
            compteurs[evenement] = details;
            localStorage.setItem(cleCompteursEpreuve, JSON.stringify(compteurs));
        } catch {
            // Le jeu continue si le navigateur bloque le stockage.
        }
        envoyer(evenement, detail);
    }

    function afficherChoix() {
        const zone = document.querySelector('[data-statistiques-academie]');
        if (!collecteur || !zone) return;
        const panneau = document.createElement('details');
        panneau.className = 'academie-statistiques';
        const titre = document.createElement('summary');
        titre.textContent = 'Statistiques de jeu';
        const explication = document.createElement('p');
        explication.textContent = 'Si tu souhaites participer, seules tes actions de jeu alimenteront des compteurs globaux. Tu peux changer d’avis ici à tout moment.';
        const etiquette = document.createElement('label');
        const caseAccord = document.createElement('input');
        caseAccord.type = 'checkbox';
        caseAccord.checked = accordDonne();
        const retour = document.createElement('span');
        retour.setAttribute('role', 'status');
        etiquette.append(caseAccord, ' Participer aux statistiques');
        panneau.append(titre, explication, etiquette, retour);
        zone.append(panneau);

        caseAccord.addEventListener('change', () => {
            try {
                localStorage.setItem(cleAccord, caseAccord.checked ? 'oui' : 'non');
                retour.textContent = '';
            } catch {
                caseAccord.checked = false;
                retour.textContent = 'Ton navigateur ne peut pas mémoriser ce choix.';
            }
        });
        window.addEventListener('storage', evenement => {
            if (evenement.key === cleAccord || evenement.key === null) caseAccord.checked = accordDonne();
        });
    }

    afficherChoix();
    return { noter, noterEpreuve };
})();
