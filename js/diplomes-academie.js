'use strict';

const diplomesAcademie = {
    apprenti: {
        titre: 'Diplôme d’apprenti sorcier',
        symbole: '✦',
        nomFichier: 'diplome-apprenti-sorcier-egeor.pdf',
        condition: 'réussir l’Épreuve des apprentis',
        motifObtention: 'réussi l’Épreuve des apprentis',
        lien: 'epreuve-des-apprentis.html#grimoire-epreuve'
    },
    elementaliste: {
        titre: 'Diplôme d’élémentaliste',
        symbole: '◇',
        nomFichier: 'diplome-elementaliste-egeor.pdf',
        condition: 'réussir chaque sort du Laboratoire runique',
        motifObtention: 'réussi chaque sort du Laboratoire runique',
        lien: 'laboratoire-runique.html#atelier',
        accomplissement: 'A maîtrisé les sorts du Laboratoire runique.',
        fond: '#eff6df', ombre: '#a9cbc6', encre: '#1e4240', ornement: '#477774',
        x: 741, largeur: 590, motif: dessinerRosaceDiplome
    },
    alchimiste: {
        titre: 'Diplôme d’alchimiste',
        symbole: '⚗',
        nomFichier: 'diplome-alchimiste-egeor.pdf',
        condition: 'créer la potion de jouvence',
        motifObtention: 'créé la potion de jouvence',
        lien: 'mystere-egeor.html#potion',
        accomplissement: 'A créé la potion de jouvence.',
        fond: '#fff2d1', ombre: '#d9a782', encre: '#54283d', ornement: '#965949',
        x: 389, largeur: 580, motif: dessinerFioleDiplome
    },
    sorcier: {
        titre: 'Diplôme de sorcier',
        symbole: '✧',
        nomFichier: 'diplome-sorcier-egeor.pdf',
        condition: 'obtenir les trois diplômes précédents',
        motifObtention: 'décroché les trois diplômes précédents',
        accomplissement: 'A réussi l’Épreuve des apprentis, le Laboratoire runique',
        suiteAccomplissement: 'et la préparation de la potion de jouvence.',
        fond: '#304567', ombre: '#121b30', encre: '#fff0cc', ornement: '#dda965',
        x: 561.5, largeur: 850, motif: dessinerCielDiplome
    }
};

function ecrireSurDiplome(contexte, texte, x, y, taille, couleur, style = '', largeur = 940) {
    contexte.font = (style + ' ' + taille + 'px Georgia, serif').trim();
    contexte.textAlign = 'center';
    contexte.fillStyle = couleur;
    contexte.fillText(texte, x, y, largeur);
}

function cercleDiplome(contexte, x, y, rayon) {
    contexte.beginPath();
    contexte.arc(x, y, rayon, 0, 2 * Math.PI);
}

function dessinerRosaceDiplome(contexte, theme) {
    contexte.strokeStyle = theme.ornement;
    contexte.lineWidth = 2;
    contexte.strokeRect(65, 66, 277, 662);
    for (const rayon of [60, 106, 123]) {
        cercleDiplome(contexte, 203, 397, rayon);
        contexte.stroke();
    }
    contexte.beginPath();
    contexte.moveTo(203, 291);
    contexte.lineTo(309, 397);
    contexte.lineTo(203, 503);
    contexte.lineTo(97, 397);
    contexte.closePath();
    contexte.stroke();
    const reperes = [
        { x: 203, y: 291, signe: '▲', couleur: '#913a38' },
        { x: 309, y: 397, signe: '≋', couleur: '#416d76' },
        { x: 203, y: 503, signe: '▼', couleur: '#356381' },
        { x: 97, y: 397, signe: '◆', couleur: '#805937' }
    ];
    for (const { x, y, signe, couleur } of reperes) {
        cercleDiplome(contexte, x, y, 24);
        contexte.fillStyle = theme.fond;
        contexte.fill();
        contexte.stroke();
        ecrireSurDiplome(contexte, signe, x, y + 9, 24, couleur, 'bold');
    }
    ecrireSurDiplome(contexte, '◇', 203, 416, 53, theme.encre, 'bold');
    ecrireSurDiplome(contexte, 'FEU · AIR · EAU · TERRE', 203, 587, 17, theme.encre, 'bold');
}

