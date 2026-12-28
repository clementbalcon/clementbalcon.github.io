# L’atelier de Clément Balcon

L’accueil permet d’ouvrir directement huit projets. Le survol identifie l’objet, un clic ou un toucher ouvre sa fiche. Les deux liens « Retour à l’atelier » retrouvent le cadrage précédent dans le même onglet. Le contact s’ouvre depuis l’enveloppe.

## Voir le site sur son Mac

Dans le dossier qui contient le projet, ouvrir **Ouvrir le portfolio.command**. Garder la fenêtre du Terminal ouverte pendant la visite. La fermer pour arrêter l’aperçu.

L’atelier est aussi consultable en image fixe si le navigateur n’autorise pas la 3D ou si la réduction des animations est activée. La 3D nécessite le serveur local ou le site publié.

## Lire une fiche

Chaque fiche reprend le fond sombre de l’atelier et les mêmes rubriques dans le même ordre. « Objectif », « Réalisation » et « Résultat » résument le projet. « Détails du projet » donne accès au contexte, à l’équipe et aux explications techniques. Les documents et les liens disponibles restent visibles même lorsque les détails sont repliés.

Sur ordinateur, le visuel reste à gauche pendant la lecture. Sur téléphone, il se place sous le titre. Sept projets s’ouvrent sur une vue 3D quand le navigateur le permet. Avec la réduction des animations, une image s’affiche en premier. Le stylo tourne sur sa fiche jusqu’à une interaction ou une mise en pause. Le dessin d’origine reste disponible dans « Modélisation ». Le Nerf garde ses vues fixes.

## Où modifier le site

| Besoin | Fichier |
| --- | --- |
| Modifier le texte, les images ou les documents d’une fiche | `contenu/projets.mjs` |
| Relier un objet à une fiche, changer un contact ou adapter les zones de l’image de secours | `contenu/atelier.mjs` |
| Modifier la présentation commune des fiches | `scripts/fiche.mjs` et `assets/portfolio/portfolio.css` |
| Modifier le carrousel, le zoom ou les vues interactives | `assets/portfolio/medias.js`, `medias.css`, `vue.html` et `vue.js` |
| Modifier la signature et l’icône d’onglet | `scripts/identite.mjs` puis réexporter les PNG en 32 et 180 pixels |
| Modifier la visite de l’atelier | `assets/portfolio/atelier.js`, `atelier.css` et `accueil.js` |
| Modifier l’accueil et les redirections | `scripts/generer.mjs` |

Les fichiers HTML statiques sont prêts à héberger sur GitHub Pages. Après modification des données ou des gabarits, exécuter ces commandes à la racine du dépôt avec Node.js, sans dépendance supplémentaire.

```sh
node scripts/generer.mjs
node scripts/verifier.mjs
python3 -m http.server 8765 --bind 127.0.0.1
```

Le générateur écrit `index.html`, les huit pages dans `projets/` et les anciens liens de compatibilité. Une modification directe de ces pages serait écrasée à la génération suivante. Les photos, PDF et illustrations ont gardé leurs chemins publics.

## Points à préserver

- Les liens partagés comme `/#solder`, `/#dossier-matra` et `/matra.html` renvoient à la même fiche `/projets/solder.html`.
- `/projets/training.html` présente le projet. `/training.html` reste l’application de sport avec connexion. Conserver son manifeste, ses icônes et les dossiers `data/` et `gifs/`.
- Dans l’atelier, le Solder Pen est une reconstitution en volume du dessin public (`assets/portfolio/modeles/stylo.js`). La feuille du modèle d’origine prend le relais si le stylo ne peut pas se charger. Le Nerf reste sur l’écran.
- Sur l’image de secours, l’escalier dispose d’un lien distinct, car il ne figure pas sur la photo.
- Conserver les contraintes de confidentialité des projets industriels. Les anciens documents de travail décrivent aussi des variantes abandonnées.

## Quand la maison sera disponible

Conserver les adresses de `projets/` et les identifiants des fiches. Préparer une nouvelle table de correspondance à partir des noms des objets du modèle. Par exemple, un objet nommé `obj_etabli` peut ouvrir la fiche `solder`. Les étages et la boîte aux lettres appartiendront à la scène. Ils ne nécessitent aucune copie des fiches.

Pour une nouvelle scène, adapter son rendu, ses images de secours et la sauvegarde du niveau actif en plus du cadrage. Le contrôle des noms d’objets dans `scripts/verifier.mjs` devra alors utiliser le nouveau modèle.
