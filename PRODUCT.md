# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Les membres du Café Littéraire de Sannois. Ils reviennent sur le site pour retrouver un livre présenté en séance, choisir une prochaine lecture et revoir le chemin parcouru par le club. La consultation se fait sur téléphone, un peu plus souvent, et sur ordinateur.

## Product Purpose

La bibliothèque en ligne fait le bilan des séances du café : une étagère par année, un livre par séance, avec les lectures proposées à chacune. Elle remplit son rôle quand elle permet de :

- retrouver vite un livre, un auteur, un thème ou une année ;
- donner envie de lire en flânant dans les étagères ;
- garder la mémoire des séances ;
- donner envie de venir au café.

## Positioning

La bibliothèque propre à ce café : son contenu vient des comptes rendus de ses séances et des livres que ses membres ont présentés.

## Operating Context

- Une nouvelle séance s'ajoute en complétant `data.js`, puis en poussant sur `main`. `meta.js` complète les pages, l'éditeur, l'année et l'ISBN.
- Les liens des livres mènent aux fiches Fnac ou Babelio.
- Le pied de page renvoie à la page du café : https://www.laetitiavia.com/cafe-philo-litteraire

## Capabilities and Constraints

- Fonctions en place : étagères par année, recherche et filtre par année, ouverture d'une séance comme un livre avec une adresse partageable, statistiques et bilan de lecture, messages humoristiques pour les mois sans bilan et pour août.
- Site statique en HTML, CSS et JavaScript, sans dépendance ni étape de construction, publié par GitHub Pages.
- Seuls les livres présentés entrent dans les totaux de lecture (ni best-sellers ni compléments du club), à 50 pages à l'heure, 100 pour les BD et mangas. Un livre absent de `meta.js` n'est pas compté.
- Ne publier aucun nom de participant, adresse ni numéro de téléphone.
- Le dossier `sources/` (mails d'origine) ne doit jamais être publié.
- Vocabulaire : « séance », « livres présentés », « Complément du club », « Best-sellers ».

## Brand Commitments

- Nom : « Bibliothèque du Café Littéraire » ; signature « Café littéraire x Sannois ».
- Langue : français.
- À conserver dans toute évolution : la métaphore de la bibliothèque (une étagère par année, un livre par séance, qui s'ouvre), l'humour (souris qui rongent les mois sans bilan, vacances d'août), les statistiques de lecture et la simplicité technique sans outil.

## Evidence on Hand

- Séances et livres réels dans `data.js`, à partir de novembre 2023.
- Métadonnées issues du catalogue de la Bibliothèque nationale de France dans `meta.js`.
- Aucun témoignage, photo, chiffre de fréquentation ni information pratique sur les séances (lieu, date, inscription) n'est présent : ne rien inventer.

## Product Principles

1. Les membres d'abord : retrouver un livre doit rester immédiat.
2. La flânerie fait partie de l'usage : parcourir les étagères doit donner envie de lire.
3. N'afficher que ce que les comptes rendus et le catalogue établissent ; signaler les manques avec le sourire plutôt que les combler.
4. Une mise à jour doit rester à la portée d'une simple modification de fichier.

## Accessibility & Inclusion

Le site doit fonctionner aussi bien sur téléphone, légèrement majoritaire, que sur ordinateur. Aucun besoin particulier ni standard d'accessibilité n'a été fixé (point non tranché).
