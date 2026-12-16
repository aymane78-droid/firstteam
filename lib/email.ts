// Envoi d'emails transactionnels (code de connexion) via Resend (https://resend.com), sans dépendance.
// Variables : RESEND_API_KEY et COMPTE_EMAIL_FROM (ex. "First Team <compte@first-team.fr>", domaine vérifié dans Resend).
// Sans clé : en local avec COMPTE_TEST=1, le code est affiché dans le terminal ; en production, l'envoi échoue.
import { MODE_TEST, redis } from "./redis";

/** Clé du compteur d'emails envoyés aujourd'hui (jour de Paris) : la formule gratuite de Resend est limitée à 100 / jour. */
export const cleEmailsDuJour = () => `ft:emails:${new Date().toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" })}`;
export const LIMITE_EMAILS_JOUR = Number(process.env.RESEND_LIMITE_JOUR ?? 100);

const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.COMPTE_EMAIL_FROM || "First Team <onboarding@resend.dev>";

export const emailBranche = () => Boolean(KEY || MODE_TEST);

export async function envoyerCode(email: string, code: string): Promise<boolean> {
  if (!KEY) {
    if (MODE_TEST) { console.log(`[compte] code pour ${email} : ${code}`); return true; }
    return false;
  }
  const html = `<!doctype html><html><body style="margin:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#0a0a0a;border-radius:10px;overflow:hidden">
<tr><td style="height:5px;background:linear-gradient(90deg,#fe0000 33%,#fed000 33%,#fed000 66%,#002efe 66%)"></td></tr>
<tr><td style="padding:32px 32px 12px;color:#ffffff">
<div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#fe0000;font-weight:bold">· Mon compte First Team</div>
<div style="font-size:24px;font-weight:bold;margin:12px 0 8px">Ton code First Team</div>
<div style="font-size:14px;line-height:1.6;color:#bbbbbb">Entre ce code sur le site pour confirmer ton adresse et choisir ton mot de passe. Il est valable 10 minutes.</div>
</td></tr>
<tr><td style="padding:12px 32px 28px"><div style="font-size:40px;letter-spacing:10px;font-weight:bold;color:#fed000;background:#1a1a1a;border-radius:8px;padding:18px 0;text-align:center">${code}</div></td></tr>
<tr><td style="padding:0 32px 30px;font-size:12px;line-height:1.6;color:#888888">Si tu n'as pas demandé ce code, ignore simplement cet email : personne ne peut se connecter sans lui.</td></tr>
</table></td></tr></table></body></html>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [email], subject: `Ton code First Team : ${code}`, html, text: `Ton code First Team : ${code} (valable 10 minutes).` }),
    });
    if (r.ok) await redis([["INCR", cleEmailsDuJour()], ["EXPIRE", cleEmailsDuJour(), 3 * 86400]]).catch(() => {});
    return r.ok;
  } catch {
    return false;
  }
}
