# Mettre en route l'espace de gestion (Supabase)

Gratuit, environ 15 minutes. À faire une seule fois, par le propriétaire du site.

## 1. Créer le projet Supabase
1. Allez sur https://supabase.com, **Start your project**, connectez-vous avec GitHub.
2. **New project** : nom `atelier-talior`, choisissez un mot de passe de base de données (notez-le), région **Frankfurt** ou la plus proche d'Israël.
3. Attendez ~2 minutes que le projet démarre.

## 2. Créer les tables
1. Menu **SQL Editor** > **New query**.
2. Collez tout le contenu de `supabase/schema.sql`, cliquez **Run**.
3. Nouvelle requête : collez `supabase/seed.sql` (reprend les 10 modèles), **Run**.

## 3. Créer le compte de Talior (le seul qui peut gérer)
1. Menu **Authentication** > **Users** > **Add user** > **Create new user**.
2. E-mail + mot de passe de Talior. Cochez **Auto Confirm User**.
3. **Authentication** > **Sign In / Providers** (ou *Settings*) : **désactivez « Allow new users to sign up »**. Sinon n'importe qui pourrait créer un compte.

## 4. Récupérer les deux clés
Menu **Project Settings** > **API** :
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (cette clé est publique par conception ; ne copiez jamais la clé `service_role`)

## 5. Brancher le site
- En local : copiez `.env.local.example` en `.env.local` et remplissez les deux valeurs.
- En ligne (GitHub) : dépôt > **Settings > Secrets and variables > Actions > Variables** > ajoutez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Relancez le déploiement (onglet Actions > *Publier le site* > Run workflow).

## 6. Utiliser sur le téléphone
Ouvrez `https://yaacov77.github.io/latelier-de-talior/fr/admin/`, connectez-vous, puis « Ajouter à l'écran d'accueil » dans le menu du navigateur.

- **Produits** : ajouter un collier avec une photo prise au téléphone, changer prix et coût, masquer un modèle.
- **Commandes** : voir les commandes reçues du site, changer le statut (À faire, Prête, Remise, Payée).
- **Tournées** : commandes à livrer, regroupées par ville, avec ce qu'il faut emporter.
- **Bilan** : chiffre d'affaires payé, coûts, bénéfice, ventes par modèle, par mois.

## Limites à connaître
- Un client peut créer une fausse commande en appelant la fonction publique. Les prix sont recalculés côté base, mais il n'y a pas d'anti-spam. Si besoin : Supabase propose des limites de requêtes.
- Le bilan range une commande dans le mois de sa création (pas de date de paiement).
- Le plan gratuit de Supabase met un projet en pause après 7 jours sans activité : une visite de l'espace de gestion suffit à le réveiller.
