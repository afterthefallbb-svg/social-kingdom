import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * Unlocks a paid ticket. A card payment is only ever granted after the payment
 * provider itself reports the purchase as paid; a Cash App ticket is granted by
 * the host, who is the only one who can see the money land.
 */

async function grant(base44, order) {
  if (order.status === "paid") return order;
  const updated = await base44.asServiceRole.entities.TicketOrder.update(order.id, { status: "paid" });
  const existing = await base44.asServiceRole.entities.Attendance
    .filter({ event_id: order.event_id, user_id: order.attendee_id }, { limit: 1 })
    .catch(() => ({ items: [] }));
  if (existing.items?.length) {
    await base44.asServiceRole.entities.Attendance
      .update(existing.items[0].id, { status: "confirmed" })
      .catch(() => {});
  } else {
    await base44.asServiceRole.entities.Attendance.create({
      event_id: order.event_id,
      user_id: order.attendee_id,
      user_name: order.attendee_name || "",
      user_avatar: order.attendee_avatar || "",
      status: "confirmed",
    }).catch(() => {});
  }
  await base44.asServiceRole.entities.Notification.create({
    user_id: order.attendee_id,
    type: "system",
    title: "You're in!",
    body: `Your ticket for "${order.event_title || "the event"}" is paid. Your QR code is ready at the bottom of the event page.`,
    target_type: "event",
    target_id: order.event_id,
  }).catch(() => {});
  return updated;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));

    // The payment workflow sweeps card tickets still waiting for their money.
    if (body.sweep) {
      if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });
      const pending = await base44.asServiceRole.entities.TicketOrder.filter(
        { status: "pending", payment_method: "card" },
        { sort: "-created_date", limit: 25 }
      );
      let granted = 0;
      for (const order of pending.items || []) {
        if (!order.checkout_id) continue;
        const purchase = await base44.asServiceRole.payments
          .listPurchases({ checkout_id: order.checkout_id })
          .catch(() => null);
        if (purchase?.items?.[0]?.status === "paid") {
          await grant(base44, order);
          granted += 1;
        }
      }
      return Response.json({ ok: true, granted });
    }

    const orderId = String(body.order_id || "");
    if (!orderId) return Response.json({ error: "order_id is required" }, { status: 400 });
    const order = await base44.asServiceRole.entities.TicketOrder
      .get(orderId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!order) return Response.json({ error: "Not found" }, { status: 404 });

    const isHost = order.host_id === user.id || user.role === "admin";
    const isAttendee = order.attendee_id === user.id;
    if (!isHost && !isAttendee) return Response.json({ error: "Forbidden" }, { status: 403 });

    if (order.status === "paid") return Response.json({ ok: true, status: "paid" });

    // Cash App money arrives outside the app: only the host can confirm it landed.
    if (body.confirm_cash) {
      if (!isHost) return Response.json({ error: "Only the host can confirm this payment" }, { status: 403 });
      const updated = await grant(base44, order);
      return Response.json({ ok: true, status: updated.status });
    }

    if (!order.checkout_id) {
      return Response.json({ ok: false, status: order.status, message: "This ticket is waiting on the host" });
    }
    const purchase = await base44.asServiceRole.payments
      .listPurchases({ checkout_id: order.checkout_id })
      .catch(() => null);
    const status = purchase?.items?.[0]?.status || "pending";
    if (status === "paid") {
      await grant(base44, order);
      return Response.json({ ok: true, status: "paid" });
    }
    return Response.json({
      ok: false,
      status: order.status,
      message: status === "pending" ? "Payment is still processing" : "Payment was not completed",
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}