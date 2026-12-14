import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookLink } from "@/components/booking/BookingProvider";
import { site } from "@/data/site";
import styles from "./card.module.css";
import { ShareButton } from "./ShareButton";

const CARD_URL = `${site.url}/card.html`;
const TITLE = `${site.founder} · ${site.name}`;
const STAR = "M56.16 39.48C53.36 57.68 53.36 57.68 35.16 60.48C53.36 63.28 53.36 63.28 56.16 81.48C58.96 63.28 58.96 63.28 77.16 60.48C58.96 57.68 58.96 57.68 56.16 39.48Z";

export const metadata: Metadata = {
  title: TITLE,
  description: "Joniel Chisholm, founder of Filmed by Nova. Films and photographs in Mississauga and the GTA.",
  alternates: { canonical: CARD_URL },
  openGraph: {
    type: "profile",
    url: CARD_URL,
    title: TITLE,
    description: "Films · Stills · Stories. Save my contact or book a shoot.",
    images: [{ url: "/thumb.jpg", width: 1200, height: 630 }],
  },
};

// The QR code for CARD_URL, one hex number per row of 33 modules. Change the address and this needs redrawing.
const QR_SIZE = 33;
const QR_ROWS =
  "1fd5ceb7f,1056b2141,1751cdb5d,17494f75d,174fb965d,105b5c441,1fd55557f,15b0c00,75b587e7,1b3e783c9,e45d1cea,ae3398d,fd7859ba,f3a00245,1b4a005f2,152e00c5e,14d6000b0,b1000363,37d01846,28901f2e,fdbe35b8,1a215bac1,14e8c512e,1309acc1d,1255465f3,174d91d,1fc3d2b52,10427bb1f,1758639f3,175952a9d,175c44dc4,104eec0a4,1fca49382";

/** Turns the rows into one SVG path, a rectangle per run of dark modules, inside a 2 module quiet zone. */
function qrPath(): string {
  let d = "";
  QR_ROWS.split(",").forEach((hex, y) => {
    const bits = BigInt(`0x${hex}`).toString(2).padStart(QR_SIZE, "0");
    let x = 0;
    while (x < QR_SIZE) {
      if (bits[x] !== "1") {
        x++;
        continue;
      }
      const start = x;
      while (x < QR_SIZE && bits[x] === "1") x++;
      d += `M${start + 2} ${y + 2}h${x - start}v1h-${x - start}z`;
    }
  });
  return d;
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

// The digital contact card. It stands alone, with no site header or footer, because people open it from a QR code.
export default function CardPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <main className={styles.main}>
          <div className={styles.lock}>
            <svg width="64" height="64" viewBox="25.5 30 61.3 61" aria-hidden="true">
              <circle className={styles.ring} cx="56.16" cy="60.48" r="30" />
              <path className={styles.gold} d={STAR} />
              <circle className={styles.ink} cx="56.16" cy="60.48" r="4" />
              <circle className={styles.dot} cx="56.16" cy="60.48" r="1.8" />
            </svg>
            <span className={styles.word}>
              <em>FILMED BY</em>
              <b>NOVA</b>
            </span>
          </div>

          <h1 className={styles.name}>{site.founder}</h1>
          <p className={styles.role}>Founder</p>
          <p className={styles.slogan}>{site.tagline}</p>
          <p className={styles.what}>Films · Stills · Stories</p>
          <p className={styles.where}>Mississauga · GTA</p>

          <div className={styles.btns}>
            <a className="btn btn-primary" href="/filmedbynova.vcf" download="Joniel Chisholm - Filmed by Nova.vcf">
              <Icon>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M19 8v6M22 11h-6" />
              </Icon>
              Save my contact
            </a>
            <BookLink className="btn">
              <Icon>
                <rect x="3" y="4" width="18" height="18" rx="1" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </Icon>
              Book a shoot
            </BookLink>
            <div className={styles.row2}>
              <a className="btn" href={`mailto:${site.email}`}>
                <Icon>
                  <rect x="2" y="4" width="20" height="16" rx="1" />
                  <path d="m22 6-10 7L2 6" />
                </Icon>
                Email
              </a>
              <a className="btn" href={site.instagram} target="_blank" rel="noopener">
                <Icon>
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".6" />
                </Icon>
                Instagram
              </a>
            </div>
            <Link className="btn" href="/">
              <Icon>
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
              </Icon>
              See our work
            </Link>
            <ShareButton className="btn" title={TITLE} text={`Films · Stills · Stories. ${site.tagline}`} url={CARD_URL}>
              <Icon>
                <path d="M4 12v8h16v-8M16 6l-4-4-4 4M12 2v14" />
              </Icon>
              Share this card
            </ShareButton>
          </div>

          <div className={styles.qrbox}>
            <svg className={styles.qr} width="260" height="260" viewBox="0 0 37 37" shapeRendering="crispEdges" role="img" aria-label={`QR code for ${CARD_URL}`}>
              <rect className={styles.paper} width="37" height="37" />
              <path className={styles.ink} d={qrPath()} />
              <circle className={styles.paper} cx="18.5" cy="18.5" r="3.65" />
              <circle className={styles.ink} cx="18.5" cy="18.5" r="3.15" />
              <g transform="translate(12.599993474714518 12.146146818923327) scale(0.10505709624796086)">
                <circle className={styles.qrRing} cx="56.16" cy="60.48" r="30" />
                <path className={styles.gold} d={STAR} />
                <circle className={styles.ink} cx="56.16" cy="60.48" r="4" />
              </g>
            </svg>
            <p>
              Scan to open <b>filmedbynova.ca/card</b>
            </p>
          </div>
        </main>

        <footer className={styles.foot}>
          © 2026 {site.name} · Powered by{" "}
          <a href="https://milajlabs.ca" target="_blank" rel="noopener">
            Milajlabs
          </a>
        </footer>
      </div>
    </div>
  );
}
