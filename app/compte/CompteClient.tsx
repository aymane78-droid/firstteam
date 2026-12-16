"use client";
// Espace « Mon compte » : connexion par code email → création du profil → tableau de bord.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLACK = "#0A0A0A";
const EYEBROW: React.CSSProperties = { ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: RED };

type CompteVue = { email: string; prenom: string; pseudo: string; news: boolean; complet: boolean; cree: string };
type Jeu = { jeu: string; titre: string; date: string; points?: number; rang?: number };

const champ: React.CSSProperties = { ...MANROPE(600), fontSize: 16, width: "100%", padding: "14px 16px", borderRadius: 8, border: "1.5px solid rgba(255,255,255,0.18)", background: "#151515", color: "#fff", outline: "none" };
const label: React.CSSProperties = { ...MANROPE(800), fontSize: 12, display: "block", marginBottom: 6, color: "rgba(255,255,255,0.8)" };

async function api(url: string, body?: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok && d.ok, message: d.message as string | undefined, data: d };
}

function Liseré() {
  return (
    <div style={{ display: "flex", height: 5 }}>
      <div style={{ flex: 1, background: RED }} /><div style={{ flex: 1, background: YELLOW }} /><div style={{ flex: 1, background: "#002EFE" }} />
    </div>
  );
}

function Carte({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: "#121212", border: "1px solid #222", borderRadius: 12, overflow: "hidden", ...style }}>{children}</div>;
}

function Erreur({ m }: { m: string }) {
  return m ? <p role="alert" style={{ ...MANROPE(700), fontSize: 14, color: "#FF5A5A", margin: "0 0 14px" }}>{m}</p> : null;
}

/* ---------- Connexion : email + mot de passe (création et oubli confirmés par un code email) ---------- */
type Mode = "connexion" | "inscription" | "oubli";

