// Base44 Payments checkout — base44/functions/create-checkout/entry.ts
//
// Provided by the platform. Edit only the two regions marked `// ===== APP-SPECIFIC =====`: resolve,
// SERVER-SIDE, what the buyer is purchasing and its price (NEVER take an amount from the browser), and
// save the pending purchase record for `checkout.checkout_id` once the checkout exists.
// PUBLIC by design: storefront buyers often have no account, so never 401 here.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }
  const base44 = createClientFromRequest(req);
  const body = await req.json().catch(() => ({}));

  // ===== APP-SPECIFIC =====
  // Amounts are in minor units (2500 = $25.00). Validate the RAW quantity is a positive integer;
  // for a fixed-entitlement product hard-code 1. Add `recurring` to an item to sell a subscription.
  // `success_path` must be a real, publicly reachable route: `/ThankYou`, not `/thank-you`.
  // The buyer is buying one cover charge for one event: the price is read from the
  // event record on the server, never from the browser.
  const productId = String(body.event_id ?? "");
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: "Sign in to get a ticket" }, { status: 401 });
  const event = await base44.asServiceRole.entities.Event
    .get(productId)
    .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
  if (!event) return Response.json({ error: "Event not found" }, { status: 404 });
  if (!event.ticketed) return Response.json({ error: "This event isn't selling tickets" }, { status: 400 });
  const priceCents = Math.round((Number(event.ticket_price) || 0) * 100);
  if (priceCents < 50) return Response.json({ error: "This cover charge is too low to charge" }, { status: 400 });
  const items = [{ name: `${event.title} — cover charge`, amount: priceCents, quantity: 1 }];
  const success_path = `/event/${event.id}`;
  // ===== END APP-SPECIFIC =====

  try {
    const checkout = await base44.asServiceRole.payments.createCheckout({ items, success_path });

    // ===== APP-SPECIFIC =====
    // The ticket record is saved before returning, so the payment workflow can find it by
    // checkout id and unlock the guest's QR code once the money is confirmed.
    const amount = priceCents / 100;
    const platformFee = Math.round(amount * 25) / 100;
    const hostShare = Math.round((amount - platformFee) * 100) / 100;
    const tokenBytes = new Uint8Array(16);
    crypto.getRandomValues(tokenBytes);
    const qrToken = Array.from(tokenBytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    await base44.asServiceRole.entities.TicketOrder.create({
      event_id: event.id,
      event_title: event.title,
      host_id: event.created_by_id || "",
      host_name: event.host_name || "",
      attendee_id: user.id,
      attendee_name: user.full_name || "",
      attendee_avatar: user.avatar_url || "",
      attendee_email: user.email || "",
      amount,
      platform_fee: platformFee,
      host_share: hostShare,
      status: "pending",
      payment_method: "card",
      checkout_id: checkout.checkout_id,
      qr_token: qrToken,
      checked_in: false,
    });
    // ===== END APP-SPECIFIC =====

    return Response.json({ redirectUrl: checkout.redirect_url });
  } catch (err) {
    console.error("create-checkout: createCheckout failed", productId, err);
    return Response.json({ error: "Could not start checkout" }, { status: 502 });
  }
});