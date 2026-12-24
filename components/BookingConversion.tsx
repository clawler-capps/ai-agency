"use client";

import { useEffect } from "react";

const GOOGLE_TAG_ID = "AW-18653708490";
const BOOKING_LABEL = process.env.NEXT_PUBLIC_GADS_BOOKING_LABEL?.trim();
const WIDGET_HOSTS = ["leadconnectorhq.com", "msgsndr.com"];
const COMPLETE_MESSAGE = "msgsndr-booking-complete";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function fromWidget(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return WIDGET_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

function isBookingComplete(data: unknown): boolean {
  if (typeof data === "string") return data.includes(COMPLETE_MESSAGE);
  if (Array.isArray(data)) return data[0] === COMPLETE_MESSAGE;
  if (data && typeof data === "object") {
    return Object.values(data).some((v) => v === COMPLETE_MESSAGE);
  }
  return false;
}

// Fires the Google Ads booking conversion when the embedded GoHighLevel
// calendar reports a finished booking. Renders nothing.
export default function BookingConversion() {
  useEffect(() => {
    let fired = false;

    const onMessage = (event: MessageEvent) => {
      if (!fromWidget(event.origin)) return;
      // Temporary: lets us confirm the real message name on a test booking.
      console.debug("[booking] widget message", event.data);
      if (fired || !isBookingComplete(event.data)) return;
      fired = true;
      if (!window.gtag) return;
      window.gtag("event", "booking_complete");
      if (BOOKING_LABEL) {
        window.gtag("event", "conversion", {
          send_to: `${GOOGLE_TAG_ID}/${BOOKING_LABEL}`,
        });
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return null;
}
