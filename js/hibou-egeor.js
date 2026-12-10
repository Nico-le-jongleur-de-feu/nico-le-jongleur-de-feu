'use strict';

(() => {
    const formulaire = document.querySelector('#hibou-formulaire');
    const dessin = formulaire.elements.dessin;
    const accord = formulaire.elements.autorisation_galerie;
    const zoneAccord = document.querySelector('#hibou-accord');
    const erreurDessin = document.querySelector('#hibou-erreur-dessin');
    const bouton = formulaire.querySelector('button[type="submit"]');
    const retour = document.querySelector('#hibou-etat');
    const limiteDessin = 10_000_000;
    const typesDessin = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

    const apercuLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const renvoiApresEnvoi = formulaire.elements.namedItem('_next');
    if (apercuLocal) {
        renvoiApresEnvoi.disabled = true;
    } else {
        renvoiApresEnvoi.value = lienParcoursAcademie(renvoiApresEnvoi.value);
    }

    function messageDessin(fichier) {
        if (!fichier) return '';
        if (fichier.size > limiteDessin) return 'Choisis un dessin de 10 Mo maximum.';
        const typeConnu = fichier.type && fichier.type !== 'application/octet-stream';
        const formatAccepte = typeConnu ? typesDessin.has(fichier.type) : /\.(jpe?g|png|webp|pdf)$/i.test(fichier.name);
        if (!fichier.size || !formatAccepte) return 'Choisis un dessin au format JPG, PNG, WebP ou PDF.';
        return '';
    }

    function actualiserDessin() {
        const fichier = dessin.files[0];
        const erreur = messageDessin(fichier);
        dessin.setCustomValidity(erreur);
        erreurDessin.textContent = erreur;
        if (erreur) dessin.setAttribute('aria-invalid', 'true');
        else dessin.removeAttribute('aria-invalid');
        accord.disabled = !fichier || Boolean(erreur);
        zoneAccord.hidden = accord.disabled;
    }

    const envoiConfirme = new URLSearchParams(location.search).get('hibou') === 'envoye';
    if (envoiConfirme) {
        retour.textContent = 'Ton hibou est parti ! Egéor pourra te répondre à l’adresse indiquée.';
    }

    dessin.addEventListener('change', () => {
        accord.checked = false;
        actualiserDessin();
    });
    actualiserDessin();

    formulaire.addEventListener('formdata', ({ formData }) => {
        if (dessin.files.length) {
            formData.set('autorisation_galerie', accord.checked ? 'Oui' : 'Non');
        } else {
            formData.delete('dessin');
        }
    });

    formulaire.addEventListener('submit', evenement => {
        if (bouton.disabled) {
            evenement.preventDefault();
            return;
        }
        bouton.disabled = true;
        retour.textContent = '';
    });

    window.addEventListener('pageshow', () => {
        bouton.disabled = false;
        actualiserDessin();
    });
})();
