import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { addFriendToMyPersonalEvents } from "@/lib/eventVisibility";
import { getUser } from "@/lib/users";

export function useNotifications() {
  const { toast } = useToast();
  const [me, setMe] = useState(null);
  const [friends, setFriends] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [events, setEvents] = useState([]);
  const [cliqs, setCliqs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active || !u) return;
      setMe(u);
      try {
        const fr = await base44.entities.Friendship.filter(
          { friend_id: u.id, status: "pending" },
          { sort: "-created_date", limit: 100 }
        );
        const rel = await base44.entities.Relationship.filter(
          { partner_id: u.id, status: "pending" },
          { sort: "-created_date", limit: 100 }
        ).catch(() => ({ items: [] }));
        const ev = await base44.entities.Invite.filter(
          { invitee_id: u.id, target_type: "event", status: "pending" },
          { sort: "-created_date", limit: 100 }
        ).catch(() => ({ items: [] }));
        const cq = await base44.entities.Invite.filter(
          { invitee_id: u.id, target_type: "click", status: "pending" },
          { sort: "-created_date", limit: 100 }
        ).catch(() => ({ items: [] }));
        const pn = await base44.entities.Notification
          .filter({ user_id: u.id, read: false }, { sort: "-created_date", limit: 50 })
          .catch(() => ({ items: [] }));
        if (active) {
          setFriends(fr.items);
          setRelationships(rel.items || []);
          setEvents(ev.items);
          setCliqs(cq.items);
          setPosts(pn.items.filter((n) => n.type === "event_post" || n.type === "click_post"));
        }
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const acceptFriend = async (r) => {
    setActing(r.id);
    try {
      await base44.entities.Friendship.update(r.id, { status: "accepted" });
      // The request row belongs to the sender — add the mirror row so the
      // friendship shows on both profiles.
      const mine = await base44.entities.Friendship.filter(
        { user_id: me.id, friend_id: r.user_id },
        { limit: 5 }
      ).catch(() => ({ items: [] }));
      if (!mine.items?.length) {
        const requester = await getUser(r.user_id).catch(() => null);
        await base44.entities.Friendship.create({
          user_id: me.id,
          friend_id: r.user_id,
          friend_name: requester?.full_name || r.friend_name || "",
          friend_avatar: requester?.avatar_url || r.friend_avatar || "",
          friend_city: requester?.location || "",
          status: "accepted",
        }).catch(() => {});
      }
      addFriendToMyPersonalEvents(me.id, r.user_id);
      setFriends((x) => x.filter((i) => i.id !== r.id));
      toast({ title: "Friend request accepted" });
    } catch {
      toast({ title: "Could not accept", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const denyFriend = async (r) => {
    setActing(r.id);
    try {
      await base44.entities.Friendship.delete(r.id);
      setFriends((x) => x.filter((i) => i.id !== r.id));
      toast({ title: "Request removed" });
    } catch {
      toast({ title: "Could not remove", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const acceptRelationship = async (r) => {
    setActing(r.id);
    try {
      await base44.entities.Relationship.update(r.id, { status: "accepted" });
      setRelationships((x) => x.filter((i) => i.id !== r.id));
      toast({ title: `You're now ${r.relationship_type.toLowerCase()} with ${r.requester_name || "them"}` });
    } catch {
      toast({ title: "Could not accept", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const declineRelationship = async (r) => {
    setActing(r.id);
    try {
      await base44.entities.Relationship.update(r.id, { status: "declined" });
      setRelationships((x) => x.filter((i) => i.id !== r.id));
      toast({ title: "Request declined" });
    } catch {
      toast({ title: "Could not decline", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const attendEvent = async (inv) => {
    setActing(inv.id);
    try {
      await base44.entities.Attendance.create({
        event_id: inv.target_id,
        user_id: me.id,
        user_name: me.full_name || "",
        user_avatar: me.avatar_url || "",
        user_city: me.location || "",
        status: "confirmed"
      }).catch(() => {});
      await base44.entities.Invite.update(inv.id, { status: "accepted" });
      setEvents((x) => x.filter((i) => i.id !== inv.id));
      toast({ title: "You're attending!" });
    } catch {
      toast({ title: "Could not accept", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const rejectEvent = async (inv) => {
    setActing(inv.id);
    try {
      await base44.entities.Invite.update(inv.id, { status: "rejected" });
      setEvents((x) => x.filter((i) => i.id !== inv.id));
      toast({ title: "Invite declined" });
    } catch {
      toast({ title: "Could not decline", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const joinCliq = async (inv) => {
    setActing(inv.id);
    try {
      await base44.entities.ClickMembership.create({
        click_id: inv.target_id,
        user_id: me.id,
        user_name: me.full_name || "",
        user_avatar: me.avatar_url || "",
        user_city: me.location || ""
      }).catch(() => {});
      await base44.entities.Invite.update(inv.id, { status: "joined" });
      setCliqs((x) => x.filter((i) => i.id !== inv.id));
      toast({ title: "You joined the CliQ!" });
    } catch {
      toast({ title: "Could not join", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };
  const rejectCliq = async (inv) => {
    setActing(inv.id);
    try {
      await base44.entities.Invite.update(inv.id, { status: "rejected" });
      setCliqs((x) => x.filter((i) => i.id !== inv.id));
      toast({ title: "Invite declined" });
    } catch {
      toast({ title: "Could not decline", variant: "destructive" });
    } finally {
      setActing(null);
    }
  };

  const markPostRead = async (n) => {
    try {
      await base44.entities.Notification.update(n.id, { read: true });
      setPosts((x) => x.filter((i) => i.id !== n.id));
    } catch {
      /* ignore */
    }
  };

  return {
    me,
    loading,
    acting,
    friends,
    relationships,
    events,
    cliqs,
    posts,
    acceptFriend,
    denyFriend,
    acceptRelationship,
    declineRelationship,
    attendEvent,
    rejectEvent,
    joinCliq,
    rejectCliq,
    markPostRead
  };
}