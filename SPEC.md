# SPEC: Trackmania Clone avec Three.js - Livraison en 1 journée

## 1. DÉCOUPAGE FONCTIONNEL

### 1.1 Moteur de rendu (Three.js)
- **Scène**: Monde 3D contenant la piste, le véhicule et les éléments de jeu
- **Caméra**: Vue arrière-tiers suivant le véhicule (15 unités derrière, 3 unités en hauteur)
- **Lumières**: 
  - Lumière ambiante : intensité 0.6
  - Lumière directionnelle : angle 45°, intensité 0.8, ombres activées
- **Sol/Skybox**: Plan gris clair infini (y=-1) pour référence
- **Rendu**: 60 FPS, résolution auto-adaptée au viewport

### 1.2 Moteur physique simplifié
- **Accélération**: 0 → 80 km/h en 3 secondes (vitesse max: 150 km/h = 41.67 m/s)
  - Valeur: `maxSpeed = 41.67` (conversion km/h en m/s)
  - Accélération: `acceleration = 13.9 m/s²`
- **Freinage**: Décélération à 0.8×accélération (11.12 m/s²) quand pas d'accélération
- **Virage**: 
  - Vitesse de rotation: 3 radians/seconde (180°/seconde)
  - Damping en virage: vitesse réduite de 15% dans les courbes
- **Gravité**: 30 m/s² (3.06× celle de la Terre) pour gameplay arcade
- **Friction au sol**: Coefficient 0.95 (5% friction par frame à 60 FPS)
- **Rampes**: Gravity modifiée à -20 m/s² en montée, +35 m/s² en descente

### 1.3 Système de piste
- **Blocs modulaires** (longueur: 10 unités, largeur: 8 unités, hauteur variable):
  1. **Ligne droite**: y=0, sans changement d'altitude
  2. **Virage 90°**: Courbe progressive en 4 blocs, rayon 8 unités
  3. **Rampe montante**: Pente 30° (Δy = 8.66 unités)
  4. **Rampe descendante**: Pente -30° (Δy = -8.66 unités)
  5. **Loop vertical**: Rayon 6 unités (boucle de 2π radians)
  6. **Saut**: Gap de 5 unités avec rampe de décollage et d'atterrissage
- **Matériau**: MeshStandardMaterial gris avec metalness: 0.3, roughness: 0.7
- **Checkpoints**: Placés tous les 4 blocs, visibles comme une arche lumineuse

### 1.4 Système de jeu
- **Chronomètre**: Commence au démarrage du jeu, compte en millièmes (xx.xxx sec)
- **Checkpoints**: 
  - Détection géométrique (volume 12×12×12 unités)
  - Trigger au passage du center du véhicule
  - Affichage visuel : arche de 4×4 unités, couleur verte
  - Validation : affiche "Checkpoint X" pendant 1 seconde
- **Finish**: 
  - Même système que checkpoint mais au-delà du dernier bloc
  - Arrête le timer et affiche "Temps final: XX.XXX"
  - Enregistre en localStorage (clé: `bestTime`)
- **Meilleur temps**: 
  - Comparé après finish
  - Persiste en localStorage
  - Affichage: "Meilleur: XX.XXX" ou "Nouveau RECORD!" si première fois
- **Circuit obligatoire**: Minimum 10 blocs pour une piste valide

### 1.5 UI/HUD
- **Positionnement**: Élément HTML overlay sur le canvas
- **Éléments**:
  - Timer courant (top-left, grande police 32px, blanc)
  - Checkpoint actuel (top-center, police 24px, jaune)
  - Meilleur temps (top-right, police 20px, gris)
  - État moteur/vitesse (bottom-left, police 16px, vert)
  - Écran "RESTART" (center, quand piste finie)
    - Affiche temps final, meilleur temps, bouton "SPACE pour relancer"
- **Mise à jour**: Chaque frame pour le timer, une fois par checkpoint pour le reste

### 1.6 Système d'input
- **Clavier**:
  - `Z` ou `↑` : Accélération
  - `S` ou `↓` : Freinage
  - `Q` ou `←` : Rotation gauche
  - `D` ou `→` : Rotation droite
  - `SPACE` : Relancer (après finish)
- **État**: Tableau booléen `keys[]` mis à jour en temps réel
- **Gestion**: Event listeners non-bloquants

### 1.7 Détection de collisions
- **Méthode**: Raycast depuis le center du véhicule + bounding box
- **Réaction**: Rebond élastique (coefficient 0.6) ou glissement sur les pentes
- **Détection de chute**: Si y < -50, respawn au checkpoint précédent

## 2. STACK TECHNIQUE

- **Moteur 3D**: Three.js r128 (via CDN: `https://cdn.jsdelivr.net/npm/three@r128/build/three.min.js`)
- **Bundler**: Vite (npm: `npm create vite@latest minivibes -- --template vanilla`)
- **Langage**: JavaScript ES6+ (sans TypeScript)
- **Stockage persistant**: localStorage (sérialisation JSON)
- **Formatage**: Prettier (`.prettierrc` inclus)
- **Pas de dépendances**: Zéro librairies externes (trois.js seulement)
- **Déploiement**: Fichiers statiques (aucun serveur nécessaire)

