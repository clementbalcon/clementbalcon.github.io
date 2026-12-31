# La maison 3D de Clément Balcon

[La maison](https://clementbalcon.fr/) permet de découvrir quatorze projets. Le survol identifie l’objet. Un clic ou un toucher ouvre sa fiche. Le bouton « Projets » donne aussi accès aux fiches par étage. Les liens « Retour à la maison » retrouvent le cadrage précédent dans le même onglet. Le contact s’ouvre depuis l’enveloppe ou la boîte aux lettres.

Trois vues rapprochées permettent d’ouvrir directement la visite sur [le meuble à chaussures](https://clementbalcon.fr/?vue=chaussures), [le meuble à vin](https://clementbalcon.fr/?vue=vin) ou [l’escalier du cellier](https://clementbalcon.fr/?vue=cellier). Si WebGL est indisponible, les images fixes conservent les repères cliquables.

## Lire une fiche

Chaque fiche reprend le fond sombre de la maison et les mêmes rubriques dans le même ordre. « Objectif », « Réalisation » et « Résultat » résument le projet. « Détails du projet » donne accès au contexte, à l’équipe et aux explications techniques. Les documents et les liens disponibles restent visibles même lorsque les détails sont repliés.

Sur ordinateur, le visuel reste à gauche pendant la lecture. Sur téléphone, il se place sous le titre. Neuf projets s’ouvrent sur une vue 3D quand le navigateur le permet. Avec la réduction des animations, une image s’affiche en premier. Le stylo, le meuble à vin et le meuble à chaussures tournent sur leur fiche jusqu’à une interaction ou une mise en pause. Le bouton « Ouvrir les abattants » montre deux rangées du meuble à chaussures en position ouverte. Le dessin du stylo reste disponible dans « Modélisation ». Le Nerf garde ses vues fixes.

## Où modifier le site

| Besoin | Fichier |
| --- | --- |
| Modifier le texte, les images ou les documents d’une fiche | `contenu/projets.mjs` et `contenu/en-cours.mjs` |
| Placer les repères sur la maison et les relier aux fiches | `assets/maison/projets.js` |
| Changer la visite, les commandes, les vues fixes ou les coordonnées de contact | `index.html`, `assets/maison/scene.js`, `maison.js`, `maison.css` et `vues/` |
| Adapter l’ancien atelier et son contact | `contenu/atelier.mjs` |
| Modifier la présentation commune des fiches | `scripts/fiche.mjs` et `assets/portfolio/portfolio.css` |
| Modifier le carrousel, le zoom ou les vues interactives | `assets/portfolio/medias.js`, `medias.css`, `vue.html` et `vue.js` |
| Modifier la signature et l’icône d’onglet | `scripts/identite.mjs` puis réexporter les PNG en 32 et 180 pixels |
| Modifier la visite de l’atelier | `assets/portfolio/atelier.js`, `atelier.css` et `accueil.js` |
| Générer le sommaire de l’accueil et les redirections | `scripts/generer.mjs` |

Les fichiers HTML statiques sont prêts à héberger sur GitHub Pages. Après modification des données ou des gabarits, exécuter ces commandes à la racine du dépôt avec Node.js 22.7 ou plus récent, sans dépendance supplémentaire.

```sh
node scripts/generer.mjs
node scripts/verifier.mjs
python3 -m http.server 8765 --bind 127.0.0.1
```

Le générateur renouvelle le sommaire de `index.html`, les quatorze fiches de `projets/`, les anciens liens de compatibilité et `atelier-original.html`. Les changements manuels dans ces parties seront écrasés à la génération suivante.

Le modèle de la visite est `assets/maison/maison.glb`. Les fiches et les vues rapprochées de la maison utilisent les mêmes modèles détaillés, `assets/maison/meuble-vin.glb` et `assets/maison/vestiaire.glb`. Les douze pivots du vestiaire sont numérotés de 0 à 11. Les pièces répétées du meuble à vin utilisent l’extension glTF `EXT_mesh_gpu_instancing`. Pour une mise à jour, vérifier le cadrage et les images de secours. Les fichiers de conception et les sauvegardes restent hors du dépôt.

## Mesure d’audience

La page `/stats.html` affiche les visites, les pages vues, les pays estimés et les sources sur 1, 7 ou 30 jours, à l’heure de Paris. Supabase vérifie les droits de lecture du compte connecté. La session du tableau de bord se termine à la fermeture de l’onglet. La déconnexion ne ferme pas la session de Training.

Le module `assets/portfolio/audience.js` compte l’accueil, les fiches et l’atelier d’origine sur le domaine public. Les aperçus locaux, les pages de redirection, la visionneuse intégrée, l’application Training et la page des statistiques sont exclus. Un nouvel onglet ou 30 minutes sans page vue peuvent faire compter une même personne plusieurs fois. Les bloqueurs et les préférences de confidentialité peuvent réduire les totaux.

Le menu Contact permet de refuser la mesure sur ce navigateur. Les signaux de confidentialité GPC et DNT sont également respectés. Le portfolio ne transmet ni paramètres d’URL ni identifiant de visiteur aux compteurs. Les statistiques sont agrégées par jour, séparément par page, pays et source. Le pays peut manquer. Les requêtes techniques sont traitées par les hébergeurs.

Pour ajouter une fiche, mettre aussi à jour la liste des chemins acceptés par la fonction Supabase `portfolio_vue`. Ne placer ici que la clé publiable. Le client de connexion local est fourni par `@supabase/auth-js` 2.121.0, compilé en module ES pour le navigateur.

## Points à préserver

- Les liens partagés comme `/#solder`, `/#dossier-matra` et `/matra.html` renvoient à la même fiche `/projets/solder.html`.
- `/projets/training.html` présente le projet. `/training.html` reste l’application de sport avec connexion. Conserver son manifeste, ses icônes et les dossiers `data/` et `gifs/`.
- Dans l’atelier, le Solder Pen est une reconstitution en volume du dessin public (`assets/portfolio/modeles/stylo.js`). La feuille du modèle d’origine prend le relais si le stylo ne peut pas se charger. Le Nerf reste sur l’écran.
- Sur l’image de secours de l’ancien atelier, l’escalier dispose d’un lien distinct, car il ne figure pas sur la photo.
- Conserver les contraintes de confidentialité des projets industriels. Les anciens documents de travail décrivent aussi des variantes abandonnées.
