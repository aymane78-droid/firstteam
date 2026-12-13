// Lecture des commandes Shopify (API Admin) pour l'espace « Mes commandes » et la page admin.
// Deux façons de brancher l'accès (variables Vercel, jamais dans le code) :
//  - SHOPIFY_ADMIN_TOKEN : jeton d'une ancienne « app personnalisée » (shpat_…), si tu en as un ;
//  - SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET : app créée dans le Dev Dashboard Shopify (scope read_orders),
//    échangés ici contre un jeton valable 24 h (client credentials grant), gardé en cache.
// Sans ces variables, « Mes commandes » affiche simplement que la fonction arrive bientôt.

const SHOP = (process.env.SHOPIFY_STORE_DOMAIN || process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "yj0b1c-d0.myshopify.com").replace(/^https?:\/\//, "").replace(/\/$/, "");
const VERSION = "2026-01";

export const commandesBranchees = () =>
  Boolean(process.env.SHOPIFY_ADMIN_TOKEN || (process.env.SHOPIFY_CLIENT_ID && process.env.SHOPIFY_CLIENT_SECRET));

const g = globalThis as unknown as { __ftShopTok?: { token: string; exp: number } };

async function jeton(): Promise<string> {
  if (process.env.SHOPIFY_ADMIN_TOKEN) return process.env.SHOPIFY_ADMIN_TOKEN;
  if (g.__ftShopTok && g.__ftShopTok.exp > Date.now() + 60_000) return g.__ftShopTok.token;
  const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: process.env.SHOPIFY_CLIENT_ID!, client_secret: process.env.SHOPIFY_CLIENT_SECRET! }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`shopify-token-${r.status}`);
  const d = (await r.json()) as { access_token: string; expires_in?: number };
  g.__ftShopTok = { token: d.access_token, exp: Date.now() + (d.expires_in ?? 86_399) * 1000 };
  return d.access_token;
}

async function admin<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const r = await fetch(`https://${SHOP}/admin/api/${VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": await jeton() },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`shopify-admin-${r.status}`);
  const d = (await r.json()) as { data?: T; errors?: { message: string }[] };
  if (d.errors?.length) throw new Error(d.errors[0].message);
  return d.data as T;
}

export type Commande = {
  numero: string;
  date: string;
  total: string;
  paiement: string;
  livraison: string;
  suivi: string | null;
  statutUrl: string | null;
  articles: { titre: string; variante: string | null; quantite: number; image: string | null }[];
};

const STATUT_PAIEMENT: Record<string, string> = {
  PAID: "Payée", PENDING: "Paiement en attente", AUTHORIZED: "Paiement autorisé", PARTIALLY_PAID: "Partiellement payée",
  REFUNDED: "Remboursée", PARTIALLY_REFUNDED: "Remboursée en partie", VOIDED: "Annulée", EXPIRED: "Expirée",
};
const STATUT_LIVRAISON: Record<string, string> = {
  UNFULFILLED: "En préparation", IN_PROGRESS: "En préparation", ON_HOLD: "En attente", SCHEDULED: "Programmée",
  PARTIALLY_FULFILLED: "Expédiée en partie", FULFILLED: "Expédiée", RESTOCKED: "Annulée", PENDING_FULFILLMENT: "En préparation",
  OPEN: "En préparation",
};

const Q = `
query Commandes($q: String!) {
  orders(first: 30, query: $q, sortKey: CREATED_AT, reverse: true) {
    nodes {
      name createdAt cancelledAt statusPageUrl
      displayFinancialStatus displayFulfillmentStatus
      totalPriceSet { shopMoney { amount currencyCode } }
      fulfillments(first: 5) { trackingInfo(first: 1) { url } }
      lineItems(first: 20) { nodes { title variantTitle quantity image { url(transform: { maxWidth: 160 }) } } }
    }
  }
}`;

type Brut = {
  name: string; createdAt: string; cancelledAt: string | null; statusPageUrl: string | null;
  displayFinancialStatus: string | null; displayFulfillmentStatus: string;
  totalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
  fulfillments: { trackingInfo: { url: string | null }[] }[];
  lineItems: { nodes: { title: string; variantTitle: string | null; quantity: number; image: { url: string } | null }[] };
};

/** Commandes passées avec cette adresse email (les plus récentes d'abord). */
export async function commandesPour(email: string): Promise<Commande[]> {
  const propre = email.replace(/["\\]/g, "");
  const d = await admin<{ orders: { nodes: Brut[] } }>(Q, { q: `email:"${propre}"` });
  return d.orders.nodes.map((o) => ({
    numero: o.name,
    date: o.createdAt,
    total: new Intl.NumberFormat("fr-FR", { style: "currency", currency: o.totalPriceSet.shopMoney.currencyCode }).format(Number(o.totalPriceSet.shopMoney.amount)),
    paiement: o.cancelledAt ? "Annulée" : STATUT_PAIEMENT[o.displayFinancialStatus ?? ""] ?? "—",
    livraison: o.cancelledAt ? "Annulée" : STATUT_LIVRAISON[o.displayFulfillmentStatus] ?? "En préparation",
    suivi: o.fulfillments.flatMap((f) => f.trackingInfo).find((t) => t.url)?.url ?? null,
    statutUrl: o.statusPageUrl,
    articles: o.lineItems.nodes.map((l) => ({ titre: l.title, variante: l.variantTitle && l.variantTitle !== "Default Title" ? l.variantTitle : null, quantite: l.quantity, image: l.image?.url ?? null })),
  }));
}

/** Test de branchement pour la page admin : nombre de commandes visibles (ou le message d'erreur). */
export async function testCommandes(): Promise<{ ok: boolean; info: string }> {
  if (!commandesBranchees()) return { ok: false, info: "Non branché (variables Shopify absentes)" };
  try {
    const d = await admin<{ ordersCount: { count: number } }>(`{ ordersCount { count } }`, {});
    return { ok: true, info: `${d.ordersCount.count} commande(s) dans Shopify` };
  } catch (e) {
    return { ok: false, info: e instanceof Error ? e.message : "erreur" };
  }
}
