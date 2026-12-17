// frontend-standards · la deuda de bemit, medida aparte.
//
// Sólo cuando la persona decide dejar `bemit` como contador hasta pagarlo:
// stylelint.config.js queda con CONFIG.bemit en false, y esto es esa misma
// configuración con bemit encendido. `npm run lint:styles:bemit` la corre y su
// número va a TECH-DEBT.md. Se borra, con su script, cuando el contador llega
// a cero y CONFIG.bemit pasa a true.
import { CONFIG, stylelintConfig } from './stylelint.config.js';

export default stylelintConfig({ ...CONFIG, bemit: true });
