"use client";
import { useEffect, useRef } from "react";

// Sender videre til Stripe Checkout med en gang, med en knapp som reserve.
export default function AutoSubmit({ plan, period, label }: { plan: string; period: string; label: string }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { ref.current?.requestSubmit(); }, []);
  return (
    <form ref={ref} method="post" action="/api/stripe/checkout">
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="period" value={period} />
      <button className="btn btn-primary">{label}</button>
    </form>
  );
}
