import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useGamerIdentity() {
  return useQuery({
    queryKey: ["gamer-identity"],
    queryFn: async () => {
      const me = await base44.auth.me().catch(error => error.status === 401 ? null : Promise.reject(error));
      if (!me) return { me: null, profile: null };
      const page = await base44.entities.GamerProfile.filter({ user_id: me.id }, { limit: 1 });
      return { me, profile: page.items[0] || null };
    },
    staleTime: 60000,
  });
}