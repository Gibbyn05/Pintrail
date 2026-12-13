"use client";
import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/dashboard/actions";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile, logo }: { profile: Profile; logo: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="stack" style={{ maxWidth: 560 }}>
      <label className="field">
        <span>Firmanavn</span>
        <input className="input" name="studio_name" required maxLength={80} defaultValue={profile.studio_name} />
        <span className="hint">Vises i kundeportalen, i e-poster til kunden og i kommentarpanelet.</span>
      </label>
      <div className="field">
        <span className="label">Logo</span>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="Logoen din" style={{ maxHeight: 56, maxWidth: 220, objectFit: "contain", alignSelf: "flex-start" }} />
        )}
        <input className="input" type="file" name="logo" accept="image/png,image/jpeg,image/svg+xml,image/webp" aria-label="Last opp logo" />
        <span className="hint">PNG, JPG, SVG eller WebP, maks 2 MB.</span>
        {logo && <label className="row small"><input type="checkbox" name="remove_logo" /> Fjern logoen</label>}
      </div>
      <label className="field" style={{ maxWidth: 260 }}>
        <span>Standardspråk for nye prosjekter</span>
        <select className="select" name="language" defaultValue={profile.language}>
          <option value="nb">Norsk</option>
          <option value="en">Engelsk</option>
        </select>
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="ok" role="status">{state.ok}</p>}
      <div><button className="btn btn-primary" disabled={pending}>{pending ? "Lagrer …" : "Lagre"}</button></div>
    </form>
  );
}
