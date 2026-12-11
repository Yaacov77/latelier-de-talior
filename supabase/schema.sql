-- L'atelier de Talior — base de données (Supabase / Postgres)
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans danger.

create extension if not exists pgcrypto;

-- ───────── Produits ─────────
create table if not exists public.produits (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nom text not null,
  hebreu text not null default '',
  sens text not null default '',
  description text not null default '',
  pendentif text not null default '',
  perles text not null default '',
  photo_url text,
  prix integer not null default 100 check (prix >= 0),
  cout integer not null default 0 check (cout >= 0),   -- coût de fabrication : privé
  disponible boolean not null default true,
  ordre integer not null default 0,
  instagram text,
  created_at timestamptz not null default now()
);
alter table public.produits add column if not exists traductions jsonb not null default '{}'::jsonb;  -- {"en":{sens,description,pendentif,perles},"he":{...}}

-- Vue publique SANS le coût de fabrication.
create or replace view public.catalogue as
  select id, slug, nom, hebreu, sens, description, pendentif, perles, photo_url, prix, disponible, ordre, instagram, traductions
  from public.produits;

-- ───────── Commandes ─────────
create table if not exists public.commandes (
  id uuid primary key,
  created_at timestamptz not null default now(),
  nom text not null,
  telephone text not null,
  ville text not null,
  adresse text not null,
  remarque text not null default '',
  cadeau boolean not null default false,
  paiement text not null default 'bit' check (paiement in ('bit', 'especes')),
  statut text not null default 'a_faire' check (statut in ('a_faire', 'prete', 'remise', 'payee', 'annulee')),
  frais_livraison integer,           -- null = à confirmer
  total integer not null default 0,  -- produits + livraison connue
  code_promo text
);

create table if not exists public.lignes_commande (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references public.commandes(id) on delete cascade,
  produit_id uuid references public.produits(id) on delete set null,
  nom_produit text not null,
  qte integer not null check (qte between 1 and 10),
  prix_vendu integer not null,
  cout integer not null default 0
);
create index if not exists lignes_commande_commande on public.lignes_commande(commande_id);


-- ───────── Évolutions : suivi des paiements, source, remises ─────────
alter table public.commandes add column if not exists paye_le timestamptz;                       -- rempli automatiquement
alter table public.commandes add column if not exists source text not null default 'site';       -- site, instagram, whatsapp, main
alter table public.commandes add column if not exists notes_internes text not null default '';
alter table public.commandes add column if not exists remise integer not null default 0;         -- en ₪
alter table public.commandes add column if not exists langue text not null default 'fr';
alter table public.commandes add column if not exists modifiee_le timestamptz;                   -- date de la dernière modification faite par Talior

-- Statut « à confirmer » : une commande du site attend que Talior vérifie le stock et confirme.
alter table public.commandes drop constraint if exists commandes_statut_check;
alter table public.commandes add constraint commandes_statut_check
  check (statut in ('a_confirmer', 'a_faire', 'prete', 'remise', 'payee', 'annulee'));

create or replace function public.maj_paye_le() returns trigger language plpgsql as $$
begin
  if new.statut = 'payee' and (tg_op = 'INSERT' or old.statut is distinct from 'payee') then
    new.paye_le := coalesce(new.paye_le, now());
  elsif new.statut <> 'payee' then
    new.paye_le := null;
  end if;
  return new;
end $$;
drop trigger if exists commandes_paye_le on public.commandes;
create trigger commandes_paye_le before insert or update of statut on public.commandes for each row execute function public.maj_paye_le();

-- ───────── Stock de matières (perles, pendentifs, fermoirs…) ─────────
create table if not exists public.matieres (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  categorie text not null default 'perles' check (categorie in ('perles', 'pendentif', 'fermoir', 'fil', 'emballage', 'autre')),
  qte integer not null default 0,
  seuil integer not null default 5,       -- en dessous : « à racheter »
  unite text not null default 'pièces',
  fournisseur text not null default '',
  maj timestamptz not null default now()
);

-- ───────── Dépenses (matériel, essence, emballages…) ─────────
create table if not exists public.depenses (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  libelle text not null,
  montant integer not null check (montant >= 0),
  categorie text not null default 'matiere'
);

-- ───────── Codes promo ─────────
create table if not exists public.codes_promo (
  code text primary key,
  pourcent integer not null check (pourcent between 1 and 90),
  actif boolean not null default true,
  fin date
);

-- ───────── Sécurité (RLS) ─────────
alter table public.produits enable row level security;
alter table public.commandes enable row level security;
alter table public.lignes_commande enable row level security;
alter table public.matieres enable row level security;
alter table public.depenses enable row level security;
alter table public.codes_promo enable row level security;

-- Seule une personne connectée (Talior) lit et modifie les tables. Le public passe par la vue et la fonction.
drop policy if exists "gestion produits" on public.produits;
create policy "gestion produits" on public.produits for all to authenticated using (true) with check (true);
drop policy if exists "gestion commandes" on public.commandes;
create policy "gestion commandes" on public.commandes for all to authenticated using (true) with check (true);
drop policy if exists "gestion lignes" on public.lignes_commande;
create policy "gestion lignes" on public.lignes_commande for all to authenticated using (true) with check (true);

