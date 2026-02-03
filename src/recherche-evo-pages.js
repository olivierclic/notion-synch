import dotenv from "dotenv";
dotenv.config();
import { Client } from "@notionhq/client";
import fs from "fs";


const notion = new Client({ auth: process.env.NOTION_TOKEN });
const SCAN_FILE = "lastscan.json";

// =======================================================================
// Fonction secondaires

// Récupère les données de la page racine

async function getRootPage(pageIdNotion, pagesMap) {
  const page = await notion.pages.retrieve({ page_id: pageIdNotion });
  const titleObj = page.properties.title || page.properties.Name;
  const title = titleObj?.title[0]?.plain_text || "Sans titre";

  pagesMap[pageIdNotion] = {
    id: pageIdNotion,
    name: title,
    path: title, // La racine n'a pas de parent
    last_modified: page.last_edited_time
  };
}

// récupère les données des pages enfant (recursif)
async function getTreeState(blockId, pagesMap = {}, currentPath = "") {
  try {
    // 1. Récupère les blocs enfants sans charger le contenu texte
    const response = await notion.blocks.children.list({ block_id: blockId });
    const childPages = response.results.filter(block => block.type === 'child_page');

    for (const child of childPages) {
      // 2. Récupère les métadonnées de la page
      const page = await notion.pages.retrieve({ page_id: child.id });

      const titleObj = page.properties.title || page.properties.Name;
      const title = titleObj?.title[0]?.plain_text || "Sans titre";

      // 3. Construit le chemin (ex: "Projets / WebApp / Backend")
      const fullPath = currentPath ? `${currentPath} / ${title}` : title;

      pagesMap[child.id] = {
        id: child.id,
        name: title,
        path: fullPath, // Stockage du chemin hiérarchique
        last_modified: page.last_edited_time //
      };

      // 4. Appel récursif en transmettant le nouveau chemin
      await getTreeState(child.id, pagesMap, fullPath);
    }
    return pagesMap;
  } catch (error) {
    console.error(`Erreur sur ${blockId}:`, error.message);
    return pagesMap;
  }
}




// =======================================================================
// Fonction principale
// =======================================================================

export async function rechercheEvoPages() {

  console.log("🔍 Analyse de l'arborescence Notion...");
  const currentState = {};
  // 1. Ajoute d'abord la page racine
  await getRootPage(process.env.NOTION_PAGE_ID, currentState);
  // 2. Puis explore ses enfants (récursif)
  await getTreeState(process.env.NOTION_PAGE_ID, currentState, currentState[process.env.NOTION_PAGE_ID].name);


  // On charge l'état précédent à partir du fichier JSON
  let previousState = {};
  if (fs.existsSync(SCAN_FILE)) {
    previousState = JSON.parse(fs.readFileSync(SCAN_FILE, "utf-8"));
  }

  // On compare les états
  const added = [];
  const modified = [];
  const deleted = [];

  for (const id in currentState) {
    const page = currentState[id];
    if (!previousState[id]) {
      added.push(page);
    } else if (previousState[id].last_modified !== page.last_modified) {
      modified.push(page);
    }
  }

  for (const id in previousState) {
    if (!currentState[id]) {
      deleted.push(previousState[id]);
    }
  }

  console.log("\n--- Rapport de modifications ---");
  console.log("🆕 Ajouts :\n ", added.length > 0 ? added.map(p => p.name).join("\n  ") : "Aucun");
  console.log("🔄 Modifiés :\n ", modified.length > 0 ? added.map(p => p.name).join("\n  ") : "Aucun");
  console.log("🗑️  Supprimés :\n ", deleted.length > 0 ? added.map(p => p.name).join("\n  ") : "Aucun");

  // On appelle le processeur
  //console.log("🔄 == lancement du processeur == \n ");
  //await processChanges(added, modified, deleted);

  // On sauvegarde l'état actuel dans le fichier JSON
  fs.writeFileSync(SCAN_FILE, JSON.stringify(currentState, null, 2));
  console.log(`\n✅ Scan terminé. État enregistré dans ${SCAN_FILE}`);

  return { added, modified, deleted, currentState }
}

//rechercheEvoPages();