# Passation : L'atelier de Talior

Document de reprise : où est quoi, comment ça marche, comment modifier, ce qui reste.
Écrit le 10 décembre 2026. Aucun mot de passe ici (voir la fiche papier).

## 1. En une phrase

Boutique en ligne de colliers faits main (un mot hébreu par modèle), en **français, anglais et hébreu**. Les clientes composent leur commande sur le site et l'envoient par WhatsApp ou Instagram. Talior gère tout depuis son téléphone dans un espace privé. Paiement : Bit ou espèces à la remise. Pas de paiement en ligne.

## 2. Adresses

| Quoi | Adresse |
|---|---|
| Site (clientes) | https://latelier-de-talior.github.io/ (redirige vers la langue du téléphone) |
| Français / Anglais / Hébreu | `/fr/`, `/en/`, `/he/` |
| Espace de Talior (privé, connexion) | https://latelier-de-talior.github.io/fr/admin/ |
| Code | https://github.com/latelier-de-talior/latelier-de-talior.github.io (organisation gérée par le compte Yaacov77) |
| Base de données | Supabase, projet « atelier-talior », région Tokyo, offre gratuite |

Le lien est court et sans nom personnel. Un nom de domaine propre reste possible plus tard (voir § 8).

## 3. Où se trouve le projet sur le PC