function dessinerFioleDiplome(contexte, theme) {
    contexte.strokeStyle = theme.ornement;
    contexte.lineWidth = 2;
    contexte.beginPath();
    contexte.moveTo(723, 666);
    contexte.lineTo(723, 299);
    contexte.bezierCurveTo(723, 91, 1040, 91, 1040, 299);
    contexte.lineTo(1040, 666);
    contexte.closePath();
    contexte.stroke();

    contexte.beginPath();
    contexte.moveTo(849, 245);
    contexte.lineTo(915, 245);
    contexte.lineTo(915, 347);
    contexte.bezierCurveTo(915, 393, 982, 417, 981, 500);
    contexte.bezierCurveTo(979, 622, 785, 622, 783, 500);
    contexte.bezierCurveTo(782, 417, 849, 393, 849, 347);
    contexte.closePath();
    contexte.save();
    contexte.clip();
    contexte.fillStyle = '#fff2d3';
    contexte.fillRect(780, 242, 205, 360);
    const elixir = contexte.createLinearGradient(0, 450, 0, 600);
    elixir.addColorStop(0, '#ffb544');
    elixir.addColorStop(1, '#a74549');
    contexte.fillStyle = elixir;
    contexte.fillRect(780, 450, 205, 150);
    contexte.restore();
    contexte.strokeStyle = theme.encre;
    contexte.lineWidth = 4;
    contexte.stroke();
    contexte.fillStyle = '#b5744c';
    contexte.fillRect(840, 234, 84, 18);
    for (const [x, y, rayon] of [[860, 523, 13], [911, 489, 8], [885, 421, 11], [904, 388, 6], [878, 357, 7]]) {
        cercleDiplome(contexte, x, y, rayon);
        contexte.strokeStyle = '#d2935c';
        contexte.lineWidth = 2;
        contexte.stroke();
    }
    ecrireSurDiplome(contexte, '✧', 882, 173, 35, theme.ornement);
}

function dessinerCielDiplome(contexte, theme) {
    contexte.strokeStyle = theme.ornement;
    contexte.lineWidth = 1.5;
    contexte.beginPath();
    contexte.moveTo(69, 690);
    contexte.lineTo(69, 310);
    contexte.bezierCurveTo(69, 123, 241, 97, 397, 79);
    contexte.moveTo(1054, 690);
    contexte.lineTo(1054, 310);
    contexte.bezierCurveTo(1054, 123, 882, 97, 726, 79);
    contexte.stroke();
    for (const [x, y] of [[130, 300], [202, 207], [158, 479], [949, 307], [894, 210], [972, 477]]) {
        ecrireSurDiplome(contexte, '✦', x, y, 22, theme.ornement);
    }
    for (const [x, signe] of [[355, '✦'], [561.5, '◇'], [768, '⚗']]) {
        cercleDiplome(contexte, x, 632, 27);
        contexte.stroke();
        ecrireSurDiplome(contexte, signe, x, 641, 25, theme.encre);
    }
}

function creerDiplomeAcademie(id, profil, portrait) {
    if (id === 'apprenti') return creerDiplomeApprenti(profil, portrait);
    const theme = diplomesAcademie[id];
    return creerDiplomePdf(contexte => {
        const fond = contexte.createRadialGradient(theme.x, 320, 95, 561.5, 397, 695);
        fond.addColorStop(0, theme.fond);
        fond.addColorStop(1, theme.ombre);
        contexte.fillStyle = fond;
        contexte.fillRect(0, 0, 1123, 794);
        contexte.strokeStyle = theme.ornement;
        contexte.lineWidth = 2;
        contexte.strokeRect(32, 32, 1059, 730);
        contexte.lineWidth = 1;
        contexte.strokeRect(43, 43, 1037, 708);
        theme.motif(contexte, theme);

        const texte = (phrase, y, taille, style = '', couleur = theme.encre) =>
            ecrireSurDiplome(contexte, phrase, theme.x, y, taille, couleur, style, theme.largeur);
        texte('L’ACADÉMIE D’EGÉOR', 121, 21, 'bold');
        texte(theme.titre, 208, 54, 'bold');
        texte('Décerné à', 273, 24);
        texte(profil.nom, 351, 66, 'italic');
        contexte.fillStyle = theme.ornement;
        contexte.fillRect(theme.x - 150, 374, 300, 1.5);
        texte(theme.accomplissement, 418, 24);
        if (theme.suiteAccomplissement) texte(theme.suiteAccomplissement, 450, 24);
        if (portrait) {
            dessinerPortraitDiplome(contexte, portrait, theme.x, 528, { rayon: 51, cadre: theme.encre, bord: theme.ornement });
        } else {
            cercleDiplome(contexte, theme.x, 528, 36);
            contexte.strokeStyle = theme.ornement;
            contexte.lineWidth = 2;
            contexte.stroke();
            texte(theme.symbole, 543, 43);
        }
        if (id === 'sorcier') {
            texte('Maître Egéor', 705, 27, 'italic');
        } else {
            texte('Maître Egéor', 657, 30, 'italic');
        }
        const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(profil.date));
        texte('Édité le ' + date, 730, 19);
    });
}
