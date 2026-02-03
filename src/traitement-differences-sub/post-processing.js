import fs from 'fs';
import path from 'path';

/**
 * Post-traitement d'un fichier Markdown
 * - Ajoute une première ligne en haut du fichier
 * - Renomme les images (Image01.png, Image02.gif, etc.)
 * - Convertit les liens vidéo en balises HTML5 <video>
 * 
 * @param {string, string}, nom du dossier a traiter, titre de la page
 * @returns {Promise<void>}
 */

async function PostTraitement(nomDossier, titrePage) {
  try {
    // Définition des chemins
    const outputDir = path.join("output", nomDossier);
    const mdFilePath = path.join(outputDir, `${nomDossier}.md`);

    // Vérification de l'existence du dossier
    if (!fs.existsSync(outputDir)) {
      throw new Error(`Le dossier ${outputDir} n'existe pas`);
    }

    // Vérification de l'existence du fichier Markdown
    if (!fs.existsSync(mdFilePath)) {
      throw new Error(`Le fichier ${mdFilePath} n'existe pas`);
    }

    console.log(`📄 Traitement du fichier: ${mdFilePath}`);

    // Lecture du contenu du fichier
    let contenu = fs.readFileSync(mdFilePath, 'utf-8');

    // 1. Ajout de la première ligne
    contenu = "# " + titrePage + "\n\n" + contenu;
    console.log("✅ Première ligne ajoutée");

    // 2. Renommage des images
    const regexImages = /!\[([^\]]*)\]\(\.\/([^)]+)\)/g;
    const images = [];
    let match;

    // Collecte de toutes les images
    while ((match = regexImages.exec(contenu)) !== null) {
      images.push({
        texteAlt: match[1],
        nomOriginal: match[2],
        matchComplet: match[0]
      });
    }

    console.log(`🖼️  ${images.length} image(s) trouvée(s)`);

    // Renommage des fichiers images et mise à jour du contenu
    images.forEach((image, index) => {
      const extension = path.extname(image.nomOriginal);
      const numeroImage = String(index + 1).padStart(2, '0');
      const nouveauNom = `Image${numeroImage}${extension}`;

      const cheminOriginal = path.join(outputDir, image.nomOriginal);
      const nouveauChemin = path.join(outputDir, nouveauNom);

      // Renommage du fichier physique
      if (fs.existsSync(cheminOriginal)) {
        fs.renameSync(cheminOriginal, nouveauChemin);
        console.log(`  📁 ${image.nomOriginal} → ${nouveauNom}`);
      } else {
        console.warn(`  ⚠️  Fichier non trouvé: ${cheminOriginal}`);
      }

      // Mise à jour du contenu Markdown
      const nouveauLien = `![Image](./${nouveauNom})`;
      contenu = contenu.replace(image.matchComplet, nouveauLien);
    });

    // 3. Conversion des liens vidéo en balises HTML5 <video> + Renommage
    const regexVideos = /\[Video\]\(\.\/([^)]+\.mp4)\)/g;
    const videos = [];

    // Collecte de toutes les vidéos
    while ((match = regexVideos.exec(contenu)) !== null) {
      videos.push({
        nomOriginal: match[1],
        matchComplet: match[0]
      });
    }

    console.log(`🎬 ${videos.length} vidéo(s) trouvée(s)`);

    // Renommage des fichiers vidéos et remplacement par des balises HTML5
    videos.forEach((video, index) => {
      const extension = path.extname(video.nomOriginal);
      const numeroVideo = String(index + 1).padStart(2, '0');
      const nouveauNom = `Video${numeroVideo}${extension}`;

      const cheminOriginal = path.join(outputDir, video.nomOriginal);
      const nouveauChemin = path.join(outputDir, nouveauNom);

      // Renommage du fichier physique
      if (fs.existsSync(cheminOriginal)) {
        fs.renameSync(cheminOriginal, nouveauChemin);
        console.log(`  📁 ${video.nomOriginal} → ${nouveauNom}`);
      } else {
        console.warn(`  ⚠️  Fichier non trouvé: ${cheminOriginal}`);
      }

      // Remplacement par balise HTML5 avec le nouveau nom
      const baliseVideo = `<video controls width="100%">
      <source src="./${nouveauNom}" type="video/mp4">
      Votre navigateur ne supporte pas la balise vidéo.
      </video>`;

      contenu = contenu.replace(video.matchComplet, baliseVideo);
      console.log(`  🎥 Conversion de ${nouveauNom} en balise <video>`);
    });

    // 4. Transformation des liens vers d'autres pages
    const regexLiensPages = /\[([^\]]+)\]\(([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\)/g;
    const liensPages = [];

    // Collecte de tous les liens de pages
    while ((match = regexLiensPages.exec(contenu)) !== null) {
      liensPages.push({
        texte: match[1],
        idPage: match[2],
        matchComplet: match[0]
      });
    }

    console.log(`🔗 ${liensPages.length} lien(s) vers d'autres pages trouvé(s)`);

    // Transformation des liens
    liensPages.forEach((lien) => {
      const nouveauLien = `[${lien.texte}](../${lien.idPage}/${lien.idPage}.md)`;
      contenu = contenu.replace(lien.matchComplet, nouveauLien);
      console.log(`  📄 ${lien.texte}: ${lien.idPage} → ../${lien.idPage}/${lien.idPage}.md`);
    });







    // Écriture du fichier modifié
    fs.writeFileSync(mdFilePath, contenu, 'utf-8');
    console.log(`\n✨ Post-traitement terminé avec succès !`);
    console.log(`📝 Fichier sauvegardé: ${mdFilePath}`);

  } catch (error) {
    console.error("❌ Erreur lors du post-traitement:", error.message);
    throw error;
  }
}

// Export de la fonction
export { PostTraitement };

// Exemple d'utilisation si le fichier est exécuté directement
if (import.meta.url === `file://${process.argv[1]}`) {
  const nomDossier = process.argv[2] || "2f77c47f09748028b79cf77af2023acc";
  PostTraitement(nomDossier).catch(console.error);
}