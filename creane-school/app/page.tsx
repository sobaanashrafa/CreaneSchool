export default function Home() {
  return (
    <main className="min-h-[100svh] grid place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white/70 dark:bg-black/30 backdrop-blur-xl shadow-xl border border-black/5 dark:border-white/10 p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Creane School</h1>
        <p className="text-sm opacity-80">Sign in to access your dashboard.</p>
        <a href="/login" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-3 font-medium transition-all active:scale-[.98]">
          Continue to Login
        </a>
      </div>
    </main>
  );
}
