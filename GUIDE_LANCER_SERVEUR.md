# 📚 GUIDE COMPLET : Lancer le serveur VIRALORA toi-même

## 🎯 Objectif
Apprendre à lancer les services Docker et démarrer le serveur de développement frontend.

---

## 📋 PRÉREQUIS

Avant de commencer, assure-toi d'avoir :

✅ **Docker Desktop installé** (Windows)
✅ **Node.js installé** (pour npm)
✅ **Le projet VIRALORA téléchargé** dans : `C:\Users\CONFORT TECH\Desktop\viralora`

Pour vérifier :

```powershell
docker --version
npm --version
node --version
```

---

## 🚀 ÉTAPE 1 : Ouvrir PowerShell et aller au dossier du projet

### Qu'est-ce que PowerShell ?
C'est l'outil pour lancer des commandes sur ton ordinateur Windows.

### Comment faire :

**Option 1 : Depuis le démarrage Windows**
1. Appuie sur `Win + R`
2. Tape : `powershell`
3. Appuie sur `Entrée`

**Option 2 : Depuis le dossier du projet**
1. Va à : `C:\Users\CONFORT TECH\Desktop\viralora`
2. Fais un clic droit dans le dossier vide
3. Clique sur **"Open PowerShell window here"** (ou **"PowerShell"**)

### Une fois PowerShell ouvert :

Tape cette commande pour aller au dossier du projet :

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
```

**📝 Explication :**
- `cd` = "Change Directory" (changer de dossier)
- Les guillemets `" "` sont nécessaires parce que le chemin contient des espaces

**✅ Vérification :** Tu dois voir dans PowerShell :
```
PS C:\Users\CONFORT TECH\Desktop\viralora>
```

---

## 🐳 ÉTAPE 2 : Vérifier que Docker est en marche

Tape cette commande :

```powershell
docker-compose ps
```

**📝 Explication :**
- `docker-compose` = outil pour gérer plusieurs services en même temps
- `ps` = "Process Status" (affiche l'état des services)

**✅ Si tout est bon, tu verras quelque chose comme :**
```
NAME                  IMAGE                COMMAND         SERVICE    STATUS
viralora-backend-1    viralora-backend     ...             backend    Up (healthy)
viralora-frontend-1   viralora-frontend    ...             frontend   Up (healthy)
viralora-postgres-1   postgres:16-alpine   ...             postgres   Up (healthy)
viralora-redis-1      redis:7-alpine       ...             redis      Up (healthy)
```

**❌ Si les services ne sont pas UP :**

Tape cette commande pour démarrer tous les services :

```powershell
docker-compose up -d
```

**📝 Explication :**
- `up` = démarrer les services
- `-d` = "detached" (en arrière-plan, tu garde le contrôle du terminal)

**⏳ Attends 30 secondes** que tous les services se lancent, puis revérifie avec :

```powershell
docker-compose ps
```

---

## 🌐 ÉTAPE 3 : Lancer le serveur de développement Frontend

### Tape cette commande :

```powershell
cd frontend
```

**📝 Explication :**
- Tu vas dans le dossier `frontend` du projet

**✅ Vérification :** Tu dois voir :
```
PS C:\Users\CONFORT TECH\Desktop\viralora\frontend>
```

### Maintenant, démarre le serveur :

```powershell
npm run dev
```

**📝 Explication :**
- `npm` = gestionnaire de paquets JavaScript
- `run dev` = exécute la commande "dev" définie dans le fichier `package.json`

**⏳ Attends 5-10 secondes** que le serveur se lance complètement.

**✅ Si tout est OK, tu verras :**

```
▲ Next.js 16.4.6 (Turbopack)
- Local:         http://localhost:3001
- Network:       http://172.30.176.1:3001
✓ Ready in 2.4s
```

**🎉 C'est bon ! Le serveur est lancé sur http://localhost:3001**

---

## 🌍 ÉTAPE 4 : Ouvrir l'application dans ton navigateur

### Tape l'adresse dans ton navigateur (Chrome, Firefox, Edge, etc.) :

```
http://localhost:3001
```

**✅ Tu dois voir la page de Login de VIRALORA**

---

## 🛑 ÉTAPE 5 : Arrêter les services (Quand tu as fini)

### Pour arrêter le serveur frontend :

Dans PowerShell où tourne le serveur, appuie sur :

```
Ctrl + C
```

Tu verras un message :
```
Terminated batch job (Y/N)? Y
```

Tape `Y` et appuie sur Entrée.

### Pour arrêter tous les services Docker :

Ouvre une **nouvelle fenêtre PowerShell** (ou une autre onglet) et tape :

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
docker-compose down
```

