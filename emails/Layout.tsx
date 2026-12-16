import type { ReactNode } from "react";
import { badgeText } from "@/lib/badge";
import { Body, Button, Container, Head, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";

// Felles ramme for alle e-poster: krem bakgrunn, hvitt kort med svart kant, én blå knapp.
export const C = { cream: "#FFFDF2", ink: "#000000", muted: "#55554F", line: "#E4E1D6", blue: "#1D4ED8", white: "#FFFFFF" };
const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export type Lang = "nb" | "en";

export function Layout(props: {
  lang: Lang;
  preview: string;
  sender: string; // studio eller «Pintrail»
  children: ReactNode;
  cta?: { label: string; url: string };
  footer: string;
  badge?: string; // lenke til «Laget med Pintrail», kun for kunde-e-poster på Gratis/Solo
}) {
  const { lang, preview, sender, children, cta, footer, badge } = props;
  return (
    <Html lang={lang}>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: "32px 12px", backgroundColor: C.cream, fontFamily: font, color: C.ink }}>
        <Container style={{ maxWidth: 560, margin: "0 auto" }}>
          <Text style={{ margin: "0 0 16px 4px", fontSize: 15, fontWeight: 600, color: C.ink }}>{sender}</Text>
          <Section style={{ backgroundColor: C.white, border: `1.5px solid ${C.ink}`, borderRadius: 12, padding: "32px 28px" }}>
            {children}
            {cta && (
              <>
                <Section style={{ margin: "28px 0 0" }}>
                  <Button
                    href={cta.url}
                    style={{ backgroundColor: C.blue, color: C.white, border: `1.5px solid ${C.ink}`, borderRadius: 999, padding: "13px 22px", fontSize: 15, fontWeight: 600, textDecoration: "none", display: "inline-block" }}
                  >
                    {cta.label}
                  </Button>
                </Section>
                <Text style={{ margin: "16px 0 0", fontSize: 12, lineHeight: "18px", color: C.muted }}>
                  {lang === "en" ? "Button not working? Copy this link:" : "Virker ikke knappen? Kopier denne lenken:"}
                  <br />
                  <Link href={cta.url} style={{ color: C.blue, wordBreak: "break-all" }}>{cta.url}</Link>
                </Text>
              </>
            )}
          </Section>
          <Text style={{ margin: "20px 4px 0", fontSize: 12, lineHeight: "18px", color: C.muted }}>
            {footer}
            <br />
            {lang === "en" ? "This email cannot be replied to." : "Denne e-posten kan ikke besvares."}
            {badge && (
              <>
                <br />
                <Link href={badge} target="_blank" style={{ color: C.muted }}>{badgeText(lang)}</Link>
              </>
            )}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function H(props: { children: ReactNode }) {
  return <Text style={{ margin: 0, fontSize: 24, lineHeight: "30px", fontWeight: 600, letterSpacing: "-0.01em" }}>{props.children}</Text>;
}

export function P(props: { children: ReactNode; muted?: boolean }) {
  return <Text style={{ margin: "12px 0 0", fontSize: 16, lineHeight: "25px", color: props.muted ? C.muted : C.ink }}>{props.children}</Text>;
}

// Nummererte steg, samme nål-tall som i appen.
export function Steps(props: { items: { title: string; text: string }[] }) {
  return (
    <Section style={{ margin: "24px 0 0" }}>
      {props.items.map((s, i) => (
        <table key={i} role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", margin: i ? "14px 0 0" : 0 }}>
          <tbody>
            <tr>
              <td style={{ width: 36, verticalAlign: "top" }}>
                <div style={{ width: 24, height: 24, lineHeight: "24px", borderRadius: 999, backgroundColor: C.ink, color: C.cream, fontSize: 12, fontWeight: 600, textAlign: "center" }}>{i + 1}</div>
              </td>
              <td style={{ verticalAlign: "top" }}>
                <Text style={{ margin: 0, fontSize: 15, lineHeight: "22px", fontWeight: 600 }}>{s.title}</Text>
                <Text style={{ margin: "2px 0 0", fontSize: 14, lineHeight: "21px", color: C.muted }}>{s.text}</Text>
              </td>
            </tr>
          </tbody>
        </table>
      ))}
    </Section>
  );
}

// Fakta i et lite rutenett (prosjekt, runde osv.).
export function Facts(props: { rows: [string, string][] }) {
  return (
    <Section style={{ margin: "24px 0 0", borderTop: `1px solid ${C.line}` }}>
      {props.rows.map(([k, v]) => (
        <table key={k} role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", borderBottom: `1px solid ${C.line}` }}>
          <tbody>
            <tr>
              <td style={{ padding: "10px 0", width: 140, fontSize: 13, color: C.muted, verticalAlign: "top" }}>{k}</td>
              <td style={{ padding: "10px 0", fontSize: 14, fontWeight: 600, verticalAlign: "top" }}>{v}</td>
            </tr>
          </tbody>
        </table>
      ))}
    </Section>
  );
}

export const Divider = () => <Hr style={{ borderColor: C.line, margin: "24px 0 0" }} />;
