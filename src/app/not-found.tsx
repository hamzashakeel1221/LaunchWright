import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site-theme relative grid min-h-screen place-items-center px-5 text-center">
      <div className="relative">
        <p className="display-xl">
          4<span className="serif-accent text-signal">0</span>4
        </p>
        <h1 className="mt-6 text-3xl">This door leads nowhere</h1>
        <p className="mt-3 text-graphite">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/" className="btn-primary mt-8">
          Go home
        </Link>
      </div>
    </main>
  );
}
