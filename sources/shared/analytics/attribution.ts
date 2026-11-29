export type Attribution = {
  anonymousId: string;
  visitId: string;
  lastSeenAt: number;
  campaignKey: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  externalClickId: string;
  referrer: string;
  landingPage: string;
};

export type AttributionContext = {
  search: string;
  referrer: string;
  landingPage: string;
};

const STORAGE_KEY = "quizelive.attribution";
const VISIT_TTL_MS = 30 * 60 * 1000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const campaignParameters = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "click_id",
  "yclid",
  "gclid",
  "fbclid",
];

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function storedAttribution(value: unknown): Partial<Attribution> {
  if (!value || typeof value !== "object") return {};
  return value as Partial<Attribution>;
}

export function resolveAttribution(
  stored: unknown,
  context: AttributionContext,
  now: number,
  randomUUID: () => string,
): Attribution {
  const previous = storedAttribution(stored);
  const params = new URLSearchParams(context.search);
  const campaignKey = campaignParameters
    .map((name) => `${name}=${params.get(name) ?? ""}`)
    .join("&");
  const hasCampaign = [...params.keys()].some((name) => campaignParameters.includes(name));
  const lastSeenAt = typeof previous.lastSeenAt === "number" ? previous.lastSeenAt : 0;
  const active = now >= lastSeenAt && now - lastSeenAt < VISIT_TTL_MS;
  const sameCampaign = !hasCampaign || previous.campaignKey === campaignKey;

  if (isUuid(previous.anonymousId) && isUuid(previous.visitId) && active && sameCampaign) {
    return { ...(previous as Attribution), lastSeenAt: now };
  }

  const externalClickId =
    params.get("click_id") ??
    params.get("yclid") ??
    params.get("gclid") ??
    params.get("fbclid") ??
    "";
  return {
    anonymousId: isUuid(previous.anonymousId) ? previous.anonymousId : randomUUID(),
    visitId: randomUUID(),
    lastSeenAt: now,
    campaignKey,
    utmSource: params.get("utm_source") ?? "",
    utmMedium: params.get("utm_medium") ?? "",
    utmCampaign: params.get("utm_campaign") ?? "",
    utmTerm: params.get("utm_term") ?? "",
    utmContent: params.get("utm_content") ?? "",
    externalClickId,
    referrer: context.referrer,
    landingPage: context.landingPage,
  };
}

function cookieDomain(hostname: string) {
  return hostname === "quizlive.ru" || hostname.endsWith(".quizlive.ru")
    ? ";Domain=.quizlive.ru"
    : "";
}

function writeCookie(name: string, value: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? ";Secure" : "";
  document.cookie = `${name}=${value};Path=/;Max-Age=${maxAge};SameSite=Lax${secure}${cookieDomain(window.location.hostname)}`;
}

export function currentAttribution(): Attribution {
  let stored: unknown = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    stored = raw ? JSON.parse(raw) : null;
  } catch {
    stored = null;
  }

  const attribution = resolveAttribution(
    stored,
    {
      search: window.location.search,
      referrer: document.referrer,
      landingPage: window.location.href,
    },
    Date.now(),
    () => crypto.randomUUID(),
  );

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // Cookies are the fallback when storage is unavailable.
  }
  writeCookie("quizelive_anonymous_id", attribution.anonymousId, 180 * 24 * 60 * 60);
  writeCookie("quizelive_visit_id", attribution.visitId, VISIT_TTL_MS / 1000);
  return attribution;
}

export function withVisitId(href: string, visitId: string) {
  const url = new URL(href);
  url.searchParams.set("visit_id", visitId);
  return url.toString();
}

export function analyticsPayload(
  eventName: "landing_view" | "signup_cta_clicked",
  attribution: Attribution,
) {
  return {
    event_id: crypto.randomUUID(),
    event_name: eventName,
    anonymous_id: attribution.anonymousId,
    visit_id: attribution.visitId,
    landing_page: attribution.landingPage,
    referrer: attribution.referrer,
    utm_source: attribution.utmSource,
    utm_medium: attribution.utmMedium,
    utm_campaign: attribution.utmCampaign,
    utm_term: attribution.utmTerm,
    utm_content: attribution.utmContent,
    external_click_id: attribution.externalClickId,
  };
}
