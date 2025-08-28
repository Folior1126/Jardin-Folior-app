
# Supabase — configuration rapide

## Option sécurisée (recommandée)
1. **Activer l'authentification** (Email OTP ou Magic Link) dans Supabase.
2. Exécuter `schema_secure.sql` dans l'onglet SQL.
3. Dans l'app, paramétrer **Mode: Supabase** + **URL** + **Anon key** + **Identifiant utilisateur** = **auth.uid()** sera utilisé automatiquement côté policies (il faut utiliser une session Supabase côté app si vous activez l'auth).

> Note : l'app fournie ne contient pas d'écran de login. Pour rester simple, utilisez l'**Option API Express** ou ajoutez un petit écran de connexion Supabase (email OTP). Je peux vous le générer.

## Option démo (ouverte)
- Exécuter `schema_demo_open.sql`. **RLS désactivé** : les données sont publiques pour quiconque a l'anon key → à n'utiliser que pour des tests privés.
