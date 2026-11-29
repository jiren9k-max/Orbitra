/* =========================================================
   ORBITRA — Site config
   ---------------------------------------------------------
   EMAIL SETUP (one time, ~1 minute):
   1. Go to https://web3forms.com and enter the email address
      where you want to RECEIVE form submissions.
   2. They email you an "Access Key" (looks like a long code).
   3. Paste it below as web3formsKey and save.
   That's it — the Quick brief form and the newsletter field
   will send submissions to that inbox.

   The access key is meant to be public (it can only send to
   your own inbox), so it is safe to keep in this file.
   ========================================================= */
window.ORBITRA_CONFIG = {
  web3formsKey: "", // <-- paste your Web3Forms access key here

  // Shown to visitors as a fallback if sending fails or no key is set yet.
  contactEmail: "hello@orbitra.studio",

  // Custom animated mouse cursor (ring + "View"/"Read" bubble). false = normal mouse.
  customCursor: false,

  // Social profiles: paste full URLs. Empty ones are hidden on the site.
  // e.g. instagram: "https://www.instagram.com/yourname"
  social: {
    instagram: "",
    linkedin: "",
    facebook: "",
    behance: "",
  },
};
