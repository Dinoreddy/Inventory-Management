import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-black p-4">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl">
          Inventory Management App
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Streamline your inventory tracking with our modern, easy-to-use platform. 
          Manage stock, track orders, and gain insights effortlessly.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            href="/auth/sign-in"
            className="rounded-md bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Sign In
          </Link>
          <Link
            href="#"
            className="text-sm font-semibold leading-6 text-zinc-900 dark:text-zinc-50 hover:underline"
          >
            Learn more <span aria-hidden="true">→</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
