# L'atelier de Talior — état du projet (10/12/2026)

## Décisions prises avec le client
- Option **B** : site sur mesure. Next.js (App Router, TypeScript, CSS simple). Plus tard : Supabase (base, connexion, photos) et Vercel (hébergement gratuit).
- Commandes aujourd'hui : message Instagram ou WhatsApp. Livraison **en main propre, regroupée par secteur** (ex. : Netanya).
- La créatrice ajoutera elle-même les produits **depuis son téléphone**.
- Ordre des phases : 1) vitrine → 2) espace de gestion → 3) paiement en ligne.
- Le site est en français. Ne pas mentionner Haïfa : la bio dit « Haï • Israel • Symboles », ce sont des thèmes, pas une ville.

## Fait
- Récupéré depuis Instagram (@latelierdetalior) les 10 modèles avec leurs photos en 1440 px, dans `public/bijoux/` : Sweet Haï, Chaya, Liora, Shalom, Midnight Haï, Haktiva, Or, Ahava, Keshet, Mazal. Logo (150 px seulement) : `public/logo.jpg`.
- `PRODUCT.md` : le cadre du produit (utilisatrices, objectifs, contraintes).
- `src/data/produits.ts` : catalogue structuré pour chaque modèle (nom, mot hébreu, sens, description, pendentif, perles, photo, prix, disponibilité, lien Instagram). Prix = `null`, affiché « Prix sur demande ».
- `src/config/site.ts` : réglages (numéro WhatsApp vide pour l'instant, liens Instagram, texte livraison). Fonction `lienWhatsApp(message)` pour un message pré-rempli. Sans numéro, le bouton bascule vers `ig.me/m/latelierdetalior`.
- `package.json` créé et dépendances installées (next 15, react 19, typescript). Dépôt git initialisé (aucun commit).

## Reste à faire — Phase 1 (vitrine)
1. Fichiers de base : `tsconfig.json`, `next.config.mjs`, `next-env.d.ts`.
2. `src/app/layout.tsx` + `globals.css`. Polices via next/font : Cormorant Garamond (titres), Jost (texte), Pinyon Script (« de Talior »), Frank Ruhl Libre (hébreu).
   Palette : lin `#F5EFE6`, lin foncé `#EDE4D6`, encre `#33261F`, encre secondaire `#6B5648`, or `#A9823F` (filets et décor seulement), or foncé `#8A6628` (liens).
   Thème clair. Thémer la sélection, le focus, la barre de défilement et `accent-color`. Respecter `prefers-reduced-motion`.
3. Composants : `Header` (logo rond + nom + liens Créations / Commander / Instagram), `Footer`, `ProductCard`, `OrderButtons` (WhatsApp ou Instagram). Icônes en SVG dessinées à la main, pas d'emoji.
4. Accueil `src/app/page.tsx` :
   - Bandeau d'accueil : titre « Chaque collier porte un mot. », photo Shalom, un arc doré qui se dessine au chargement (le seul effet animé).
   - Bande « lexique » : חי la vie · אהבה l'amour · שלום la paix · מזל la chance · אור la lumière · קשת l'arc-en-ciel · התקווה l'espoir, chaque mot renvoyant à son modèle.
   - Grille des créations : 2 colonnes sur mobile, 3 sur ordinateur.
   - « Comment commander » : choisir → écrire sur WhatsApp ou Instagram → remise en main propre par secteur.
   - Court texte « L'atelier », tiré de la bio, sans rien inventer.
5. Fiche bijou `src/app/creations/[slug]/page.tsx` : grande photo, mot hébreu, nom, sens, description, pendentif et perles, prix, boutons de commande, lien vers la publication Instagram, « Autres créations ». Prévoir `generateStaticParams` et une page `not-found`.
   Message WhatsApp pré-rempli : « Bonjour ! Je suis intéressée par le collier {nom} ({prix}). Est-il disponible ? »
6. Vérifier dans le navigateur, sur mobile (375 px) et sur ordinateur, avec `npm run dev`.

## À demander à la créatrice
- Son numéro WhatsApp, à mettre dans `src/config/site.ts`.
- Le prix de chaque modèle, dans `src/data/produits.ts`.
- Une relecture des descriptions : je les ai rédigées d'après les photos. À vérifier aussi : « Haktiva » = התקווה (Hatikva) ?
- Le logo en haute définition.
- Les villes et secteurs où elle livre.
- Un nom de domaine (environ 10 € par an).

## Phase 2 — espace de gestion (privé, utilisable sur téléphone)
- Créer les comptes Supabase et Vercel. C'est au propriétaire de le faire : mots de passe et validation sont à sa charge.
- Tables :
  - `produits` (ajouter le **coût de fabrication**)
  - `clientes` (nom, téléphone, adresse, ville / secteur)
  - `commandes` (cliente, date, statut : à faire / prête / remise / payée, code promo)
  - `lignes_commande` (produit, quantité, prix vendu)
- Écrans :
  - connexion ;
  - ajout et modification d'un produit avec photo prise au téléphone ;
  - saisie d'une commande ;
  - **tournées** : les commandes regroupées par secteur, avec adresses, modèles et quantités à emporter ;
  - **tableau de bord** : chiffre d'affaires, coûts, marge, bénéfice par mois, meilleures et moins bonnes ventes.
- La vitrine lit alors les produits depuis Supabase au lieu de `produits.ts`.
- Les adresses des clientes restent privées (règles d'accès Supabase).

## Phase 3 — paiement
- Prestataire israélien (Grow/Meshulam, PayPlus, Tranzila…). Stripe n'est pas disponible pour les commerçants en Israël.
- Lien de paiement par commande, mis à jour automatiquement par notification du prestataire.

## Attention
Le dossier actuel a été créé par l'app pour cette session : le supprimer supprime aussi le projet. Pour le garder, demander à l'app de le déplacer vers un dossier permanent.
