import { staticFile } from "remotion";

// Polices embarquées (licence OFL, voir public/polices/LICENCE-OFL.txt) : le rendu est identique partout.
const polices = [
  { nom: "Poppins", fichier: "polices/Poppins-SemiBold.ttf", poids: "600", style: "normal" },
  { nom: "Poppins", fichier: "polices/Poppins-BoldItalic.ttf", poids: "700", style: "italic" },
  { nom: "Poppins", fichier: "polices/Poppins-ExtraBoldItalic.ttf", poids: "800", style: "italic" },
  { nom: "Lilita One", fichier: "polices/LilitaOne-Regular.ttf", poids: "400", style: "normal" },
  { nom: "Oswald", fichier: "polices/Oswald.ttf", poids: "200 700", style: "normal" },
  { nom: "Barlow Condensed", fichier: "polices/BarlowCondensed-ExtraBold.ttf", poids: "800", style: "normal" },
  { nom: "Barlow Condensed", fichier: "polices/BarlowCondensed-SemiBoldItalic.ttf", poids: "600", style: "italic" },
  { nom: "Barlow Condensed", fichier: "polices/BarlowCondensed-ExtraBoldItalic.ttf", poids: "800", style: "italic" },
];

export const cssPolices = polices
  .map(
    (p) =>
      `@font-face{font-family:"${p.nom}";src:url("${staticFile(p.fichier)}") format("truetype");font-weight:${p.poids};font-style:${p.style};font-display:block;}`,
  )
  .join("\n");
