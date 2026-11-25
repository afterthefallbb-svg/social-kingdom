import { signInWithProvider } from "@/lib/authMfaFlow";

const PROVIDERS = new Set(["google", "apple", "facebook", "microsoft"]);

// Options are loaded BEFORE the click. Do not await a fetch before the SDK's
// window.open: browsers require that call to remain part of the user's tap.
export default function startSocialSignIn(provider, returnTo, info) {
  if (!PROVIDERS.has(provider)) throw new Error("Choose a supported sign-in method.");
  if (!info) throw new Error("Sign-in methods are still loading. Please try again.");
  const config = info.auth_config || {};
  if (config[`enable_${provider}_login`] === false) {
    throw new Error("This sign-in method is not enabled. Please choose another.");
  }
  // The SDK uses a named popup inside the editor/embedded preview. Reserve it
  // DURING the tap, before the platform helper awaits its settings request.
  // The SDK then navigates this same window and owns the secure auth callback.
  let popup;
  if (window.self !== window.top && config.mfa_policy !== "required") {
    popup = window.open("about:blank", "base44_auth", "width=500,height=600,resizable=yes,scrollbars=yes");
    if (!popup) throw new Error("The sign-in window was blocked. Allow pop-ups for this app and tap the button again.");
  }
  return signInWithProvider(provider, returnTo).catch((error) => {
    if (popup && !popup.closed) popup.close();
    throw error;
  });
}