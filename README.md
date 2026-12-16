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

Les mois sans entrée affichent un livre poussiéreux, et août un cahier de vacances. Ajouter `summerReads: true` à la séance qui rassemble les lectures de l'été pour l'ouvrir depuis le mois d'août.

Ne pas publier de nom, d'adresse ni de numéro de téléphone.

## Publication sur GitHub Pages

Dans le dépôt : **Settings → Pages → Build and deployment → Deploy from a branch**, branche `main`, dossier `/ (root)`.

Le dossier `sources/` (mails d'origine) est ignoré par git et ne doit jamais être publié.
