// Runtime config for the FieldOps UI. This static file is shipped to S3 and
// loaded before the app bundle, so you can point the UI at the backend AFTER
// deployment by editing this value in S3 (then invalidate CloudFront) — no
// rebuild required.
//
// Replace the placeholder with the deployed API base URL, e.g.:
//   window.__ENV__ = { API_URL: "https://api.example.com" };
// window.__ENV__ = { API_URL: "http://localhost:3001" };
//
// GOOGLE_MAPS_API_KEY — a *browser* key. It is served to every visitor and is
// public by design; it is not a secret. Protect it in Google Cloud Console
// instead:
//   1. Application restrictions -> HTTP referrers, listing only your origins
//      (e.g. https://fieldops.shop/*, http://localhost:3000/*).
//   2. API restrictions -> Maps JavaScript API (+ Geocoding API only if the
//      address-geocoding fallback is used).
//   3. Set a billing budget alert — Maps bills per map load.
// Leave it empty to disable maps; the UI degrades to an address list.
window.__ENV__ = {
  API_URL: 'https://api.fieldops360.site',
  GOOGLE_MAPS_API_KEY: 'AIzaSyDodiWvGCUJwu6gEZIgbURgPt_hoqUIdVA',
};
