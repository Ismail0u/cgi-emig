"""Bodies and missions of the CI-CGI and LERM AZIMUT-CGI pages."""

from .blocks import h, p

CI_CGI_BODY = [
    h("Qui peut proposer un projet"),
    p(
        "Tout étudiant du domaine industriel de l'EMIG, seul ou en équipe. Les propositions peuvent "
        "concerner le génie industriel et les procédés de production, l'électromécanique et la "
        "maintenance, les énergies renouvelables, l'automatisation, l'électronique et la robotique, "
        "le numérique, ou toute autre solution technique répondant à un besoin concret."
    ),
    {
        "type": "steps",
        "value": {
            "title": "Déroulement",
            "steps": [
                {
                    "title": "Appel à projets",
                    "description": "Deux appels sont organisés dans l'année. "
                    "L'étudiant dépose une fiche de candidature simple : l'idée, l'équipe et les besoins prévus.",
                },
                {
                    "title": "Étude des dossiers",
                    "description": "Un comité de sélection, composé "
                    "d'enseignants, de professionnels et de membres du Club, examine les propositions.",
                },
                {
                    "title": "Sélection",
                    "description": "Les projets sont retenus selon leur intérêt, leur "
                    "faisabilité et les moyens nécessaires.",
                },
                {
                    "title": "Accompagnement",
                    "description": "Chaque équipe retenue reçoit un mentor, un "
                    "suivi méthodologique et des ateliers pratiques, selon les disponibilités.",
                },
                {
                    "title": "Présentation",
                    "description": "Les projets sont présentés lors du Challenge "
                    "Innovation EMIG et de la Journée du Génie Industriel.",
                },
            ],
        },
    },
    h("Ce que la Cellule apporte"),
    p(
        "Un cadre de travail et un suivi régulier ; des échanges avec des enseignants, des "
        "ingénieurs et des techniciens ; un appui matériel du LERM AZIMUT-CGI et une aide à la "
        "recherche de partenaires ; l'occasion de présenter les réalisations et de recueillir des "
        "avis de professionnels."
    ),
]


LERM_BODY = [
    h("Pourquoi ce projet"),
    p(
        "Les étudiants de l'EMIG réalisent des travaux pratiques, des maquettes et des projets qui "
        "demandent du matériel adapté. L'accès aux outils, aux composants et aux appareils de mesure "
        "est souvent difficile : les essais prennent du retard et certaines idées ne sont jamais "
        "réalisées faute de moyens."
    ),
    {
        "type": "pillars",
        "value": {
            "title": "Trois pôles",
            "pillars": [
                {
                    "title": "Équipements et outillage",
                    "description": "Multimètres, pinces "
                    "ampèremétriques, fers à souder, outils, kits de test et modules d'expérimentation.",
                },
                {
                    "title": "Composants et matériaux",
                    "description": "Capteurs, relais, contacteurs, "
                    "câbles, composants électriques, électroniques et électromécaniques, consommables pour "
                    "les prototypes.",
                },
                {
                    "title": "Ressources et documentation",
                    "description": "Livres, guides d'ingénierie, "
                    "rapports et projets de fin d'études archivés, fiches techniques, manuels, schémas et "
                    "ressources numériques.",
                },
            ],
        },
    },
    h("Accès et gestion"),
    p(
        "L'accès est réservé aux membres actifs, à jour de leur cotisation et détenteurs de leur "
        "carte de membre. Chaque équipement reçu ou acheté est inscrit dans un registre "
        "d'inventaire. Les emprunts et les retours sont suivis par les responsables désignés par "
        "le Bureau exécutif."
    ),
    h("Comment le matériel est réuni"),
    p(
        "Le LERM se constitue progressivement : cotisations, dons, prêts, mises à disposition ou "
        "achats pris en charge par des entreprises, contributions des anciens de l'EMIG et "
        "partenariats conclus par le Club. Chaque contribution est utilisée conformément à "
        "l'accord conclu, et le Club délivre un accusé de réception pour tout don."
    ),
    p("Le LERM apporte aussi un appui matériel aux projets retenus par la Cellule d'Innovation."),
]


CI_CGI_MISSION = (
    "La Cellule d'Innovation accompagne les étudiants qui veulent développer "
    "une idée ou réaliser un projet technique, étape par étape, vers une "
    "réalisation concrète."
)
LERM_MISSION = (
    "Un espace qui réunit du matériel technique et de la documentation, mis à "
    "la disposition des membres dans un cadre organisé."
)

# (initiative key, mission, body)
INITIATIVES = (
    ("CI_CGI", CI_CGI_MISSION, CI_CGI_BODY),
    ("LERM", LERM_MISSION, LERM_BODY),
)
