import fs from 'fs';
import path from 'path';
import { PostTraitement } from './postprocessor.js';
import { NotionToFiles } from './NotionToFiles.js';


async function supprimerDossier(idDossier){
  const dossierASupprimer = path.join("output", idDossier);

if (fs.existsSync(dossierASupprimer)) {  // Vérifier si le dossier existe avant de supprimer
  fs.rmSync(dossierASupprimer, { recursive: true, force: true });
  console.log(`✅ Dossier supprimé: ${dossierASupprimer}`);
} else {
  console.log(`⚠️  Le dossier n'existe pas: ${dossierASupprimer}`);
}
};

async function genereDossier(idDossier, titrePage){
  await NotionToFiles(idDossier, titrePage);
  await PostTraitement(idDossier, titrePage);
}

// =======================================================================

export async function processChanges(added, modified, deleted) {
    console.log("\n🚀 Démarrage de l'exécution personnalisée...");

    if (added.length > 0) {
        console.log(`\n🆕 Traitement de ${added.length} nouvelles pages :`);
        for (const page of added) {
            console.log(`  + ID   : ${page.id}`);
            console.log(`    Nom  : ${page.name}`);
            console.log(`    Chemin : ${page.path}`);
            
            await genereDossier(page.id, page.name);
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
        await genereDossier(page.id, page.name);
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

    console.log("\n✅ Exécution terminée.");
}