drop policy if exists "gestion matieres" on public.matieres;
create policy "gestion matieres" on public.matieres for all to authenticated using (true) with check (true);
drop policy if exists "gestion depenses" on public.depenses;
create policy "gestion depenses" on public.depenses for all to authenticated using (true) with check (true);
drop policy if exists "gestion codes" on public.codes_promo;
create policy "gestion codes" on public.codes_promo for all to authenticated using (true) with check (true);

grant select on public.catalogue to anon, authenticated;

-- Vérifier un code promo depuis le site (sans exposer la liste des codes).
create or replace function public.verifier_code(p_code text)
returns integer language sql security definer set search_path = public stable as $$
  select coalesce((select pourcent from codes_promo
                   where upper(code) = upper(trim(p_code)) and actif and (fin is null or fin >= current_date)), 0);
$$;
revoke all on function public.verifier_code(text) from public;
grant execute on function public.verifier_code(text) to anon, authenticated;

-- ───────── Passer une commande depuis le site ─────────
-- Le prix est recalculé ici à partir de la table produits : le navigateur ne décide jamais du prix.
create or replace function public.passer_commande(p_id uuid, p_client jsonb, p_lignes jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  l jsonb;
  prod record;
  v_ville text := coalesce(p_client->>'ville', '');
  v_frais integer;
  v_total integer := 0;
  v_statut text;
  v_pourcent integer := 0;
  v_remise integer := 0;
  v_code text := nullif(upper(trim(coalesce(p_client->>'code_promo', ''))), '');
begin
  if length(trim(coalesce(p_client->>'nom', ''))) < 2 or length(p_client->>'nom') > 100 then raise exception 'nom invalide'; end if;
  if length(regexp_replace(coalesce(p_client->>'telephone', ''), '\D', '', 'g')) not between 9 and 13 then raise exception 'telephone invalide'; end if;
  if length(trim(coalesce(p_client->>'adresse', ''))) < 3 or length(p_client->>'adresse') > 200 then raise exception 'adresse invalide'; end if;
  if length(trim(v_ville)) < 2 or length(v_ville) > 80 then raise exception 'ville invalide'; end if;
  if coalesce(p_client->>'remarque', '') <> '' and length(p_client->>'remarque') > 500 then raise exception 'remarque trop longue'; end if;
  if jsonb_typeof(p_lignes) <> 'array' or jsonb_array_length(p_lignes) not between 1 and 20 then raise exception 'commande vide'; end if;

  select statut into v_statut from commandes where id = p_id;
  if found and v_statut <> 'a_confirmer' then raise exception 'commande deja traitee'; end if;

  if v_code is not null then v_pourcent := public.verifier_code(v_code); if v_pourcent = 0 then v_code := null; end if; end if;
  v_frais := case when v_ville in ('Tel Aviv', 'Netanya') then 50 else null end;

  insert into commandes (id, nom, telephone, ville, adresse, remarque, cadeau, paiement, frais_livraison, total, code_promo, langue, statut)
  values (p_id, trim(p_client->>'nom'), trim(p_client->>'telephone'), trim(v_ville), trim(p_client->>'adresse'),
          coalesce(p_client->>'remarque', ''), coalesce((p_client->>'cadeau')::boolean, false),
          case when p_client->>'paiement' = 'especes' then 'especes' else 'bit' end, v_frais, 0, v_code,
          case when p_client->>'langue' in ('en', 'he') then p_client->>'langue' else 'fr' end, 'a_confirmer')
  on conflict (id) do update set
    nom = excluded.nom, telephone = excluded.telephone, ville = excluded.ville, adresse = excluded.adresse,
    remarque = excluded.remarque, cadeau = excluded.cadeau, paiement = excluded.paiement, frais_livraison = excluded.frais_livraison,
    code_promo = excluded.code_promo, langue = excluded.langue;

  delete from lignes_commande where commande_id = p_id;

  for l in select * from jsonb_array_elements(p_lignes) loop
    select * into prod from produits where slug = l->>'slug' and disponible;
    if not found then raise exception 'produit indisponible: %', l->>'slug'; end if;
    if (l->>'qte')::int not between 1 and 10 then raise exception 'quantite invalide'; end if;
    insert into lignes_commande (commande_id, produit_id, nom_produit, qte, prix_vendu, cout)
    values (p_id, prod.id, prod.nom, (l->>'qte')::int, prod.prix, prod.cout);
    v_total := v_total + prod.prix * (l->>'qte')::int;
  end loop;

  v_remise := round(v_total * v_pourcent / 100.0);
  update commandes set remise = v_remise, total = v_total - v_remise + coalesce(v_frais, 0) where id = p_id;
  return p_id;
end;
$$;

revoke all on function public.passer_commande(uuid, jsonb, jsonb) from public;
grant execute on function public.passer_commande(uuid, jsonb, jsonb) to anon, authenticated;

-- ───────── Photos ─────────
insert into storage.buckets (id, name, public) values ('bijoux', 'bijoux', true) on conflict (id) do nothing;

drop policy if exists "photos lisibles" on storage.objects;
create policy "photos lisibles" on storage.objects for select using (bucket_id = 'bijoux');
drop policy if exists "photos ajout" on storage.objects;
create policy "photos ajout" on storage.objects for insert to authenticated with check (bucket_id = 'bijoux');
drop policy if exists "photos modif" on storage.objects;
create policy "photos modif" on storage.objects for update to authenticated using (bucket_id = 'bijoux');
drop policy if exists "photos suppression" on storage.objects;
create policy "photos suppression" on storage.objects for delete to authenticated using (bucket_id = 'bijoux');
