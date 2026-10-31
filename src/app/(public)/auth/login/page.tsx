import type { Metadata } from "next";

import { getDictionary } from "@/lib/i18n/get-dictionary";
import LoginScreen from "@/modules/auth/screens/login-screen";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getDictionary();
  return {
    title: dict.auth.metaTitle,
    description: dict.auth.metaDescription,
  };
}

export default function LoginPage() {
  return <LoginScreen />;
}