function ChampMdp({ value, onChange, nouveau, label: l }: { value: string; onChange: (v: string) => void; nouveau?: boolean; label: string }) {
  const [voir, setVoir] = useState(false);
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span style={label}>{l}</span>
      <span style={{ position: "relative", display: "block" }}>
        <input type={voir ? "text" : "password"} required minLength={nouveau ? 8 : undefined} autoComplete={nouveau ? "new-password" : "current-password"}
          value={value} onChange={(e) => onChange(e.target.value)} style={{ ...champ, paddingRight: 70 }} />
        <button type="button" onClick={() => setVoir(!voir)} style={{ ...MANROPE(700), position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "rgba(255,255,255,0.6)", background: "none", border: "none", cursor: "pointer" }}>
          {voir ? "Masquer" : "Afficher"}
        </button>
      </span>
      {nouveau && <span style={{ ...MANROPE(500), display: "block", fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>8 caractères minimum.</span>}
    </label>
  );
}

const lien: React.CSSProperties = { ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.65)", background: "none", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 };

function Connexion({ disponible, onConnecte }: { disponible: boolean; onConnecte: (nouveau: boolean) => void }) {
  const [mode, setMode] = useState<Mode>("connexion");
  const [etape, setEtape] = useState<"form" | "code">("form");
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [attente, setAttente] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (attente <= 0) return; const t = setTimeout(() => setAttente(attente - 1), 1000); return () => clearTimeout(t); }, [attente]);
  useEffect(() => { if (etape === "code") codeRef.current?.focus(); }, [etape]);

  const changerMode = (m: Mode) => { setMode(m); setEtape("form"); setErreur(""); setMdp(""); setCode(""); };

  async function envoyer(e?: React.FormEvent) {
    e?.preventDefault();
    setErreur(""); setEnvoi(true);
    if (mode === "connexion") {
      const r = await api("/api/compte/connexion", { email, mdp });
      setEnvoi(false);
      if (!r.ok) { setErreur(r.message ?? "Email ou mot de passe incorrect."); return; }
      onConnecte(false);
      return;
    }
    const r = await api(mode === "inscription" ? "/api/compte/inscription" : "/api/compte/code", mode === "inscription" ? { email, mdp } : { email });
    setEnvoi(false);
    if (!r.ok) { setErreur(r.message ?? "Petit souci, réessaie."); return; }
    setEtape("code"); setCode(""); setAttente(30);
  }

  async function verifier(e?: React.FormEvent) {
    e?.preventDefault();
    setErreur(""); setEnvoi(true);
    const r = await api("/api/compte/verifier", { email, code, mdp });
    setEnvoi(false);
    if (!r.ok) { setErreur(r.message ?? "Code incorrect."); return; }
    onConnecte(!!r.data.nouveau);
  }

  const titre = etape === "code" ? <>Vérifie tes <span style={{ color: YELLOW }}>emails</span></>
    : mode === "connexion" ? <>Connecte-<span style={{ color: YELLOW }}>toi</span></>
    : mode === "inscription" ? <>Crée ton <span style={{ color: YELLOW }}>compte</span></>
    : <>Mot de passe <span style={{ color: YELLOW }}>oublié</span></>;

  const bouton = (texte: string, off = false) => (
    <button type="submit" disabled={envoi || !disponible || off} className="pill-btn pill-btn-red"
      style={{ width: "100%", justifyContent: "center", padding: "15px 20px", fontSize: 15, border: "none", opacity: envoi || !disponible || off ? 0.5 : 1 }}>
      {envoi ? "Un instant…" : texte}
    </button>
  );

  return (
    <Carte style={{ maxWidth: 460, margin: "0 auto" }}>
      <Liseré />
      <div style={{ padding: "32px 30px 30px" }}>
        <span style={EYEBROW}>· Mon compte</span>
        <h1 style={{ ...ANTON, fontSize: "clamp(36px, 8vw, 48px)", lineHeight: 0.95, textTransform: "uppercase", margin: "12px 0 12px" }}>{titre}</h1>
        {!disponible && <p style={{ ...MANROPE(700), fontSize: 14, color: YELLOW, marginBottom: 16 }}>Les comptes ouvrent très bientôt.</p>}

        {etape === "form" ? (
          <>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.7)", marginBottom: 24 }}>
              {mode === "connexion" ? "Ton espace First Team : tes pronos, tes jeux et tes commandes du Shop."
                : mode === "inscription" ? "Choisis ton mot de passe. On t'envoie ensuite un code par email pour confirmer ton adresse."
                : "Entre ton email : on t'envoie un code pour choisir un nouveau mot de passe."}
            </p>
            <form onSubmit={envoyer}>
              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={label}>Ton email</span>
                <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} style={champ} disabled={!disponible} />
              </label>
              {mode !== "oubli" && <ChampMdp value={mdp} onChange={setMdp} nouveau={mode === "inscription"} label={mode === "inscription" ? "Choisis un mot de passe" : "Mot de passe"} />}
              <Erreur m={erreur} />
              {bouton(mode === "connexion" ? "Me connecter" : mode === "inscription" ? "Créer mon compte" : "Recevoir un code", mode === "inscription" && mdp.length < 8)}
            </form>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
              {mode === "connexion" ? (
                <>
                  <button type="button" onClick={() => changerMode("inscription")} style={{ ...lien, color: YELLOW }}>Créer un compte</button>
                  <button type="button" onClick={() => changerMode("oubli")} style={lien}>Mot de passe oublié ?</button>
                </>
              ) : (
                <button type="button" onClick={() => changerMode("connexion")} style={lien}>← J&apos;ai déjà un compte</button>
              )}
            </div>
          </>
        ) : (
          <>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.7)", marginBottom: 24 }}>
              On vient d&apos;envoyer un code à 6 chiffres à <strong style={{ color: "#fff" }}>{email}</strong>. Il est valable 10 minutes (pense à regarder dans les spams).
            </p>
            <form onSubmit={verifier}>
              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={label}>Code reçu</span>
                <input ref={codeRef} required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                  onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(v); }}
                  style={{ ...champ, ...ANTON, fontSize: 34, letterSpacing: 12, textAlign: "center", padding: "12px 16px" }} />
              </label>
              {mode === "oubli" && <ChampMdp value={mdp} onChange={setMdp} nouveau label="Nouveau mot de passe" />}
              <Erreur m={erreur} />
              {bouton(mode === "inscription" ? "Valider mon compte" : "Enregistrer et me connecter", code.length !== 6 || mdp.length < 8)}
            </form>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
              <button type="button" onClick={() => { setEtape("form"); setErreur(""); }} style={lien}>Changer d&apos;email</button>
              <button type="button" disabled={attente > 0 || envoi} onClick={() => envoyer()} style={{ ...lien, color: attente > 0 ? "rgba(255,255,255,0.35)" : YELLOW, cursor: attente > 0 ? "default" : "pointer" }}>
                {attente > 0 ? `Renvoyer un code (${attente} s)` : "Renvoyer un code"}
              </button>
            </div>
          </>
        )}
      </div>
    </Carte>
  );
}

