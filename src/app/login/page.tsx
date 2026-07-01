import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h1 className="mb-1 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          Media Tracker
        </h1>
        <p className="mb-6 text-sm text-neutral-500 dark:text-neutral-400">
          Inserisci la password per accedere.
        </p>
        <LoginForm nextPath={next && next.startsWith("/") ? next : "/"} />
      </div>
    </div>
  );
}