## 3. CONTRAINTES

- **Requêtes premium**: 1/jour utilisée pour cette spec (Copilot CLI)
- **Développement futur**: Modèle mini seulement (GPT-4 mini)
- **Structure statique**: Tout doit fonctionner en HTTPS/file:// local
- **Format code**: 2 espaces d'indentation, point-virgules obligatoires, nombres en camelCase
- **Pas de dépendances runtime**: Juste Vite en dev, Three.js au runtime

## 4. RÈGLES DE FIDÉLITÉ

| Aspect | Objectif |
|--------|----------|
| **Caméra** | Suit le véhicule en vue arrière-tiers (15u derrière, 3u haut) |
| **Physique** | Arcade fun, pas réaliste (gravité 3×, vitesse max arcade) |
| **Checkpoints** | Visuellement clairs (arches lumineuses vertes) |
| **Timer** | Millième de seconde (XX.XXX format) |
| **Critère succès** | Parcourir 10 blocs minimum sans chute |

## 5. STRUCTURE DES FICHIERS

```
minivibes/
├── index.html          # Point d'entrée HTML (minimal)
├── package.json        # Config Vite + Prettier
├── vite.config.js      # Config bundler
├── .prettierrc          # Règles formatage
├── COPILOT.md          # Instructions Copilot
├── SPEC.md             # Ce fichier
└── src/
    ├── main.js         # Initialisation + boucle de jeu
    ├── scene.js        # Setup Three.js (scène, caméra, lumières)
    ├── vehicle.js      # Classe Véhicule (position, rotation, physique)
    ├── track.js        # Classe Track (génération blocs, checkpoints)
    ├── physics.js      # Moteur physique (gravité, friction, collisions)
    ├── hud.js          # Affichage UI (timer, checkpoints, meilleur temps)
    └── input.js        # Gestion inputs clavier
```

## 6. STRATÉGIE DE DÉVELOPPEMENT (Ordre d'exécution)

### Étape 1: Scène Three.js vide + sol + lumière + caméra (20 min)
- Créer canvas Three.js
- Ajouter sol gris (plane 50×50)
- Lumière ambiante (0.6) + directionnelle (0.8)
- Caméra positionnée (x:0, y:5, z:20)
- Rendu 60 FPS

### Étape 2: Véhicule + clavier (20 min)
- Cube véhicule (1×1×2 unités, couleur rouge)
- Input clavier (Z/S/Q/D)
- Mouvement brut (pas de physique encore)
- Visualisation debug (gizmos)

### Étape 3: Caméra qui suit (15 min)
- Appliquer offset caméra (-15 Z, +3 Y)
- Smooth follow avec lerp(factor: 0.08)
- Rotation caméra alignée véhicule

### Étape 4: Premiers blocs piste (25 min)
- Classe Track avec array de blocs
- 15 blocs: 10 droits + 2 virage + 2 rampes + 1 loop
- Matériau gris + contours visibles
- Position automatique bout-à-bout

### Étape 5: Physique (gravité, rampes) (30 min)
- Gravité constante (30 m/s²)
- Accélération: 13.9 m/s² max (150 km/h)
- Freinage: friction 0.95/frame
- Détection pente (raycast vers bas)
- Vitesse max réduite en virage

### Étape 6: Checkpoints + timer (25 min)
- Arches vertes tous les 4 blocs
- Détection géométrique (trigger volume)
- Timer millième de seconde
- Sauvegarde temps en localStorage

### Étape 7: HUD + meilleur temps (15 min)
- Overlay HTML (canvas + div HUD)
- Affichage timer continu
- Checkpoint count
- Meilleur temps persistant
- Écran restart avec SPACE

### Étape 8: Polish (30 min)
- Lumières couleurs rampes (rouge montée, bleu descente)
- Effects particules à checkpoints
- Feedback visuel finish (glow, musique retro)
- Ajustements paramètres physique pour fun

**Total: ~3h dev + 1h test/debug = 4h pour 1 journée**

## 7. VALEURS NUMÉRIQUES CLÉS

| Paramètre | Valeur | Unités |
|-----------|--------|--------|
| Max speed | 41.67 | m/s (150 km/h) |
| Acceleration | 13.9 | m/s² |
| Deceleration | 11.12 | m/s² (0.8× accel) |
| Gravity | 30 | m/s² |
| Turn speed | 3 | rad/s (180°/s) |
| Friction | 0.95 | coeff/frame |
| Rampe angle | 30 | degrés |
| Loop radius | 6 | unités |
| Checkpoint gap | 4 blocs | entiers |
| Bloc length | 10 | unités |
| Bloc width | 8 | unités |
| Camera offset Z | -15 | unités |
| Camera offset Y | 3 | unités |
| Smooth follow | 0.08 | lerp factor |

## 8. NOTES D'IMPLÉMENTATION

- Utiliser `Raycaster` Three.js pour physique et détection
- LocalStorage clé: `minivibes:bestTime` (JSON string)
- Cycle de jeu: input → physics → render → camera follow
- Erreurs communes: gravité inversée, caméra trop rapide, checkpoints mal détectés
- Perf: Batcher les blocs avec `Group` ou `InstancedMesh` si >20 blocs
