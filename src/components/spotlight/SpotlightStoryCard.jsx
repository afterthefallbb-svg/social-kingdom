import React from "react";
import { Eye, Heart, MessageCircle } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { formatCount } from "@/lib/spotlight";
import { spotlightPhoto } from "@/lib/spotlightPhotos";

/* The one big card a category shows in the Spotlight library: the story the
   ring is currently sitting on. */
export default function SpotlightStoryCard({ story, category }) {
  if (!story) return null;
  return (
    <article className="spotlight-story">
      <span className="spotlight-story-picture">
        <Image
          src={story.image_url || spotlightPhoto(story.id, category.id)}
          fallback={spotlightPhoto(story.id, category.id)}
          alt=""
          className="h-full w-full"
        />
      </span>
      <div className="spotlight-story-body">
        <span className="spotlight-story-cat">
          {category.name}{category.sub ? ` (${category.sub})` : ""}
        </span>
        <h3 className="spotlight-story-headline">{story.headline}</h3>
        {story.summary && <p className="spotlight-story-summary">{story.summary}</p>}
        <div className="spotlight-story-stats">
          <span><Heart />{formatCount(story.likes)} likes</span>
          <span><MessageCircle />{formatCount(story.comments)} talking</span>
          {story.impressions ? <span><Eye />{formatCount(story.impressions)}</span> : null}
        </div>
        {story.source_name && <span className="spotlight-story-source">via {story.source_name}</span>}
      </div>
    </article>
  );
}