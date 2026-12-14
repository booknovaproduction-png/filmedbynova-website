// Sends an event to whichever analytics tool is on the page. Does nothing if there is none.
type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (name: string, options?: { props?: Props }) => void;
    gtag?: (command: "event", name: string, props?: Props) => void;
    dataLayer?: unknown[];
  }
}

export function track(name: string, props: Props = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (window.plausible) window.plausible(name, { props });
    else if (window.gtag) window.gtag("event", name, props);
    else if (window.dataLayer) window.dataLayer.push({ event: name, ...props });
  } catch {
    // Analytics must never break the page.
  }
}
