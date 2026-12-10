// Envoie un dossier dans Vercel Blob pour une page privée servie par app/<nom>/[k]/[[...path]]/route.ts.
// Usage : node scripts/prive-upload.mjs <dossier local> <nom>   (ex. .prive/big-ticket big-ticket)
// Le dossier local (.prive/) n'est jamais versionné : le dépôt est public.
import { put } from "@vercel/blob";
import { createHmac } from "crypto";
import { readFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const [dossier, nom] = process.argv.slice(2);
if (!dossier || !nom) { console.error("Usage : node scripts/prive-upload.mjs <dossier> <nom>"); process.exit(1); }
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) { console.error("BLOB_READ_WRITE_TOKEN manquant (.env.local)"); process.exit(1); }
const cle = (page) => createHmac("sha256", `ft-private:${token}`).update(page).digest("base64url").slice(0, 16);

const fichiers = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : fichiers.push(p); } };
walk(dossier);

const prefixe = `prive/${cle(`${nom}-fichiers`)}`;
for (const f of fichiers) {
  const rel = relative(dossier, f).split("\\").join("/");
  await put(`${prefixe}/${rel}`, readFileSync(f), { access: "public", addRandomSuffix: false, allowOverwrite: true, token });
  console.log("envoyé", rel);
}
console.log(`\nLien privé : https://firstteam-group.com/${nom}/${cle(nom)}/Main.dc.html`);
