import { rechercheEvoPages } from "./src/recherche-evo-pages.js";
import { traitementDesDifferences } from "./src/traitement-differences.js";

// =======================================================
// main
// =======================================================

// Étape 1 : Recherche de diff
console.log("\n1️⃣ === ÉTAPE 1 : Recherche de diff ===");
const { added, modified, deleted } = await rechercheEvoPages();


// Étape 2 : Traitement des changements de pages
console.log("\n2️⃣ === ÉTAPE 2 : Traitement des changements de pages ===");
await traitementDesDifferences(added, modified, deleted);

console.log("\n✅ === ÉTAPE 3 : Traitement terminé ===");