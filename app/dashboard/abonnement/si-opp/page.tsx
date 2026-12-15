import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { CancelForm } from "./CancelForm";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Cancel plan" : "Si opp abonnementet" };
}

export default async function CancelPage() {
  const ws = await getWorkspace();
  const { lang } = await getUi();
  if (!ws.isOwner || !ws.profile.stripe_subscription_id) redirect("/dashboard/abonnement");
  const en = lang === "en";
  return (
    <>
      <div className="page-head">
        <div className="stack-sm">
          <h1>{en ? "Why are you leaving us?" : "Hvorfor forlot du oss?"}</h1>
          <p className="muted small">
            {en
              ? "Your plan stays active until the period you've paid for ends. Your answer helps us make Pintrail better."
              : "Abonnementet varer ut perioden du har betalt for. Svaret ditt hjelper oss å gjøre Pintrail bedre."}
          </p>
        </div>
      </div>
      <CancelForm lang={lang} renews={ws.profile.plan_renews_at} />
    </>
  );
}
