'use strict';

async function creerDiplomePdf(dessiner) {
    const toile = document.createElement('canvas');
    toile.width = 2246;
    toile.height = 1588;
    const contexte = toile.getContext('2d');
    contexte.scale(2, 2);
    dessiner(contexte);

    const jpeg = await new Promise((resolve, reject) => {
        toile.toBlob(image => {
            if (image) resolve(image);
            else reject(new Error('Le diplôme n’a pas pu être dessiné.'));
        }, 'image/jpeg', 0.94);
    });
    return encapsulerDiplomePdf(jpeg, toile.width, toile.height);
}

function creerDiplomeApprenti(profil, portrait) {
    return creerDiplomePdf(contexte => dessinerDiplomeApprenti(contexte, profil, portrait));
}

function dessinerDiplomeApprenti(contexte, profil, portrait) {
    const centre = 561.5;
    const fond = contexte.createRadialGradient(centre, 360, 140, centre, 390, 690);
    fond.addColorStop(0, '#fff3d4');
    fond.addColorStop(1, '#e3b87c');
    contexte.fillStyle = fond;
    contexte.fillRect(0, 0, 1123, 794);

    contexte.strokeStyle = '#754c2b';
    contexte.lineWidth = 2.5;
    contexte.strokeRect(29, 29, 1065, 736);
    contexte.lineWidth = 1;
    contexte.strokeRect(39, 39, 1045, 716);
    contexte.strokeRect(46, 46, 1031, 702);

    function losange(x, y, rayon) {
        contexte.beginPath();
        contexte.moveTo(x, y - rayon);
        contexte.lineTo(x + rayon, y);
        contexte.lineTo(x, y + rayon);
        contexte.lineTo(x - rayon, y);
        contexte.closePath();
        contexte.fill();
    }

    contexte.fillStyle = '#754c2b';
    for (const x of [46, 1077]) {
        for (const y of [46, 748]) losange(x, y, 10);
    }

    function ecrire(texte, x, y, taille, couleur = '#352013', style = '', largeur = 940) {
        contexte.font = (style + ' ' + taille + 'px Georgia, serif').trim();
        contexte.fillStyle = couleur;
        contexte.textAlign = 'center';
        contexte.fillText(texte, x, y, largeur);
    }

    ecrire('L’ACADÉMIE D’EGÉOR', centre, 112, 23, '#754c2b', 'bold');
    ecrire('Diplôme d’apprenti sorcier', centre, 197, 62, '#391d13', 'bold');
    ecrire('L’Académie reconnaît les talents de', centre, 273, 25);
    ecrire(profil.nom, centre, 359, 69, '#792f24', 'italic', 880);
    contexte.fillStyle = '#754c2b';
    contexte.fillRect(centre - 210, 385, 420, 1);
    losange(centre, 385, 5);
    ecrire('qui a franchi les quatre épreuves d’Egéor.', centre, 440, 26);

    ecrire('ÉLÉMENT DE PRÉDILECTION', 310, 530, 17, '#754c2b', 'bold');
    ecrire(profil.element, 310, 570, 32, '#391d13', 'bold');
    ecrire('COMPAGNON MAGIQUE', 813, 530, 17, '#754c2b', 'bold');
    ecrire(profil.compagnon, 813, 570, 32, '#391d13', 'bold');

    if (portrait) {
        dessinerPortraitDiplome(contexte, portrait, centre, 551);
    } else {
        contexte.fillStyle = '#803329';
        contexte.beginPath();
        contexte.arc(centre, 551, 42, 0, 2 * Math.PI);
        contexte.fill();
        contexte.strokeStyle = '#f4ce90';
        contexte.lineWidth = 2;
        contexte.beginPath();
        contexte.arc(centre, 551, 35, 0, 2 * Math.PI);
        contexte.stroke();
        contexte.fillStyle = '#f4ce90';
        losange(centre, 551, 15);
    }

    const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(profil.date));
    ecrire('Admis à l’Académie le ' + date, centre, 660, 22);
    ecrire('Maître Egéor', centre, 708, 30, '#792f24', 'italic');
}

function dessinerPortraitDiplome(contexte, portrait, x, y, { rayon = 66, cadre = '#803329', bord = '#f4ce90' } = {}) {
    const cote = Math.min(portrait.width, portrait.height);
    const gauche = (portrait.width - cote) / 2;
    const haut = (portrait.height - cote) / 2;

    contexte.save();
    contexte.fillStyle = cadre;
    contexte.beginPath();
    contexte.arc(x, y, rayon + 6, 0, 2 * Math.PI);
    contexte.fill();
    contexte.strokeStyle = bord;
    contexte.lineWidth = 2;
    contexte.beginPath();
    contexte.arc(x, y, rayon + 2, 0, 2 * Math.PI);
    contexte.stroke();
    contexte.beginPath();
    contexte.arc(x, y, rayon, 0, 2 * Math.PI);
    contexte.clip();
    contexte.fillStyle = '#fff3d4';
    contexte.fillRect(x - rayon, y - rayon, 2 * rayon, 2 * rayon);
    contexte.drawImage(portrait, gauche, haut, cote, cote,
        x - rayon, y - rayon, 2 * rayon, 2 * rayon);
    contexte.restore();
}

