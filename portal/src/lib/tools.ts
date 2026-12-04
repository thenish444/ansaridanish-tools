import type { ToolSlug } from './catalog';

export type Tool = {
  slug: ToolSlug;
  name: string;
  tagline: string;
  summary: string;
  /** Keys that make the tool usable. "any" = at least one of them. */
  needs: { any: string[]; label: string }[];
  optional: string;
  minutes: string;
  steps: { title: string; body: string }[];
  tips: string[];
  problems: { q: string; a: string }[];
  hostedNotes: string[];
  repo: string;
};

export const TOOLS: Tool[] = [
  {
    slug: 'studio',
    name: 'AI Ad Creative Studio',
    tagline: 'Product photos and a brief in; static and video ads out.',
    summary: 'Write ad storylines with AI (or your own), then generate static ads or multi-scene video ads with Seedance, Gemini Omni, Kling, Nano Banana, GPT Image or Seedream.',
    needs: [
      { any: ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'], label: 'An AI model key for storylines (Gemini, OpenAI or Claude)' },
      { any: ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ARK_API_KEY'], label: 'An image model key (Gemini, OpenAI or BytePlus)' },
      { any: ['ARK_API_KEY', 'GEMINI_API_KEY', 'FAL_KEY'], label: 'A video model key for video ads (BytePlus Seedance, Gemini or fal.ai)' },
    ],
    optional: 'Fastest start: one Gemini key covers storylines, images and Gemini Omni video. Add BytePlus for Seedance.',
    minutes: '10 minutes to a first static ad; a short video takes 3–10 minutes to render.',
    steps: [
      { title: 'Create a project', body: 'Under "New project", type the product name and click Create.' },
      { title: 'Fill in the Brief', body: 'Upload 3–6 clean product photos (front, side, packaging, in use) or paste a product page link to import them. Add what the product is (only true facts), the audience, the offer and the call to action. Pick the format: 9:16 for Reels and Stories, 4:5 or 1:1 for feed.' },
      { title: 'Optional: add a reference ad', body: 'Upload up to 3 ads you like. AI notes their hook, pacing and camera style, and your storyline follows the structure without copying it.' },
      { title: 'Write the story', body: 'In Story, click "Write with AI" for 3 concepts on different angles, or "Write my own". Edit any scene: what we see, the camera move, on-screen text and voiceover. Click "Save and create ads".' },
      { title: 'Create', body: 'Choose a concept, then Video ad or Static ads, then the models. Start with Seedance 2.0 Fast or 720p to keep drafts cheap. Click Generate.' },
      { title: 'Review in Library', body: 'Videos render scene by scene and appear in Library. Open "Scenes" to regenerate one scene; the final MP4 is rebuilt automatically. Download what you like.' },
    ],
    tips: [
      'Keep "first frames" on: the product looks far more accurate than with text prompts alone.',
      'Put only true facts in "What it is". The storyline never invents claims, but it can only use what you give it.',
      'Video models often misspell words on screen. Keep on-screen text short, or add it later in CapCut or Premiere.',
      'Try the same concept on two video models and keep the better one.',
    ],
    problems: [
      { q: 'A model shows as "Add key"', a: 'That model\'s key is missing. Open Keys, add it, click Test, then reload the studio.' },
      { q: 'Seedance fails with "model not activated" or "insufficient balance"', a: 'In BytePlus ModelArk, activate Seedance 2.0 and buy a resource pack or turn on pay-as-you-go.' },
      { q: 'Gemini image or video fails with a billing or quota error', a: 'Image and video models need billing enabled on the Google Cloud project behind your key.' },
      { q: 'A video is stuck or failed', a: 'Open Scenes and click Regenerate on the failed scene. Provider queues can take a few minutes when busy.' },
      { q: '"Storage full"', a: 'Delete old projects or downloads you no longer need. Each account has 1 GB on this test server.' },
    ],
    hostedNotes: ['Projects and files are deleted 7 days after you create them. Download anything you want to keep.', 'Uploads: images up to 25 MB, reference videos up to 200 MB.'],
    repo: 'https://github.com/thenish444/ai-ad-creative-studio',
  },
  {
    slug: 'feed',
    name: 'Product Feed Optimizer',
    tagline: 'Your catalogue in; fixed feeds and templated ad images out.',
    summary: 'Read a Shopify, WooCommerce or any store, check feed health against Google and Meta, write better titles with AI, and turn one PSD template into an ad image for every product.',
    needs: [],
    optional: 'No key needed to sync a store, check health and render templates. Add Gemini, OpenAI or Claude for AI titles and copy, and remove.bg for cut-outs.',
    minutes: '5 minutes to a first synced store; a few minutes more to render a template.',
    steps: [
      { title: 'Connect your store', body: 'In Store, paste your store address and click Detect, then "Save and sync products". Shopify and WooCommerce are detected automatically. For anything else, paste a feed link (XML, CSV, TSV or JSON) or let it read your product pages from the sitemap.' },
      { title: 'Check feed health', body: 'Products shows a health score and every issue Google or Meta would flag: missing GTINs, long titles, missing images, prices and categories.' },
      { title: 'Improve with AI (optional)', body: 'With an AI key, click "Write copy for new and changed" (or "Rewrite all") in Products for search-friendly titles, short titles and one-line descriptions sized to your template.' },
      { title: 'Upload a PSD template', body: 'In Templates, upload a PSD with layers named product, title, description, price, sale_price, offer, logo and background. If you are new to this, download "Sample PSD" and read the "PSD prep guide" from that tab first.' },
      { title: 'Render and review', body: 'In Creatives, click "Create images for all products". Text shrinks to fit, sale prices get a strikethrough, and the offer badge hides when there is no offer.' },
      { title: 'Download', body: 'In Publish, download all images as a ZIP, the Meta and Google feed files (XML) and an image list (CSV).' },
    ],
    tips: [
      'Keep text layers as live text (not rasterised) so they can be replaced.',
      'Rasterise layer styles on decorative layers; simple drop shadows and strokes on text are kept.',
      'Upload the fonts your PSD uses (Templates → Fonts → "Upload .ttf / .otf"). Missing fonts fall back to Inter.',
      'Google disapproves product images with promotional text, so the Google feed keeps your clean photos; the designed images are for Meta catalogue ads.',
    ],
    problems: [
      { q: 'My store isn\'t detected', a: 'Use "Feed link" with your platform\'s product feed, or "Website" to read product pages. Some sites block automated reading; a feed link always works.' },
      { q: 'Text overflows or looks wrong', a: 'Check the template warnings in Templates. Text layers need to be paragraph (box) text for wrapping; point text is kept on one line and shrunk.' },
      { q: 'Only some products were read', a: 'This test server reads up to 300 products per store. Self-host it for the full catalogue.' },
    ],
    hostedNotes: [
      'Publishing to Meta and Google Merchant Center is turned off on this test server, and feed links are not public. Use the downloads, or self-host it to publish.',
      'Up to 300 products per store. The workspace resets 7 days after you start it.',
    ],
    repo: 'https://github.com/thenish444/product-feed-optimizer',
  },
  {
    slug: 'analytics',
    name: 'Ads Analytics Hub',
    tagline: 'Meta and Google Ads with real outcomes, side by side.',
    summary: 'One read-only dashboard for Meta and Google Ads, joined with AppsFlyer or Singular installs, Mixpanel events and HubSpot leads and deals, down to the ad and creative.',
    needs: [{ any: ['META_ACCESS_TOKEN', 'GOOGLE_ADS_REFRESH_TOKEN'], label: 'Meta Ads or Google Ads access (or explore with sample data)' }],
    optional: 'Without any keys it shows sample data, so you can try every view first.',
    minutes: '2 minutes with sample data; 10–20 minutes to connect Meta; Google Ads takes longer the first time.',
    steps: [
      { title: 'Explore the sample data', body: 'Open the hub before adding keys. Everything works on sample data, including drill-down and the creative gallery.' },
      { title: 'Connect Meta', body: 'In Keys, add a Meta token with ads_read, click Test, and copy your ad account IDs from the list it shows.' },
      { title: 'Connect Google Ads (optional)', body: 'Add the developer token, OAuth client and refresh token. Test lists the accounts you can reach.' },
      { title: 'Add outcomes (optional)', body: 'AppsFlyer or Singular for installs and revenue, Mixpanel for events, HubSpot for leads and deals. Or upload any CRM export as CSV from the dashboard.' },
      { title: 'Read the report', body: 'Pick dates and the Meta conversion event, then click a campaign to drill into ad sets and ads. Switch to Creatives for the gallery. Export any view as CSV.' },
    ],
    tips: [
      'Outcomes are matched by ID first, then by name. Anything that can\'t be matched is shown as "not matched", never hidden.',
      'Short-lived Graph API Explorer tokens expire in about an hour; use a system-user token for anything longer.',
    ],
    problems: [
      { q: 'Meta says the token is invalid or expired', a: 'Generate a new one. Explorer tokens last about an hour; system-user tokens don\'t expire.' },
      { q: 'Google Ads: "developer token not approved"', a: 'A token with Test access only works on test accounts. Apply for Basic access in the API Center.' },
      { q: 'Google Ads: "user doesn\'t have permission"', a: 'If you reach the account through a manager account, set the Manager (MCC) ID in Keys.' },
    ],
    hostedNotes: ['Reports are fetched live and cached for 15 minutes. Nothing from your ad accounts is stored.'],
    repo: 'https://github.com/thenish444/ads-analytics-hub',
  },
  {
    slug: 'analyzer',
    name: 'AI Ad Creative Analyzer',
    tagline: 'An honest review of any ad creative in a minute.',
    summary: 'Upload an image or video ad and get a scored review of the hook, message, visuals, captions and platform fit for Meta and TikTok, with specific fixes.',
    needs: [{ any: ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'], label: 'Gemini, OpenAI or Claude' }],
    optional: 'Gemini is best for video: it watches the video and hears the audio.',
    minutes: '1–2 minutes per creative.',
    steps: [
      { title: 'Add the creative', body: 'Drop in an image or a video (short videos work best). Click "See a sample report" first to see what you get.' },
      { title: 'Add context', body: 'Platform, placement, objective, audience and the offer. The more context, the more specific the feedback.' },
      { title: 'Run the review', body: 'Your key is picked up from Your keys automatically (Settings shows which provider is used). Click "Analyse with …".' },
      { title: 'Use the report', body: 'Every score comes with the reason and a fix. Print it or save it as a PDF to share.' },
    ],
    tips: ['Paste the voiceover script when using Claude: it reads frames but can\'t hear audio.'],
    problems: [{ q: '"Your API key was rejected"', a: 'Open Keys, re-paste the key and click Test.' }],
    hostedNotes: ['Your creative goes straight from your browser to the AI provider. Nothing is uploaded to this server.'],
    repo: 'https://github.com/thenish444/ai-ad-creative-analyzer',
  },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);

/** Ready = every requirement has at least one of its keys. */
export function readiness(tool: Tool, have: Set<string>) {
  const missing = tool.needs.filter((n) => !n.any.some((k) => have.has(k)));
  return { ready: missing.length === 0, missing };
}
