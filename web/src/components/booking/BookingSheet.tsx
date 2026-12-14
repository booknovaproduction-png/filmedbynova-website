"use client";

import type { BookingIntent } from "./BookingProvider";

export interface BookingSheetProps {
  open: boolean;
  intent: BookingIntent;
  /** Goes up by one every time the sheet is opened, so the flow can pick up the new intent. */
  run: number;
  onClose: () => void;
}

// Placeholder until the booking flow is ported.
export function BookingSheet(_props: BookingSheetProps) {
  return null;
}
