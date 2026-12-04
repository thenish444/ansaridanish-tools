/**
 * Every key a user can add, grouped by service. Field names are the environment variable names the tools read,
 * so the same tools run unchanged on a self-hosted server. Shared by the server and the Keys page.
 */
export type ToolSlug = 'studio' | 'feed' | 'analytics' | 'analyzer';

export type Field = {
  name: string;
  label: string;
  secret: boolean;
  placeholder?: string;
  help?: string;
  optional?: boolean;
  /** Loose format check, shown as a warning (never blocks saving). */
  pattern?: string;
  patternHint?: string;
};

export type Service = {
  id: string;
  name: string;
  group: 'ai' | 'media' | 'ads' | 'outcomes';
  tools: ToolSlug[];
  /** What it does in plain words, per tool. */
  usedFor: string;
  fields: Field[];
  steps: string[];
  link: { label: string; url: string };
  cost: string;
  testable: boolean;
  testNote?: string;
};

export const GROUPS: Record<Service['group'], { title: string; intro: string }> = {
  ai: {
    title: 'AI models (text, images and video understanding)',
    intro: 'One of these is enough to start. Gemini is the most useful single key: it powers storylines, first frames, Gemini Omni video, reference-video analysis, AI feed copy and creative reviews.',
  },
  media: {
    title: 'Video and image generation',
    intro: 'Only needed for AI Ad Creative Studio. Seedance (BytePlus) is the default video model; fal.ai adds Kling and others.',
  },
  ads: {
    title: 'Ad accounts (read-only reporting)',
    intro: 'Only needed for Ads Analytics Hub. Every connection is read-only. Without them the hub shows sample data so you can explore it first.',
  },
  outcomes: {
    title: 'Outcomes: attribution, product analytics and CRM',
    intro: 'Optional extras for Ads Analytics Hub. They join installs, events, leads and revenue onto your campaigns.',
  },
};

