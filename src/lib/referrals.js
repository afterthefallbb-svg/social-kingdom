import { base44 } from "@/api/base44Client";

/** Credits the person whose link brought this new member in. Safe to call more
    than once for the same person: a member is only ever counted once. */
export async function recordReferral(code) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) return;
  const me = await base44.auth.me();
  if (!me) return;
  const page = await base44.entities.ReferralCode.filter({ code: clean }, { limit: 1 });
  const ref = page.items?.[0];
  if (!ref || ref.owner_id === me.id) return;
  const already = await base44.entities.ReferralSignup.filter({ new_user_id: me.id }, { limit: 1 });
  if (already.items?.length) return;
  await base44.entities.ReferralSignup.create({
    code: clean,
    referrer_id: ref.owner_id,
    referrer_name: ref.owner_name || "",
    new_user_id: me.id,
    new_user_name: me.full_name || "",
    new_user_email: me.email || "",
  });
  await base44.entities.Notification.create({
    user_id: ref.owner_id,
    type: "system",
    title: "New referral",
    body: `${me.full_name || "A friend"} joined Social Kingdom with your link.`,
    target_type: "profile",
    target_id: ref.owner_id,
  }).catch(() => {});
}

export async function lookupReferrer(code) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) return null;
  const page = await base44.entities.ReferralCode.filter({ code: clean }, { limit: 1 });
  return page.items?.[0] || null;
}