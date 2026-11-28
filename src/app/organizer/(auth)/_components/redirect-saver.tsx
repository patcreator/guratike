"use client";
import { useEffect } from "react";
import { REDIRECT_KEY } from "@/lib/auth/redirect";

export function RedirectSaver({ target }: { target: string | null }) {
  useEffect(() => {
    if (target) sessionStorage.setItem(REDIRECT_KEY, target);
  }, [target]);
  return null;
}