"use client";
import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/dashboard/actions";
import type { Lang, Profile } from "@/lib/types";
import { ui } from "@/lib/ui";

export function ProfileForm({ profile, logo, lang = "nb", canLogo = true, isOwner = true }: { profile: Profile; logo: string | null; lang?: Lang; canLogo?: boolean; isOwner?: boolean }) {
  const en = lang === "en";
  const tr = ui(lang);
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="stack" style={{ maxWidth: 560 }}>
      {isOwner && <>
      <label className="field">
        <span>{tr.studio}</span>
        <input className="input" name="studio_name" required maxLength={80} defaultValue={profile.studio_name} />
        <span className="hint">{tr.studioSettingsHint}</span>
      </label>
      {canLogo ? <div className="field">
        <span className="label">{tr.logo}</span>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt={tr.logoAlt} style={{ maxHeight: 56, maxWidth: 220, objectFit: "contain", alignSelf: "flex-start" }} />
        )}
        <input className="input" type="file" name="logo" accept="image/png,image/jpeg,image/svg+xml,image/webp" aria-label={tr.uploadLogo} />
        <span className="hint">{tr.logoHint}</span>
        {logo && <label className="row small"><input type="checkbox" name="remove_logo" /> {tr.removeLogo}</label>}
      </div> : (
        <div className="field">
          <span className="label">{tr.logo}</span>
          <p className="locked">{en ? "Your own logo in the client portal, emails and PDF is included in Solo and Agency. " : "Egen logo i kundeportalen, e-postene og PDF-en er med i Solo og Byrå. "}<a href="/dashboard/abonnement">{en ? "See plans" : "Se abonnementene"}</a></p>
        </div>
      )}
      </>}
      <div className="grid-2" style={{ maxWidth: 560 }}>
        {isOwner && <label className="field">
          <span>{tr.defaultLang}</span>
          <select className="select" name="language" defaultValue={profile.language}>
            <option value="nb">{tr.langNb}</option>
            <option value="en">{tr.langEn}</option>
          </select>
        </label>}
        <label className="field">
          <span>{tr.appLang}</span>
          <select className="select" name="ui_lang" defaultValue={lang}>
            <option value="nb">Norsk</option>
            <option value="en">English</option>
          </select>
          <span className="hint">{tr.appLangHint}</span>
        </label>
      </div>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="ok" role="status">{state.ok}</p>}
      <div><button className="btn btn-primary" disabled={pending}>{pending ? tr.saving : tr.save}</button></div>
    </form>
  );
}
