import Link from "next/link";

/** Plain text in which `[label](/path)` becomes an internal link. */
export function LinkedText({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\(\/[^)]*\))/).map((part) => {
    const match = /^\[([^\]]+)\]\((\/[^)]*)\)$/.exec(part);
    return match?.[1] && match[2] ? <Link key={part} className="link" href={match[2]}>{match[1]}</Link> : part;
  });
}