export const SERVICES: Service[] = [
  {
    id: 'gemini', name: 'Google Gemini', group: 'ai', tools: ['studio', 'feed', 'analyzer'],
    usedFor: 'Storylines and reference-video analysis, Nano Banana first frames and static ads, Gemini Omni video (Creative Studio); AI titles and descriptions (Feed Optimizer); creative reviews that watch video and hear audio (Creative Analyzer).',
    fields: [{ name: 'GEMINI_API_KEY', label: 'API key', secret: true, placeholder: 'AIza…', pattern: '^AIza[0-9A-Za-z_-]{30,}$', patternHint: 'Gemini keys usually start with AIza.' }],
    steps: [
      'Open Google AI Studio and sign in with a Google account.',
      'Click "Create API key" and pick (or create) a Google Cloud project.',
      'Copy the key and paste it here.',
      'Image and video models need billing turned on for that project (AI Studio → Billing). Text models have a free tier.',
    ],
    link: { label: 'Google AI Studio → API keys', url: 'https://aistudio.google.com/apikey' },
    cost: 'Text is cheap (often free tier). Images cost cents each; video is billed per second. Check ai.google.dev/pricing.',
    testable: true,
  },
  {
    id: 'openai', name: 'OpenAI', group: 'ai', tools: ['studio', 'feed', 'analyzer'],
    usedFor: 'GPT Image 2 first frames and static ads, storylines (Creative Studio); AI feed copy (Feed Optimizer); creative reviews with audio transcription (Creative Analyzer).',
    fields: [{ name: 'OPENAI_API_KEY', label: 'API key', secret: true, placeholder: 'sk-…', pattern: '^sk-', patternHint: 'OpenAI keys start with sk-.' }],
    steps: [
      'Open the OpenAI platform and sign in.',
      'Go to API keys and click "Create new secret key". Give it a name such as "tools".',
      'Copy it now (it is shown only once) and paste it here.',
      'Add credit under Settings → Billing; the API does not use a ChatGPT subscription. GPT Image may need organisation verification.',
    ],
    link: { label: 'OpenAI → API keys', url: 'https://platform.openai.com/api-keys' },
    cost: 'Pay as you go from prepaid credit. Images cost cents each.',
    testable: true,
  },
  {
    id: 'anthropic', name: 'Anthropic Claude', group: 'ai', tools: ['studio', 'feed', 'analyzer'],
    usedFor: 'Storylines (Creative Studio), AI feed copy (Feed Optimizer) and creative reviews from video frames (Creative Analyzer).',
    fields: [{ name: 'ANTHROPIC_API_KEY', label: 'API key', secret: true, placeholder: 'sk-ant-…', pattern: '^sk-ant-', patternHint: 'Anthropic keys start with sk-ant-.' }],
    steps: [
      'Open the Claude Console and sign in.',
      'Go to Settings → API keys and click "Create key".',
      'Copy the key and paste it here.',
      'Add credit under Settings → Billing. A Claude.ai subscription does not include API usage.',
    ],
    link: { label: 'Claude Console → API keys', url: 'https://console.anthropic.com/settings/keys' },
    cost: 'Pay as you go from prepaid credit.',
    testable: true,
  },
  {
    id: 'byteplus', name: 'ByteDance BytePlus (Seedance and Seedream)', group: 'media', tools: ['studio'],
    usedFor: 'Seedance 2.0 / 2.5 video (the default video model) and Seedream 5 images in Creative Studio.',
    fields: [{ name: 'ARK_API_KEY', label: 'ModelArk API key', secret: true, placeholder: 'xxxxxxxx-xxxx-…' }],
    steps: [
      'Create a BytePlus account and complete verification.',
      'Open ModelArk in the Asia Pacific (Johor) region and go to API keys → Create API key.',
      'Under Activate models (or Model management), activate Seedance 2.0 and Seedream 5. Video needs a Seedance resource pack or pay-as-you-go enabled.',
      'Copy the key and paste it here.',
    ],
    link: { label: 'BytePlus ModelArk → API keys', url: 'https://console.byteplus.com/ark/region:ark+ap-southeast-1/apikey' },
    cost: 'Video is billed per second of output and depends on resolution. Draft at 480p or 720p with Seedance Fast.',
    testable: true,
    testNote: 'The test checks the key is accepted without generating anything. Whether Seedance is activated shows up on your first video.',
  },
  {
    id: 'fal', name: 'fal.ai (Kling and more)', group: 'media', tools: ['studio'],
    usedFor: 'Kling 4.0 and Kling 3.0 Turbo video in Creative Studio. Any other fal video model can be typed in.',
    fields: [{ name: 'FAL_KEY', label: 'API key', secret: true, placeholder: 'key-id:key-secret', pattern: ':', patternHint: 'fal keys look like id:secret.' }],
    steps: ['Sign in to fal.ai.', 'Open Dashboard → Keys → Add key (scope: API).', 'Copy the full key (both parts, with the colon) and paste it here.', 'Add credit under Billing.'],
    link: { label: 'fal.ai → Keys', url: 'https://fal.ai/dashboard/keys' },
    cost: 'Pay per video from prepaid credit.',
    testable: true,
    testNote: 'The test checks the key is accepted without generating anything.',
  },
  {
    id: 'removebg', name: 'remove.bg', group: 'media', tools: ['feed'],
    usedFor: 'Optional: cuts the product out of lifestyle photos before it goes into your PSD template (Feed Optimizer).',
    fields: [{ name: 'REMOVE_BG_API_KEY', label: 'API key', secret: true }],
    steps: ['Sign in to remove.bg.', 'Open Dashboard → API keys → New API key.', 'Copy it and paste it here.'],
    link: { label: 'remove.bg → API keys', url: 'https://www.remove.bg/dashboard#api-key' },
    cost: 'A few free previews a month, then credits per image.',
    testable: true,
  },
  {
    id: 'meta', name: 'Meta Ads (Facebook and Instagram)', group: 'ads', tools: ['analytics'],
    usedFor: 'Spend, delivery, conversions and creatives for Ads Analytics Hub.',
    fields: [
      { name: 'META_ACCESS_TOKEN', label: 'Access token (ads_read)', secret: true, placeholder: 'EAA…', pattern: '^EA', patternHint: 'Meta tokens usually start with EA.' },
      { name: 'META_AD_ACCOUNT_IDS', label: 'Ad account IDs', secret: false, placeholder: 'act_1234567890, act_9876543210', help: 'Comma-separated. The test lists every account your token can see so you can copy the IDs.' },
    ],
    steps: [
      'Quickest: open Graph API Explorer, pick your app, add the ads_read permission, and click "Generate Access Token". This token lasts about an hour, which is fine for a quick test.',
      'For a token that does not expire: Business Settings → Users → System users → Add, give it "View performance" on your ad accounts, then "Generate new token" with ads_read.',
      'Paste the token, click Test, and copy the account IDs it lists into the second box.',
    ],
    link: { label: 'Meta Business Settings → System users', url: 'https://business.facebook.com/settings/system-users' },
    cost: 'Free.',
    testable: true,
  },
  {
    id: 'google-ads', name: 'Google Ads', group: 'ads', tools: ['analytics'],
    usedFor: 'Campaign, ad group, ad and Performance Max data for Ads Analytics Hub.',
    fields: [
      { name: 'GOOGLE_ADS_DEVELOPER_TOKEN', label: 'Developer token', secret: true, help: 'Manager account → Tools → API Center. Test access works only on test accounts; apply for Basic access for real ones.' },
      { name: 'GOOGLE_ADS_CLIENT_ID', label: 'OAuth client ID', secret: false, placeholder: '…apps.googleusercontent.com' },
      { name: 'GOOGLE_ADS_CLIENT_SECRET', label: 'OAuth client secret', secret: true },
      { name: 'GOOGLE_ADS_REFRESH_TOKEN', label: 'Refresh token', secret: true, placeholder: '1//…' },
      { name: 'GOOGLE_ADS_CUSTOMER_IDS', label: 'Account IDs to report on', secret: false, placeholder: '123-456-7890, 987-654-3210', help: 'Comma-separated. The test lists the accounts you can reach.' },
      { name: 'GOOGLE_ADS_LOGIN_CUSTOMER_ID', label: 'Manager (MCC) account ID', secret: false, optional: true, help: 'Only if you reach the accounts through a manager account.' },
    ],
    steps: [
      'Developer token: in your Google Ads manager account open Tools → API Center and copy the token.',
      'OAuth client: in Google Cloud Console enable the "Google Ads API", then Credentials → Create credentials → OAuth client ID → type "Web application", and add https://developers.google.com/oauthplayground as an authorised redirect URI.',
      'Refresh token: open the OAuth Playground, click the gear, tick "Use your own OAuth credentials" and paste the client ID and secret. Authorise the scope https://www.googleapis.com/auth/adwords with the Google account that can see your ads, then click "Exchange authorization code for tokens" and copy the refresh token.',
      'Paste everything here, click Test, and copy the account IDs it lists.',
    ],
    link: { label: 'Google Ads API: get started', url: 'https://developers.google.com/google-ads/api/docs/get-started/introduction' },
    cost: 'Free.',
    testable: true,
  },
  {
    id: 'appsflyer', name: 'AppsFlyer', group: 'outcomes', tools: ['analytics'],
    usedFor: 'Installs, in-app events and revenue by campaign and ad.',
    fields: [
      { name: 'APPSFLYER_API_TOKEN', label: 'API token V2.0', secret: true },
      { name: 'APPSFLYER_APP_IDS', label: 'App IDs', secret: false, placeholder: 'com.example.app, id123456789' },
    ],
    steps: ['In AppsFlyer open your user menu → API tokens and copy the V2.0 token (an admin may need to create it).', 'List your app IDs: Android package names and iOS IDs starting with "id".'],
    link: { label: 'AppsFlyer API tokens help', url: 'https://support.appsflyer.com/hc/en-us/articles/360004562377' },
    cost: 'Included in your AppsFlyer plan.',
    testable: false,
  },
  {
    id: 'singular', name: 'Singular', group: 'outcomes', tools: ['analytics'],
    usedFor: 'Installs and revenue by campaign.',
    fields: [{ name: 'SINGULAR_API_KEY', label: 'Reporting API key', secret: true }],
    steps: ['In Singular open Developer Tools → API Keys and copy the Reporting API key.'],
    link: { label: 'Singular API keys help', url: 'https://support.singular.net/hc/en-us/articles/360060921672' },
    cost: 'Included in your Singular plan.',
    testable: false,
  },
  {
    id: 'mixpanel', name: 'Mixpanel', group: 'outcomes', tools: ['analytics'],
    usedFor: 'Counts of the events you choose (purchases, sign-ups) by campaign.',
    fields: [
      { name: 'MIXPANEL_PROJECT_ID', label: 'Project ID', secret: false },
      { name: 'MIXPANEL_SERVICE_ACCOUNT_USERNAME', label: 'Service account username', secret: false },
      { name: 'MIXPANEL_SERVICE_ACCOUNT_SECRET', label: 'Service account secret', secret: true },
      { name: 'MIXPANEL_EVENTS', label: 'Events to count', secret: false, placeholder: 'Purchase, Sign Up' },
      { name: 'MIXPANEL_REGION', label: 'Data region', secret: false, optional: true, placeholder: 'us, eu or in' },
    ],
    steps: ['Organisation settings → Service accounts → Add, with access to the project.', 'Copy the username and secret, and the project ID from Project settings.', 'List the exact event names to count.'],
    link: { label: 'Mixpanel service accounts', url: 'https://docs.mixpanel.com/docs/orgs-and-projects/service-accounts' },
    cost: 'Included in your Mixpanel plan.',
    testable: false,
  },
  {
    id: 'hubspot', name: 'HubSpot', group: 'outcomes', tools: ['analytics'],
    usedFor: 'Leads and closed-won deals by campaign.',
    fields: [
      { name: 'HUBSPOT_TOKEN', label: 'Private app token', secret: true, placeholder: 'pat-…' },
      { name: 'HUBSPOT_DEAL_CAMPAIGN_PROPERTY', label: 'Deal property holding the campaign', secret: false, optional: true, help: 'Optional. Turns on closed-won deals and revenue.' },
    ],
    steps: ['Settings → Integrations → Private apps → Create a private app.', 'Scopes: crm.objects.contacts.read and crm.objects.deals.read.', 'Create the app and copy its access token.'],
    link: { label: 'HubSpot private apps', url: 'https://developers.hubspot.com/docs/api/private-apps' },
    cost: 'Free.',
    testable: true,
  },
];

export const ALL_FIELDS = SERVICES.flatMap((s) => s.fields);
export const FIELD_NAMES = new Set(ALL_FIELDS.map((f) => f.name));
export const LLM_FIELDS = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'];
