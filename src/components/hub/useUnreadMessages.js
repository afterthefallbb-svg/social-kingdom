import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/* The unread bubble on the Messages orb: only messages other people sent that
   this person has not opened yet. */
export default function useUnreadMessages(me) {
  const { data = 0 } = useQuery({
    queryKey: ["orb-unread-messages", me?.id],
    enabled: !!me?.id,
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    queryFn: () =>
      base44.entities.Message.count({
        member_ids: me.id,
        sender_id: { $ne: me.id },
        read: false,
      }).catch(() => 0),
  });
  return data;
}