import React from "react";
import useGamerFeed from "@/components/levelup/useGamerFeed";
import GamerPostComposer from "@/components/levelup/GamerPostComposer";
import GamerPostCard from "@/components/levelup/GamerPostCard";

export default function GamerFeed({ scope = {}, game, team, showComposer = true }) {
  const feed = useGamerFeed(scope);
  if (feed.error) throw feed.error;
  if (feed.identity.error) throw feed.identity.error;
  return <div className="space-y-4">
    {showComposer && !feed.identity.isLoading && <GamerPostComposer identity={feed.identity.data} scope={scope} game={game} team={team} onPosted={feed.refresh} />}
    {feed.isLoading && <p role="status" className="py-6 text-sm text-muted-foreground">Loading the community feed…</p>}
    {feed.data?.pages.map((page, index) => <React.Fragment key={index}>{page.items.map(post => <GamerPostCard key={post.id} post={post} identity={feed.identity.data} mine={page.mine[post.id]} total={page.reactions[post.id]} commentCount={page.comments[post.id]} onReact={feed.react} onChanged={feed.refresh} />)}</React.Fragment>)}
    {!feed.isLoading && !feed.data?.pages[0]?.items.length && <p className="lu-panel text-sm text-muted-foreground">No posts here yet. Start the conversation.</p>}
    {feed.hasNextPage && <button className="lu-button w-full" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>{feed.isFetchingNextPage ? "Loading…" : "Load more posts"}</button>}
  </div>;
}