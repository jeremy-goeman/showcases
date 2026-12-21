import { boot } from 'quasar/wrappers';

// Fraunces (titres, "serif à caractère"), IBM Plex Sans (texte courant),
// IBM Plex Mono (toutes les données numériques - scores, probabilités,
// cotes - pour un alignement tabulaire net). Auto-hébergées via
// @fontsource plutôt qu'un lien Google Fonts externe.
import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';

export default boot(() => {
  // Chargement des polices en effet de bord (imports ci-dessus) - rien à
  // initialiser côté JS.
});
