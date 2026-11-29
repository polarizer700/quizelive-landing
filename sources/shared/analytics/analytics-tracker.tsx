"use client";

import { useEffect } from "react";

import { analyticsPayload, currentAttribution, withVisitId } from "@shared/analytics/attribution";
import { site } from "@shared/config";

const trackedLandings = new Set<string>();

function track(
  eventName: "landing_view" | "signup_cta_clicked",
  attribution: ReturnType<typeof currentAttribution>,
) {
  void fetch(`${site.apiUrl}/api/v1/analytics/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(analyticsPayload(eventName, attribution)),
    keepalive: true,
  }).catch(() => undefined);
}

export function AnalyticsTracker() {
  useEffect(() => {
    const attribution = currentAttribution();
    const landingKey = `${attribution.visitId}:${window.location.pathname}`;
    if (!trackedLandings.has(landingKey)) {
      trackedLandings.add(landingKey);
      track("landing_view", attribution);
    }

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const url = new URL(anchor.href);
      if (url.origin !== new URL(site.adminUrl).origin) return;
      track("signup_cta_clicked", attribution);
      anchor.href = withVisitId(anchor.href, attribution.visitId);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
