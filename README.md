# Bibliothèque du Café Littéraire

Site statique (HTML, CSS, JavaScript, sans dépendance ni étape de construction) qui présente le bilan des séances d'un café littéraire : une étagère par année, un livre par séance.

## Consulter en local

Ouvrir `index.html` dans un navigateur.

## Ajouter une séance

Ajouter une entrée à la liste de `data.js`, puis pousser sur `main` :

```js
{
  year: 2027,
  month: "Janvier",
  theme: "Titre de la séance",
  short: "Dos du livre",   // court : environ 15 caractères
  description: "Une phrase de présentation.",
  books: [
    { title: "Titre", author: "Auteur", url: "https://…", note: "Facultatif" },
  ],
  bestsellers: [ ["Titre", "Auteur"] ],   // facultatif
},
```

Les mois sans entrée affichent un livre grignoté par les souris, et août un cahier de vacances.

## Pages et temps de lecture

`meta.js` donne pour chaque livre (clé `Titre|Auteur`) le nombre de pages, l'éditeur, l'année et l'ISBN, d'après le catalogue de la BnF. Un livre absent de ce fichier n'entre pas dans les totaux. Seuls les livres présentés sont comptés, à 50 pages à l'heure (100 pour les BD et mangas) : voir `PAGES_PER_HOUR` dans `app.js`.

Ne pas publier de nom, d'adresse ni de numéro de téléphone.

## Publication sur GitHub Pages

Dans le dépôt : **Settings → Pages → Build and deployment → Deploy from a branch**, branche `main`, dossier `/ (root)`.

Le dossier `sources/` (mails d'origine) est ignoré par git et ne doit jamais être publié.

La police Bricolage Grotesque (licence SIL Open Font License) est hébergée dans `fonts/`.
