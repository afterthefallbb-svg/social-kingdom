// Shared by Login and Register: land on the next screen with the session token
// in the URL.
//
// Why the token travels in the URL: an installed app's web view can start every
// page load with empty storage (no cookies, no localStorage kept between loads).
// The SDK reads ?access_token= on load, saves it when it can, and strips it from
// the address bar — so the signed-in session survives the reload either way.
// The platform's own social sign-in returns the same way.
export function redirectAfterSignIn(path, accessToken) {
  const target = path || "/";
  if (!accessToken) {
    window.location.href = target;
    return;
  }
  const url = new URL(target, window.location.origin);
  url.searchParams.set("access_token", accessToken);
  window.location.href = url.pathname + url.search + url.hash;
}