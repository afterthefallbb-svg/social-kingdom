import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Globe, Lock, UserPlus, UserCheck, Clock, Camera, Trash2, MessageCircle, Ticket } from "lucide-react";
import EventPendingRequests from "@/components/event/EventPendingRequests";
import HubIconRow from "@/components/hub/HubIconRow";
import { base44 } from "@/api/base44Client";
import { getCategory } from "@/lib/categories";
import CategoryArt from "@/components/category/CategoryArt";
import EventDirectionsLink from "@/components/event/EventDirectionsLink";
import { Image } from "@/components/ui/sk-image";
import { eventCover } from "@/lib/coverPhotos";
import { eventPhoto } from "@/lib/eventPhoto";
import { useToast } from "@/components/ui/use-toast";
import EventAttending from "@/components/event/EventAttending";
import VerifiedBadge from "@/components/VerifiedBadge";
import EventPhotos from "@/components/event/EventPhotos";
import EventPosts from "@/components/event/EventPosts";
import VideoGallery from "@/components/video/VideoGallery";
import KloutButton from "@/components/klout/KloutButton";
import InviteDialog from "@/components/invite/InviteDialog";
import PhotoEditor from "@/components/compose/PhotoEditor";
import TicketCta from "@/components/tickets/TicketCta";
import MyTicket from "@/components/tickets/MyTicket";
import HostTicketTools from "@/components/tickets/HostTicketTools";
import { myTicketFor } from "@/lib/ticketing";
import usePageSeo, { SITE_URL } from "@/lib/seo";

