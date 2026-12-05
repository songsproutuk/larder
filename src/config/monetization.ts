/**
 * Monetisation slots for Larder.
 *
 * The app is free to run: there is no backend, no analytics script, and no
 * request leaves the browser unless you set `proWaitlist.endpoint` and a
 * visitor chooses to join the list.
 *
 * Leave a URL as an empty string and that control stays hidden. A fresh
 * install should look finished, not like a template waiting for ads.
 *
 * How to switch each slot on
 * --------------------------
 * Tip jar
 *   Set `tipJar.url` to your Ko-fi, Buy Me a Coffee, or other https link.
 *   `tipJar.provider` only changes the button wording.
 *
 * Kitchen essentials
 *   The three cards are editorial recommendations and always show when
 *   `essentials.enabled` is true. They are not adverts until you add an
 *   `affiliateUrl`. Use a full https link, including your own affiliate tag
 *   if you have one. Empty links render the card with no button.
 *
 * Save & sync waitlist
 *   The form stores the email in localStorage either way, so the teaser
 *   works on a static host with no server. To actually collect addresses,
 *   set `proWaitlist.endpoint` to an https URL that accepts
 *   `POST { "email": "person@example.com" }` as JSON. A Formspree, Basin,
 *   or Cloudflare Worker endpoint is enough. If the request fails, the
 *   address is still kept on the device and the visitor is told.
 *
 * Supermarket links
 *   The chains and their search URL patterns live in `src/config/stores.ts`.
 *   `supermarkets.tracking` is appended to every shop link. `trackingByStore`
 *   adds a further query string for one chain, keyed by that file's `id`
 *   (`tesco`, `sainsburys`, `marks`, `waitrose`, `aldi`, `lidl`, `asda`,
 *   `morrisons`, `coop`, `iceland`, `ocado`).
 *   Do not include a leading ? or &. Example: "utm_source=larder&awc=123".
 *   Leave both empty and the links stay plain.
 */

export type TipProvider = "kofi" | "buymeacoffee" | "custom";

export type EssentialCard = {
  id: string;
  title: string;
  detail: string;
  priceNote: string;
  /** Full https URL. Empty hides the button and keeps the card as advice. */
  affiliateUrl: string;
  linkLabel: string;
};

export const monetization = {
  tipJar: {
    enabled: true,
    provider: "kofi" as TipProvider,
    /** Your Ko-fi / Buy Me a Coffee / personal tip link. */
    url: "",
    label: "Support the cook",
    blurb:
      "If Larder saves you a few quid this week, you can buy the person who hosts it a tea.",
  },
  essentials: {
    enabled: true,
    heading: "Worth owning once",
    intro:
      "Three cheap tools that make almost every recipe here easier. Nothing is sponsored until a link is added in the config.",
    items: [
      {
        id: "pan",
        title: "A heavy 24cm frying pan",
        detail:
          "One pan covers shakshuka, curries, sausages and fried rice. Non-stick is fine. A lid matters more than the brand.",
        priceNote: "About £12–£18",
        affiliateUrl: "",
        linkLabel: "See a pan",
      },
      {
        id: "grater",
        title: "A box grater",
        detail:
          "Cheddar on jackets, pasta bakes and omelettes wants to be grated, not sliced into clumsy slabs. A basic box grater is enough.",
        priceNote: "About £3–£6",
        affiliateUrl: "",
        linkLabel: "See a grater",
      },
      {
        id: "boxes",
        title: "Two clip-lid boxes",
        detail:
          "Chilli, dhal and lentil soup are only cheap if you actually eat the leftovers. A pair of boxes keeps a batch for three days.",
        priceNote: "About £4–£8 for two",
        affiliateUrl: "",
        linkLabel: "See food boxes",
      },
    ] satisfies EssentialCard[],
  },
  proWaitlist: {
    enabled: true,
    eyebrow: "On this phone for now",
    title: "Save & sync plans",
    body: "Your cupboard and your week stay in this browser, which is why Larder costs nothing to run. Leave an email if you want a note when plans can follow you from phone to laptop.",
    button: "Join the waitlist",
    success:
      "You’re on the list on this device. Nothing is sent on until the person hosting Larder connects a form.",
    /**
     * Optional https endpoint. POST JSON `{ email: string }`.
     * Leave empty to keep the address in localStorage only.
     */
    endpoint: "",
    privacyNote: "No account. No newsletter unless the host wires one up.",
  },
  supermarkets: {
    /** Appended to every supermarket link. No leading ? or &. */
    tracking: "",
    /**
     * Extra query string for one chain. Keys match `id` in src/config/stores.ts.
     * Empty strings are ignored.
     */
    trackingByStore: {
      tesco: "",
      sainsburys: "",
      marks: "",
      waitrose: "",
      aldi: "",
      lidl: "",
      asda: "",
      morrisons: "",
      coop: "",
      iceland: "",
      ocado: "",
    } as Record<string, string>,
  },
};
