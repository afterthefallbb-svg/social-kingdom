import { base44 } from "@/api/base44Client";

/* Ticket economics: the guest pays the full cover charge at checkout, the app
   keeps a quarter of every ticket, and the host is owed the rest. */
export const PLATFORM_RATE = 0.25;
export const SETUP_FEE = 10;
export const REFERRALS_REQUIRED = 10;

export const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;

export function splitTicket(price) {
  const amount = Math.max(0, Math.round((Number(price) || 0) * 100) / 100);
  const platform = Math.round(amount * PLATFORM_RATE * 100) / 100;
  return { amount, platform, host: Math.round((amount - platform) * 100) / 100 };
}

export function newQrToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newReferralCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return "SK" + Array.from(bytes).map((b) => alphabet[b % alphabet.length]).join("");
}

export function referralLink(code) {
  return `${window.location.origin}/register?ref=${encodeURIComponent(code || "")}`;
}

export const ticketPayload = (order) => `SKTICKET:${order?.qr_token || ""}`;
export const parseTicketPayload = (raw) => String(raw || "").trim().replace(/^SKTICKET:/i, "");

/** How many friends have joined with this person's referral link. */
export async function referralCount(userId) {
  if (!userId) return 0;
  return base44.entities.ReferralSignup.count({ referrer_id: userId }).catch(() => 0);
}

/** A ticket is only usable once the money has actually landed. */
export async function myTicketFor(eventId, userId) {
  if (!eventId || !userId) return null;
  const page = await base44.entities.TicketOrder
    .filter({ event_id: eventId, attendee_id: userId }, { sort: "-created_date", limit: 5 })
    .catch(() => ({ items: [] }));
  const rows = page.items || [];
  return rows.find((r) => r.status === "paid") || rows[0] || null;
}

export async function myHostAccount(userId) {
  if (!userId) return null;
  const page = await base44.entities.HostAccount
    .filter({ user_id: userId }, { limit: 1 })
    .catch(() => ({ items: [] }));
  return page.items?.[0] || null;
}