/* Bookmarked Spotlight stories and the stories a person has liked. Kept on the
   device: the shared story record is read-only for everyone, so a bookmark is
   the person's own list, and it survives a reload without touching the story. */
const SAVED = "sk:spotlight_saved";
const LIKES = "sk:spotlight_likes";
const COMMENT_LIKES = "sk:spotlight_comment_likes";

export const SAVED_CHANGED = "sk:spotlight_saved_changed";

function read(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list) ? list.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(SAVED_CHANGED));
}

export const readSavedStories = () => read(SAVED);
export const isStorySaved = (id) => read(SAVED).some((s) => s.id === id);

/** Bookmark or un-bookmark one story; returns true when it is now saved. */
export function toggleSavedStory(story) {
  const list = read(SAVED);
  const exists = list.some((s) => s.id === story.id);
  write(SAVED, exists ? list.filter((s) => s.id !== story.id) : [story, ...list]);
  return !exists;
}

export const isStoryLiked = (id) => read(LIKES).includes(id);

/** Like or unlike one story; returns true when it is now liked. */
export function toggleLikedStory(id) {
  const list = read(LIKES);
  const liked = !list.includes(id);
  write(LIKES, liked ? [id, ...list] : list.filter((x) => x !== id));
  return liked;
}

export const readLikedComments = () => read(COMMENT_LIKES);

/** Like or unlike one comment; returns true when it is now liked. */
export function toggleLikedComment(id) {
  const list = read(COMMENT_LIKES);
  const liked = !list.includes(id);
  write(COMMENT_LIKES, liked ? [id, ...list] : list.filter((x) => x !== id));
  return liked;
}