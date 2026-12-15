import type { Lang, Message } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";

// Tråden vises likt for begge parter: egne meldinger til høyre.
export function MessageThread({ messages, mine, lang, empty }: { messages: Pick<Message, "id" | "author_role" | "author_name" | "body" | "created_at">[]; mine: "client" | "owner"; lang: Lang; empty: string }) {
  if (!messages.length) return <p className="small muted thread-empty">{empty}</p>;
  return (
    <ol className="thread">
      {messages.map((m) => (
        <li key={m.id} className={m.author_role === mine ? "is-mine" : ""}>
          <span className="thread-meta"><strong>{m.author_name}</strong> · {formatDateTime(m.created_at, lang)}</span>
          <p className="thread-body">{m.body}</p>
        </li>
      ))}
    </ol>
  );
}
