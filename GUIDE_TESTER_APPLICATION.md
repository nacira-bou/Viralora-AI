# 🧪 GUIDE COMPLET : Tester l'application VIRALORA

## 🎯 Objectif
Apprendre à tester manuellement l'application après l'avoir lancée.

**Prérequis :** L'application doit être lancée sur http://localhost:3001

---

## 📌 AVANT DE COMMENCER

### Ouvre DevTools dans le navigateur

**Sur Chrome, Firefox ou Edge :**
1. Appuie sur `F12` ou `Ctrl + Shift + I`
2. Va dans l'onglet **Console** (tu verras les erreurs JavaScript ici)

### Les onglets utiles de DevTools

| Onglet | Utilisé pour |
|--------|------------|
| **Console** | Voir les erreurs JavaScript, les logs |
| **Network** | Vérifier les requêtes API et les cookies |
| **Application** | Voir le contenu du localStorage, sessionStorage, cookies |
| **Elements** | Inspecter le HTML et CSS |

---

## ✅ TEST 1 : PAGE DE LOGIN (Connexion)

### 🎬 Les étapes

1. Ouvre : http://localhost:3001/login
2. Tu dois voir un formulaire avec 2 champs :
   - **Email**
   - **Password**

### 🔍 Vérifications

**Dans le formulaire :**
- ✅ Champs visibles et bien formatés
- ✅ Bouton "Login" cliquable
- ✅ Lien "Don't have an account? Register" vers /register
- ✅ Design responsive (réduis la fenêtre - elle doit s'adapter)

**Dans DevTools → Console :**
- ✅ Pas d'erreur en rouge
- ✅ Pas de message d'avertissement en jaune

**Dans DevTools → Application → Cookies :**
- ✅ **Pas de cookies présents** (tu n'es pas encore connecté)
- ✅ Cherche les colonnes : Name, Value, Path, Secure, HttpOnly

---

## ✅ TEST 2 : REGISTRATION (S'inscrire)

### 🎬 Les étapes

1. Clique sur **"Don't have an account? Register"** ou va à : http://localhost:3001/register
2. Tu dois voir un formulaire avec 4 champs :
   - **Email**
   - **Password**
   - **Confirm Password**
   - **Full Name**

### 🔍 Remplis et teste

**Test 2A : Formulaire valide**

Remplis comme ceci :
```
Email:              test@example.com
Password:           TestPassword123!
Confirm Password:   TestPassword123!
Full Name:          Test User
```

Clique **Register**.

**Vérifications :**
- ✅ Pas d'erreur de validation (les champs acceptent les données)
- ✅ Après l'envoi, tu es redirigé vers `/dashboard`
- ✅ Pas d'erreur en rouge dans DevTools → Console

**Dans DevTools → Application → Cookies :**
- ✅ **Deux cookies nouveaux :** `access_token` et `refresh_token`
- ✅ **HttpOnly : Oui** (colonne HttpOnly)
- ✅ **Secure : Non** (OK pour développement local)
- ✅ **SameSite : Lax** (sécurité CSRF)

---

**Test 2B : Validation du formulaire**

Essaie avec des données invalides :

```
Email:              notanemail        ← Pas de @
Password:           short             ← Trop court
Full Name:          (vide)            ← Champ requis
```

**Vérifications :**
- ✅ Le formulaire affiche des erreurs (texte rouge sous les champs)
- ✅ Le bouton Register est **désactivé** ou montre une erreur
- ✅ Aucun cookie n'est créé

---

**Test 2C : Vérifier qu'on peut pas créer deux comptes identiques**

1. Va de nouveau à `/register`
2. Remplis avec le même email : `test@example.com`
3. Clique Register

**Vérifications :**
- ✅ Erreur visible : "Email already exists" ou similaire
- ✅ Pas de redirection vers dashboard
- ✅ Les cookies existants ne changent pas

---

## ✅ TEST 3 : LOGOUT (Se déconnecter)

### 🎬 Les étapes

1. Tu dois être sur `/dashboard` (connecté)
2. Cherche le menu utilisateur (coin supérieur droit de la page)
3. Clique sur ton nom ou une icône utilisateur
4. Clique sur **Logout** ou **Sign Out**

### 🔍 Vérifications

**Après le logout :**
- ✅ Tu es redirigé vers `/login`
- ✅ Pas d'erreur dans DevTools → Console

**Dans DevTools → Application → Cookies :**
- ✅ **Les cookies `access_token` et `refresh_token` sont supprimés**
- ✅ La liste des cookies est **vide**

---

## ✅ TEST 4 : LOGIN (Se connecter)

### 🎬 Les étapes

1. Tu es sur `/login` (après logout)
2. Remplis le formulaire :
   ```
   Email:    test@example.com
   Password: TestPassword123!
   ```
3. Clique **Login**

### 🔍 Vérifications

**Après login :**
- ✅ Redirection automatique vers `/dashboard`
- ✅ Pas d'erreur dans DevTools → Console

**Dans DevTools → Application → Cookies :**
- ✅ **Deux nouveaux cookies :** `access_token` et `refresh_token`
- ✅ Mêmes propriétés que lors de l'inscription

**Dans DevTools → Network :**
1. Clique sur l'onglet **Network**
2. Rafraîchis la page (F5)
3. Clique sur la première requête (index ou page)
4. Va dans l'onglet **Request Headers**
5. ✅ Vérifie qu'il n'y a **PAS** de header `Authorization: Bearer ...` (aucun JWT)

---

## ✅ TEST 5 : DASHBOARD (Page d'accueil)

### 🎬 Après login, tu dois voir

**Partie gauche - Sidebar :**
- ✅ Logo **VIRALORA** en haut
- ✅ Navigation (Dashboard, Projects, Settings)
- ✅ **Workspace Selector** (dropdown)
- ✅ **Profil utilisateur** en bas (avec ton nom/email)

**Partie droite - Contenu principal :**
- ✅ Titre **Dashboard**
- ✅ Contenu bienvenue
- ✅ Boîtes **Quick Actions**
- ✅ Listes ou statistiques

**Responsive :**
- Réduis la fenêtre à **1024px** : sidebar reste visible
- Réduis à **768px** : sidebar se cache en menu hamburger (☰)
- Réduis à **480px** : site adapté à mobile

### 🔍 Vérifications dans DevTools

**Console :**
- ✅ Pas d'erreur en rouge
- ✅ Pas de JWT visible dans les logs

**Network (faire une action) :**
1. Clique sur un bouton ou un lien
2. Vois une nouvelle requête API
3. Clique dessus → **Request Headers**
4. ✅ Cherche le header `X-CSRFToken: ...` (sécurité CSRF)

---

## ✅ TEST 6 : WORKSPACE SELECTOR

### 🎬 Les étapes

1. Dans la sidebar, cherche le **Workspace Selector**
2. Clique dessus (c'est un dropdown)
3. Tu dois voir une liste de workspaces
4. Clique sur un workspace différent

### 🔍 Vérifications

- ✅ Pas de rechargement de page (SPA - Single Page Application)
- ✅ Le workspace sélectionné change
- ✅ Le contenu du dashboard se met à jour
- ✅ Pas d'erreur dans DevTools → Console

---

## ✅ TEST 7 : PROFILE / SETTINGS

### 🎬 Les étapes

1. Clique sur **Settings** dans la navigation
2. Tu dois voir des pages (Profile, Workspace Settings, etc.)
3. Clique sur **Profile**

### 🔍 Vérifications

**Contenu :**
- ✅ Affiche ton **Email**
- ✅ Affiche ton **Full Name**
- ✅ Bouton **Edit Profile** (optionnel pour Phase 1)
- ✅ Design responsive

**Responsive :**
- Réduis à 768px : layout s'adapte
- Réduis à 480px : layout mobile OK

---

## ✅ TEST 8 : SESSION RESTORATION (Rester connecté après F5)

### 🎬 Les étapes

1. Tu es connecté sur `/dashboard`
2. Appuie sur **F5** ou **Ctrl + R** (rafraîchir la page)
3. Ou ferme le navigateur et rouvre http://localhost:3001

### 🔍 Vérifications

- ✅ **Tu restes connecté** (pas redirigé vers login)
- ✅ Ton profil et tes données s'affichent
- ✅ Pas de scintillement (ou très rapide < 1 sec)
- ✅ Pas d'erreur dans DevTools → Console

---

## ✅ TEST 9 : PROTECTED ROUTES (Routes protégées)

### 🎬 Les étapes

1. **Logout complètement** et vérifies que les cookies sont supprimés
2. Tape directement dans l'URL :
   - `http://localhost:3001/dashboard`
   - `http://localhost:3001/settings/profile`
   - `http://localhost:3001/projects`

### 🔍 Vérifications

- ✅ **Redirigé automatiquement vers `/login`**
- ✅ Pas d'erreur dans DevTools → Console
- ✅ La page `/login` est affichée

---

## ✅ TEST 10 : CSRF PROTECTION

### 🎬 Les étapes

1. Connecte-toi et va sur le dashboard
2. Ouvre DevTools → **Network**
3. Fais une action qui envoie des données (exemple : changer de workspace, modifier un profil)
4. Cherche la requête **POST** ou **PATCH** dans la liste
5. Clique dessus

### 🔍 Vérifications

**Onglet Request Headers :**
- ✅ Cherche le header `X-CSRFToken: xxxxxxxxxxxx`
- ✅ Il doit contenir une longue chaîne

**Onglet Response Headers :**
- ✅ Cherche `Set-Cookie: csrftoken=...`

---

## ✅ TEST 11 : COOKIES HTTPONLY

### 🎬 Les étapes

1. Connecte-toi
2. Ouvre DevTools → **Application**
3. Va dans **Cookies** (expand sur la gauche)
4. Clique sur `localhost:3001`

### 🔍 Vérifications

**Cherche les cookies :**
- ✅ `access_token` (HttpOnly : ✅ Oui)
- ✅ `refresh_token` (HttpOnly : ✅ Oui)
- ✅ `csrftoken` (HttpOnly : Non, c'est normal - frontend doit le lire)

**Colonnes importantes :**
| Cookie | HttpOnly | Secure | SameSite | Path |
|--------|----------|--------|----------|------|
| access_token | ✅ Oui | ❌ Non* | Lax | / |
| refresh_token | ✅ Oui | ❌ Non* | Lax | / |
| csrftoken | ❌ Non | ❌ Non* | Lax | / |

*Secure = Non en développement local (c'est OK)
*Secure = Oui en production (obligatoire pour HTTPS)

---

## ✅ TEST 12 : PAS DE JWT DANS LE CODE JAVASCRIPT

### 🎬 Les étapes

1. Connecte-toi
2. Ouvre DevTools → **Console**
3. Tape cette commande :
   ```javascript
   localStorage
   ```
4. Appuie sur Entrée

### 🔍 Vérifications

**Résultat attendu :**
- ✅ **Storage → (empty)** ou très peu de contenu
- ✅ **Aucun token** visible
- ✅ Pas de clés comme `access_token`, `jwt`, `token`, etc.

Fais pareil avec `sessionStorage`.

---

## ✅ TEST 13 : VÉRIFIER LES REQUÊTES API

### 🎬 Les étapes

1. Connecte-toi et reste sur le dashboard
2. Ouvre DevTools → **Network**
3. Fais une action (clique sur un lien, change de workspace, etc.)
4. Tu verras une requête API dans la liste

### 🔍 Vérifications

**Clique sur la requête :**

**Onglet Preview :**
- ✅ Affiche le JSON de réponse
- ✅ **Pas de JWT ou token visible** dans le JSON
- ✅ Vérifie qu'il y a pas de clés comme `access_token`, `token`, etc.

**Exemple de mauvaise réponse (à ÉVITER) :**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "...",
  "user": {...}
}
```

**Exemple de bonne réponse :**
```json
{
  "id": 1,
  "email": "test@example.com",
  "full_name": "Test User"
}
```

---

## 🧪 CHECKLIST FINALE DE TEST

Crée un fichier et marque chaque test complété :

```
PHASE 1C - MANUAL TESTING CHECKLIST
====================================
Date: _______________

LOGIN & REGISTRATION
[ ] Test 1: Page de login visible
[ ] Test 2: Registration avec données valides
[ ] Test 2B: Validation du formulaire (données invalides rejetées)
[ ] Test 2C: Pas de doublons email
[ ] Cookies present après inscription (access_token, refresh_token)
[ ] Pas de JWT dans localStorage

LOGIN
[ ] Test 4: Login réussit
[ ] Test 4: Redirection vers /dashboard
[ ] Nouveaux cookies après login
[ ] Pas de header "Authorization: Bearer" dans les requêtes

DASHBOARD
[ ] Test 5: Dashboard se charge
[ ] Sidebar visible + responsive
[ ] Navigation fonctionne
[ ] Pas d'erreur dans la console

WORKSPACE
[ ] Test 6: Workspace selector visible
[ ] Changement de workspace OK
[ ] Pas de rechargement de page

SETTINGS
[ ] Test 7: Profile page visible
[ ] Données utilisateur affichées
[ ] Responsive OK

SESSION
[ ] Test 8: F5 rafraîchir = rester connecté
[ ] Pas de scintillement

PROTECTION
[ ] Test 9: Routes protégées redirigent vers login
[ ] Test 10: CSRF token présent dans les requêtes POST/PATCH/DELETE
[ ] Test 11: Cookies HttpOnly activés

SÉCURITÉ
[ ] Test 12: Pas de JWT dans localStorage
[ ] Test 13: Pas de JWT dans les réponses JSON
[ ] Console : pas d'erreur en rouge
[ ] Pas d'infos sensibles dans les logs

RESPONSIVE
[ ] 1024px : layout OK
[ ] 768px : sidebar se cache, hamburger menu
[ ] 480px : mobile-friendly

RÉSULTAT FINAL: _____ / 29 tests réussis
```

---

## 🐛 ERREURS COURANTES ET SOLUTIONS

### ❌ "Cannot read properties of undefined"
**Cause :** Une variable n'existe pas
**Solution :** Vérifies la console pour plus de détails, puis dis-moi le message complet

### ❌ "401 Unauthorized"
**Cause :** Cookies manquants ou expirés
**Solution :** 
1. Logout
2. Login de nouveau
3. Vérifies que les cookies sont présents

### ❌ "403 Forbidden"
**Cause :** Pas de CSRF token
**Solution :**
1. Recharge la page (F5)
2. Vérifies que `X-CSRFToken` est dans les headers

### ❌ "CORS Error"
**Cause :** Frontend et backend sur des origins différents
**Solution :** Vérifie que le backend tourne sur `http://localhost:8000`

### ❌ "Blank white page"
**Cause :** Erreur JavaScript grave
**Solution :**
1. Ouvre DevTools → Console
2. Envoie-moi le message d'erreur complet
3. Recharge la page (F5)

---

## 📝 RAPPORT DE TEST

Après avoir complété tous les tests, crée un fichier `TEST_RESULTS.txt` :

```
VIRALORA AI - PHASE 1C MANUAL TEST RESULTS
===========================================

Date: 22-11-2026
Testeur: [Ton nom]
Navigateur: [Chrome/Firefox/Edge + version]

RÉSUMÉ
------
Tests passés: 29/29
Erreurs trouvées: 0
Avertissements: 0

DÉTAILS
-------
✅ Registration works correctly
✅ Login works correctly
✅ Dashboard loads
✅ Workspace switching works
✅ Protected routes enforced
✅ Session restoration works
✅ HttpOnly cookies verified
✅ No JWT in localStorage
✅ No JWT in responses
✅ CSRF tokens present
✅ Responsive design OK

CONCLUSION
----------
L'application est READY FOR PRODUCTION. ✅

Approuvé par: _______________
Signature: _______________
```

---

**Tu as besoin d'aide ? Dis-moi ce que tu vois et je vais t'aider ! 🚀**
