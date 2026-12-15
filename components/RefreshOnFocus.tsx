"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Henter siden på nytt når fanen får fokus igjen, f.eks. etter at brukeren
// har endret abonnementet i Stripe-portalen i en annen fane.
export default function RefreshOnFocus() {
  const router = useRouter();
  useEffect(() => {
    const now = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", now);
    window.addEventListener("focus", now);
    return () => { document.removeEventListener("visibilitychange", now); window.removeEventListener("focus", now); };
  }, [router]);
  return null;
}
