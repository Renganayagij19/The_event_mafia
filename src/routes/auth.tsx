import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { claimFirstAdmin, getAdminSetupStatus } from "@/lib/admin.functions";
import emblem from "@/assets/the-event-mafia-emblem.png.asset.json";

const setupQuery = queryOptions({ queryKey: ["admin-setup"], queryFn: () => getAdminSetupStatus() });
const credentials = z.object({ email: z.string().trim().email("Enter a valid email address").max(255), password: z.string().min(10, "Use at least 10 characters").max(72) });

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Owner Sign In — The Event Mafia" }, { name: "robots", content: "noindex, nofollow" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(setupQuery),
  component: AuthPage,
});

function AuthPage() {
  const { data } = useSuspenseQuery(setupQuery);
  const [mode, setMode] = useState<"signin" | "setup">(data.needsSetup ? "setup" : "signin");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const claim = useServerFn(claimFirstAdmin);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    void supabase.auth.getUser().then(({ data: current }) => setSignedIn(!!current.user));
  }, []);

  async function completeOwnerAccess() {
    const result = await claim();
    if (!result.isAdmin) {
      await supabase.auth.signOut();
      setSignedIn(false);
      throw new Error("This account does not have owner access.");
    }
    await queryClient.invalidateQueries({ queryKey: ["admin-setup"] });
    await navigate({ to: "/admin" });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your sign-in details.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "setup") {
        const { data: signup, error: signupError } = await supabase.auth.signUp({ email: parsed.data.email, password: parsed.data.password });
        if (signupError) throw new Error(signupError.message);
        if (!signup.session) {
          setNotice("Check your email to confirm the account, then return here and sign in.");
          setMode("signin");
          return;
        }
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword(parsed.data);
        if (signinError) throw new Error("The email or password is incorrect.");
      }
      await completeOwnerAccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <section className="w-full max-w-md rounded-sm border border-border bg-card p-7 md:p-9">
        <Link to="/" className="flex items-center justify-center gap-3" aria-label="The Event Mafia home">
          <img src={emblem.url} alt="The Event Mafia gold emblem" className="h-20 w-14 object-contain" />
          <span className="font-display text-xl gold-shimmer">THE EVENT MAFIA</span>
        </Link>
        <h1 className="mt-8 text-center text-3xl">{mode === "setup" ? "Create the owner account" : "Owner sign in"}</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">{mode === "setup" ? "This one-time setup is available only until the first owner account is created." : "Access enquiries, media and basic website text."}</p>
        {signedIn ? <div className="mt-7 text-center">
          <p className="text-sm text-muted-foreground">You are signed in. Continue to verify owner access.</p>
          <button disabled={busy} onClick={() => { setBusy(true); setError(""); void completeOwnerAccess().catch((cause) => setError(cause instanceof Error ? cause.message : "Could not verify owner access.")).finally(() => setBusy(false)); }} className="mt-5 min-h-12 w-full rounded-sm bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground hover:bg-gold-soft disabled:opacity-60">{busy ? "Please wait…" : "Continue to owner area"}</button>
        </div> : <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
          <label className="block text-sm">Email address
            <input name="email" type="email" autoComplete="email" required maxLength={255} defaultValue={mode === "setup" ? "theeventmafia2026@gmail.com" : ""} className="mt-2 min-h-12 w-full rounded-sm border border-input bg-background px-4 outline-none focus:border-gold" />
          </label>
          <label className="block text-sm">Password
            <input name="password" type="password" autoComplete={mode === "setup" ? "new-password" : "current-password"} required minLength={10} maxLength={72} className="mt-2 min-h-12 w-full rounded-sm border border-input bg-background px-4 outline-none focus:border-gold" />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-gold-soft">{notice}</p>}
          <button disabled={busy} className="min-h-12 w-full rounded-sm bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground hover:bg-gold-soft disabled:opacity-60">
            {busy ? "Please wait…" : mode === "setup" ? "Create owner account" : "Sign in"}
          </button>
        </form>}
        {error && signedIn && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        {!signedIn && data.needsSetup && mode === "signin" && <button onClick={() => { setMode("setup"); setError(""); setNotice(""); }} className="mt-5 min-h-11 w-full text-sm text-gold">First-time owner setup</button>}
        <Link to="/" className="mt-5 flex min-h-11 items-center justify-center text-sm text-muted-foreground hover:text-gold">Return to website</Link>
      </section>
    </main>
  );
}