/* ---------- Profil : création ou modification ---------- */
function FormProfil({ compte, creation, onFini }: { compte: CompteVue; creation: boolean; onFini: () => void }) {
  const [prenom, setPrenom] = useState(compte.prenom);
  const [pseudo, setPseudo] = useState(compte.pseudo);
  const [news, setNews] = useState(compte.news);
  const [reglement, setReglement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [ok, setOk] = useState(false);

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(""); setEnvoi(true); setOk(false);
    const r = await api("/api/compte/profil", { prenom, pseudo, news, reglement });
    setEnvoi(false);
    if (!r.ok) { setErreur(r.message ?? "Petit souci, réessaie."); return; }
    setOk(true);
    onFini();
  }

  const bloque = envoi || (creation && !reglement);
  return (
    <form onSubmit={enregistrer}>
      <div className="cpt-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14, alignItems: "end" }}>
        <label style={{ display: "block" }}>
          <span style={label}>Prénom</span>
          <input required autoComplete="given-name" maxLength={40} value={prenom} onChange={(e) => setPrenom(e.target.value)} style={champ} />
        </label>
        <label style={{ display: "block" }}>
          <span style={label}>Pseudo <span style={{ fontWeight: 500, color: "rgba(255,255,255,0.45)" }}>(public)</span></span>
          <input required maxLength={20} value={pseudo} onChange={(e) => setPseudo(e.target.value.replace(/\s/g, ""))} style={champ} />
        </label>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12, cursor: "pointer" }}>
        <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18, accentColor: RED, flexShrink: 0 }} />
        <span style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.5, color: "rgba(255,255,255,0.8)" }}>
          Je veux recevoir les news First Team par email (jeux, événements, drops). Désinscription en un clic.
        </span>
      </label>
      {creation && (
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 18, cursor: "pointer" }}>
          <input type="checkbox" checked={reglement} onChange={(e) => setReglement(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18, accentColor: RED, flexShrink: 0 }} />
          <span style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.5, color: "rgba(255,255,255,0.8)" }}>
            J&apos;accepte que First Team garde mon email et mon profil pour gérer mon compte et mes participations aux jeux, et me contacte si je gagne.{" "}
            <Link href="/confidentialite" target="_blank" style={{ color: YELLOW }}>En savoir plus</Link>
          </span>
        </label>
      )}
      <Erreur m={erreur} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: creation ? 0 : 6 }}>
        <button type="submit" disabled={bloque} className="pill-btn pill-btn-red"
          style={{ justifyContent: "center", padding: "14px 26px", fontSize: 15, border: "none", opacity: bloque ? 0.5 : 1, ...(creation ? { width: "100%" } : {}) }}>
          {envoi ? "Enregistrement…" : creation ? "Créer mon compte" : "Enregistrer"}
        </button>
        {ok && !creation && <span style={{ ...MANROPE(700), fontSize: 14, color: YELLOW }}>Enregistré ✓</span>}
      </div>
    </form>
  );
}

