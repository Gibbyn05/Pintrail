import { Section, Text } from "@react-email/components";
import { C, Facts, H, Layout, P, Steps, type Lang } from "./Layout";
import { money, receiptDate, receiptText, SELLER, total, type Purchase } from "@/lib/receipt";

const PRIO = { nb: { low: "Lav", medium: "Middels", high: "Høy" }, en: { low: "Low", medium: "Medium", high: "High" } } as const;
const PRIO_COLOR = { low: "#6B6B66", medium: "#C2410C", high: "#B91C1C" } as const;
type Prio = keyof typeof PRIO_COLOR;

const viaPintrail = (lang: Lang, studio: string) =>
  lang === "en"
    ? `Sent by Pintrail on behalf of ${studio}.`
    : `Sendt via Pintrail på vegne av ${studio}.`;

// ---------- Til kunden ----------

export function ClientInvite(p: { badge?: string; lang: Lang; studio: string; project: string; url: string; hasQuestions: boolean }) {
  const en = p.lang === "en";
  const steps = [
    ...(p.hasQuestions ? [{ title: en ? "Send content" : "Send innhold", text: en ? "Answer the questions and upload text and images." : "Svar på spørsmålene og last opp tekst og bilder." }] : []),
    { title: en ? "Comment on the draft" : "Kommenter utkastet", text: en ? "Click right on the website where something should change." : "Klikk rett på nettsiden der noe skal endres." },
    { title: en ? "Approve" : "Godkjenn", text: en ? "When everything looks right, approve with one click." : "Når alt ser riktig ut, godkjenner du med ett klikk." },
  ];
  return (
    <Layout lang={p.lang} sender={p.studio} preview={en ? `Your page for ${p.project} is ready` : `Siden din for ${p.project} er klar`} cta={{ label: en ? "Open the project" : "Åpne prosjektet", url: p.url }} footer={viaPintrail(p.lang, p.studio)} badge={p.badge}>
      <H>{p.project}</H>
      <P>{en ? `${p.studio} has set up a page where you can follow the new website. You don't need an account. The link is yours, so keep it to yourself.` : `${p.studio} har laget en side der du følger arbeidet med den nye nettsiden. Du trenger ingen konto. Lenken er personlig, så ikke del den videre.`}</P>
      <Steps items={steps} />
    </Layout>
  );
}

export function ClientReminder(p: { badge?: string; lang: Lang; studio: string; project: string; missing: number; total: number; url: string }) {
  const en = p.lang === "en";
  const done = Math.max(0, p.total - p.missing);
  const pct = p.total ? Math.round((done / p.total) * 100) : 0;
  return (
    <Layout lang={p.lang} sender={p.studio} preview={en ? `${p.missing} left for ${p.project}` : `${p.missing} igjen til ${p.project}`} cta={{ label: en ? "Continue" : "Fortsett der du slapp", url: p.url }} footer={viaPintrail(p.lang, p.studio)} badge={p.badge}>
      <H>{en ? `${p.missing} ${p.missing === 1 ? "thing" : "things"} left for the website` : `${p.missing} ${p.missing === 1 ? "ting" : "ting"} igjen til nettsiden`}</H>
      <P>{en ? `${p.studio} is waiting for the last pieces for ${p.project}. It only takes a few minutes, and everything is saved as you go.` : `${p.studio} venter på det siste til ${p.project}. Det tar bare noen minutter, og alt lagres med en gang.`}</P>
      <Section style={{ margin: "24px 0 0" }}>
        <div style={{ height: 10, borderRadius: 999, border: `1.5px solid ${C.ink}`, backgroundColor: C.white, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: 10, backgroundColor: C.ink }} />
        </div>
        <Text style={{ margin: "8px 0 0", fontSize: 13, color: C.muted }}>{en ? `${done} of ${p.total} done` : `${done} av ${p.total} ferdig`}</Text>
      </Section>
    </Layout>
  );
}

export function questionsSubject(lang: Lang, studio: string, n: number) {
  return lang === "en"
    ? `${studio} has ${n === 1 ? "a new question" : `${n} new questions`} for you`
    : `${studio} har ${n === 1 ? "et nytt spørsmål" : `${n} nye spørsmål`} til deg`;
}

