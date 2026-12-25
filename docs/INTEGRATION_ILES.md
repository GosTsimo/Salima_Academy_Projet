# Intégrer les futurs documents ILES de Salima

Les documents ILES officiels n'ont pas encore été fournis. Cette plateforme est construite pour les recevoir **sans reconstruction et sans perdre la progression**.

## Principes déjà en place

1. **Contenu séparé de la progression.** Tout le contenu pédagogique vit dans `src/content.ts` (et les audios dans `public/audio/` + `src/audio-texts.json`). La progression de Salima (leçons terminées, XP, flashcards, carnet d'erreurs, favoris, notes, certificats, historique d'examens) vit dans le navigateur (`localStorage`, voir `src/state.ts`) et ne référence le contenu que par **identifiants stables**.
2. **Identifiants stables.** Chaque leçon, exercice, question et mot possède un `id` unique (ex. `a1-grammar-be`, `b2-listening-...`). **Ne jamais renommer un `id` existant** : la progression, les favoris et les erreurs y font référence.
3. **Champ `source` sur chaque élément.** Type `Source = "cefr" | "complement" | "iles"` dans `src/content.ts` :
   - `"cefr"` : contenu original aligné sur les descripteurs CECRL (actuel) ;
   - `"complement"` : complément pédagogique original ;
   - `"iles"` : à utiliser pour tout contenu issu des documents ILES officiels fournis, afin de distinguer clairement l'officiel du complémentaire dans l'interface.

## Procédure quand les documents arrivent

1. Analyser les documents : programme officiel, compétences évaluées, types de questions, niveaux attendus.
2. Ajouter les nouveaux modules dans `src/content.ts` avec de **nouveaux identifiants** et `source: "iles"`, ou enrichir les modules existants **sans changer leurs `id`**.
3. Pour de nouveaux audios : générer les MP3 (en-GB et en-US), les placer dans `public/audio/`, ajouter leurs clés dans `src/audio-files.ts` et leurs transcriptions exactes dans `src/audio-texts.json`.
4. Vérifier les droits d'utilisation des documents avant toute reproduction ; en cas de doute, lier plutôt que copier, et ne jamais présenter un complément comme un document officiel.
5. Reconstruire et redéployer (`npm run build`, puis Vercel/GitHub Pages) : la progression locale de Salima est conservée, car elle ne dépend que des identifiants.
