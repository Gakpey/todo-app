import type { Metadata } from "next";
import { signIn } from "@/app/auth/actions";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <AuthForm mode="login" action={signIn} />;
}
