import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Start the Manus OAuth login. Call this from an event handler or effect at the
// moment you want to navigate, e.g. `onClick={() => startLogin()}`.
//
// It has SIDE EFFECTS — it mints a one-time nonce, writes the __Host- state
// cookie, and navigates immediately — so the cookie nonce always matches the
// `state` it sends. Do NOT call it during render (no `href={startLogin()}` /
// `loginUrl={...}`): each call overwrites the cookie, so a stray render-phase
// call would desync it from an in-flight login and the callback would reject it
// with "invalid oauth state". It returns void by design, so there is no URL to
// stash across renders.
export const startLogin = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  
  // Validate OAuth parameters
  if (!oauthPortalUrl) {
    console.error(
      "[OAuth] VITE_OAUTH_PORTAL_URL environment variable is not set. " +
      "This should be configured in your Manus project settings."
    );
    alert("OAuth configuration error: VITE_OAUTH_PORTAL_URL not found. Please contact support.");
    return;
  }

  if (!appId) {
    console.error(
      "[OAuth] VITE_APP_ID environment variable is not set. " +
      "This should be configured in your Manus project settings."
    );
    alert("OAuth configuration error: VITE_APP_ID not found. Please contact support.");
    return;
  }

  try {
    const redirectUri = `${window.location.origin}/api/oauth/callback`;

    const nonce = crypto.randomUUID();
    document.cookie = `${OAUTH_STATE_COOKIE}=${nonce}; Path=/; Max-Age=600; SameSite=None; Secure`;
    const state = encodeOAuthState({ redirectUri, nonce });

    const url = new URL(`${oauthPortalUrl}/app-auth`);
    url.searchParams.set("appId", appId);
    url.searchParams.set("redirectUri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("type", "signIn");

    console.log("[OAuth] Redirecting to:", url.toString());
    window.location.href = url.toString();
  } catch (error) {
    console.error("[OAuth] Login failed:", error);
    alert("OAuth login failed. Please try again.");
  }
};
