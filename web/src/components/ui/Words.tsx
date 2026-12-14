import { Children, cloneElement, isValidElement, type CSSProperties, type ElementType, type ReactNode } from "react";

/** Wraps each word in a span and numbers it, leaving elements such as <em> in place around their own words. */
function split(node: ReactNode, count: { n: number }): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child)
        .split(/(\s+)/)
        .map((part, k) =>
          part.trim() === "" ? (
            part
          ) : (
            <span key={k} className="w" style={{ ["--i" as string]: count.n++ } as CSSProperties}>
              {part}
            </span>
          ),
        );
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
      return cloneElement(child, undefined, split(child.props.children, count));
    }
    return child;
  });
}

interface WordsProps {
  as?: ElementType;
  className?: string;
  id?: string;
  children: ReactNode;
}

/**
 * A line whose words go from dim to full, one after another, as it scrolls up the screen.
 * The words are real text in the page. WordFade does the lighting, and without it they are simply lit.
 */
export function Words({ as: Tag = "span", className, id, children }: WordsProps) {
  const count = { n: 0 };
  const body = split(children, count);
  return (
    <Tag id={id} className={className} data-words="" style={{ ["--n" as string]: count.n } as CSSProperties}>
      {body}
    </Tag>
  );
}
