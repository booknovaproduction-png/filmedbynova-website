import Link from "next/link";
import { Sketch } from "@/components/art/Sketch";
import type { Block, Post, PostPhoto } from "@/data/posts";
import styles from "./Blog.module.css";

export function Photo({ photo, sizes, eager = false }: { photo: PostPhoto; sizes: string; eager?: boolean }) {
  return (
    <img
      src={photo.large}
      srcSet={`${photo.small} 640w, ${photo.large} ${photo.width}w`}
      sizes={sizes}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** The picture at the top of a post and in the list. */
export function Cover({ cover, sizes, eager }: { cover: Post["cover"]; sizes: string; eager?: boolean }) {
  if ("sketch" in cover) {
    return (
      <div className={styles.drawing}>
        <Sketch name={cover.sketch} />
      </div>
    );
  }
  return <Photo photo={cover} sizes={sizes} eager={eager} />;
}

/** The text of a post, one block after another. */
export function PostBody({ blocks }: { blocks: readonly Block[] }) {
  return (
    <div className={styles.body}>
      {blocks.map((block, i) => (
        <PostBlock key={i} block={block} />
      ))}
    </div>
  );
}

function PostBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return <p>{block.text}</p>;
    case "linked":
      return (
        <p>
          {block.before}
          <Link className="tlink" href={block.href}>
            {block.label}
          </Link>
          {block.after}
        </p>
      );
    case "h2":
      return <h2>{block.text}</h2>;
    case "list":
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item.lead}>
              <b>{item.lead}</b> {item.text}
            </li>
          ))}
        </ul>
      );
    case "photos":
      return (
        <div className={styles.photos}>
          {block.photos.map((photo) => (
            <figure key={photo.large}>
              <Photo photo={photo} sizes="(max-width: 760px) 46vw, 340px" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "table":
      return (
        <table className={styles.table}>
          <thead>
            <tr>
              {block.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (i === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={cell}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "card":
      return (
        <section className={styles.card}>
          <h2>{block.title}</h2>
          <ul>
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      );
  }
}
