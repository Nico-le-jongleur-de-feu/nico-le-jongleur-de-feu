'use strict';

// Les objets de choix peuvent contenir une image, des runes, une réplique (« reaction ») ou des photos à révéler.
// « illustration » accompagne la bonne réponse et reste cachée avant celle-ci.
// « bonne » est l’indice de la réponse dans le tableau, en commençant à zéro.
// Les identifiants servent à reprendre une épreuve déjà commencée.
const photosMomentsApprentis = {
    bolas: [{ src: 'Images/bolas.jpg', alt: 'Les bolas dessinent de grands cercles lumineux autour du jongleur.' }],
    batons: [{ src: 'Images/egeor-image1.jpg', alt: 'Egéor tient un bâton enflammé dans la nuit.' }],
    epees: [{ src: 'Images/epees-feu.jpg', alt: 'Un jongleur fait tournoyer des épées enflammées.' }],
    trident: [{ src: 'Images/Fourche.jpg', alt: 'Les trois pointes enflammées du trident brillent au-dessus du jongleur.' }],
    braises: [{ src: 'Images/spectacle2.jpg', alt: 'Deux cascades de braises encadrent Egéor.' }],
    pyrotechnie: [{ src: 'Images/paille-de-fer-2.jpg', alt: 'Un grand éventail d’étincelles dorées entoure le jongleur.' }],
    potion: [
        { src: 'Images/egeor-image2.jpg', alt: 'La silhouette d’Egéor se découpe près d’une gerbe d’étincelles.' },
        { src: 'Images/livre.jpg', alt: 'Des flammes s’élèvent du livre ouvert devant Egéor.' }
    ]
};

