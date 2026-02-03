import fs from 'fs';
import path from 'path';
import { PostTraitement } from './traitement-differences-sub/post-processing.js';
import { NotionToFiles } from './traitement-differences-sub/notion-to-files.js';


async function supprimerDossier(idDossier) {
  const dossierASupprimer = path.join("output", idDossier);

  if (fs.existsSync(dossierASupprimer)) {  // Vérifier si le dossier existe avant de supprimer
    fs.rmSync(dossierASupprimer, { recursive: true, force: true });
    console.log(`✅ Dossier supprimé: ${dossierASupprimer}`);
  } else {
    console.log(`⚠️  Le dossier n'existe pas: ${dossierASupprimer}`);
  }
};

async function genereDossierNotion(idDossier, titrePage) {
  await NotionToFiles(idDossier, titrePage);
  await PostTraitement(idDossier, titrePage);
}

// =======================================================================
// Fonction principale
// =======================================================================

export async function traitementDesDifferences(added, modified, deleted) {
  console.log("\n🚀 Démarrage de l'exécution personnalisée...");

  if (added.length > 0) {
    console.log(`\n🆕 Traitement de ${added.length} nouvelles pages :`);
    for (const page of added) {
      console.log(`  + ID   : ${page.id}`);
      console.log(`    Nom  : ${page.name}`);
      console.log(`    Chemin : ${page.path}`);

      await genereDossierNotion(page.id, page.name);
    }

  }

  if (modified.length > 0) {
    console.log(`\n🔄 Mise à jour de ${modified.length} pages modifiées :`);
    for (const page of modified) {
      console.log(`  * ID   : ${page.id}`);
      console.log(`    Nom  : ${page.name}`);
      console.log(`    Chemin : ${page.path}`);

      // Suppression du dossier
      await supprimerDossier(page.id);
      // Ré-génération du dossier
      await genereDossierNotion(page.id, page.name);
    }
  }

  if (deleted.length > 0) {
    console.log(`\n🗑️ Gestion de ${deleted.length} suppressions :`);
    for (const page of deleted) {
      console.log(`  - ID   : ${page.id || 'N/A'}`);
      console.log(`    Nom  : ${page.name}`);
      await supprimerDossier(page.id);
    }
  }

}