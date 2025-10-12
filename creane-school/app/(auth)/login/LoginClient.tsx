"use client";

import { useState, useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { z } from "zod";
import { useRouter } from "next/navigation";

const schema = z.object({
  identifier: z.string().min(1, "Required"),
  password: z.string().min(1, "Required"),
});

export default function LoginClient() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setError(null);

    const isEmail = /@/.test(form.identifier);
    const domain = process.env.NEXT_PUBLIC_APP_DOMAIN || "creane.school";
    const email = isEmail ? form.identifier : `${form.identifier}@${domain}`;

    startTransition(async () => {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: form.password,
      });

      if (signInError || !data.session) {
        setError(signInError?.message ?? "Invalid credentials");
        return;
      }

      router.replace("/dashboard");
    });
  }

  return (
    <main className="min-h-[100svh] grid place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white/70 dark:bg-black/30 backdrop-blur-xl shadow-xl border border-black/5 dark:border-white/10 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Welcome to Creane School</h1>
          <p className="text-sm opacity-80">Sign in with your email or ID.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email or Student ID</label>
            <input
              className="w-full rounded-xl border bg-white/80 dark:bg-black/30 px-4 py-3 outline-none focus:ring-2 ring-blue-500 transition"
              placeholder="e.g. class10A1 or teacher@school.com"
              value={form.identifier}
              onChange={(e) => setForm((f) => ({ ...f, identifier: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              className="w-full rounded-xl border bg-white/80 dark:bg-black/30 px-4 py-3 outline-none focus:ring-2 ring-blue-500 transition"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-3 font-medium transition-all active:scale-[.98] disabled:opacity-60"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
