import type { Metadata } from "next";
import { getOwnProject, requireUser } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import type { Message } from "@/lib/types";
import { MessageThread } from "@/components/MessageThread";
import { OwnerMessageForm } from "@/components/OwnerMessageForm";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Messages" : "Meldinger" };
}

export default async function MessagesPage(props: PageProps<"/dashboard/projects/[id]/meldinger">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { supabase } = await requireUser();
  const { lang } = await getUi();
  const en = lang === "en";
  const { data, error } = await supabase.from("messages").select("id, author_role, author_name, body, created_at").eq("project_id", id).order("created_at", { ascending: true }).limit(500);
  const messages = (data ?? []) as Message[];
  // Åpnet = lest
  if (!error && messages.some((m) => m.author_role === "client" && (!p.messages_read_at || m.created_at > p.messages_read_at))) {
    await supabase.from("projects").update({ messages_read_at: new Date().toISOString() }).eq("id", id);
  }

  return (
    <div className="stack" style={{ gap: 20, maxWidth: 820 }}>
      <div className="stack-sm" style={{ gap: 4 }}>
        <h2>{en ? "Messages" : "Meldinger"}</h2>
        <p className="muted small">
          {en
            ? `Questions and updates between you and ${p.client_name || "the client"}. The client writes from the client page, without an account.`
            : `Spørsmål og oppdateringer mellom deg og ${p.client_name || "kunden"}. Kunden skriver fra kundesiden, uten konto.`}
        </p>
      </div>
      {error ? (
        <p className="card-flat small">{en ? "Messages need a database update (0005). Run the SQL in Supabase first." : "Meldinger krever en databaseoppdatering (0005). Kjør SQL-en i Supabase først."}</p>
      ) : (
        <section className="card stack">
          <MessageThread messages={messages} mine="owner" lang={lang} empty={en ? "No messages yet. Write the first one, for example a status update." : "Ingen meldinger ennå. Skriv den første, for eksempel en statusoppdatering."} />
          <OwnerMessageForm projectId={id} lang={lang} hasEmail={!!p.client_email} />
        </section>
      )}
    </div>
  );
}
