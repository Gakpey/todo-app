"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/lib/types";

/** FormState plus what the auth forms need to re-render after a submit. */
export type AuthFormState = FormState & {
  /** Non-error message, e.g. "check your email". */
  notice?: string;
  /** Submitted email, so the user does not have to retype it. */
  email?: string;
};

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
};

const COPY = {
  login: {
    title: "Log in",
    pending: "Logging in…",
    autoComplete: "current-password",
    prompt: "No account yet?",
    linkText: "Sign up",
    href: "/signup",
  },
  signup: {
    title: "Sign up",
    pending: "Signing up…",
    autoComplete: "new-password",
    prompt: "Already have an account?",
    linkText: "Log in",
    href: "/login",
  },
} as const;

const inputClass =
  "min-h-11 w-full rounded border border-black/30 bg-transparent px-3 text-base dark:border-white/30";

export default function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    action,
    { error: null },
  );
  const copy = COPY[mode];
  const describedBy = state.error ? "auth-error" : undefined;

  return (
    <main className="mx-auto w-full max-w-sm p-4 pt-16">
      <h1 className="text-2xl font-semibold">{copy.title}</h1>

      {/* noValidate: the server action owns validation, so messages match everywhere. */}
      <form action={formAction} noValidate className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email}
            aria-describedby={describedBy}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            autoComplete={copy.autoComplete}
            required
            aria-describedby={describedBy}
            className={inputClass}
          />
        </label>

        {state.error && (
          <p
            id="auth-error"
            role="alert"
            className="text-sm text-red-700 dark:text-red-400"
          >
            {state.error}
          </p>
        )}
        {state.notice && (
          <p role="status" className="text-sm">
            {state.notice}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded bg-foreground px-4 font-medium text-background disabled:opacity-60"
        >
          {pending ? copy.pending : copy.title}
        </button>
      </form>

      <p className="mt-4 text-sm">
        {copy.prompt}{" "}
        <Link href={copy.href} className="inline-block py-3 underline">
          {copy.linkText}
        </Link>
      </p>
    </main>
  );
}