**📝 Explication :**
- `down` = arrête tous les services
- Les données de PostgreSQL sont sauvegardées (ne sont pas perdues)

---

## 📊 RÉSUMÉ DES COMMANDES PRINCIPALES

### Commandes Docker (pour gérer les services) :

| Commande | Explication |
|----------|-------------|
| `docker-compose up -d` | Démarrer tous les services en arrière-plan |
| `docker-compose down` | Arrêter tous les services |
| `docker-compose ps` | Voir l'état de tous les services |
| `docker-compose logs backend` | Voir les logs (erreurs) du backend |
| `docker-compose logs frontend` | Voir les logs du frontend |
| `docker-compose logs -f` | Voir les logs en temps réel (tous les services) |
| `docker-compose restart` | Redémarrer tous les services |

### Commandes Frontend (pour lancer le serveur) :

| Commande | Explication |
|----------|-------------|
| `cd frontend` | Aller dans le dossier frontend |
| `npm run dev` | Lancer le serveur de développement |
| `npm run build` | Créer une version production |
| `npm run lint` | Vérifier la qualité du code |
| `npm run type-check` | Vérifier les types TypeScript |

---

## 🐛 TROUBLESHOOTING : Problèmes courants

### ❌ Problème 1 : "Port 3000 is already in use"

**Cause :** Un autre service utilise le port 3000.

**Solution :** Next.js utilise automatiquement le port 3001 à la place. Tu n'as rien à faire !

```
✓ Using port 3001 instead
```

---

### ❌ Problème 2 : "Cannot find module" ou "npm not found"

**Cause :** Node.js/npm n'est pas installé.

**Solution :** 
1. Va sur : https://nodejs.org/
2. Télécharge la version **LTS** (Long Term Support)
3. Installe-la
4. Redémarre PowerShell
5. Réessaie

---

### ❌ Problème 3 : Docker ne démarre pas

**Cause :** Docker Desktop n'est pas lancé.

**Solution :**
1. Clique sur l'icône Docker dans la barre de tâches Windows
2. Attends que Docker s'initialise (20-30 secondes)
3. Réessaie

---

### ❌ Problème 4 : "Connection refused" sur http://localhost:3001

**Cause :** Le serveur n'est pas vraiment lancé.

**Solution :**
1. Vérifies que tu vois `✓ Ready in XXs` dans PowerShell
2. Attends 10 secondes de plus
3. Essaie de rafraîchir le navigateur (Ctrl + R)
4. Si toujours pas de réponse, arrête et redémarre :
   ```powershell
   Ctrl + C
   npm run dev
   ```

---

### ❌ Problème 5 : Les services Docker montrent "unhealthy" ou "restarting"

**Cause :** Problème avec PostgreSQL ou Redis.

**Solution :**
```powershell
# Voir les erreurs détaillées
docker-compose logs postgres
docker-compose logs redis

# Redémarrer tous les services
docker-compose restart

# Attendre 30 secondes
# Revérifier
docker-compose ps
```

---

## 🎯 RÉSUMÉ EN 3 ÉTAPES RAPIDES

**À faire chaque fois que tu veux utiliser l'appli :**

### 1️⃣ Ouvre PowerShell et va au dossier
```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
```

### 2️⃣ Vérifie que Docker est en marche
```powershell
docker-compose ps
```

Si les services ne sont pas UP, démarre-les :
```powershell
docker-compose up -d
```

### 3️⃣ Démarre le serveur frontend
```powershell
cd frontend
npm run dev
```

**Puis ouvre dans ton navigateur :** http://localhost:3001

---

## 📌 POINTS IMPORTANTS À RETENIR

✅ PowerShell doit être dans le dossier `/viralora` ou `/frontend`

✅ Les guillemets `" "` sont nécessaires pour les chemins avec espaces

✅ `Ctrl + C` arrête le serveur en cours

✅ Docker doit être **en marche** (vérifies l'icône dans la barre de tâches)

✅ Ne pas fermer la fenêtre PowerShell du serveur tant que tu l'utilises

✅ Le port est **3001**, pas 3000 (3000 est utilisé par Docker)

✅ Il faut attendre 10-30 secondes pour que les services se lancent complètement

---

## 🎓 PROCHAINES ÉTAPES

Une fois que tu maîtrises ça, tu peux :

1. **Tester l'application** (voir le guide GUIDE_TESTER_APPLICATION.md)
2. **Modifier le code** (VSCode + live reload avec `npm run dev`)
3. **Vérifier les logs** pour déboguer les erreurs
4. **Éteindre tout** quand tu as fini (`docker-compose down`)

---

**Besoin d'aide ? Dis-moi l'erreur exacte que tu vois ! 🚀**