function installerFormulaireDiplome(formulaire, preparerExport, apresExport = () => {}) {
    const champ = formulaire.elements.nom;
    const photo = formulaire.elements.photo;
    const retirer = formulaire.querySelector('[data-retirer-photo]');
    const telecharger = formulaire.querySelector('button[type="submit"]');
    const resultat = formulaire.querySelector('[role="status"]');
    let version = 0;

    function effacerPhoto() {
        photo.value = '';
        retirer.hidden = true;
    }

    function occuper(enCours) {
        telecharger.disabled = enCours;
        photo.disabled = enCours;
        retirer.disabled = enCours;
    }

    function reinitialiser(nom = '') {
        version++;
        formulaire.reset();
        champ.value = nom;
        champ.setCustomValidity('');
        resultat.textContent = '';
        effacerPhoto();
        occuper(false);
    }

    champ.addEventListener('input', () => champ.setCustomValidity(''));
    photo.addEventListener('change', () => {
        retirer.hidden = !photo.files.length;
        resultat.textContent = '';
    });
    retirer.addEventListener('click', () => {
        effacerPhoto();
        resultat.textContent = '';
        photo.focus();
    });
    formulaire.addEventListener('submit', async evenement => {
        evenement.preventDefault();
        if (telecharger.disabled) return;
        const nom = champ.value.trim();
        if (!nom) {
            champ.setCustomValidity('Inscris ton prénom ou ton nom de sorcier.');
            champ.reportValidity();
            return;
        }
        const exportation = preparerExport(nom);
        if (!exportation) return;
        const enCours = version;
        const fichierPhoto = photo.files[0];
        let portrait;
        occuper(true);
        try {
            if (fichierPhoto) {
                try {
                    portrait = await createImageBitmap(fichierPhoto);
                } catch {
                    if (enCours === version) {
                        resultat.textContent = 'Cette photo n’a pas pu être ouverte. Choisis une image JPG, PNG ou WebP, ou retire la photo.';
                    }
                    return;
                }
            }
            if (enCours !== version) return;
            const pdf = await exportation.generer(portrait);
            if (enCours !== version) return;
            const url = URL.createObjectURL(pdf);
            const lien = document.createElement('a');
            lien.href = url;
            lien.download = exportation.nomFichier;
            formulaire.append(lien);
            lien.click();
            lien.remove();
            setTimeout(() => URL.revokeObjectURL(url), 30000);
            effacerPhoto();
            resultat.textContent = 'Ton diplôme est prêt.';
            apresExport(nom);
        } catch {
            if (enCours === version) resultat.textContent = 'Le diplôme n’a pas pu être préparé. Tu peux réessayer.';
        } finally {
            portrait?.close();
            if (enCours === version) occuper(false);
        }
    });

    return reinitialiser;
}

function encapsulerDiplomePdf(image, largeur, hauteur) {
    // Une page A4 paysage, contenant le dessin du diplôme en pleine page.
    const encodeur = new TextEncoder();
    const morceaux = [];
    const positions = [0];
    let position = 0;

    function ajouter(partie) {
        const octets = typeof partie === 'string' ? encodeur.encode(partie) : partie;
        morceaux.push(octets);
        position += octets.size ?? octets.byteLength;
    }

    function objet(...parties) {
        const numero = positions.length;
        positions.push(position);
        ajouter(numero + ' 0 obj\n');
        parties.forEach(ajouter);
        ajouter('\nendobj\n');
    }

    ajouter('%PDF-1.4\n');
    objet('<< /Type /Catalog /Pages 2 0 R >>');
    objet('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    objet('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Diplome 4 0 R >> >> /Contents 5 0 R >>');
    objet('<< /Type /XObject /Subtype /Image /Width ' + largeur + ' /Height ' + hauteur
        + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + image.size
        + ' >>\nstream\n', image, '\nendstream');
    const contenu = 'q\n841.89 0 0 595.28 0 0 cm\n/Diplome Do\nQ\n';
    objet('<< /Length ' + contenu.length + ' >>\nstream\n' + contenu + 'endstream');
    const debutIndex = position;
    ajouter('xref\n0 ' + positions.length + '\n0000000000 65535 f \n');
    for (const offset of positions.slice(1)) {
        ajouter(String(offset).padStart(10, '0') + ' 00000 n \n');
    }
    ajouter('trailer\n<< /Size ' + positions.length + ' /Root 1 0 R >>\nstartxref\n' + debutIndex + '\n%%EOF\n');
    return new Blob(morceaux, { type: 'application/pdf' });
}