export function ClientQuestions(p: { badge?: string; lang: Lang; studio: string; project: string; count: number; titles: string[]; url: string }) {
  const en = p.lang === "en";
  const more = p.count - p.titles.length;
  return (
    <Layout lang={p.lang} sender={p.studio} preview={questionsSubject(p.lang, p.studio, p.count)} cta={{ label: en ? "Answer now" : "Svar nå", url: p.url }} footer={viaPintrail(p.lang, p.studio)} badge={p.badge}>
      <H>{en ? (p.count === 1 ? "A new question about the website" : `${p.count} new questions about the website`) : p.count === 1 ? "Et nytt spørsmål om nettsiden" : `${p.count} nye spørsmål om nettsiden`}</H>
      <P>{en ? `${p.studio} needs a little more from you for ${p.project}. It only takes a few minutes, and everything is saved as you go.` : `${p.studio} trenger litt mer fra deg til ${p.project}. Det tar bare noen minutter, og alt lagres med en gang.`}</P>
      <Section style={{ margin: "20px 0 0" }}>
        {p.titles.map((title, i) => (
          <Text key={i} style={{ margin: "0 0 8px", padding: "10px 14px", fontSize: 15, color: C.ink, backgroundColor: C.white, border: `1.5px solid ${C.ink}`, borderRadius: 10 }}>{title}</Text>
        ))}
        {more > 0 && <Text style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>{en ? `+ ${more} more` : `+ ${more} til`}</Text>}
      </Section>
    </Layout>
  );
}

export function ClientResolved(p: { badge?: string; lang: Lang; studio: string; project: string; count: number; url: string }) {
  const en = p.lang === "en";
  return (
    <Layout lang={p.lang} sender={p.studio} preview={en ? `${p.studio} made your changes` : `${p.studio} har gjort endringene dine`} cta={{ label: en ? "See the changes" : "Se endringene", url: p.url }} footer={viaPintrail(p.lang, p.studio)} badge={p.badge}>
      <H>{en ? (p.count === 1 ? "Your comment is fixed" : `${p.count} comments are fixed`) : p.count === 1 ? "Kommentaren din er rettet" : `${p.count} kommentarer er rettet`}</H>
      <P>{en ? `${p.studio} has made the changes you asked for on ${p.project}. Take a look and comment again if something is still not right.` : `${p.studio} har gjort endringene du ba om på ${p.project}. Ta en titt, og kommenter igjen om noe fortsatt ikke stemmer.`}</P>
    </Layout>
  );
}

export function ClientMessages(p: { badge?: string; lang: Lang; studio: string; project: string; messages: { body: string }[]; count: number; url: string }) {
  const en = p.lang === "en";
  const more = p.count - p.messages.length;
  return (
    <Layout lang={p.lang} sender={p.studio} preview={en ? `New message from ${p.studio}` : `Ny melding fra ${p.studio}`} cta={{ label: en ? "Reply" : "Svar", url: p.url }} footer={viaPintrail(p.lang, p.studio)} badge={p.badge}>
      <H>{en ? (p.count === 1 ? `A message from ${p.studio}` : `${p.count} messages from ${p.studio}`) : p.count === 1 ? `En melding fra ${p.studio}` : `${p.count} meldinger fra ${p.studio}`}</H>
      <P muted>{p.project}</P>
      <MessageBoxes messages={p.messages} />
      {more > 0 && <Text style={{ margin: "10px 0 0", fontSize: 13, color: C.muted }}>{en ? `+ ${more} more` : `+ ${more} til`}</Text>}
    </Layout>
  );
}

function MessageBoxes({ messages }: { messages: { body: string }[] }) {
  return (
    <Section style={{ margin: "20px 0 0" }}>
      {messages.map((m, i) => (
        <Text key={i} style={{ margin: i ? "10px 0 0" : 0, padding: "12px 14px", fontSize: 15, lineHeight: "22px", color: C.ink, backgroundColor: C.white, border: `1px solid ${C.line}`, borderRadius: 10, whiteSpace: "pre-wrap" }}>{m.body}</Text>
      ))}
    </Section>
  );
}

