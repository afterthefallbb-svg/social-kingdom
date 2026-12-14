import { base44 } from "@/api/base44Client";

// The member SK posts as when it answers a comment.
export const SK_USER_ID = "sk-smart-response";

/* Ask SK for a public, informed answer under one of your own comments. SK
   searches the web, then posts the answer as a reply in the same thread. */
export async function askSK(commentId) {
  const response = await base44.functions.invoke("askSK", { comment_id: commentId });
  return response.data?.comment || null;
}