const epreuvesApprentis = [
    {
        titre: 'L’observation',
        chapitre: 'Observation',
        introduction: 'Un véritable sorcier doit être attentif au moindre détail. Voyons si tu as bien observé mes sortilèges !',
        questions: [
            {
                id: 'potion',
                texte: 'De quelle couleur était la potion créée par Egéor ?',
                choix: ['Bleue', 'Verte', 'Rouge orangé', 'Violette'],
                bonne: 2,
                piste: 'Repense à la lueur de la fiole. Était-elle plutôt froide ou chaude ?',
                explication: 'La potion avait une lueur rouge orangé.',
                illustration: { src: 'Images/Potion.jpg', alt: 'Une main tient une fiole de potion rouge orangé.' }
            },
            {
                id: 'age',
                texte: 'Quel âge a Egéor ?',
                choix: ['42 ans', '122 ans', '357 ans', '1 002 ans'],
                bonne: 1,
                piste: 'J’ai dépassé le siècle, mais je suis encore loin de mon trois-centième anniversaire !',
                explication: 'Egéor a 122 ans. Il a eu le temps de remplir bien des grimoires !'
            },
            {
                id: 'accessoire',
                texte: 'Quel accessoire Egéor n’a-t-il pas enflammé durant le spectacle ?',
                choix: ['Des bolas', 'Un bâton', 'Des épées', 'Un trident', 'Un parapluie'],
                bonne: 4,
                piste: 'L’un de ces objets sert surtout quand le ciel se met à pleurer.',
                explication: 'Le parapluie est resté loin de mes sortilèges !'
            },
            {
                id: 'braises',
                texte: 'Qu’est-ce qui a provoqué les rideaux de braises ?',
                choix: ['Du charbon incandescent', 'De la poudre d’artifice', 'Du magma', 'Des écailles de dragon'],
                bonne: 0,
                piste: 'Les braises étaient de petites particules solides qui brillaient parce qu’elles étaient très chaudes.',
                explication: 'Le charbon porté à très haute température devient incandescent. Les petites particules de charbon chaud produisent les étincelles lumineuses que tu as observées.',
                illustration: { src: 'Images/charbon.jpg', alt: 'De petites braises lumineuses jaillissent dans la nuit.' }
            },
            {
                id: 'sort-final',
                texte: 'Quel était le dernier sort d’Egéor ?',
                choix: ['Une tornade de feu', 'Un feu d’artifice', 'Une pluie de glace', 'Une invocation de dragon'],
                bonne: 1,
                piste: 'Repense aux toutes dernières secondes. Où as-tu vu éclater les lumières ?',
                explication: 'Le feu d’artifice a clos le spectacle.',
                illustration: { src: 'Images/Feu-artifice.jpg', alt: 'Une gerbe rouge, verte et blanche éclate dans le ciel pendant le feu d’artifice.' }
            }
        ]
    },
    {
        titre: 'Les connaissances',
        chapitre: 'Connaissances',
        introduction: 'La magie puise sa puissance dans les secrets de la nature. Voyons ce que tu connais du monde qui t’entoure !',
        questions: [
            {
                id: 'oxygene',
                texte: 'De quel gaz le feu a-t-il généralement besoin pour brûler ?',
                choix: ['L’oxygène', 'L’hélium', 'Le gaz carbonique', 'Le gaz de dragon'],
                bonne: 0,
                piste: 'Cherche parmi les gaz de l’air celui que ton corps utilise aussi quand tu respires.',
                explication: 'Le feu a généralement besoin d’un combustible, d’une source de chaleur et d’oxygène. C’est ce que l’on appelle le triangle du feu.',
                illustration: { src: 'Images/egeor-science-oxygene.webp', alt: 'Une flamme au centre d’un triangle formé par le bois, la chaleur et l’air qui contient de l’oxygène.' }
            },
            {
                id: 'flammes',
                texte: 'Pourquoi les flammes montent-elles généralement vers le ciel ?',
                choix: ['Elles veulent rejoindre le soleil', 'Les gaz chauds s’élèvent', 'Le feu est attiré par les étoiles', 'À cause d’un sortilège'],
                bonne: 1,
                piste: 'Pense à ce qui fait monter une montgolfière. Il est question de chaleur.',
                explication: 'Lorsqu’un gaz chauffe, il devient généralement moins dense que l’air qui l’entoure et s’élève.',
                illustration: { src: 'Images/egeor-science-flammes.webp', alt: 'De l’air chaud monte au-dessus d’une bougie. Une montgolfière illustre le même principe.' }
            },
            {
                id: 'glace',
                texte: 'Que devient l’eau lorsqu’elle gèle ?',
                choix: ['De la pierre', 'De la vapeur', 'De la glace', 'Du cristal magique'],
                bonne: 2,
                piste: 'Pense à ce que tu obtiens en laissant de l’eau au congélateur.',
                explication: 'Lorsque l’eau liquide gèle, elle devient solide. Ce changement d’état s’appelle la solidification.',
                illustration: { src: 'Images/egeor-science-glace.webp', alt: 'De l’eau liquide dans une coupelle et un bloc de glace dans l’autre.' }
            },
            {
                id: 'magma',
                texte: 'Qu’est-ce que le magma ?',
                choix: ['De la roche en fusion', 'Du charbon liquide', 'Une potion empoisonnée', 'Du métal extraterrestre'],
                bonne: 0,
                piste: 'Il se forme sous nos pieds, là où la chaleur peut faire fondre certaines roches.',
                explication: 'Dans les profondeurs de la Terre, les roches sont extrêmement chaudes, mais l’énorme pression qu’elles subissent les empêche souvent de fondre. Lorsqu’elles remontent, cette pression diminue et elles peuvent fondre en partie, formant du magma. Lorsque ce magma jaillit à la surface d’un volcan, on l’appelle alors de la lave !',
                illustration: { src: 'Images/egeor-science-magma.webp', alt: 'Coupe d’un volcan montrant le magma en profondeur et la lave à la surface.' }
            },
            {
                id: 'moulin',
                texte: 'Quel élément permet de faire tourner un moulin à vent ?',
                choix: ['Le feu', 'La terre', 'L’air', 'La foudre'],
                bonne: 2,
                piste: 'Qu’est-ce qui se met en mouvement quand le vent souffle ?',
                explication: 'Le vent est de l’air en mouvement. Il possède de l’énergie qui peut être utilisée pour faire tourner les ailes d’un moulin.',
                illustration: { src: 'Images/egeor-science-moulin.webp', alt: 'Le vent couche les herbes et souffle sur les ailes d’un moulin.' }
            },
            {
                id: 'luciole',
                texte: 'Quel animal est réellement capable de produire de la lumière ?',
                choix: ['Le dragon', 'La luciole', 'La licorne', 'Le caméléon'],
                bonne: 1,
                piste: 'Cherche un petit insecte qu’on peut parfois apercevoir la nuit.',
                explication: 'Certaines espèces vivantes produisent leur propre lumière grâce à une réaction chimique. Ce phénomène s’appelle la bioluminescence.',
                illustration: { src: 'Images/egeor-science-luciole.webp', alt: 'Une luciole posée sur une feuille brille à l’extrémité de son abdomen.' }
            },
            {
                id: 'securite',
                texte: 'Que faut-il faire pour devenir un véritable maître du feu ?',
                choix: ['Jouer avec des allumettes', 'S’entraîner seul dans sa chambre', 'Comprendre le feu et respecter les règles de sécurité', 'Manger du charbon'],
                bonne: 2,
                piste: 'Le meilleur choix est celui qui protège le sorcier et les gens autour de lui.',
                explication: 'Même les plus grands sorciers doivent respecter la puissance du feu. Les manipulations de feu d’Egéor sont réalisées par un professionnel entraîné et ne doivent pas être reproduites par les enfants.',
                illustration: { src: 'Images/egeor-science-securite.webp', alt: 'Egéor, en cape rouge, tient son bâton enflammé. Le public l’observe à distance, derrière une barrière.' }
            }
        ]
    },
    {
        titre: 'Le raisonnement',
        chapitre: 'Raisonnement',
        introduction: 'Un sorcier puissant n’est pas forcément celui qui possède le plus grand bâton magique. C’est celui qui sait réfléchir !',
        questions: [
            {
                id: 'suite-runes',
                texte: 'Quelle rune complète cette suite ?',
                sequence: ['Feu', 'Eau', 'Terre', 'Air', 'Feu', 'Eau', '?'],
                choix: [
                    { texte: 'Feu', runes: ['Feu'] },
                    { texte: 'Eau', runes: ['Eau'] },
                    { texte: 'Terre', runes: ['Terre'] },
                    { texte: 'Air', runes: ['Air'] }
                ],
                bonne: 2,
                piste: 'Regarde les quatre premières runes. Le motif recommence après la rune de l’air.',
                explication: 'Feu, eau, terre et air forment un motif qui se répète. Après l’eau vient la terre.'
            },
            {
                id: 'cristaux',
                texte: 'Egéor possède 12 cristaux magiques. Il en utilise 3 pour chacun de ses sorts. Combien de sorts peut-il réaliser ?',
                choix: ['3', '4', '6', '9'],
                bonne: 1,
                piste: 'Imagine des petits tas de trois cristaux. Combien de tas peux-tu former ?',
                explication: 'Douze cristaux répartis en groupes de trois donnent quatre groupes, donc quatre sorts.'
            },
            {
                id: 'combinaison',
                texte: 'Quelle combinaison de runes permettrait de créer une boule de feu ?',
                choix: [
                    { texte: 'Eau + Sphère', runes: ['Eau', 'Sphère'] },
                    { texte: 'Feu + Spirale', runes: ['Feu', 'Spirale'] },
                    { texte: 'Feu + Sphère', runes: ['Feu', 'Sphère'] },
                    { texte: 'Terre + Projection', runes: ['Terre', 'Projection'] }
                ],
                bonne: 2,
                piste: 'Il te faut une rune pour l’élément et une autre pour la forme de la boule.',
                explication: 'La rune du feu donne l’élément et celle de la sphère lui donne sa forme. Voilà le principe du Laboratoire runique !'
            },
            {
                id: 'sort-echoue',
                texte: 'Que doit faire un sorcier lorsqu’un sort échoue ?',
                choix: ['Abandonner la magie', 'Accuser son bâton magique', 'Comprendre son erreur et réessayer', 'Transformer son professeur en grenouille'],
                bonne: 2,
                piste: 'Je t’assure que mon bâton a bon dos, mais quelle réponse t’aide vraiment à progresser ?',
                explication: 'Les erreurs permettent d’apprendre. Même les plus grands scientifiques et les plus grands sorciers doivent expérimenter avant de réussir.'
            }
        ]
    },
    {
        id: 'ame-du-sorcier',
        titre: 'L’âme du sorcier',
        chapitre: 'Âme du sorcier',
        introduction: 'Tu as démontré tes connaissances et ton intelligence. Mais chaque sorcier est unique ! Il est temps de découvrir celui qui sommeille en toi.',
        questions: [
            {
                id: 'appreciation',
                texte: 'As-tu bien aimé le spectacle ?',
                choix: [
                    { texte: 'C’était génial !', reaction: 'Merci ! Tu viens d’allumer la plus belle étincelle de ma soirée.' },
                    { texte: 'Oui', reaction: 'Merci ! Ça me fait plaisir de savoir que tu as passé un bon moment avec moi.' },
                    { texte: 'Ça pourrait être mieux', reaction: 'Merci de me le dire. Je vais réfléchir à ce que je peux améliorer pour la prochaine fois.' },
                    { texte: 'Non', reaction: 'Merci pour ta franchise. Même après 122 ans, un sorcier peut encore apprendre et s’améliorer.' }
                ]
            },
            {
                id: 'ressenti',
                texte: 'As-tu eu peur des sortilèges d’Egéor ?',
                choix: [
                    { texte: 'Même pas peur !', reaction: 'Tu as gardé ton calme jusque dans les moments les plus bruyants !' },
                    { texte: 'Un tout petit peu', reaction: 'Un petit frisson, ça arrive. Même moi, je sursaute quand mon chaudron fait un bruit inattendu.' },
                    { texte: 'Beaucoup !', reaction: 'Merci de me le dire. Tu as le droit d’avoir eu peur. Les lumières et les bruits peuvent surprendre, même quand on sait qu’on est en sécurité.' },
                    { texte: 'Rien ne peut effrayer un sorcier comme moi !', reaction: 'Même une araignée dans ton grimoire ? Alors tu es plus courageux que moi !' }
                ]
            },
            {
                id: 'moment-prefere',
                texte: 'Quel moment du spectacle as-tu préféré ?',
                choix: [
                    { texte: 'Les bolas de feu', reaction: 'Quand les bolas dessinent leurs cercles, j’ai l’impression de faire tourner deux petites comètes.', photos: photosMomentsApprentis.bolas },
                    { texte: 'Les bâtons de feu', reaction: 'Ah, le bâton ! Entre mes mains, il dessine des lettres qu’aucun grimoire ne peut garder.', photos: photosMomentsApprentis.batons },
                    { texte: 'Les épées de feu', reaction: 'J’aime la façon dont les épées tracent de grands arcs de lumière dans la nuit.', photos: photosMomentsApprentis.epees },
                    { texte: 'Le trident de feu', reaction: 'Le trident a trois pointes. Chacune semble vouloir raconter sa propre histoire.', photos: photosMomentsApprentis.trident },
                    { texte: 'Les rideaux et cascades de braises', reaction: 'On dirait une pluie d’étoiles qui aurait oublié le chemin du ciel.', photos: photosMomentsApprentis.braises },
                    { texte: 'Les effets pyrotechniques', reaction: 'Je comprends ! Quand le ciel s’illumine, même mon vieux grimoire en perd ses mots.', photos: photosMomentsApprentis.pyrotechnie },
                    { texte: 'La création de la potion magique', reaction: 'C’est un de mes moments préférés aussi. Avec ce chaudron, je me demande toujours quelle surprise va remonter à la surface.', photos: photosMomentsApprentis.potion },
                    { texte: 'Tout le spectacle !', reaction: 'Du premier sort au dernier ? Merci d’avoir partagé toute cette aventure avec moi !', photos: Object.values(photosMomentsApprentis).flat() }
                ]
            },
            {
                id: 'element',
                texte: 'Si tu pouvais maîtriser un élément, lequel choisirais-tu ?',
                choix: [
                    { texte: 'Le feu', runes: ['Feu'], reaction: 'Une seule étincelle suffit à faire danser les ombres sur tout un mur.' },
                    { texte: 'L’eau', runes: ['Eau'], reaction: 'L’eau se souvient du ciel. Regarde une flaque après la pluie, elle garde encore un peu de ses nuages.' },
                    { texte: 'L’air', runes: ['Air'], reaction: 'L’air est invisible, mais les feuilles connaissent sa voix. Ce sont elles qui nous apprennent à l’écouter.' },
                    { texte: 'La terre', runes: ['Terre'], reaction: 'Sous tes pieds, la terre abrite des forêts entières dans de toutes petites graines.' }
                ]
            },
            {
                id: 'compagnon',
                texte: 'Quel animal aimerais-tu avoir comme compagnon magique ?',
                choix: [
                    { texte: 'Un dragon', image: 'Images/epreuve-compagnon-dragon.webp', reaction: 'Un dragon ! Préviens-moi quand il aura appris à éternuer sans griller les rideaux.' },
                    { texte: 'Un phénix', image: 'Images/epreuve-compagnon-phenix.webp', reaction: 'Le phénix renaît de ses cendres. Un beau compagnon pour se rappeler qu’on peut toujours recommencer.' },
                    { texte: 'Une licorne', image: 'Images/epreuve-compagnon-licorne.webp', reaction: 'La licorne marche si doucement que même la mousse se redresse à peine après son passage.' },
                    { texte: 'Un griffon', image: 'Images/epreuve-compagnon-griffon.webp', reaction: 'Un griffon ! Avec ses ailes d’aigle et ses pattes de lion, il est aussi à l’aise au sommet d’une tour que dans les nuages.' }
                ]
            },
            {
                id: 'qualite',
                texte: 'Quelle est, selon toi, la plus grande qualité d’un sorcier ?',
                choix: [
                    { texte: 'La curiosité', reaction: 'Une question posée au bon moment peut ouvrir une porte que personne n’avait remarquée.' },
                    { texte: 'Le courage', reaction: 'Le courage, c’est parfois oser dire « je ne sais pas » et lever la main quand même.' },
                    { texte: 'L’imagination', reaction: 'Avant d’exister, les plus beaux sortilèges étaient de simples « et si… ? »' },
                    { texte: 'La persévérance', reaction: 'Mon premier sort a fait pousser une seule feuille. C’est à force de réessayer que j’ai obtenu un arbre.' },
                    { texte: 'Toutes ces qualités réunies', reaction: 'Tu as raison, elles se prêtent main-forte. La curiosité pose la question, puis chacune des autres aide à chercher la réponse.' }
                ]
            },
            {
                id: 'pret',
                texte: 'Es-tu prêt à rejoindre l’Académie d’Egéor ?',
                choix: [
                    { texte: 'Oui, maître Egéor !', reaction: 'Alors tourne la page. Ta place à l’Académie t’attend.' },
                    { texte: 'Je suis né pour devenir sorcier !', reaction: 'Tu as déjà l’enthousiasme ! Voyons maintenant quel nom tu inscriras dans mon grand registre.' },
                    { texte: 'J’ai encore besoin d’entraînement.', reaction: 'Moi aussi, figure-toi ! C’est justement pour ça qu’on a ouvert une Académie. Ta place est prête.' },
                    { texte: 'Seulement s’il y a des dragons !', reaction: 'J’en ai aperçu un près de la tour. Si tu entends ronfler là-haut, ce n’est probablement pas moi.' }
                ]
            }
        ]
    }
];