// ---------- Til selgeren (på språket som er lagret på kontoen) ----------

export function OwnerComments(p: { lang: Lang; actor: string; count: number; project: string; url: string; comments: { body: string; priority: Prio; page: string }[] }) {
  const en = p.lang === "en";
  const more = p.count - p.comments.length;
  return (
    <Layout lang={p.lang} sender="Pintrail" preview={en ? `${p.actor} commented on ${p.project}` : `${p.actor} har kommentert ${p.project}`} cta={{ label: en ? "View comments" : "Se kommentarene", url: p.url }} footer={en ? "You're getting this email because you own the project in Pintrail. Comments are grouped, so you get one email instead of many." : "Du får denne e-posten fordi du eier prosjektet i Pintrail. Kommentarer samles, så du får én e-post i stedet for mange."}>
      <H>{en ? (p.count === 1 ? `${p.actor} added a comment` : `${p.actor} added ${p.count} comments`) : p.count === 1 ? `${p.actor} har lagt til en kommentar` : `${p.actor} har lagt til ${p.count} kommentarer`}</H>
      <P muted>{p.project}</P>
      {p.comments.length > 0 && (
        <Section style={{ margin: "20px 0 0" }}>
          {p.comments.map((c, i) => (
            <Section key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: "12px 14px", margin: i ? "10px 0 0" : 0 }}>
              <Text style={{ margin: 0, fontSize: 12, color: C.muted }}>
                <span style={{ color: PRIO_COLOR[c.priority], fontWeight: 600 }}>{PRIO[p.lang][c.priority]}</span> · {c.page}
              </Text>
              <Text style={{ margin: "4px 0 0", fontSize: 15, lineHeight: "22px" }}>{c.body}</Text>
            </Section>
          ))}
          {more > 0 && <Text style={{ margin: "10px 0 0", fontSize: 13, color: C.muted }}>{en ? `+ ${more} more` : `+ ${more} til`}</Text>}
        </Section>
      )}
    </Layout>
  );
}

export function ownerMessagesSubject(lang: Lang, actor: string, n: number) {
  return lang === "en"
    ? n === 1 ? `New message from ${actor}` : `${n} new messages from ${actor}`
    : n === 1 ? `Ny melding fra ${actor}` : `${n} nye meldinger fra ${actor}`;
}

export function OwnerMessages(p: { lang: Lang; actor: string; count: number; project: string; url: string; messages: { body: string }[] }) {
  const en = p.lang === "en";
  const more = p.count - p.messages.length;
  return (
    <Layout lang={p.lang} sender="Pintrail" preview={en ? `${p.actor} wrote to you about ${p.project}` : `${p.actor} har skrevet til deg om ${p.project}`} cta={{ label: en ? "Reply" : "Svar", url: p.url }} footer={en ? "You're getting this email because you own the project in Pintrail. Messages are grouped, so you get one email instead of many." : "Du får denne e-posten fordi du eier prosjektet i Pintrail. Meldinger samles, så du får én e-post i stedet for mange."}>
      <H>{ownerMessagesSubject(p.lang, p.actor, p.count)}</H>
      <P muted>{p.project}</P>
      <MessageBoxes messages={p.messages} />
      {more > 0 && <Text style={{ margin: "10px 0 0", fontSize: 13, color: C.muted }}>{en ? `+ ${more} more` : `+ ${more} til`}</Text>}
    </Layout>
  );
}

export function OwnerApproved(p: { lang: Lang; name: string; what: string; project: string; round: number; rounds: number; when: string; url: string }) {
  const en = p.lang === "en";
  const extra = p.round > p.rounds;
  const title = en ? `${p.name} approved ${p.what}` : `${p.name} har godkjent ${p.what}`;
  const round = en
    ? `${p.round} of ${p.rounds} included${extra ? " (extra work)" : ""}`
    : `${p.round} av ${p.rounds} avtalte${extra ? " (tilleggsarbeid)" : ""}`;
  return (
    <Layout lang={p.lang} sender="Pintrail" preview={title} cta={{ label: en ? "View approval" : "Se godkjenningen", url: p.url }} footer={en ? "The receipt with time, IP address and device is ready as a PDF in the project." : "Kvitteringen med tidspunkt, IP-adresse og enhet ligger klar som PDF i prosjektet."}>
      <H>{title}</H>
      <P muted>{p.project}</P>
      <Facts rows={[[en ? "Time" : "Tidspunkt", p.when], [en ? "Revision round" : "Endringsrunde", round]]} />
    </Layout>
  );
}

