# Recharge Cameroun 🇨🇲 - Diamants Free Fire & UC PUBG

Application web fullstack de recharge de diamants Free Fire, UC PUBG Mobile et Pass de jeu pour les joueurs au Cameroun, payables via **Orange Money** et **MTN Mobile Money**, avec synchronisation automatique vers l'écosystème **Google Workspace** (Google Sheets, Google Docs, Google Contacts et Google Drive).

## 🚀 Fonctionnalités Principales

- 🎮 **Sélection de Jeux Video** : Free Fire, PUBG Mobile, Call of Duty Mobile, Mobile Legends, EA FC Mobile.
- 💎 **Packs & Tarifs FCFA** : Diamants, Pass de Niveau, Abonnements Hebdo/Mensuel.
- 📱 **Paiements Mobiles Camerounais** : Orange Money 🟠 et MTN Mobile Money 🟡.
- 📑 **Google Workspace Integration** :
  - **Google Sheets** : Enregistrement automatique de toutes les commandes dans un tableur de suivi.
  - **Google Docs** : Génération de factures officielles au format Google Document modifiable et imprimable.
  - **Google Contacts** : Sauvegarde directe du support client ou du carnet client dans vos contacts Google.
  - **Google Drive** : Archivage des reçu au format fichier texte.
- 📲 **Expérience PWA (Progressive Web App)** : Bannière et modal d'installation rapide sur smartphone.

---

## 🛠️ Stack Technique

- **Frontend** : React 19, TypeScript, Tailwind CSS v4, Lucide React, Motion.
- **Backend** : Express.js, Node.js, `googleapis` (OAuth 2.0).
- **Bundler** : Vite & esbuild.
- **Déploiement** : Vercel / Cloud Run.

---

## ⚙️ Configuration Environnement (.env)

Copiez `.env.example` en `.env` et complétez vos clés :

```env
GEMINI_API_KEY="VOTRE_CLE_GEMINI"
APP_URL="https://votre-app.vercel.app"
GOOGLE_CLIENT_ID="VOTRE_GOOGLE_CLIENT_ID"
GOOGLE_CLIENT_SECRET="VOTRE_GOOGLE_CLIENT_SECRET"
GOOGLE_REDIRECT_URI="https://votre-app.vercel.app/api/auth/google/callback"
```

---

## 📦 Lancement en Local

```bash
# Installation des dépendances
npm install

# Lancement en mode développement
npm run dev

# Vérification du build de production
npm run build
```

---

## 🚀 Déploiement sur Vercel

1. **Connectez le dépôt GitHub** à Vercel.
2. **Framework Preset** : Sélectionnez **Vite**.
3. **Build Command** : `npm run build` ou `npm run vercel-build`.
4. **Output Directory** : `dist`.
5. **Variables d'environnement** : Ajoutez les variables définies dans `.env.example`.
