import dotenv from "dotenv";
import fs from 'fs';
dotenv.config();

import { Client } from "@notionhq/client";
import { NotionConverter } from "notion-to-md";
import { DefaultExporter } from "notion-to-md/plugins/exporter";
import * as path from "path";

const notion = new Client({ auth: process.env.NOTION_TOKEN });

export async function NotionToFiles(pageId, PageTitle) {
  try {

    //Création du dossier de sortie
    /*    const sanitizedTitle =
         PageTitle
           .replace(/[<>:"/\\|?*\x00-\x1F]/g, "") // supprime caractères illégaux pour fichiers
           .replace(/\s+/g, "-") // espaces -> tirets
           .slice(0, 200) || pageId;
       const outputDir = path.join("output", sanitizedTitle); // convert chemin en fonction de l'OS
    */
    const outputDir = path.join("output", pageId); // convert chemin en fonction de l'OS
    fs.mkdirSync(outputDir, { recursive: true });   // créer le chemin récussif si besoin


    //Préparation de la conversion
    const exporter = new DefaultExporter({
      outputType: "file",
      outputPath: path.join(outputDir, `${pageId}.md`),
    });

    // Paramétrage du convertisseur
    const n2m = new NotionConverter(notion, {
      logger: {
        level: 'silent' // ou 'error' pour ne voir que les erreurs
      }
    })
      .withExporter(exporter)
      .downloadMediaTo({
        outputDir: outputDir,
        // liens relatifs dans le markdown, pointant sur ./media/
        transformPath: (localPath) => `./${path.basename(localPath)}`,
      });

    // lancement de la conversion +++++++++++++
    await n2m.convert(pageId);


  } catch (error) {
    console.error("Conversion failed:", error);
  }

}

// utilisation NotionToFiles("2f77c47f09748028b79cf77af2023acc","Page de démo");
