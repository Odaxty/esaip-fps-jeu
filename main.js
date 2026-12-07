// ESAIP FPS — site : propose d'abord la version du système du visiteur, et affiche la taille
// des fichiers et le numéro de version depuis la dernière publication GitHub (si disponible).

const REPO = "Odaxty/esaip-fps-jeu";
const FILES = {
  windows: "ESAIP-FPS-Windows.zip",
  linux: "ESAIP-FPS-Linux.zip",
  macos: "ESAIP-FPS-macOS.zip",
};
const NAMES = { windows: "Windows", linux: "Linux", macos: "macOS" };

function detectOs() {
  const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  const agent = navigator.userAgent || "";
  const text = `${platform} ${agent}`.toLowerCase();
  if (/android|iphone|ipad|ipod/.test(text)) return null; // pas de version mobile
  if (text.includes("win")) return "windows";
  if (text.includes("mac")) return "macos";
  if (text.includes("linux") || text.includes("x11")) return "linux";
  return null;
}

function highlightPlatform(os) {
  const main = document.getElementById("main-download");
  if (!os) {
    main.textContent = "Voir les téléchargements";
    const other = document.querySelector(".quiet-link");
    if (other) other.hidden = true;
    return;
  }
  main.textContent = `Télécharger pour ${NAMES[os]}`;
  main.href = `https://github.com/${REPO}/releases/latest/download/${FILES[os]}`;
  const row = document.querySelector(`.platform[data-os="${os}"]`);
  if (row) row.classList.add("is-yours");
}

function megabytes(bytes) {
  return `${Math.round(bytes / 1048576)} Mo`;
}

async function showReleaseInfo() {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (!response.ok) return;
    const release = await response.json();
    for (const [os, file] of Object.entries(FILES)) {
      const asset = (release.assets || []).find((a) => a.name === file);
      const label = document.querySelector(`[data-size="${os}"]`);
      if (asset && label) label.textContent = `(${megabytes(asset.size)})`;
    }
    const info = document.getElementById("release-info");
    if (info && release.tag_name) {
      const date = new Date(release.published_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
      info.textContent = `Gratuit, sans compte ni installation. Version ${release.tag_name}, publiée le ${date}.`;
    }
  } catch {
    // Hors ligne ou limite de l'API : les liens marchent quand même.
  }
}

highlightPlatform(detectOs());
showReleaseInfo();
