'use strict';

function elementRunique(balise, texte, classe) {
    const element = document.createElement(balise);
    if (texte) element.textContent = texte;
    if (classe) element.className = classe;
    return element;
}

function dessinerGlyphe(symbole, rune) {
    const glyphe = rune?.icone
        ? elementRunique('span', '', 'labo-glyphe-' + rune.icone)
        : rune?.symbole ?? '+';
    if (rune?.icone === 'convergence' || rune?.icone === 'dispersion') {
        for (let direction = 0; direction < 4; direction++) {
            glyphe.append(elementRunique('span', '', 'labo-fleche-radiale'));
        }
    }
    symbole.replaceChildren(glyphe);
    symbole.classList.toggle('labo-glyphe-secondaire', rune?.secondaire === true);
}

function symboleRunique(famille, rune) {
    const symbole = elementRunique('span', '', 'labo-glyphe labo-cadre-' + grammaireRunique.familles[famille].cadre);
    symbole.setAttribute('aria-hidden', 'true');
    dessinerGlyphe(symbole, rune);
    return symbole;
}

function pointsDuCercle(nombre) {
    if (nombre === 1) return [{ x: 50, y: 50 }];
    if (nombre === 2) return [{ x: 24, y: 50 }, { x: 76, y: 50 }];
    const angleInitial = nombre === 4 ? -3 * Math.PI / 4 : -Math.PI / 2;
    const rayon = nombre === 4 ? 36 : 31;
    return Array.from({ length: nombre }, (_, indice) => {
        const angle = angleInitial + indice * 2 * Math.PI / nombre;
        return { x: 50 + rayon * Math.cos(angle), y: 50 + rayon * Math.sin(angle) };
    });
}

function placerSurCercle(noeud, point) {
    noeud.style.setProperty('--x', point.x + '%');
    noeud.style.setProperty('--y', point.y + '%');
}

function liaisonsDuCercle(nombre) {
    const longueur = nombre < 3 ? nombre - 1 : nombre;
    const liaisons = Array.from({ length: longueur }, (_, indice) => [indice, (indice + 1) % nombre]);
    if (nombre === 4) liaisons.push([0, 2], [1, 3]);
    if (nombre === 5) {
        for (let indice = 0; indice < nombre; indice++) liaisons.push([indice, (indice + 2) % nombre]);
    }
    return liaisons;
}

function tracerCercleRunique(famillesPhase, nom) {
    const cercle = elementRunique('div', '', 'labo-cercle');
    cercle.setAttribute('role', 'group');
    cercle.setAttribute('aria-label', nom);
    const nombre = famillesPhase.length;
    let points = pointsDuCercle(nombre);
    if (nombre === 3 && famillesPhase[1] === famillesPhase[2]) {
        [points[1], points[2]] = [points[2], points[1]];
    }
    if (nombre === 5 && famillesPhase[0] === famillesPhase[1] && famillesPhase[3] === famillesPhase[4]) {
        const [haut, hautDroit, basDroit, basGauche, hautGauche] = points;
        points = [hautGauche, hautDroit, haut, basGauche, basDroit];
    }

    for (const [origine, destination] of liaisonsDuCercle(nombre)) {
        const depart = points[origine];
        const arrivee = points[destination];
        const dx = arrivee.x - depart.x;
        const dy = arrivee.y - depart.y;
        const trait = elementRunique('span', '', 'labo-connecteur');
        trait.setAttribute('aria-hidden', 'true');
        placerSurCercle(trait, depart);
        trait.style.setProperty('--longueur', Math.hypot(dx, dy) + '%');
        trait.style.setProperty('--angle', Math.atan2(dy, dx) + 'rad');
        cercle.append(trait);
    }

    return { cercle, points };
}