const FB = "#2b4edb";

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [click, setClick] = useState(null);
  const [me, setMe] = useState(null);
  const [myAttendance, setMyAttendance] = useState(null);
  const [attendingVersion, setAttendingVersion] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [host, setHost] = useState(null);
  const [myOrder, setMyOrder] = useState(null);
  const [ticketVersion, setTicketVersion] = useState(0);
  const [uploadingMain, setUploadingMain] = useState(false);
  const { toast } = useToast();

  // Each gathering gets its own search title and an Event entry, so a search
  // for the event or the category nearby can surface this page.
  const seoCat = getCategory(event?.category);
  usePageSeo({
    title: event ? `${event.title} — ${seoCat.label} event | Social Kingdom` : undefined,
    description: event
      ? `${event.title} on Social Kingdom: ${seoCat.label.toLowerCase()} happening ${
          event.address ? `at ${event.address}` : "near you"
        }. See who is going and get directions.`
      : undefined,
    keywords: event
      ? `${event.title}, ${seoCat.label.toLowerCase()} event, events near me, things to do near me, local events, event map`
      : undefined,
    path: `/event/${id || ""}`,
    jsonLd:
      event && event.start_time
        ? {
            "@context": "https://schema.org",
            "@type": "Event",
            name: event.title,
            startDate: event.start_time,
            description: event.description || `${event.title} — a local ${seoCat.label} event on Social Kingdom.`,
            url: `${SITE_URL}/event/${event.id}`,
            image: event.image_url ? [eventPhoto(event)] : undefined,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            isAccessibleForFree: true,
            location: {
              "@type": "Place",
              name: event.address || event.title,
              address: event.address || undefined,
              geo: {
                "@type": "GeoCoordinates",
                latitude: event.latitude,
                longitude: event.longitude,
              },
            },
            organizer: {
              "@type": "Organization",
              name: event.host_name || "Social Kingdom",
              url: SITE_URL,
            },
          }
        : undefined,
  });

  useEffect(() => {
    if (!id) return;
    base44.entities.Event.get(id).then(setEvent).catch(() => setEvent(null));
  }, [id]);

  useEffect(() => {
    if (event?.click_id) {
      base44.entities.Click.get(event.click_id).then(setClick).catch(() => setClick(null));
    } else {
      setClick(null);
    }
  }, [event]);

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
  }, []);

  useEffect(() => {
    if (!event?.created_by_id) {
      setHost(null);
      return;
    }
    base44.entities.User.get(event.created_by_id).then(setHost).catch(() => setHost(null));
  }, [event]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!me || !event) return;
      const a = await base44.entities.Attendance
        .filter({ event_id: event.id, user_id: me.id }, { limit: 1 })
        .catch(() => ({ items: [] }));
      if (active) setMyAttendance(a.items[0] || null);
    })();
    return () => { active = false; };
  }, [me, event, attendingVersion]);

  // A ticketed gathering only unlocks for a guest whose cover charge landed.
  useEffect(() => {
    let active = true;
    (async () => {
      if (!me || !event?.ticketed) {
        if (active) setMyOrder(null);
        return;
      }
      const order = await myTicketFor(event.id, me.id);
      if (!active) return;
      setMyOrder(order);
      // Coming back from the card checkout: the server checks the payment provider.
      if (order && order.status === "pending" && order.checkout_id) {
        const res = await base44.functions
          .invoke("confirmTicketPayment", { order_id: order.id })
          .catch(() => null);
        if (active && res?.data?.status === "paid") {
          setMyOrder({ ...order, status: "paid" });
          setAttendingVersion((v) => v + 1);
          toast({ title: "Ticket paid — you're in!" });
        }
      }
    })();
    return () => { active = false; };
  }, [me, event?.id, event?.ticketed, ticketVersion]);

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading…
      </div>
    );
  }

  const cat = getCategory(event.category);
  const isPersonal = event.visibility === "personal";
  const isCreator = event.created_by_id === me?.id;
  // A sample gathering exists only so the map shows local activity. A starter
  // gathering is the real set created for someone's own area, and a sourced
  // event is a live listing people can actually turn up to.
  const isSample = !!event.is_seeded && !event.source && !event.is_starter;
  // Real and starter events approve attendance instantly. Sample gatherings
  // never do, so nobody plans a night around something that isn't happening.
  const autoApprove = isSample ? false : !!(event.is_starter || event.source || event.auto_approve);
  const attending = myAttendance?.status === "confirmed";
  const myAttendanceId = myAttendance?.id;
  const seededHost = event.is_seeded && event.host_name
    ? { full_name: event.host_name, avatar_url: event.host_avatar, location: event.address }
    : null;
  const showHost = seededHost || host;

  async function removeAttendance() {
    if (!myAttendanceId) return;
    const previous = myAttendance;
    // Optimistic: the button flips instantly, the server catches up.
    setMyAttendance(null);
    try {
      await base44.entities.Attendance.delete(myAttendanceId);
      setAttendingVersion((v) => v + 1);
      toast({ title: previous?.status === "interested" ? "Request cancelled" : "You're no longer attending" });
    } catch (e) {
      setMyAttendance(previous);
      toast({ title: "Could not remove", description: String(e.message || e) });
    }
  }

  async function requestAttendance() {
    if (!me) return;
    const auto = autoApprove;
    // Optimistic: show the confirmed/requested state before the round-trip.
    setMyAttendance({ id: null, status: auto ? "confirmed" : "interested", user_id: me.id });
    try {
      const rec = await base44.entities.Attendance.create({
        event_id: event.id,
        user_id: me.id,
        user_name: me.full_name,
        user_avatar: me.avatar_url,
        user_city: me.location,
        status: auto ? "confirmed" : "interested",
      });
      setMyAttendance(rec);
      setAttendingVersion((v) => v + 1);
      if (!auto && !isSample && event.created_by_id && event.created_by_id !== me.id) {
        await base44.entities.Notification.create({
          user_id: event.created_by_id,
          type: "event_invite",
          title: "New attendance request",
          body: `${me.full_name || "Someone"} requested to attend "${event.title}"`,
          target_type: "event",
          target_id: event.id,
          actor_id: me.id,
          actor_name: me.full_name,
          actor_avatar: me.avatar_url,
        }).catch(() => {});
      }
      toast({
        title: auto
          ? "You're attending!"
          : isSample
            ? "Request sent — sample gathering, so it won't be approved"
            : "Attendance requested — waiting for host approval",
      });
    } catch (e) {
      setMyAttendance(null);
      toast({ title: "Could not request", description: String(e.message || e) });
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-28">
      <div className="bg-white">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)} aria-label="Back">
            <ArrowLeft size={20} className="text-black" />
          </button>
          <h1 className="font-bold text-gray-900 truncate">Event</h1>
        </div>
        <div className="pb-1" style={{ containerType: "inline-size" }}>
          <HubIconRow me={me} />
        </div>

        <div
          className="h-40 relative flex items-center justify-center text-7xl overflow-hidden"
          data-tour="event-hero"
          style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}cc)` }}
        >
          {event.image_url ? (
            <Image src={eventPhoto(event)} fallback={eventCover(event)} fittingType="fill" className="absolute inset-0 w-full h-full" />
          ) : (
            <CategoryArt category={event.category} className="h-24 w-24" />
          )}
          {isCreator && !event.image_url && (
            <button
              onClick={() => setUploadingMain(true)}
              className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow"
              aria-label="Upload event photo"
            >
              <Camera size={18} color={FB} />
            </button>
          )}
        </div>
        {uploadingMain && (
          <PhotoEditor
            label="Event Photo"
            aspect="16 / 9"
            onUploaded={async (url) => {
              setUploadingMain(false);
              try {
                const updated = await base44.entities.Event.update(event.id, { image_url: url });
                setEvent(updated);
                toast({ title: "Event photo updated" });
              } catch (e) {
                toast({ title: "Could not save", description: String(e.message || e) });
              }
            }}
            onClose={() => setUploadingMain(false)}
          />
        )}

        <div className="p-4">
          {showHost && (
            <div className="flex items-end gap-3 mb-4" data-tour="event-host">
              {host && !seededHost ? (
                <Link
                  to={`/profile/${host.id}`}
                  state={{ name: host.full_name, avatar: host.avatar_url, city: host.location }}
                  className="relative shrink-0 pr-7"
                  aria-label={`Host ${host.full_name}`}
                >
                  <div
                    className="w-16 h-16 rounded-full overflow-hidden border-2 bg-blue-100 flex items-center justify-center text-xl font-bold"
                    style={{ borderColor: FB, color: FB }}
                  >
                    {host.avatar_url ? (
                      <Image src={host.avatar_url} fittingType="fill" className="w-full h-full" />
                    ) : (
                      (host.full_name || "?").charAt(0).toUpperCase()
                    )}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-card shadow flex items-center justify-center text-base border"
                    style={{ borderColor: cat.color }}
                    aria-hidden="true"
                  >
                    <CategoryArt category={event.category} className="h-6 w-6" />
                  </span>
                </Link>
              ) : (
                <div className="relative shrink-0 pr-7">
                  <div
                    className="w-16 h-16 rounded-full overflow-hidden border-2 bg-blue-100 flex items-center justify-center text-xl font-bold"
                    style={{ borderColor: FB, color: FB }}
                  >
                    {showHost.avatar_url ? (
                      <Image src={showHost.avatar_url} fittingType="fill" className="w-full h-full" />
                    ) : (
                      (showHost.full_name || "?").charAt(0).toUpperCase()
                    )}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-card shadow flex items-center justify-center text-base border"
                    style={{ borderColor: cat.color }}
                    aria-hidden="true"
                  >
                    <CategoryArt category={event.category} className="h-6 w-6" />
                  </span>
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wide rounded px-1.5 py-0.5 text-white"
                    style={{ background: FB }}
                  >
                    Host
                  </span>
                  <span className="font-bold text-gray-900 truncate">{showHost.full_name}</span>
                  <VerifiedBadge user={showHost} name={showHost.full_name} compact />
                </div>
                {showHost.location && <p className="text-sm text-gray-500 truncate">{showHost.location}</p>}
                {seededHost && event.host_persona_id && (
                  <Link
                    to={`/messages?chat=${event.host_persona_id}`}
                    className="mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white"
                    style={{ background: FB }}
                  >
                    <MessageCircle size={12} /> Message host
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: cat.color }}>
              {cat.label}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
              style={{ background: isPersonal ? "#64748b" : FB }}
            >
              {isPersonal ? <><Lock size={10} /> Private</> : <><Globe size={10} /> Public</>}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900">{event.title}</h2>
          {event.address && (
            <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
              <MapPin size={14} /> {event.address}
            </div>
          )}

          <div className="mt-2">
            <KloutButton target_type="event" target_id={event.id} page={{ page_type: "event", page_id: event.id }} />
          </div>

          {click && (
            <Link
              to={`/clicks/${click.id}`}
              className="inline-flex items-center gap-2 mt-2 text-sm font-semibold"
              style={{ color: FB }}
            >
              <span
                className="w-6 h-6 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center text-xs font-bold"
                style={{ color: FB }}
              >
                {click.avatar_url ? (
                  <Image src={click.avatar_url} fittingType="fill" className="w-full h-full" />
                ) : (
                  (click.name || "?").charAt(0)
                )}
              </span>
              Hosted by {click.name}
            </Link>
          )}

          {event.description && (
            <p className="text-sm text-gray-600 mt-3" data-tour="event-description">{event.description}</p>
          )}

          {(event.price_info || event.source_url) && (
            <div className="mt-3 rounded-xl border border-gray-200 p-3">
              {event.price_info && (
                <p className="text-sm text-gray-800">
                  <span className="font-bold">Admission:</span> {event.price_info}
                </p>
              )}
              {event.source_url && (
                <a
                  href={event.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white"
                  style={{ background: FB }}
                >
                  <Ticket size={14} /> Tickets & details
                </a>
              )}
            </div>
          )}

          <EventDirectionsLink event={event} className="mt-4 py-3" />

          {event.ticketed && !isCreator ? (
            <TicketCta
              event={event}
              me={me}
              order={myOrder}
              onChanged={() => setTicketVersion((v) => v + 1)}
            />
          ) : isCreator ? (
            <button
              onClick={() => setInviteOpen(true)}
              data-tour="event-invite"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border"
              style={{ borderColor: FB, color: FB }}
            >
              <UserPlus size={16} /> Invite People
            </button>
          ) : attending ? (
            <button
              onClick={() => setInviteOpen(true)}
              data-tour="event-invite"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border"
              style={{ borderColor: FB, color: FB }}
            >
              <UserPlus size={16} /> Invite
            </button>
          ) : myAttendance?.status === "interested" ? (
            <div
              className="mt-3 w-full rounded-xl py-3 text-sm font-semibold border flex items-center justify-center gap-2"
              style={{ borderColor: "#f59e0b", color: "#b45309", background: "#fffbeb" }}
            >
              <Clock size={16} />
              {isSample ? "Request sent — sample gathering, not approved" : "Attendance requested — awaiting host approval"}
            </div>
          ) : (
            <button
              onClick={requestAttendance}
              data-tour="event-rsvp"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-md"
              style={{ background: FB }}
            >
              <UserCheck size={20} /> Request Attendance
            </button>
          )}

          {myAttendance && !isCreator && !event.ticketed && (
            <button
              onClick={removeAttendance}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border"
              style={{ borderColor: "#e11d48", color: "#e11d28" }}
            >
              {myAttendance.status === "interested" ? "Cancel request" : "Remove attendance"}
            </button>
          )}

          {isCreator && (
            <button
              onClick={async () => {
                if (!window.confirm("Delete this event permanently? This cannot be undone.")) return;
                try {
                  await base44.entities.Event.delete(event.id);
                  toast({ title: "Event deleted" });
                  navigate("/browse");
                } catch (e) {
                  toast({ title: "Could not delete", description: String(e.message || e) });
                }
              }}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border"
              style={{ borderColor: "#e11d48", color: "#e11d28" }}
            >
              <Trash2 size={16} /> Delete event
            </button>
          )}
        </div>
      </div>

      <div className="p-3 space-y-3 max-w-2xl mx-auto">
        {isSample && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-900">Sample gathering</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              This listing is here so the map shows what's happening nearby. Attendance requests are
              recorded but never approved, so please don't plan on showing up.
            </p>
          </div>
        )}
        {event.ticketed && !isCreator && (
          <div data-tour="event-ticket">
            <MyTicket event={event} order={myOrder} />
          </div>
        )}
        {event.ticketed && isCreator && (
          <HostTicketTools
            event={event}
            me={me}
            onChanged={() => setTicketVersion((v) => v + 1)}
          />
        )}
        <div data-tour="event-attending">
          <EventAttending eventId={event.id} hostId={event.created_by_id} refreshKey={attendingVersion} />
        </div>
        {isCreator && !event.auto_approve && !isSample && !event.ticketed && (
          <EventPendingRequests eventId={event.id} hostId={event.created_by_id} refreshKey={attendingVersion} onChanged={() => setAttendingVersion((v) => v + 1)} />
        )}
        <div data-tour="event-photos">
          <EventPhotos eventId={event.id} />
        </div>
        <VideoGallery title="Event Videos" scope={{ event_id: event.id }} />
        <div data-tour="event-posts">
          <EventPosts eventId={event.id} />
        </div>
      </div>

      {inviteOpen && <InviteDialog event={event} onClose={() => setInviteOpen(false)} />}
    </div>
  );
}