// ---------- Kvittering for kjøp av Pintrail ----------

export function PurchaseReceipt(p: { purchase: Purchase; url: string }) {
  const { purchase } = p;
  const en = purchase.lang === "en";
  const t = receiptText[purchase.lang];
  const sum = money(total(purchase.items), purchase.lang, purchase.currency);
  return (
    <Layout lang={purchase.lang} sender="Pintrail" preview={en ? `Receipt ${purchase.order}: ${sum}` : `Kvittering ${purchase.order}: ${sum}`} cta={{ label: en ? "Open Pintrail" : "Åpne Pintrail", url: p.url }} footer={`${SELLER.name}, ${t.orgNo} ${SELLER.orgNo}. ${en ? "Questions?" : "Spørsmål?"} ${SELLER.contact}`}>
      <H>{t.thanks}</H>
      <P>{en ? "Here is your receipt. Keep this email for your records." : "Her er kvitteringen din. Ta vare på denne e-posten."}</P>
      <Section style={{ margin: "24px 0 0", border: `1.5px solid ${C.ink}`, borderRadius: 8, padding: "20px 20px 16px", fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>
        <Text style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: 2, textAlign: "center" }}>PINTRAIL</Text>
        <Text style={{ margin: "2px 0 0", fontSize: 12, color: C.muted, textAlign: "center" }}>{t.order} {purchase.order} · {receiptDate(purchase.date, purchase.lang)}</Text>
        <div style={{ borderTop: `1px dashed ${C.muted}`, margin: "14px 0" }} />
        <table width="100%" cellPadding={0} cellSpacing={0} role="presentation" style={{ fontSize: 13, lineHeight: "20px" }}>
          <tbody>
            {purchase.items.map((i) => (
              <tr key={i.name}>
                <td>{i.quantity} × {i.name}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{money(i.quantity * i.price, purchase.lang, purchase.currency)}</td>
              </tr>
            ))}
            <tr><td colSpan={2}><div style={{ borderTop: `1px dashed ${C.muted}`, margin: "10px 0" }} /></td></tr>
            <tr style={{ fontWeight: 700, fontSize: 15 }}>
              <td>{t.total}</td>
              <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{sum}</td>
            </tr>
          </tbody>
        </table>
        <Text style={{ margin: "10px 0 0", fontSize: 12, color: C.muted }}>{t.noVat}</Text>
        {(purchase.buyer || purchase.email) && <Text style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>{t.paidBy} {purchase.buyer || purchase.email}</Text>}
      </Section>
    </Layout>
  );
}

// ---------- Invitasjon til team (Byrå) ----------

export function TeamInvite(p: { lang: Lang; studio: string; inviter: string; url: string }) {
  const en = p.lang === "en";
  return (
    <Layout lang={p.lang} sender="Pintrail" preview={en ? `Join ${p.studio} in Pintrail` : `Bli med i ${p.studio} i Pintrail`} cta={{ label: en ? "Accept the invitation" : "Godta invitasjonen", url: p.url }} footer={en ? "The invitation expires in 7 days." : "Invitasjonen gjelder i 7 dager."}>
      <H>{en ? `Join ${p.studio}` : `Bli med i ${p.studio}`}</H>
      <P>{en ? `${p.inviter} has invited you to work on ${p.studio}'s projects in Pintrail. You'll see the same projects, comments and approvals as the rest of the team.` : `${p.inviter} har invitert deg til å jobbe med prosjektene til ${p.studio} i Pintrail. Du ser de samme prosjektene, kommentarene og godkjenningene som resten av teamet.`}</P>
      <P muted>{en ? "Use this email address when you sign up or log in." : "Bruk denne e-postadressen når du lager konto eller logger inn."}</P>
    </Layout>
  );
}
