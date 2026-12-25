"""Clearly labelled demonstration content.

Every title or partner name carries a DEMO marker, and every demo page is noindex.
"""

import datetime as dt

EVENTS = (
    (
        "demo-visite-technique",
        "[DÉMO] Visite technique : chaîne de production",
        "VISIT",
        "Visite de démonstration d'une chaîne industrielle fictive.",
    ),
    (
        "demo-conference-maintenance",
        "[DÉMO] Conférence : maintenance prédictive",
        "CONFERENCE",
        "Introduction illustrée aux capteurs, données et maintenance des équipements.",
    ),
    (
        "demo-atelier-automatisation",
        "[DÉMO] Atelier : automatisation avec API",
        "TRAINING",
        "Atelier pédagogique simulant la lecture de mesures et la commande d'un procédé.",
    ),
    (
        "demo-formation-iot",
        "[DÉMO] Formation : Internet des objets industriel",
        "TRAINING",
        "Parcours fictif sur les capteurs connectés et la supervision locale.",
    ),
    (
        "demo-integration",
        "[DÉMO] Journée d'intégration technique",
        "CHALLENGE",
        "Activité associative fictive destinée à présenter les ateliers du club.",
    ),
)

PROJECTS = (
    (
        "demo-supervision-energie",
        "[DÉMO] Supervision intelligente de l'énergie",
        "RENEWABLE",
        "Mesurer la consommation d'un bâtiment simulé et identifier des leviers d'économie.",
        "Tableau de bord local, capteurs simulés et alertes de surconsommation.",
    ),
    (
        "demo-celle-robotisee",
        "[DÉMO] Prototype de cellule de tri automatisée",
        "AUTOMATION",
        "Concevoir une chaîne démonstrative pour trier des pièces selon leur couleur.",
        "Automate simulé, capteurs, convoyeur miniature et séquence documentée.",
    ),
    (
        "demo-maintenance-iot",
        "[DÉMO] Diagnostic connecté pour atelier",
        "ELECTROMECH",
        "Détecter des vibrations anormales sur une machine pédagogique.",
        "Capteurs simulés, seuils d'alerte et fiche de maintenance.",
    ),
    (
        "demo-agriculture-iot",
        "[DÉMO] Irrigation connectée pour petite exploitation",
        "DIGITAL",
        "Adapter l'arrosage à l'humidité du sol dans un scénario agricole fictif.",
        "Données météo simulées, seuils hydriques et interface de suivi.",
    ),
)

NEWS = (
    (
        "demo-vie-du-club",
        "[DÉMO] Démarrer un projet technique au CGI",
        "CLUB",
        "Comment une idée étudianten peut évoluer vers un prototype encadré.",
    ),
    (
        "demo-industrie-niger",
        "[DÉMO] Industrie, données et compétences au Niger",
        "INNOVATION",
        "Panorama éditorial illustrant les enjeux d'une industrie plus connectée.",
    ),
    (
        "demo-entrepreneuriat",
        "[DÉMO] Transformer un prototype en projet étudiant",
        "INNOVATION",
        "Étapes fictives de validation, documentation et communication d'une solution.",
    ),
)

PARTNERS = (
    (
        "[DÉMO] Structure industrielle partenaire",
        "HOST",
        "Structure d'accueil fictive destinée uniquement aux tests de présentation.",
    ),
    (
        "[DÉMO] Potentiel partenaire académique",
        "CONVENTION",
        "Entrée générique illustrant une relation académique fictive.",
    ),
)
