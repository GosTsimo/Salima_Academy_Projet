# Salima Academy — Your ILES Learning Journey

Plateforme interactive d'apprentissage de l'anglais pour Salima, du niveau **A1 au niveau C1** (alignée sur le CECRL) : leçons de grammaire détaillées, laboratoire d'écoute avec dictées, lecture, Speaking Studio avec enregistrement micro, écriture guidée, vocabulaire et flashcards à répétition espacée, test de positionnement, Exam Center chronométré, Smart Revision, certificats internes, recherche, dictionnaire, notes, favoris, mode sombre et mode concentration.

> **Important — contenu et documents ILES.** Les documents ILES officiels de Salima n'ont pas encore été fournis. Le contenu est donc 100 % original, aligné sur les descripteurs CECRL A1→C1 et des références publiques fiables (Conseil de l'Europe, British Council, BBC Learning English, TV5MONDE, RFI Savoirs — liens dans la page « Ressources »). Les examens blancs et certificats sont des **entraînements internes non officiels**, étiquetés comme tels dans l'interface. L'architecture est prête à intégrer les futurs documents ILES sans perdre la progression (voir `docs/INTEGRATION_ILES.md`).

## Stack

- **React 19 + TypeScript + Vite 6 + Tailwind CSS 4**
- Icônes : `lucide-react`
- **Aucun backend, aucune clé API, aucune variable d'environnement** (voir `.env.example`)
- Audio : 40 fichiers MP3 pré-générés (anglais britannique **en-GB** et américain **en-US**) dans `public/audio/`, lecteur premium intégré, secours Web Speech API à langue explicite pour les mots courts

## Démarrage local

Prérequis : **Node.js 20 ou plus** (et npm).

```bash
cd Salima_Academy_Projet
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (par défaut http://localhost:5173).

Autres commandes :

```bash
npm run build      # vérification TypeScript + build de production dans dist/
npm run preview    # prévisualiser le build de production (http://localhost:4173)
npm run typecheck  # vérification TypeScript seule
```

## Déploiement sur Vercel (recommandé)

Le fichier `vercel.json` est déjà configuré (framework Vite, réécriture SPA, cache des MP3).

**Option A — depuis GitHub (déploiement automatique à chaque push)**

1. Créer un dépôt GitHub et y pousser ce projet :
   ```bash
   git init
   git add .
   git commit -m "Salima Academy"
   git branch -M main
   git remote add origin https://github.com/<ton-compte>/salima-academy.git
   git push -u origin main
   ```
2. Sur [vercel.com](https://vercel.com) : **Add New… → Project**, importer le dépôt `salima-academy`.
3. Vercel détecte Vite automatiquement (Build Command `npm run build`, Output Directory `dist`). Ne rien changer, aucune variable d'environnement à ajouter.
4. Cliquer **Deploy**. Le site est en ligne en HTTPS — indispensable pour le microphone du Speaking Studio.

**Option B — en ligne de commande**

```bash
npm install -g vercel
vercel          # premier déploiement (aperçu)
vercel --prod   # déploiement en production
```

## Déploiement sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` est inclus, et `vite.config.ts` utilise `base: "./"` (chemins relatifs) : le site fonctionne donc aussi dans un sous-dossier du type `https://<compte>.github.io/salima-academy/`, audios compris.

