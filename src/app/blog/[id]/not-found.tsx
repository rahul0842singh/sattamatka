// src/app/blog/[id]/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-semibold">Post not found</h1>
      <p className="mt-2 text-neutral-600">
        Sorry, we couldn&#39;t find that post. It may have been removed or doesn&#39;t exist.
      </p>
      <Link href="/blog" className="mt-6 inline-block text-indigo-600 hover:underline">
        Back to blog
      </Link>
    </main>
  );
}
