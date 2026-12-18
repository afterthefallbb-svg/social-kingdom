// TikTok clips lead every Stream list: their player fills the whole screen, so
// they are the first thing people meet in each category.
export function tiktokFirst(videos = []) {
  const tiktok = [];
  const rest = [];
  for (const video of videos) {
    (video?.provider === "tiktok" ? tiktok : rest).push(video);
  }
  return [...tiktok, ...rest];
}