/* ---------- Mes commandes (Shop) ---------- */
type Commande = { numero: string; date: string; total: string; paiement: string; livraison: string; suivi: string | null; statutUrl: string | null;
  articles: { titre: string; variante: string | null; quantite: number; image: string | null }[] };

function MesCommandes() {
  const [etat, setEtat] = useState<"charge" | "ok" | "off" | "erreur">("charge");
  const [liste, setListe] = useState<Commande[]>([]);
  useEffect(() => {
    fetch("/api/compte/commandes").then((r) => r.json()).then((d) => {
      if (!d.ok) { setEtat("erreur"); return; }
      if (!d.branche) { setEtat("off"); return; }
      setListe(d.commandes); setEtat("ok");
    }).catch(() => setEtat("erreur"));
  }, []);

  const vide = (titre: string, texte: string, cta?: boolean) => (
    <div style={{ border: "1.5px dashed rgba(255,255,255,0.15)", borderRadius: 10, padding: "26px 20px", textAlign: "center" }}>
      <div style={{ ...ANTON, fontSize: 22, textTransform: "uppercase", marginBottom: 6 }}>{titre}</div>
      <p style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,0.6)", marginBottom: cta ? 16 : 0 }}>{texte}</p>
      {cta && <Link href="/shop" className="pill-btn pill-btn-red" style={{ padding: "11px 20px", fontSize: 13 }}>Voir le Shop →</Link>}
    </div>
  );

  return (
    <Carte>
      <div style={{ padding: "24px 24px 26px" }}>
        <span style={{ ...EYEBROW, color: YELLOW }}>· Shop</span>
        <h2 style={{ ...ANTON, fontSize: 30, textTransform: "uppercase", lineHeight: 1, margin: "10px 0 16px" }}>Mes commandes</h2>
        {etat === "charge" && <p style={{ ...MANROPE(600), fontSize: 14, color: "rgba(255,255,255,0.5)" }}>Chargement…</p>}
        {etat === "off" && vide("Bientôt ici", "Tes commandes du Shop First Team apparaîtront ici avec leur suivi.")}
        {etat === "erreur" && vide("Oups", "Impossible d'afficher tes commandes pour le moment, réessaie plus tard.")}
        {etat === "ok" && !liste.length && vide("Aucune commande", "Les commandes passées avec ton adresse email apparaîtront ici.", true)}
        {etat === "ok" && liste.length > 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            {liste.map((c) => (
              <div key={c.numero} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "14px 14px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <span style={{ ...ANTON, fontSize: 18, textTransform: "uppercase" }}>Commande {c.numero}</span>
                    <span style={{ ...MANROPE(600), fontSize: 12, color: "rgba(255,255,255,0.5)", marginLeft: 10 }}>{new Date(c.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
                  </div>
                  <span style={{ ...ANTON, fontSize: 20, color: YELLOW }}>{c.total}</span>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "8px 0 10px" }}>
                  {[c.paiement, c.livraison].map((t, i) => (
                    <span key={i} style={{ ...MANROPE(800), fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase", padding: "4px 9px", borderRadius: 999,
                      background: t === "Expédiée" ? "rgba(70,200,120,0.18)" : t === "Annulée" ? "rgba(255,90,90,0.18)" : "rgba(255,255,255,0.1)",
                      color: t === "Expédiée" ? "#6EE29A" : t === "Annulée" ? "#FF8A8A" : "rgba(255,255,255,0.8)" }}>{t}</span>
                  ))}
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {c.articles.map((a, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 38, height: 38, borderRadius: 4, background: "#fff", overflow: "hidden", flexShrink: 0 }}>
                        {a.image && <img src={a.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                      </span>
                      <span style={{ ...MANROPE(600), fontSize: 13, lineHeight: 1.35, flex: 1 }}>{a.titre}{a.variante ? <span style={{ color: "rgba(255,255,255,0.5)" }}> · {a.variante}</span> : null}</span>
                      <span style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.55)" }}>×{a.quantite}</span>
                    </div>
                  ))}
                </div>
                {(c.suivi || c.statutUrl) && (
                  <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
                    {c.suivi && <a href={c.suivi} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(800), fontSize: 13, color: YELLOW }}>Suivre le colis ↗</a>}
                    {c.statutUrl && <a href={c.statutUrl} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.7)" }}>Détail de la commande ↗</a>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Carte>
  );
}

/* ---------- Tableau de bord ---------- */
function TableauDeBord({ compte, jeux, onChange }: { compte: CompteVue; jeux: Jeu[]; onChange: () => void }) {
  const router = useRouter();
  const [suppr, setSuppr] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [erreur, setErreur] = useState("");
  const depuis = compte.cree ? new Date(compte.cree).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) : "";

  async function deconnexion() {
    await api("/api/compte/deconnexion");
    router.refresh();
  }
  async function supprimer() {
    setErreur("");
    const r = await api("/api/compte/supprimer", { confirmation: confirm });
    if (!r.ok) { setErreur(r.message ?? "Petit souci, réessaie."); return; }
    router.refresh();
  }

  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
        <div>
          <span style={EYEBROW}>· Mon compte</span>
          <h1 style={{ ...ANTON, fontSize: "clamp(40px, 7vw, 72px)", lineHeight: 0.92, textTransform: "uppercase", margin: "12px 0 8px" }}>
            Salut <span style={{ color: YELLOW }}>{compte.prenom}</span>
          </h1>
          <p style={{ ...MANROPE(600), fontSize: 14, color: "rgba(255,255,255,0.55)" }}>@{compte.pseudo}{depuis ? ` · membre depuis ${depuis}` : ""}</p>
        </div>
        <button type="button" onClick={deconnexion} className="pill-btn" style={{ background: "transparent", color: "#fff", border: "1.5px solid rgba(255,255,255,0.3)", padding: "11px 20px", fontSize: 13 }}>
          Se déconnecter
        </button>
      </div>

      <div className="cpt-grid" style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 16 }}>
        {/* Participations */}
        <Carte>
          <div style={{ padding: "24px 24px 26px" }}>
            <span style={{ ...EYEBROW, color: YELLOW }}>· Mes jeux</span>
            <h2 style={{ ...ANTON, fontSize: 30, textTransform: "uppercase", lineHeight: 1, margin: "10px 0 16px" }}>Mes participations</h2>
            {jeux.length ? (
              <div style={{ display: "grid", gap: 8 }}>
                {jeux.map((j, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "12px 14px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ ...ANTON, fontSize: 18, textTransform: "uppercase", lineHeight: 1.1 }}>{j.titre}</div>
                      <div style={{ ...MANROPE(600), fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 3 }}>{new Date(j.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</div>
                    </div>
                    {j.points !== undefined && <div style={{ textAlign: "right" }}><div style={{ ...ANTON, fontSize: 24, color: YELLOW, lineHeight: 1 }}>{j.points} pts</div>{j.rang ? <div style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.55)" }}>{j.rang}e</div> : null}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ border: "1.5px dashed rgba(255,255,255,0.15)", borderRadius: 10, padding: "26px 20px", textAlign: "center" }}>
                <div style={{ ...ANTON, fontSize: 22, textTransform: "uppercase", marginBottom: 6 }}>Rien pour l&apos;instant</div>
                <p style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,0.6)" }}>
                  Tes pronos, quiz et concours First Team apparaîtront ici, avec tes points et ton classement.
                </p>
              </div>
            )}
          </div>
        </Carte>
        <MesCommandes />
        </div>

        {/* Profil */}
        <div style={{ display: "grid", gap: 16 }}>
          <Carte>
            <div style={{ padding: "24px 24px 26px" }}>
              <span style={EYEBROW}>· Profil</span>
              <h2 style={{ ...ANTON, fontSize: 30, textTransform: "uppercase", lineHeight: 1, margin: "10px 0 6px" }}>Mes infos</h2>
              <p style={{ ...MANROPE(600), fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 18 }}>{compte.email}</p>
              <FormProfil compte={compte} creation={false} onFini={onChange} />
            </div>
          </Carte>

          <Carte>
            <div style={{ padding: "20px 24px 22px" }}>
              {!suppr ? (
                <button type="button" onClick={() => setSuppr(true)} style={{ ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.55)", background: "none", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>
                  Supprimer mon compte
                </button>
              ) : (
                <>
                  <p style={{ ...MANROPE(600), fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,0.8)", marginBottom: 12 }}>
                    Ton compte, ton profil et tes participations seront effacés définitivement. Tape <strong>SUPPRIMER</strong> pour confirmer.
                  </p>
                  <input value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ ...champ, marginBottom: 12 }} />
                  <Erreur m={erreur} />
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button type="button" onClick={supprimer} disabled={confirm !== "SUPPRIMER"} className="pill-btn"
                      style={{ background: "#B00000", color: "#fff", border: "none", padding: "11px 20px", fontSize: 13, opacity: confirm === "SUPPRIMER" ? 1 : 0.4 }}>
                      Supprimer définitivement
                    </button>
                    <button type="button" onClick={() => { setSuppr(false); setConfirm(""); }} className="pill-btn" style={{ background: "transparent", color: "#fff", border: "1.5px solid rgba(255,255,255,0.3)", padding: "11px 20px", fontSize: 13 }}>
                      Annuler
                    </button>
                  </div>
                </>
              )}
            </div>
          </Carte>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function CompteClient({ compte, jeux, disponible, retour }: { compte: CompteVue | null; jeux: Jeu[]; disponible: boolean; retour: string | null }) {
  const router = useRouter();
  const apresConnexion = () => router.refresh();
  const profilFini = () => { if (retour) router.push(retour); else router.refresh(); };

  let contenu: React.ReactNode;
  if (!compte) {
    contenu = <Connexion disponible={disponible} onConnecte={apresConnexion} />;
  } else if (!compte.complet) {
    contenu = (
      <Carte style={{ maxWidth: 560, margin: "0 auto" }}>
        <Liseré />
        <div style={{ padding: "32px 30px 30px" }}>
          <span style={EYEBROW}>· Bienvenue</span>
          <h1 style={{ ...ANTON, fontSize: "clamp(36px, 8vw, 48px)", lineHeight: 0.95, textTransform: "uppercase", margin: "12px 0 10px" }}>
            Crée ton <span style={{ color: YELLOW }}>profil</span>
          </h1>
          <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.7)", marginBottom: 22 }}>
            Connecté avec <strong style={{ color: "#fff" }}>{compte.email}</strong>. Plus qu&apos;une étape : ton prénom et le pseudo qui apparaîtra dans les classements.
          </p>
          <FormProfil compte={compte} creation onFini={profilFini} />
        </div>
      </Carte>
    );
  } else {
    contenu = <TableauDeBord compte={compte} jeux={jeux} onChange={() => router.refresh()} />;
  }

  // Connecté avec un profil complet et une page de retour : on y renvoie directement.
  useEffect(() => { if (compte?.complet && retour) router.replace(retour); }, [compte?.complet, retour, router]);

  return (
    <main style={{ background: BLACK, color: "#fff", minHeight: "100vh", padding: "120px 20px 100px" }}>
      {contenu}
      <style>{`
        @media (max-width: 820px) { .cpt-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 560px) { .cpt-2col { grid-template-columns: 1fr !important; } }
      `}</style>
    </main>
  );
}