1. Pousser le projet sur GitHub (voir ci-dessus).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Pousser sur `main` (ou lancer le workflow manuellement via l'onglet **Actions**) : le site est construit et publié automatiquement.

## Sauvegarde de la progression (différence avec la version Muse)

Dans l'espace Muse d'origine, la progression est sauvegardée côté serveur. **Hors de Muse, il n'y a pas de serveur** : cette version autonome sauvegarde donc la progression **localement dans le navigateur** (`localStorage`, clé `salima-academy-progress-v1`) — leçons terminées, XP, série de jours, flashcards, erreurs, favoris, notes, certificats, historique d'examens et préférences.

Conséquences honnêtes :

- La progression est liée à **un navigateur sur un appareil**. Changer de téléphone ou de navigateur = repartir de zéro, sauf si on transfère la sauvegarde.
- **Export / import intégrés** : Réglages → « Exporter ma progression » télécharge un fichier JSON ; « Importer une progression » le restaure sur un autre appareil. Pense à exporter régulièrement.
- Effacer les données du navigateur efface la progression locale (d'où l'intérêt de l'export).
- Aucun faux backend n'est simulé et aucune donnée n'est envoyée où que ce soit.

Si un jour une synchronisation multi-appareils est souhaitée, il faudra brancher un vrai backend (par exemple Supabase avec authentification) : le format de progression est déjà un document JSON versionné (`src/state.ts`), ce qui rend cette évolution simple. Ne jamais mettre de clé secrète (`service_role` ou équivalent) dans le frontend.

## Audio : comment ça marche

- **Priorité 1 — MP3 pré-générés** : dialogues d'écoute, textes de lecture, dictées et phrases modèles du Speaking Studio existent en **en-GB et en-US** pour chaque niveau (5 niveaux × 4 activités × 2 accents = **40 MP3** dans `public/audio/`). La langue ne dépend donc **jamais** de la langue du navigateur. Les chemins sont relatifs à la base de déploiement (`src/audio-files.ts`), corrects en production sur Vercel comme sur GitHub Pages.
- **Lecteur premium** (`src/audio.tsx`) : lecture/pause, recommencer, retour de 5 secondes, barre de progression et durée, vitesses 0,75× / 1× / 1,25× / 1,5×, répétition, lecture phrase par phrase, sélecteur d'accent British/American persisté, transcription affichable (texte exact de l'enregistrement, `src/audio-texts.json`), téléchargement du MP3, messages d'erreur compréhensibles avec réessai. La lecture démarre uniquement après une interaction de l'utilisatrice (règles des navigateurs).
- **Priorité 2 — secours Web Speech API** pour les mots courts (vocabulaire, flashcards, exemples) : langue explicite dans les données (`en-GB` / `en-US` / `fr-FR`), attente du chargement asynchrone des voix, sélection stricte d'une voix de la langue demandée, et **jamais** de lecture d'anglais avec une voix française — si aucune voix compatible n'existe, un message clair l'explique au lieu de mal prononcer.

## Structure du projet

```
Salima_Academy_Projet/
├── index.html                  Page d'entrée
├── package.json                Scripts et dépendances
├── vite.config.ts              Vite + React + Tailwind (base "./")
├── vercel.json                 Déploiement Vercel (SPA + cache audio)
├── .env.example                Aucune variable requise (documenté)
├── .github/workflows/deploy.yml  Déploiement GitHub Pages
├── public/
│   ├── audio/                  40 MP3 en-GB / en-US (A1→C1)
│   └── favicon.svg
├── src/
│   ├── main.tsx                Point d'entrée React
│   ├── App.tsx                 Interface complète (dashboard, parcours,
│   │                           compétences, examens, révision, réglages…)
│   ├── content.ts              Contenu pédagogique (identifiants stables,
│   │                           champ `source` — voir docs/INTEGRATION_ILES.md)
│   ├── audio.tsx               Lecteur premium + secours Web Speech
│   ├── audio-files.ts          Chemins des MP3 (relatifs à la base)
│   ├── audio-texts.json        Transcriptions exactes des MP3
│   ├── state.ts                Progression (document JSON versionné)
│   ├── theme.css               Design rose poudré / lavande / doré, clair + sombre
│   └── assets/hero.webp        Illustration d'accueil
└── docs/
    └── INTEGRATION_ILES.md     Intégrer les futurs documents ILES
```

Le contenu (`content.ts`) est **séparé de la progression** (`state.ts` + localStorage) : ajouter ou remplacer des leçons ne touche jamais aux résultats, favoris, erreurs ni certificats de Salima.

## Limites connues (honnêtes)

- Certificats téléchargeables en **image PNG** élégante (pas en PDF), débloqués uniquement après validation de l'examen de niveau (≥ 70 %), avec mention « certificat interne non officiel ».
- Le **microphone** du Speaking Studio exige HTTPS (Vercel et GitHub Pages le fournissent) et l'autorisation de l'utilisatrice ; aucun score de prononciation n'est inventé — comparaison d'écoute guidée uniquement.
- Pas de correction « intelligente » de l'écriture prétendue : auto-évaluation guidée et reformulations corrigées fournies.
- Pas de PWA / mode hors-ligne dans cette version : les MP3 sont des fichiers statiques mis en cache par le navigateur, mais une vraie installation hors-ligne demanderait un service worker (évolution possible).
- Les notifications de révision utilisent l'API Notification du navigateur, avec autorisation explicite.

## Licence du contenu

Contenu pédagogique original créé pour Salima. Les ressources externes citées (British Council, BBC Learning English, TV5MONDE, RFI Savoirs, Conseil de l'Europe) restent la propriété de leurs auteurs ; seuls des liens sortants sont fournis, aucun contenu n'en est copié.
