'use strict';

const cleGrimoireRunique = 'academie-egeor.grimoire-runique.v1';

function lireDecouvertesRuniques() {
    try {
        return JSON.parse(localStorage.getItem(cleGrimoireRunique)) ?? {};
    } catch {
        return {};
    }
}

function recettesRuniquesEnregistrees(sort, registre) {
    const ids = registre[sort.id];
    if (!Array.isArray(ids)) return [];
    return sort.recettes.filter(recette =>
        ids.includes(recette.id) || recette.anciensIds?.some(id => ids.includes(id)));
}

function trouverRune(id) {
    return grammaireRunique.runes.find(rune => rune.id === id);
}

function texteRecette(recette) {
    return recette.phases.map(phase => phase.map(id => trouverRune(id).nom).join(' + ')).join(' → ');
}

function rubriqueDuSort(sort) {
    const elementsParRecette = sort.recettes.map(recette =>
        recette.phases.flat().filter(id => trouverRune(id).famille === 'element'));
    if (elementsParRecette.some(elements => new Set(elements).size > 1)) return 'mixte';
    return elementsParRecette[0][0] ?? 'autres';
}

const grammaireRunique = {
    familles: {
        element: { nom: 'Élément', pluriel: 'Éléments fondamentaux', cadre: 'cercle' },
        forme: { nom: 'Forme', pluriel: 'Formes', cadre: 'carre' },
        mouvement: { nom: 'Mouvement', pluriel: 'Mouvements', cadre: 'losange' },
        modificateur: { nom: 'Modificateur', pluriel: 'Modificateurs', cadre: 'triangle' }
    },

    // Bibliothèque du grimoire. Chaque cercle ne propose que les familles de sa recette.
    runes: [
        { id: 'feu', nom: 'Feu', famille: 'element', symbole: '🔥', definition: 'Chaleur et combustion' },
        { id: 'eau', nom: 'Eau', famille: 'element', symbole: '💧', definition: 'Matière liquide' },
        { id: 'air', nom: 'Air', famille: 'element', symbole: '≋', definition: 'Gaz et atmosphère' },
        { id: 'terre', nom: 'Terre', famille: 'element', symbole: '⛰', definition: 'Matière minérale' },
        {
            id: 'glace', nom: 'Glace', famille: 'element', symbole: '❄︎',
            secondaire: true, debloqueePar: 'ice_wall',
            definition: 'État solide de l’eau',
            decouverte: 'La glace est de l’eau à l’état solide. Tu peux désormais l’utiliser comme un élément. Au laboratoire, on appelle élément secondaire un élément obtenu par transformation.'
        },
        { id: 'sphere', nom: 'Sphère', famille: 'forme', symbole: '◉', definition: 'Volume rond' },
        { id: 'mur', nom: 'Mur', famille: 'forme', symbole: '▤', definition: 'Paroi rectangulaire' },
        { id: 'cone', nom: 'Cône', famille: 'forme', icone: 'cone', definition: 'Volume à pointe et base circulaire' },
        { id: 'projection', nom: 'Projection', famille: 'mouvement', icone: 'fleche-droite', definition: 'Déplacement dirigé vers l’avant' },
        { id: 'chute', nom: 'Chute', famille: 'mouvement', icone: 'fleche-bas', definition: 'Déplacement vers le bas' },
        { id: 'ascension', nom: 'Ascension', famille: 'mouvement', icone: 'fleche-haut', definition: 'Déplacement vers le haut' },
        { id: 'rotation', nom: 'Rotation', famille: 'mouvement', symbole: '↻', definition: 'Rotation autour d’un axe' },
        { id: 'accumulation', nom: 'Convergence', famille: 'mouvement', icone: 'convergence', definition: 'Rassemblement vers un point' },
        { id: 'dispersion', nom: 'Dispersion', famille: 'mouvement', icone: 'dispersion', definition: 'Éloignement depuis un point' },
        { id: 'ondulation', nom: 'Ondulation', famille: 'mouvement', symbole: '∿', definition: 'Mouvement en vague' },
        { id: 'amplificatus', nom: 'Amplificatus', famille: 'modificateur', symbole: '＋', definition: 'Augmente l’énergie' },
        { id: 'absorbis', nom: 'Absorbus', famille: 'modificateur', symbole: '−', definition: 'Retire de l’énergie' },
        { id: 'maxima', nom: 'Maxima', famille: 'modificateur', symbole: '⊕', definition: 'Augmente la quantité' },
        { id: 'minima', nom: 'Minima', famille: 'modificateur', symbole: '⊖', definition: 'Diminue la quantité' },
        { id: 'acceleratus', nom: 'Acceleratus', famille: 'modificateur', symbole: '»', definition: 'Augmente la vitesse' },
        { id: 'lentus', nom: 'Lentus', famille: 'modificateur', symbole: '⇥', definition: 'Diminue la vitesse' },
        { id: 'fragmentus', nom: 'Fragmentus', famille: 'modificateur', symbole: 'ϟ', definition: 'Fragmente la matière' }
    ],

    sorts: [
        {
            id: 'fire_ball',
            nom: 'Boule de feu',
            consigne: 'Un sort peut naître quand tu donnes une forme à un élément. Dans le cercle, choisis d’abord l’élément, puis la forme que tu veux lui donner.',
            // Un cercle par phase. Les familles fixent les emplacements du mode dirigé.
            phases: [['element', 'forme']],
            // Les phases se succèdent. Dans chaque phase, l’ordre des runes est libre.
            recettes: [{ id: 'feu-sphere', phases: [['feu', 'sphere']] }],
            illustration: 'Images/labo-boule-de-feu-parchemin.webp',
            parcheminIntegre: true,
            texteIllustration: 'Boule tourbillonnante de flammes.',
            animation: 'boule-feu',
            reussite: 'Les flammes se rassemblent et restent suspendues en une boule. Voilà ta Boule de feu !',
            science: 'Dans la nature, le feu apparaît lorsqu’un combustible réagit avec un comburant, généralement le dioxygène de l’air, après avoir reçu suffisamment d’énergie pour s’enflammer. C’est le triangle du feu ! La combustion libère de l’énergie sous forme de chaleur et souvent de lumière. Sur Terre, les gaz chauds ont tendance à monter, ce qui donne aux flammes leur forme allongée. C’est donc ta rune Sphère qui, par magie, leur impose cette forme ronde !',
            rates: {
                feu: {
                    mur: 'Pouf ! Le mur de flammes s’est défait et me voilà couvert de suie. Quelle forme pourrait tenir en boule ?',
                    cone: 'Atchoum ! Les flammes se sont éparpillées. Essaie une forme ronde, sans pointe.'
                },
                eau: { defaut: 'Ploc ! Quelques gouttes ont éclaboussé mon établi. Quel élément faudrait-il invoquer pour obtenir des flammes ?' },
                air: { defaut: 'Fouu ! Un courant d’air a soulevé mon chapeau. Cherche un élément qui produit de la chaleur et de la lumière.' },
                terre: { defaut: 'Poc ! Un petit nuage de poussière. Cette fois, il nous faut un élément plus chaud pour former notre boule.' }
            }
        },
        {
            id: 'earth_mound',
            nom: 'Monticule de terre',
            consigne: 'Après avoir donné une forme au feu, essaie avec une autre matière. Imagine un tas large et rond à sa base qui se resserre jusqu’à former une pointe. Quel élément et quelle forme choisirais-tu ?',
            phases: [['element', 'forme']],
            recettes: [{ id: 'terre-cone', phases: [['terre', 'cone']] }],
            illustration: 'Images/labo-monticule-de-terre.webp',
            texteIllustration: 'Un tas de terre à base ronde et au sommet légèrement irrégulier.',
            animation: 'monticule-de-terre',
            dureeDecouverte: 1500,
            reussite: 'Un monticule sort du dallage et quelques grains roulent le long de ses pentes !',
            science: 'Quand on verse du sable au même endroit, les grains s’accumulent en tas. Si une pente devient trop raide, les grains glissent sous l’effet de la gravité. La pente la plus raide à laquelle le tas peut rester stable s’appelle l’angle de repos. La rune Cône donne à ton monticule sa forme générale.',
            rates: {
                terre: {
                    sphere: 'Une boule de terre ! Pour un monticule, cherche une forme qui repose sur une base large et se termine en pointe.',
                    mur: 'La terre s’est dressée en paroi. Notre tas doit avoir une base ronde et un sommet plus étroit.',
                    defaut: 'La terre est bien là. Quelle forme lui donnerait une base ronde et un sommet pointu ?'
                },
                defaut: 'Pour faire un monticule, cherche une matière qu’on trouve sous nos pieds.'
            }
        },
        {
            id: 'earth_wall',
            nom: 'Mur de pierres',
            niveau: 2,
            consigne: 'Tu as donné une forme au feu. Tu peux faire la même chose avec un autre élément. Choisis de quoi faire des blocs, puis la forme qui les assemblera en paroi.',
            phases: [['element', 'forme']],
            recettes: [{ id: 'terre-mur', phases: [['terre', 'mur']] }],
            illustration: 'Images/labo-mur-de-pierres.webp',
            parcheminIntegre: true,
            texteIllustration: 'Un muret de blocs de pierre aux joints décalés.',
            animation: 'mur-de-pierres',
            dureeDecouverte: 1650,
            reussite: 'Les pierres s’élèvent du dallage et forment un mur. Bonne base, apprenti !',
            science: 'La pierre résiste souvent bien à la compression. Cela veut dire qu’elle supporte bien qu’on appuie dessus. Pour qu’un mur tienne debout, il faut aussi une base stable et des pierres bien disposées. Sous l’effet de la gravité, le poids de chaque pierre se transmet aux pierres du dessous. Ta rune Mur assemble les blocs par magie. Les bâtisseurs, eux, doivent penser à la forme et à l’équilibre de leur mur !',
            rates: {
                terre: {
                    sphere: 'Un gros caillou tout rond ! Il risque de rouler. Choisis une forme qui permet aux blocs de former une paroi.',
                    cone: 'Un tas de pierres en pointe ! Pour bâtir un mur droit, il te faut une autre forme.',
                    defaut: 'Les pierres sont là. Quelle forme leur permettrait de s’empiler en une paroi ?'
                },
                feu: { defaut: 'Pouf ! J’ai de la suie jusque sous mon chapeau. Cherche un élément qui donne des blocs solides.' },
                eau: { defaut: 'Ploc ! L’eau s’est étalée sur le sol. Quel élément pourrait former des blocs ?' },
                air: { defaut: 'Un courant d’air a traversé la pièce. Pour poser des blocs, on a besoin d’un élément solide.' }
            }
        },
        {
            id: 'water_fountain',
            nom: 'Fontaine',
            consigne: 'Tu peux aussi donner du mouvement à un élément. Pour la Fontaine, choisis dans le cercle l’élément et le mouvement qui le feront jaillir.',
            phases: [['element', 'mouvement']],
            recettes: [{ id: 'eau-ascension', phases: [['eau', 'ascension']] }],
            illustration: 'Images/labo-fontaine.webp',
            parcheminIntegre: true,
            texteIllustration: 'Jet d’eau au-dessus d’une vasque en pierre.',
            animation: 'fontaine',
            dureeDecouverte: 1600,
            reussite: 'L’eau jaillit, ralentit tout en haut, puis retombe en gouttelettes. Ta fontaine a pris vie !',
            science: 'Sais-tu pourquoi l’eau de ta fontaine finit par retomber ? La gravité attire l’eau vers le sol. Pour la faire monter, il faut lui fournir de l’énergie, par exemple grâce à une pompe ou à une réserve d’eau située plus haut. Une fois sortie du jet, l’eau ralentit en montant, puis retombe. Ta rune Ascension remplace ici l’énergie fournie par une véritable fontaine !',
            rates: {
                eau: {
                    chute: 'Ploc ! L’eau est retombée tout de suite et j’ai les bottes trempées. Comment pourrais-tu d’abord la faire monter ?',
                    defaut: 'Quelques gouttes se sont éparpillées. Pour faire un jet, choisis un mouvement qui les fait monter droit vers le haut.'
                },
                feu: { defaut: 'Pouf ! J’ai invoqué de la fumée et de la suie. De quel élément une fontaine a-t-elle besoin ?' },
                air: { defaut: 'Un souffle m’a soulevé le chapeau. Il manque encore le liquide qui jaillit de la fontaine.' },
                terre: { defaut: 'Des grains de poussière ! Une fontaine a besoin de quelque chose qui coule.' }
            }
        },
        {
            id: 'water_spin',
            nom: 'Tourbillon aquatique',
            consigne: 'Un même élément peut bouger de plusieurs façons. Après avoir fait monter l’eau, trouve le mouvement qui la fait tourner autour d’un axe.',
            phases: [['element', 'mouvement']],
            recettes: [{ id: 'eau-rotation', phases: [['eau', 'rotation']] }],
            illustration: 'Images/labo-tourbillon.webp',
            parcheminIntegre: true,
            texteIllustration: 'L’eau tourne en creusant un entonnoir au centre du tourbillon.',
            animation: 'tourbillon-aquatique',
            dureeDecouverte: 1750,
            reussite: 'L’eau se met à tourner et sa surface se creuse au centre. Voilà ton tourbillon aquatique !',
            science: 'Observe la surface de l’eau. Lorsqu’elle tourne autour d’un axe vertical, elle peut se creuser au centre et remonter sur les bords. La pression de l’eau varie pour permettre ce mouvement circulaire. Tu peux aussi observer des tourbillons dans les rivières, derrière un obstacle ou près d’un passage étroit où l’eau se rassemble. Ta rune Rotation met directement l’eau en mouvement !',
            rates: {
                eau: {
                    ascension: 'Un jet d’eau ! Tu te souviens de la Fontaine. Pour ce sort, l’eau doit tourner autour d’un axe plutôt que monter.',
                    ondulation: 'Une petite vague ! Imagine plutôt l’eau qui décrit des cercles autour d’un même point.',
                    defaut: 'Des gouttes se sont éparpillées. Quel mouvement ferait tourner l’eau autour d’un axe ?'
                },
                feu: { defaut: 'Pouf ! Bien joué pour la fumée, mais notre tourbillon doit être fait d’eau.' },
                air: { defaut: 'Mon chapeau a frissonné. Pour ce tourbillon, cherche un élément liquide.' },
                terre: { defaut: 'La poussière s’est envolée. Il nous faut un élément liquide pour obtenir le tourbillon aquatique.' }
            }
        },
        {
            id: 'air_gust',
            nom: 'Bourrasque',
            consigne: 'Même un élément invisible peut se mettre en mouvement. Imagine des feuilles emportées droit devant toi, puis compose le sort qui les ferait voler.',
            phases: [['element', 'mouvement']],
            recettes: [{ id: 'air-projection', phases: [['air', 'projection']] }],
            illustration: 'Images/labo-bourrasque.webp',
            parcheminIntegre: true,
            texteIllustration: 'Un courant d’air emporte des feuilles de gauche à droite.',
            animation: 'bourrasque',
            dureeDecouverte: 1950,
            reussite: 'Un souffle file droit devant la baguette et emporte les feuilles. Tu as invoqué une bourrasque !',
            science: 'Le vent est de l’air en mouvement ! Lorsque la pression atmosphérique n’est pas identique partout, une force pousse l’air des zones de haute pression vers les zones de basse pression. La rotation de la Terre et les obstacles modifient ensuite sa direction. Une bourrasque est une augmentation soudaine et brève du vent. Ta rune Projection impose ici directement le déplacement de l’air.',
            rates: {
                air: {
                    rotation: 'Le courant essaie de tourner. Pour une bourrasque, dirige-le droit devant la baguette.',
                    ascension: 'Le souffle a poussé vers le plafond. Pour emporter ces feuilles devant toi, cherche un mouvement horizontal.',
                    defaut: 'Un petit souffle, mais mes feuilles sont encore là ! Il faut envoyer l’air droit devant toi.'
                },
                eau: { defaut: 'Une douche surprise ! Pour emporter des feuilles avec le vent, quel élément faut-il ?' },
                feu: { defaut: 'Pouf ! De la suie jusque dans mes sourcils. Une bourrasque, c’est le vent qui se met en mouvement.' },
                terre: { defaut: 'J’ai soulevé un peu de poussière. Quel élément invisible la mettrait en mouvement ?' }
            }
        },
        {
            id: 'earth_tremor',
            nom: 'Secousse',
            consigne: 'Après avoir fait danser les feuilles, essaie de faire frissonner le sol du laboratoire. Choisis l’élément sous tes pieds et le mouvement qui se propage comme des rides à la surface de l’eau.',
            phases: [['element', 'mouvement']],
            recettes: [{ id: 'terre-ondulation', phases: [['terre', 'ondulation']] }],
            illustration: 'Images/labo-secousse.webp',
            texteIllustration: 'Des dalles et de petits cailloux vibrent au passage d’une onde.',
            animation: 'secousse',
            dureeDecouverte: 1450,
            reussite: 'Les dalles ont frémi sous mes bottes. Tu as invoqué une Secousse !',
            science: 'Lors d’un séisme, des roches peuvent glisser brusquement le long d’une fracture appelée faille. L’énergie libérée se propage sous forme d’ondes sismiques. Quand elles atteignent la surface, elles font vibrer le sol. Imagine les petites rides qui s’éloignent d’un caillou tombé dans l’eau. Ta rune Ondulation imite ces vibrations dans le laboratoire !',
            rates: {
                terre: {
                    projection: 'La poussière est partie droit devant. Pour une secousse, imagine un frémissement qui se propage dans le sol.',
                    rotation: 'Les cailloux tournent sur place. Cherche un mouvement qui se transmet à travers les dalles.',
                    defaut: 'Tu as trouvé de quoi faire trembler le sol. Quel mouvement ressemble à une petite vague ?'
                },
                eau: { defaut: 'L’eau clapote ! Pour faire trembler les dalles, intéresse-toi à ce qu’il y a sous tes pieds.' },
                air: { defaut: 'Mon chapeau a bougé, mais le sol n’a pas frémi. Il faut agir sur ce qui forme les dalles.' },
                feu: { defaut: 'Pouf ! Les braises crépitent. Pour une secousse, fais plutôt vibrer la matière sous tes pieds.' },
                glace: { defaut: 'Un craquement de glace ! Essaie de faire vibrer les pierres du laboratoire.' }
            }
        },
        {
            id: 'fire_dragon', // Conservé pour les découvertes déjà enregistrées.
            nom: 'Lance flamme',
            consigne: 'Un sort peut combiner un élément, une forme et un mouvement. Imagine des flammes qui partent d’un point, s’élargissent et filent droit devant. Quelles runes leur donneraient cette forme et ce mouvement ?',
            phases: [['element', 'forme', 'mouvement']],
            recettes: [{ id: 'feu-cone-projection', phases: [['feu', 'cone', 'projection']] }],
            illustration: 'Images/labo-lance-flamme.webp',
            texteIllustration: 'Un jet de flammes rouges et dorées s’élargit en cône.',
            animation: 'lance-flamme',
            dureeDecouverte: 1950,
            reussite: 'Les flammes jaillissent droit devant la baguette et s’élargissent en cône. Tu as réussi ton Lance flamme !',
            science: 'Quand un jet de gaz avance, il entraîne une partie de l’air autour de lui et s’élargit. Dans ton sort, la rune Projection dirige le jet droit devant et la rune Cône lui donne sa forme.',
            rates: {
                feu: {
                    sphere: 'Tu retrouves la Boule de feu ! Pour le Lance flamme, cherche une forme qui part d’un point et s’élargit.',
                    mur: 'Attention à la suie ! Les flammes doivent s’élargir en avançant.',
                    ascension: 'Les flammes montent vers les poutres. Pour réussir ton jet, dirige-les droit devant toi.',
                    rotation: 'Les flammes tournent autour de la baguette. Comment pourrais-tu les envoyer droit devant ?',
                    defaut: 'Le feu est bien là. Choisis une forme qui s’évase et un mouvement qui la dirige vers l’avant.'
                },
                eau: { defaut: 'Ploc ! Voilà un jet d’eau. Quel élément faut-il pour obtenir des flammes ?' },
                air: { defaut: 'Un bon coup de vent ! Il manque l’élément qui donne sa lumière et sa chaleur au jet.' },
                terre: { defaut: 'Un nuage de poussière ! Quel élément te permettrait de projeter des flammes ?' }
            }
        },
        {
            id: 'air_tornado',
            nom: 'Tornade',
            consigne: 'Continuons avec les sorts à trois runes. Avec quel élément, quelle forme et quel mouvement pourrais-tu créer un entonnoir de vent qui tourne sur lui-même ?',
            phases: [['element', 'forme', 'mouvement']],
            recettes: [{ id: 'air-cone-rotation', phases: [['air', 'cone', 'rotation']] }],
            illustration: 'Images/labo-tornade.webp',
            texteIllustration: 'Un entonnoir de vent tourne autour de son axe et soulève des feuilles.',
            animation: 'tornade',
            dureeDecouverte: 2300,
            reussite: 'Le vent s’enroule en entonnoir et les feuilles tournent autour de lui. Voilà ta Tornade !',
            science: 'Une tornade est une colonne d’air qui tourne très vite et relie un nuage d’orage au sol. L’air est invisible, mais de minuscules gouttes d’eau peuvent dessiner un entonnoir, et la poussière soulevée peut marquer son passage au sol. Dans ton sort, la rune Cône donne sa forme à l’entonnoir et la rune Rotation fait tourner l’air autour de son axe.',
            rates: {
                air: {
                    sphere: 'Le vent s’est enfermé dans une boule. Cherche une forme large en haut et étroite près du sol.',
                    mur: 'On dirait un rideau de vent ! Imagine plutôt un entonnoir.',
                    projection: 'Le vent est parti tout droit. Pour une tornade, il doit tourner autour d’un axe.',
                    defaut: 'Le vent est bien là. Donne-lui la forme d’un entonnoir et fais-le tourner sur lui-même.'
                },
                feu: { defaut: 'Pouf ! Un tour de suie. Quel élément fait bouger les feuilles quand le vent se lève ?' },
                eau: { defaut: 'Une éclaboussure ! Un tourbillon d’eau et une tornade se ressemblent, mais une tornade se forme dans l’air.' },
                terre: { defaut: 'La poussière peut révéler une tornade. Quel élément la soulève ?' },
                glace: { defaut: 'Quelques flocons tournoient. Cherche l’élément qui les fait danser.' }
            }
        },
        {
            id: 'fire_earth_meteor',
            nom: 'Météore',
            consigne: 'Un même sort peut réunir deux éléments. Imagine une pierre qui traverse le ciel en laissant une traînée lumineuse. Quels deux éléments réunirais-tu et quel mouvement leur donnerais-tu ?',
            phases: [['element', 'element', 'mouvement']],
            recettes: [{ id: 'terre-feu-chute', phases: [['terre', 'feu', 'chute']] }],
            illustration: 'Images/labo-meteore.webp',
            texteIllustration: 'Une pierre irrégulière tombe en laissant une traînée de flammes.',
            animation: 'meteore',
            dureeDecouverte: 1750,
            reussite: 'La pierre enflammée a filé jusqu’au dallage comme une étoile filante !',
            science: 'Une étoile filante est la traînée lumineuse qu’on appelle un météore. Elle apparaît lorsqu’un fragment de roche ou de métal entre à très grande vitesse dans l’atmosphère. Il comprime l’air devant lui et le fait chauffer jusqu’à le rendre lumineux. Si un morceau du fragment atteint le sol, on l’appelle une météorite.',
            rates: {
                'feu+terre': {
                    ascension: 'Ta pierre incandescente monte vers le plafond ! Cherche le mouvement inverse.',
                    projection: 'La pierre file droit devant la baguette. Imagine-la venir du ciel jusqu’au sol.',
                    defaut: 'Ta pierre laisse une traînée lumineuse. Choisis maintenant le mouvement qui l’amène vers le sol.'
                },
                'terre+terre': { defaut: 'Tu as de la pierre en double. Quel autre élément donnerait une traînée lumineuse ?' },
                'feu+feu': { defaut: 'Ça brille ! Quel autre élément pourrait donner du poids à ton météore ?' },
                defaut: 'Imagine la matière de la pierre et ce qui rend sa traînée lumineuse. Quels deux éléments leur correspondent ?'
            }
        },
        {
            id: 'fire_ember_rain',
            nom: 'Pluie de flammèches',
            consigne: 'Cette fois, fais partir de petites flammes dans plusieurs directions et retomber sur le dallage. Il te faudra un élément et deux mouvements.',
            phases: [['element', 'mouvement', 'mouvement']],
            recettes: [{ id: 'feu-dispersion-chute', phases: [['feu', 'dispersion', 'chute']] }],
            illustration: 'Images/labo-pluie-de-flammeches.webp',
            texteIllustration: 'De petites flammes orange et dorées s’écartent et retombent en cloche.',
            animation: 'pluie-de-flammeches',
            dureeDecouverte: 2050,
            reussite: 'Les flammèches se déploient en cloche et s’éteignent en touchant le dallage !',
            science: 'Dans la nature, les flammes s’élèvent généralement vers le ciel. Pourquoi ? Parce que les gaz chauffés par le feu deviennent plus légers que l’air froid qui les entoure et remontent naturellement.\n\n' +
                'Mais grâce à la rune de Chute, tu as réussi à inverser ce mouvement ! Associée à la rune de Dispersion, elle crée une magnifique pluie de flammèches dorées. Un sort aussi surprenant que féerique !',
            rates: {
                feu: {
                    accumulation: 'Toutes les flammèches se serrent au même endroit ! Cherche le mouvement qui les éloigne les unes des autres.',
                    projection: 'Les flammèches sont parties dans une seule direction. Il faut les éparpiller avant de les laisser retomber.',
                    ascension: 'Les flammèches montent vers les poutres ! Pour obtenir une pluie, il faut qu’elles retombent.',
                    defaut: 'Le feu est bien là. Choisis un mouvement qui éparpille les flammèches et un autre qui les fait retomber.'
                },
                defaut: 'Quel élément pourrait donner à ta pluie l’éclat de petites flammes ?'
            }
        },
        {
            id: 'air_wind_knot',
            nom: 'Nœud des vents',
            consigne: 'Imagine maintenant des courants qui se rejoignent et restent suspendus en boule. Choisis l’élément, le mouvement et la forme qui produiraient cet effet.',
            phases: [['element', 'mouvement', 'forme']],
            recettes: [{ id: 'air-convergence-sphere', phases: [['air', 'accumulation', 'sphere']] }],
            illustration: 'Images/labo-noeud-des-vents.webp',
            texteIllustration: 'Quatre filets d’air convergent vers une sphère suspendue.',
            animation: 'noeud-des-vents',
            dureeDecouverte: 2000,
            reussite: 'Les courants venus de plusieurs côtés se rejoignent en une boule d’air suspendue !',
            science: 'Les météorologues parlent de convergence quand des vents venus de différentes directions se rejoignent. Près de l’équateur, des vents qui convergent font monter l’air, ce qui favorise la formation de nuages. Dans ton sort, Convergence rassemble les courants et la rune Sphère les maintient en boule par magie.',
            rates: {
                air: {
                    dispersion: 'Le vent s’enfuit de tous côtés. Cherche le mouvement qui fait l’inverse.',
                    rotation: 'L’air tourne, mais il ne se rassemble pas encore au même endroit.',
                    cone: 'Ton vent s’est étiré en entonnoir. Cherche une forme ronde dans tous les sens.',
                    mur: 'On dirait un rideau de vent ! Imagine plutôt une boule.',
                    defaut: 'Les courants sont là. Il faut les faire se rejoindre et leur donner une forme ronde.'
                },
                defaut: 'Avec quel élément pourrais-tu créer ces courants invisibles ?'
            }
        },
        {
            id: 'earth_rocks',
            nom: 'Roches déchaînées',
            consigne: 'Un modificateur ajoute un effet à ton sort. Choisis l’élément dont sont faites les roches et le modificateur qui peut les briser en morceaux.',
            phases: [['element', 'modificateur']],
            recettes: [{ id: 'terre-fragmentus', anciensIds: ['terre-fragmentus-chute'], phases: [['terre', 'fragmentus']] }],
            illustration: 'Images/labo-roches-dechainees.webp',
            texteIllustration: 'Des blocs anguleux se détachent d’une paroi et tombent vers le sol.',
            animation: 'roches-dechainees',
            dureeDecouverte: 2050,
            reussite: 'Crac ! Le bloc se fissure, puis les morceaux tombent et rebondissent sur le dallage.',
            science: 'Même une roche très dure peut se fissurer. Les forces qui s’exercent sur elle, les changements de température ou le gel de l’eau dans ses fissures peuvent la fragiliser. Quand un bloc se détache d’une pente, la gravité l’entraîne vers le bas. Il peut tomber, rebondir ou rouler.',
            rates: {
                terre: {
                    maxima: 'Maxima donne plus de matière. Il te faut un modificateur qui sépare la roche en morceaux.',
                    minima: 'Des pierres plus petites ? Minima réduit la quantité. Pour briser le bloc en fragments, il faut une autre rune.',
                    defaut: 'Tu as trouvé de quoi former la roche. Quel modificateur la ferait éclater en morceaux ?'
                },
                eau: { defaut: 'Ploc ! Une flaque s’est formée. De quel élément sont faites les roches ?' },
                feu: { defaut: 'Pouf ! De la suie jusque sous mon chapeau. Cherche un élément qui donne de la pierre.' },
                air: { defaut: 'Un courant d’air a traversé la pièce. Quel élément pourrait former un bloc solide ?' }
            }
        },
        {
            id: 'ice_wall',
            nom: 'Mur de glace',
            consigne: 'Cherche d’abord à obtenir de la glace en associant un élément et un modificateur. Choisis ensuite la forme à lui donner.',
            phases: [['element', 'modificateur', 'forme']],
            compositionSecondaire: {
                element: 'glace',
                consigne: 'Essaie de te servir d’un élément secondaire pour donner directement une forme à ton sort.',
                phases: [['element', 'forme']]
            },
            recettes: [
                { id: 'eau-absorbus-mur', phases: [['eau', 'absorbis', 'mur']] },
                { id: 'glace-mur', phases: [['glace', 'mur']] }
            ],
            illustration: 'Images/labo-mur-de-glace-irregulier.webp',
            texteIllustration: 'Une paroi de glace bleue d’un seul tenant, au sommet irrégulier.',
            animation: 'mur-de-glace',
            dureeDecouverte: 1720,
            reussite: 'Crac ! Une paroi de glace se dresse, hérissée de pointes.',
            science: 'Quand l’eau cède de l’énergie thermique, elle se refroidit. À pression ordinaire, l’eau pure gèle aux alentours de 0 °C. Elle doit encore céder de l’énergie pendant qu’elle devient solide. Dans ton sort, la rune Absorbus retire cette énergie pour permettre à l’eau de geler.',
            rates: {
                eau: {
                    absorbis: 'La transformation a réussi. Regarde maintenant quelle forme permettrait de dresser une paroi.',
                    amplificatus: 'L’eau a gagné de l’énergie et s’est réchauffée. Pour qu’elle gèle, cherche à faire l’inverse.',
                    maxima: 'La flaque a grandi. Changer la quantité suffit-il pour la faire geler ?',
                    minima: 'La flaque a rétréci, mais elle reste liquide. Pense à ce qui change dans l’eau quand on la refroidit.',
                    defaut: 'L’eau a coulé sur le dallage. Réfléchis à ce qui doit arriver à son énergie pour qu’elle refroidisse.'
                },
                glace: { defaut: 'La glace est prête. Cherche la forme qui lui permettra de tenir en paroi.' }
            }
        },
        {
            id: 'lava_torrent',
            nom: 'Lave torrentielle',
            consigne: 'Imagine une coulée boueuse chargée de gros blocs dans un torrent de montagne. Réunis deux éléments pour former ce mélange, puis trouve comment le lancer droit devant à toute vitesse.',
            phases: [['element', 'element', 'modificateur', 'mouvement']],
            recettes: [{ id: 'terre-eau-acceleratus-projection', phases: [['terre', 'eau', 'acceleratus', 'projection']] }],
            illustration: 'Images/labo-lave-torrentielle.webp',
            texteIllustration: 'Une coulée d’eau boueuse charrie des graviers et de gros blocs rocheux.',
            animation: 'lave-torrentielle',
            dureeDecouverte: 1750,
            reussite: 'La coulée traverse le laboratoire en emportant de gros blocs !',
            science: 'Dans un torrent de montagne, l’eau peut se mêler à de grandes quantités de boue, de gravier et de blocs. Le mélange épais dévale le chenal et entraîne ces sédiments. Les plus gros blocs se retrouvent souvent à l’avant de la coulée, où ils peuvent rouler et s’entrechoquer. Le mot « lave » désigne ici cette coulée torrentielle.',
            rates: {
                'eau+terre': {
                    lentus: 'Ta coulée rampe comme un escargot. Quel modificateur la ferait aller plus vite ?',
                    ascension: 'Les blocs montent trop haut ! Essaie de les envoyer devant la baguette, le long du sol.',
                    rotation: 'Les blocs tournent sur place. Cherche le mouvement qui entraînerait la coulée vers l’avant.',
                    defaut: 'Le mélange commence à couler. Cherche comment l’envoyer tout droit et lui donner de la vitesse.'
                },
                defaut: 'Il manque de quoi former le courant boueux ou les blocs qu’il entraîne.'
            }
        },
        {
            id: 'ice_air_snowstorm',
            nom: 'Tempête de neige',
            consigne: 'Pour ton dernier défi, transforme de la glace en une multitude de petits cristaux. Choisis deux éléments et deux modificateurs, puis donne à la tempête le mouvement qui l’emportera droit devant.',
            phases: [['element', 'element', 'mouvement', 'modificateur', 'modificateur']],
            recettes: [{ id: 'air-glace-projection-fragmentus-maxima', phases: [['air', 'glace', 'projection', 'fragmentus', 'maxima']] }],
            illustration: 'Images/labo-tempete-neige-trainees.webp',
            texteIllustration: 'Une grande rafale de neige et de cristaux de glace balaie la scène de gauche à droite.',
            animation: 'tempete-de-neige',
            frissonApres: 7460,
            dureeDecouverte: 8410,
            reussite: 'Brrr ! La rafale a couvert le laboratoire de neige. Voilà une vraie Tempête de neige !',
            science: 'Lors d’une tempête de neige, le vent emporte les flocons et soulève la neige déjà présente au sol. Plus il y a de cristaux dans l’air, plus il devient difficile de voir au loin.\n\n' +
                'Dans ton sort, Fragmentus brise la glace en petits cristaux, tandis que l’Air, associé à Projection, les entraîne dans un puissant souffle. Maxima amplifie les effets de toutes les runes, augmentant la quantité de cristaux, la puissance du vent et la force de projection. De quoi déclencher une véritable tempête de neige !',
            rates: {
                'air+glace': {
                    ascension: 'Les cristaux montent vers les poutres ! Fais-les filer droit devant toi.',
                    rotation: 'La neige tourne en rond autour de moi. Il faut une rafale qui traverse le laboratoire.',
                    minima: 'Avec quelques cristaux, on dirait une petite averse. Quel modificateur donnerait beaucoup plus de neige ?',
                    absorbis: 'La glace est bien froide. Il reste à faire de petits cristaux et à en augmenter la quantité.',
                    defaut: 'Il faut briser la glace en petits cristaux, augmenter leur quantité et les emporter droit devant.'
                },
                defaut: 'Quels éléments te donneraient à la fois la matière des cristaux et le vent qui les emporte ?'
            }
        }
    ]
};

const sortsNiveauUn = grammaireRunique.sorts.filter(({ niveau = 1 }) => niveau === 1);
