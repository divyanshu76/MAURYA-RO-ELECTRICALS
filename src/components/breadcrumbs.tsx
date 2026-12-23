import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "./json-ld";

/** Visible trail and its structured data, from the same two values. */
export function Breadcrumbs({ name, path }: { name: string; path: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <JsonLd data={breadcrumbSchema(name, path)} />
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link href="/" className="link">Home</Link></li>
        <li className="flex items-center gap-2"><ChevronRight size={16} aria-hidden /><span aria-current="page">{name}</span></li>
      </ol>
    </nav>
  );
}
