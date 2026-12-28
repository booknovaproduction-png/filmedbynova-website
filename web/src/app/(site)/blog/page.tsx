import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/blog/Blog.module.css";
import { Cover } from "@/components/blog/PostBody";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

const title = "Photo and Video Tips for GTA Clients | Filmed by Nova";
const description = "Simple guides to help you plan a shoot: what it costs, what to prepare and what to bring. From Filmed by Nova, a photo and video studio in Mississauga.";
const url = `${site.url}/blog/`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: site.name, locale: "en_CA", url, title, description, images: [`${site.url}/thumb.jpg`] },
};

export default function BlogPage() {
  return (
    <div className={`wrap ${styles.top}`}>
      <h1 className="h1">
        Before you <em>book.</em>
      </h1>
      <p className="lede">Simple guides to help you plan your shoot.</p>
      <div className={styles.posts}>
        {posts.map((post, i) => (
          <article key={post.slug} className={styles.post}>
            <Cover cover={post.cover} sizes="(max-width: 760px) 112px, 200px" eager={i === 0} />
            <div>
              <p className={styles.meta}>
                {post.service.label} · {post.minutes} min
              </p>
              <h2>
                <Link href={`/blog/${post.slug}`}>{post.name}</Link>
              </h2>
              <p>{post.short[0]}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
