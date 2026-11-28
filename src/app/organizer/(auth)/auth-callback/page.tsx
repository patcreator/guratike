"use client";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { REDIRECT_KEY, sanitizeRedirect } from "@/lib/auth/redirect";
import { useI18n } from "@/lib/i18n/provider";

export default function AuthCallback() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/organizer/login");
      return;
    }
    const stored = sanitizeRedirect(sessionStorage.getItem(REDIRECT_KEY));
    const fromQuery = sanitizeRedirect(new URLSearchParams(window.location.search).get("next"));
    sessionStorage.removeItem(REDIRECT_KEY);
    router.replace(stored ?? fromQuery ?? "/organizer/welcome");
  }, [isLoaded, isSignedIn, router]);

  return <p className="p-8 text-center text-muted">{t("common.signingIn")}</p>;
}