// Les deux versions partagent les mêmes épreuves. Seules les questions ci-dessous varient.
const questionsSpectacleEldro = {
    potion: {
        id: 'potion-eldro',
        texte: 'Quel a été le véritable effet de la première potion « jus d’orange hyper hydratante » qu’Egéor a donnée à Eldro ?',
        choix: ['Invincibilité', 'Don de clairvoyance', 'Hydratation, comme son nom l’indique', 'Transformation en singe'],
        bonne: 3,
        piste: 'Repense à ce qui est arrivé à Eldro juste après avoir bu la potion.',
        explication: 'La potion a transformé Eldro en singe !',
        illustration: null
    },
    age: {
        id: 'fils-eldro',
        texte: 'Combien de fils Eldro a-t-il ?',
        choix: ['1', '3', '7', '42'],
        bonne: 1,
        piste: 'Eldro a plus d’un fils. Tu peux les compter sur les doigts d’une seule main.',
        explication: 'Eldro a trois fils.'
    },
    accessoire: {
        id: 'epreuve-de-la-force-eldro',
        texte: 'Avec quelles armes enflammées Egéor et Eldro se sont-ils affrontés lors de l’épreuve de la force ?',
        choix: ['Des hallebardes', 'Des épées', 'Des lances', 'Des bâtons'],
        bonne: 1,
        piste: 'Souviens-toi de la forme de leurs armes. Chacune avait une longue lame et une poignée.',
        explication: 'Egéor et Eldro se sont affrontés avec des épées enflammées.'
    },
    braises: {
        id: 'braises-eldro',
        texte: 'Qu’est-ce qui a provoqué les rideaux de braises lors de l’épreuve de l’âme ?'
    },
    'sort-final': {
        id: 'final-eldro',
        texte: 'Que s’est-il passé à la fin du spectacle ?',
        choix: [
            'Eldro n’a pas réussi à maîtriser le souffle du dragon et est rentré chez lui, penaud.',
            'Eldro a réussi à maîtriser le souffle du dragon et a invité Egéor à le suivre chez lui.',
            'Eldro a réussi à maîtriser le souffle du dragon et a pris la place d’Egéor comme maître du feu.',
            'Eldro et Egéor ont invoqué un dragon et sont partis sur son dos.'
        ],
        bonne: 1,
        piste: 'Repense à ce qu’Eldro a dit à Egéor dans les derniers instants du spectacle.',
        explication: 'Eldro a maîtrisé le souffle du dragon, puis il a invité Egéor à le suivre chez lui.',
        illustration: null
    },
    appreciation: {
        id: 'appreciation-eldro',
        choix: [
            { texte: 'C’était génial !', reaction: 'Merci ! Tu viens d’allumer la plus belle étincelle de notre soirée.' },
            { texte: 'Oui', reaction: 'Merci ! Ça nous fait plaisir de savoir que tu as passé un bon moment avec nous.' },
            { texte: 'Ça pourrait être mieux', reaction: 'Merci de nous le dire. Nous allons réfléchir à ce que nous pouvons améliorer pour la prochaine fois.' },
            { texte: 'Non', reaction: 'Merci pour ta franchise. Même après toutes ces années, nous pouvons encore apprendre et nous améliorer.' }
        ]
    },
    'moment-prefere': {
        id: 'moment-prefere-eldro',
        choix: [
            { texte: 'La préparation de potions', reaction: 'Nous aussi, on aime les surprises du chaudron. Eldro y réfléchira sûrement à deux fois avant de reprendre du jus d’orange !' },
            { texte: 'Les échanges taquins entre Egéor et Eldro', reaction: 'On aime se lancer des piques presque autant que des sortilèges !' },
            { texte: 'Le combat épique entre les deux héros', reaction: 'Nos épées ont dessiné de grands arcs de lumière. Nous sommes ravis que le duel t’ait plu !' },
            { texte: 'Les rideaux et cascades de braises', reaction: 'Nous aussi, on avait l’impression de regarder une pluie d’étoiles !' },
            { texte: 'Le final explosif d’étincelles et d’artifices', reaction: 'On voulait finir en faisant scintiller la nuit. Merci d’avoir gardé les yeux grands ouverts jusqu’au bout !' },
            { texte: 'Tout le spectacle !', reaction: 'De la première potion à la dernière étincelle, merci d’avoir partagé cette aventure avec nous !' }
        ]
    }
};

const epreuvesApprentisEldro = epreuvesApprentis.map(epreuve => ({
    ...epreuve,
    questions: epreuve.questions.map(question => {
        const adaptation = questionsSpectacleEldro[question.id];
        return adaptation ? { ...question, ...adaptation } : question;
    })
}));

const questionsAmeDuSorcier = [...new Set([epreuvesApprentis, epreuvesApprentisEldro]
    .flatMap(epreuves => epreuves.find(epreuve => epreuve.id === 'ame-du-sorcier').questions))];

function statistiqueChoixAme(question, index) {
    if (question.id === 'moment-prefere-eldro') {
        return { evenement: 'epreuve.moment', detail: 'eldro:' + index };
    }
    return question.id === 'moment-prefere'
        ? { evenement: 'epreuve.moment', detail: String(index) }
        : { evenement: 'epreuve.ame', detail: question.id + ':' + index };
}
