"use server";

import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { AuthFormState } from "@/components/AuthForm";
import { createClient } from "@/lib/supabase/server";
import { normalizeEmail, validateCredentials } from "@/lib/validation";

const EMAIL_TAKEN = "An account with this email already exists.";

function readCredentials(formData: FormData) {
  const field = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return { email: normalizeEmail(field("email")), password: field("password") };
}

/** Maps Supabase auth errors to messages that are safe and useful to show. */
function messageFor(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Wrong email or password.";
    case "user_already_exists":
    case "email_exists":
      return EMAIL_TAKEN;
    case "email_not_confirmed":
      return "Confirm your email address first, then log in.";
    case "email_address_invalid":
    case "validation_failed":
      return "Enter a valid email address.";
    case "weak_password":
      return "Choose a stronger password.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a moment and try again.";
    default:
      console.error("Supabase auth error:", error.code, error.status);
      return "Something went wrong. Please try again.";
  }
}

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);
  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: messageFor(error), email };

  if (!data.session) {
    // The project requires email confirmation. Supabase then hides duplicate
    // accounts by returning a user with no identities instead of an error.
    if (data.user?.identities?.length === 0) {
      return { error: EMAIL_TAKEN, email };
    }
    return {
      error: null,
      notice: "Check your email to confirm your account, then log in.",
      email,
    };
  }

  redirect("/");
}

export async function signIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);
  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: messageFor(error), email };

  redirect("/");
}

/** Use as a form action: `<form action={signOut}>`. */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  // "local" signs out this device only, and clears the session cookie even if
  // Supabase is unreachable.
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error("Supabase sign-out error:", error.code, error.status);
  redirect("/login");
}