- **Dossier de travail : `C:\Users\yaacov.mettoudi\Downloads\Talior`** (c'est le dépôt Git, relié à GitHub).
- Sauvegarde d'anciens dépôts supprimés de GitHub : `C:\Users\yaacov.mettoudi\Downloads\sauvegarde-github-YaacovQA` (Formation-QA, AI-Master, WebsiteProvider, Lebon, Resumetemplate1). Supprimable quand plus utile.
- `FICHE-COMPTES.html` (dans le dossier Talior) : fiche à imprimer et remplir à la main avec les comptes et mots de passe. Elle est ignorée par Git, elle ne part jamais en ligne.
- Ne pas supprimer le dossier Talior sans avoir poussé : tout ce qui n'est pas sur GitHub serait perdu. Le code en ligne, lui, est sauvegardé sur GitHub.

### Contenu du dossier

```
src/app/[lang]/        pages du site (accueil, fiche collier, commande, admin)
src/components/        éléments d'interface (en-tête, cartes, formulaire de commande...)
src/components/admin/  tout l'espace de gestion de Talior
src/i18n/              TEXTES du site : fr.ts, en.ts, he.ts
src/data/produits.ts   les 10 colliers de départ (nom, mot hébreu, sens, prix 100 ₪)
src/data/traductions.ts traductions EN/HE des 10 colliers
src/config/site.ts     numéros WhatsApp et Bit, ville(s) tarifée(s), prix de livraison
src/lib/               logique : panier, calcul de commande, accès base de données
src/app/globals.css    tout le style (couleurs, mise en page, mobile)
public/bijoux/         photos des colliers
public/logo.jpg        logo
supabase/schema.sql    structure de la base (à rejouer dans Supabase si on la modifie)
supabase/LISEZ-MOI.md  guide d'installation de Supabase
.github/workflows/pages.yml   publication automatique du site
```

## 4. Comptes et séparation

- **GitHub Yaacov77** : propriétaire de l'organisation **latelier-de-talior** (qui contient le site, dépôt `latelier-de-talior.github.io`) et de Marya AI (`MaryaAi`, projet distinct, hors Talior).
- **GitHub YaacovQA** : portfolio, CV et reste du travail (`yaacovqa.github.io`, `YaacovQA`, `website`).
- Ce PC pousse **toujours avec Yaacov77** pour les dossiers Talior et Marya (réglage local par dossier), quel que soit le compte GitHub actif.
- Supabase : compte lié à l'adresse Gmail principale. L'espace de Talior utilise un compte créé dans Supabase (Authentication → Users). Les inscriptions publiques sont désactivées.

## 5. Comment ça marche

- **Site** : Next.js (export statique), publié par GitHub Pages. Chaque envoi sur la branche `main` republie le site tout seul en 1 à 2 minutes (onglet Actions sur GitHub).
- **Catalogue** : lu dans Supabase (vue publique sans les coûts). Sans base, le site affiche les 10 colliers du code.
- **Commande** : la cliente remplit le formulaire. Le site enregistre la commande dans Supabase (prix recalculés côté serveur, code promo vérifié côté serveur) et ouvre WhatsApp avec le message prêt. Le message reste le canal de confirmation.
- **Espace de Talior** : Accueil (à faire aujourd'hui), Commandes (statuts, paiement, notes, saisie manuelle), Tournées (par ville), Produits (photos, prix, coût, traductions), Plus : Clientes, Stock, Bilan et dépenses, Codes promo.
- **Sécurité** : le public ne voit que le catalogue. Tout le reste exige la connexion. Seule la clé publique de Supabase est dans le site (conçue pour ça).
- **Langues** : textes dans `src/i18n/*.ts`. L'hébreu s'écrit au féminin, de droite à gauche. Un collier ajouté dans l'espace de Talior prend ses traductions dans sa fiche (section « Traductions »).
- **Livraison** : 50 ₪ en plus pour Tel Aviv et Netanya, ailleurs à confirmer (réglage dans `src/config/site.ts`).

## 6. Comment modifier

1. Ouvrir le dossier Talior, modifier le fichier concerné (textes : `src/i18n/`, prix de livraison : `src/config/site.ts`...).
2. Tester en local : `npm run dev`, puis http://localhost:3000/fr/
3. Enregistrer et publier : `git add -A`, `git commit -m "message"`, `git push`. Le site se met à jour seul.
4. Si on change la base : modifier `supabase/schema.sql` et le rejouer dans Supabase (SQL Editor). Il est fait pour pouvoir être rejoué sans risque.

Au quotidien, Talior n'a **rien à toucher dans le code** : produits, stock, commandes et codes promo se font dans son espace.

## 7. Décisions prises

- Prix unique 100 ₪ par collier. Livraison en main propre, regroupée par secteur.
- Fait à la demande : aucun stock de colliers, seulement des matières (perles, pendentifs).
- Pas de Stripe ni de carte bancaire. Paiement par Bit ou espèces. Intégration d'un prestataire israélien possible plus tard.
- Ne jamais mentionner Haïfa.
- Hébergement gratuit sur GitHub Pages (dépôt public). Vercel écarté pour l'instant.
- Talior (statique, rarement modifié) et Marya AI (modifié souvent) restent sur le même compte GitHub, dans des dépôts séparés.

## 8. Ce qui reste (et qui dépend d'une personne)

- Remplacer la photo **Sweet Haï** : c'est une couverture Instagram avec du texte incrusté. Il faut une vraie photo du collier.
- Faire relire l'hébreu par une personne qui le parle.
- Vérifier les descriptions (Haktiva = התקווה ?) et annoncer le vrai délai de fabrication.
- Logo en haute définition (le fichier actuel est petit).
- Nom de domaine (ex. latelierdetalior.com, environ 40 à 100 ₪ par an) pour un lien court. Au moment du branchement : retirer la variable de chemin dans `.github/workflows/pages.yml` et ajouter le domaine dans les réglages Pages.
- Supabase gratuit : le projet se met en pause après environ 7 jours sans activité. Une visite de l'espace de Talior suffit à le réveiller.
- Pas d'anti-spam sur l'envoi public de commandes (les prix restent recalculés côté serveur). À surveiller si le site grandit.
- Dépôt public : `ETAT-DU-PROJET.md` et `PRODUCT.md` contiennent des notes internes. À retirer si on veut les garder privées.
- Paiement en ligne (phase 3) : non commencé.
