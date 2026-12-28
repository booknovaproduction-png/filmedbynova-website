import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/blog/Blog.module.css";
import { Cover, PostBody } from "@/components/blog/PostBody";
import { BookLink } from "@/components/booking/BookingProvider";
import { JsonLd } from "@/components/seo/JsonLd";
import { Arrow } from "@/components/ui/icons";
import { postBySlug, postDate, posts } from "@/data/posts";
import { site } from "@/data/site";
import { postJsonLd } from "@/lib/jsonld";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  const url = `${site.url}/blog/${post.slug}/`;
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: site.founder }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en_CA",
      url,
      title: post.name,
      description: post.description,
      publishedTime: post.date,
      images: ["sketch" in post.cover ? { url: `${site.url}/thumb.jpg`, width: 1200, height: 630 } : { url: new URL(post.cover.large, site.url).href, width: post.cover.width, height: post.cover.height, alt: post.cover.alt }],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();

  return (
    <article>
      {postJsonLd(post).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <div className={`wrap ${styles.read} ${styles.head}`}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/blog">Blog</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${post.service.slug}`}>{post.service.label}</Link>
        </nav>
        <h1 className={`h1 ${styles.title}`}>
          {post.h1.text} <em>{post.h1.em}</em>
        </h1>
        <p className={styles.by}>
          By {site.founder} · <time dateTime={post.date}>{postDate(post.date)}</time> · {post.minutes} min
        </p>
        <section className={styles.short} aria-labelledby="short-answer">
          <h2 id="short-answer">Short answer</h2>
          <ul>
            {post.short.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        <div className={styles.cover}>
          <Cover cover={post.cover} sizes="(max-width: 760px) 92vw, 680px" eager />
          {"stock" in post.cover && post.cover.stock ? <p className={styles.credit}>{post.cover.caption}</p> : null}
        </div>
        <PostBody blocks={post.body} />
        <section className={styles.end}>
          <h2 className="h2">
            {post.closing.text} <em>{post.closing.em}</em>
          </h2>
          <p className="lede">{post.closingNote}</p>
          <div className={styles.actions}>
            <BookLink className="btn btn-primary" intent={{ need: post.need }} data-track="cta_book" data-label={`blog ${post.slug}`}>
              Book a shoot <Arrow />
            </BookLink>
            <Link className="tlink" href="/pricing">
              See the prices
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
