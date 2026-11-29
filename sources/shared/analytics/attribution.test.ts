import { describe, expect, it } from "vitest";

import { resolveAttribution } from "./attribution";

const anonymousId = "6d63f65f-5f3d-4b2f-a0ea-0ee6a768a52a";
const visitId = "b0a9629f-cf52-4f0d-9c9f-f9d6ad53f1e6";
const nextVisitId = "76d89492-3819-49ef-9dc3-bf21f728f07a";
const now = Date.parse("2026-01-01T12:00:00Z");
const context = {
  search: "?utm_source=newsletter&utm_campaign=launch&click_id=ad-1",
  referrer: "https://example.com/post",
  landingPage: "https://quizlive.ru/?utm_source=newsletter",
};

describe("resolveAttribution", () => {
  it("creates a visit and preserves campaign parameters", () => {
    const ids = [anonymousId, visitId];
    const result = resolveAttribution(null, context, now, () => ids.shift() ?? nextVisitId);

    expect(result.anonymousId).toBe(anonymousId);
    expect(result.visitId).toBe(visitId);
    expect(result.utmSource).toBe("newsletter");
    expect(result.utmCampaign).toBe("launch");
    expect(result.externalClickId).toBe("ad-1");
  });

  it("reuses an active visit and keeps the original attribution", () => {
    const ids = [anonymousId, visitId];
    const original = resolveAttribution(null, context, now, () => ids.shift() ?? nextVisitId);
    const result = resolveAttribution(
      original,
      { search: "", referrer: "", landingPage: "https://quizlive.ru/" },
      now + 5 * 60 * 1000,
      () => nextVisitId,
    );

    expect(result.visitId).toBe(visitId);
    expect(result.utmSource).toBe("newsletter");
    expect(result.landingPage).toBe(context.landingPage);
  });

  it("starts a new visit for a new campaign or after inactivity", () => {
    const ids = [anonymousId, visitId];
    const original = resolveAttribution(null, context, now, () => ids.shift() ?? nextVisitId);
    const campaign = resolveAttribution(
      original,
      { ...context, search: "?utm_source=search" },
      now + 60 * 1000,
      () => nextVisitId,
    );
    const expired = resolveAttribution(
      original,
      { search: "", referrer: "", landingPage: "https://quizlive.ru/" },
      now + 31 * 60 * 1000,
      () => nextVisitId,
    );

    expect(campaign.visitId).toBe(nextVisitId);
    expect(campaign.anonymousId).toBe(anonymousId);
    expect(expired.visitId).toBe(nextVisitId);
  });
});
