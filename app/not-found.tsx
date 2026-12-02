import Link from 'next/link';
import Image from 'next/image';

export default function NotFound() {
  return (
    <div className="app-shell items-center justify-center px-6 py-12">
      <div className="w-full max-w-md text-center fade-up">
        <Link href="/" className="inline-block">
          <Image
            src="/logo/logo_black_small.png"
            alt="Bro"
            width={108}
            height={36}
            className="mx-auto mb-6 h-10 w-auto"
            priority
          />
        </Link>

        <div className="surface rounded-[1.75rem] p-8 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
            404
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--ink)]">
            Page not found
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
            The page you&apos;re looking for doesn&apos;t exist or may have moved.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href="/" className="btn-primary text-sm">
              Go home
            </Link>
            <Link href="/protected" className="btn-secondary text-sm">
              Open dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
