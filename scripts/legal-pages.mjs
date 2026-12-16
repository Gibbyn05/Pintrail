// Lager vilkårene og databehandleravtalen (norsk og engelsk) med samme topp og bunn som personvernsiden.
// Kjør etter endringer her:  node scripts/legal-pages.mjs
// Teksten ligger i denne filen. Plassholdere som må fylles ut er merket med <mark>.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://pintrail.io";
export const TERMS_VERSION = "2026-12-16";

const P = {
  nb: {
    company: "Nerlandsrem Systems", org: "938 135 371", mail: "privacy@pintrail.io", support: "support@pintrail.io",
    todoAddr: "Julsundet 237C, <mark>[postnummer og sted – fylles inn]</mark>", todoForm: "<mark>[ORGANISASJONSFORM – fylles inn]</mark>",
  },
  en: {
    company: "Nerlandsrem Systems", org: "938 135 371", mail: "privacy@pintrail.io", support: "support@pintrail.io",
    todoAddr: "Julsundet 237C, <mark>[postcode and place – to be filled in]</mark>", todoForm: "<mark>[LEGAL FORM – to be filled in]</mark>",
  },
};

const toc = (items) => items.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("\n        ");
const sec = (id, h, body) => `      <section id="${id}">\n        <h2>${h}</h2>\n${body.trim().split("\n").map((l) => "        " + l).join("\n")}\n      </section>\n`;

// ---------------------------------------------------------------- VILKÅR (norsk)
const termsNb = () => {
  const c = P.nb;
  const S = [
    ["avtalen", "Avtalen og partene", `
<p>Disse vilkårene gjelder mellom <strong>${c.company}</strong>, org.nr. ${c.org}, ${c.todoForm}, ${c.todoAddr} («Pintrail», «vi») og den som oppretter en konto («du», «kunden»). Pintrail er en tjeneste for bedrifter og selvstendig næringsdrivende, ikke for forbrukere.</p>
<p>Når du oppretter en konto, bekrefter du at du handler på vegne av en virksomhet (eller som næringsdrivende), at du er myndig, og at du har fullmakt til å inngå avtalen på virksomhetens vegne. Avtalen består av disse vilkårene, <a href="/no/databehandleravtale">databehandleravtalen</a> og <a href="/no/personvern">personvernerklæringen</a>. Går de ut på noe ulikt, gjelder databehandleravtalen for behandling av personopplysninger i prosjektene dine, og ellers disse vilkårene.</p>`],
    ["tjenesten", "Tjenesten", `
<p>Pintrail er en kundeportal for webdesignere og byråer. Du kan samle inn innhold fra kunder, la kunder skrive kommentarer rett på en nettside eller skisse, og få en formell godkjenning med kvittering. Kundene dine trenger ikke konto. De bruker hemmelige lenker du sender dem.</p>
<p>Kommentarvisningen («viewer») henter en nettside du oppgir og viser den på et eget Pintrail-domene med kommentarpanelet oppå. Ingenting legges på den ekte nettsiden. Funksjonene, planene og grensene står på <a href="/no/pris">prissiden</a>. Vi utvikler tjenesten løpende og kan endre eller fjerne funksjoner. Ved endringer som reduserer det du har betalt for, varsler vi deg i god tid og du kan si opp.</p>`],
    ["konto", "Din konto og dine kunder", `
<p>Du er ansvarlig for at kontoen og passordet holdes hemmelig, og for alt som skjer på kontoen din. Gi oss beskjed straks hvis du tror noen har fått tilgang. Du kan bare dele lenker til prosjekter med personer som skal ha tilgang.</p>
<p>Du er <strong>behandlingsansvarlig</strong> for personopplysningene til kundene dine og andre du legger inn eller samler inn i Pintrail. Du må ha et rettslig grunnlag for det, gi kundene dine den informasjonen personvernregelverket krever, og følge reglene om for eksempel kommentarer og godkjenninger. Vi er <strong>databehandler</strong> for deg, på vilkårene i databehandleravtalen.</p>`],
    ["pris", "Planer, pris og betaling", `
<p>Pintrail har en gratisplan og betalte planer (Solo og Byrå). Prisene står på prissiden. De er i norske kroner. Nerlandsrem Systems er ikke registrert i Merverdiavgiftsregisteret, så prisene er uten merverdiavgift og det beregnes ikke MVA på fakturaen. Blir vi MVA-registrert senere, varsler vi deg og gjør det tydelig før det får virkning for deg. Betaling skjer med kort via Stripe. Vi lagrer ikke kortnummeret ditt.</p>
<p>Betalte planer betales månedlig eller årlig, i forskudd, og <strong>fornyes automatisk</strong> for ny periode til du sier opp. Bytter du til en dyrere plan midt i en periode, kan du bli belastet forholdsmessig for resten av perioden. Vi kan endre prisene med minst 30 dagers varsel på e-post. Endringen gjelder fra neste periode, og du kan si opp før den tar til.</p>
<p>Svikter en betaling, prøver Stripe vanligvis på nytt. Hvis betalingen likevel ikke går gjennom, kan vi sette kontoen på gratisplanen. Du mister da funksjoner som bare hører til den betalte planen, men dataene dine slettes ikke av den grunn.</p>`],
    ["oppsigelse", "Oppsigelse", `
<p>Du kan si opp når som helst i dashbordet under abonnement (Stripes kundeportal). Oppsigelsen gjelder ved slutten av perioden du allerede har betalt for, og du beholder tilgangen til da. Deretter går kontoen over til gratisplanen. Du kan også be oss slette kontoen helt, se punktet om data under.</p>
<p>Vi betaler ikke tilbake beløp for en periode som allerede har begynt, med mindre tvingende lov krever det eller vi har brutt avtalen vesentlig.</p>`],
    ["angrerett", "Ingen angrerett", `
<p>Pintrail selges bare til bedrifter og næringsdrivende. <strong>Angrerettloven og reglene om forbrukerkjøp gjelder derfor ikke</strong>, og det er ingen 14 dagers angrerett. Gratisplanen kan brukes til å prøve tjenesten uten kostnad før du kjøper. Er du enkeltpersonforetak, regnes du som næringsdrivende når du kjøper til bruk i virksomheten din.</p>`],
    ["bruk", "Regler for bruk", `
<p>Du skal bare bruke Pintrail til lovlig arbeid for dine egne kunder. Du skal <strong>ikke</strong></p>
<ul>
<li>legge inn, vise eller samle inn ulovlig innhold, eller innhold som krenker andres rettigheter</li>
<li>bruke kommentarvisningen til å speile en nettside du ikke har rett til å vise, utgi deg for å være en annen virksomhet, eller lure folk til å oppgi passord, betalingsopplysninger eller andre opplysninger (nettfisking)</li>
<li>bruke tjenesten til spam, skadelig kode, uautorisert tilgang, eller å overbelaste eller omgå begrensninger i den</li>
<li>bruke automatiserte verktøy til å hente ut data fra tjenesten utover det som er vanlig bruk</li>
</ul>
<h3>Kommentarvisningen</h3>
<p>Du garanterer at du har rett til å vise nettsidene du legger inn i kommentarvisningen. Det gjelder normalt sider du har bygget for kunden, med kundens samtykke. Visningen er bare ment for gjennomgang av utkast, ikke som en offentlig kopi av noens nettsted. Vi kan begrense hvor mange forespørsler som sendes, blokkere adresser og stenge visninger som ser ut til å bryte reglene her.</p>
<h3>Melde misbruk</h3>
<p>Har du mistanke om misbruk, for eksempel at en visning brukes til nettfisking, send en e-post til <a href="mailto:${c.support}">${c.support}</a> med adressen. Vi fjerner innhold som åpenbart er i strid med vilkårene og kan gi relevante opplysninger til politiet eller andre myndigheter når loven krever det.</p>`],
    ["innhold", "Innhold og rettigheter", `
<p>Du eier innholdet du og kundene dine legger inn i Pintrail (tekster, bilder, filer, kommentarer, godkjenninger). Du gir oss en begrenset rett til å lagre, behandle og vise det, og kopiere det teknisk, så langt det trengs for å levere tjenesten til deg. Vi bruker det ikke til andre formål, og ikke til å trene modeller.</p>
<p>Vi eier Pintrail, koden, designet og navnet. Du får en ikke-eksklusiv rett til å bruke tjenesten så lenge avtalen varer. Tilbakemeldinger du gir oss om tjenesten kan vi bruke fritt.</p>`],
    ["drift", "Tilgjengelighet og støtte", `
<p>Vi sikter mot at Pintrail er tilgjengelig og stabil, men vi gir ingen garanti for uavbrutt drift og har ingen avtalt tilgjengelighetsprosent. Vi kan ta tjenesten ned for vedlikehold, og vi er avhengige av leverandører (se personvernerklæringen). Støtte gis på e-post til <a href="mailto:${c.support}">${c.support}</a>, så raskt vi kan på virkedager.</p>
<p>Du har selv ansvaret for å ta vare på det du trenger. Last ned kvitteringer og viktige filer jevnlig.</p>`],
    ["ansvar", "Ansvar", `
<p>Tjenesten leveres «som den er». Vi er ansvarlige for direkte tap du lider som følge av vår kontraktsbrudd, men <strong>vårt samlede ansvar er begrenset til det du har betalt oss i de siste 12 månedene før kravet oppsto</strong>. Vi er ikke ansvarlige for indirekte tap, som tapt fortjeneste, tapt omsetning, tapte data eller tapt goodwill, eller for tap som skyldes at du ikke har tatt vare på egne data.</p>
<p>Vi er ikke ansvarlige for innholdet du eller kundene dine legger inn, for nettsidene du viser i kommentarvisningen, for hva en godkjenning juridisk betyr mellom deg og kunden din, eller for feil og avbrudd hos tredjeparter vi bruker. Begrensningene gjelder ikke hvis vi har handlet forsettlig eller grovt uaktsomt, eller der loven ikke tillater begrensning. Du er ansvarlig overfor oss og tredjeparter for innhold og bruk i strid med vilkårene, og skal holde oss skadesløse for krav fra tredjeparter som skyldes det.</p>`],
    ["stenging", "Suspensjon og avslutning", `
<p>Vi kan stenge kontoen midlertidig eller avslutte avtalen hvis du vesentlig bryter vilkårene, ikke betaler, eller bruken truer sikkerheten eller andre brukere. Vi gir varsel på e-post først når det er mulig og forsvarlig. Hvis vi avslutter uten at du har brutt avtalen, får du forholdsmessig tilbake forhåndsbetalt beløp for resten av perioden.</p>
<p>Du kan be om utlevering av dataene dine i 30 dager etter at avtalen er avsluttet. Deretter slettes de, som beskrevet i databehandleravtalen og personvernerklæringen.</p>`],
    ["endringer", "Endringer i vilkårene", `
<p>Vi kan endre vilkårene. Ved vesentlige endringer varsler vi på e-post minst 30 dager før de trer i kraft. Fortsetter du å bruke tjenesten etter det, gjelder de nye vilkårene. Er du uenig, kan du si opp før endringen trer i kraft. Gjeldende versjon er alltid den på denne siden.</p>`],
    ["lov", "Lov og tvister", `
<p>Avtalen følger norsk rett. Tvister løses først ved dialog, og hvis det ikke fører fram, av norske domstoler.</p>
<h3>Kontakt</h3>
<p>${c.company}, org.nr. ${c.org}, ${c.todoAddr}. E-post: <a href="mailto:${c.support}">${c.support}</a>.</p>`],
  ];
  return {
    title: "Vilkår for bruk – Pintrail", desc: "Vilkårene for å bruke Pintrail: planer, betaling, oppsigelse, regler for bruk og ansvar.",
    eyebrow: "Sist oppdatert 16. desember 2026", h1: "Vilkår for bruk",
    lede: "Disse vilkårene gjelder når du bruker Pintrail. Her står det hva du får, hva det koster, hvordan du sier opp, og hvilke regler som gjelder.",
    toc: "Innhold på siden", sections: S,
  };
};

// ---------------------------------------------------------------- VILKÅR (engelsk)
const termsEn = () => {
  const c = P.en;
  const S = [
    ["agreement", "The agreement and the parties", `
<p>These terms apply between <strong>${c.company}</strong>, org. no. ${c.org}, ${c.todoForm}, ${c.todoAddr} (“Pintrail”, “we”) and whoever creates an account (“you”, “the customer”). Pintrail is a service for businesses and self-employed professionals, not for consumers.</p>
<p>By creating an account you confirm that you act on behalf of a business (or as a self-employed professional), that you are of legal age, and that you are authorised to enter into the agreement for that business. The agreement consists of these terms, the <a href="/dpa">data processing agreement</a> and the <a href="/privacy">privacy policy</a>. If they differ, the data processing agreement governs processing of personal data in your projects, and these terms govern everything else.</p>`],
    ["service", "The service", `
<p>Pintrail is a client portal for web designers and agencies. You can collect content from clients, let clients comment directly on a website or mockup, and get a formal approval with a receipt. Your clients don’t need an account. They use secret links that you send them.</p>
<p>The comment view (“viewer”) fetches a website you provide and shows it on a separate Pintrail domain with the comment panel on top. Nothing is added to the real website. Features, plans and limits are listed on the <a href="/pricing">pricing page</a>. We develop the service continuously and may change or remove features. If a change reduces what you have paid for, we will notify you in good time and you may cancel.</p>`],
    ["account", "Your account and your clients", `
<p>You are responsible for keeping your account and password secret, and for everything that happens on your account. Tell us immediately if you think someone has gained access. You may only share project links with people who are meant to have access.</p>
<p>You are the <strong>data controller</strong> for personal data about your clients and anyone else you enter or collect in Pintrail. You need a legal basis for that, you must give your clients the information that data protection law requires, and you must comply with the rules that apply to comments and approvals. We are your <strong>data processor</strong>, on the terms of the data processing agreement.</p>`],
    ["pricing", "Plans, prices and payment", `
<p>Pintrail has a free plan and paid plans (Solo and Agency). Prices are listed on the pricing page in Norwegian kroner. Nerlandsrem Systems is not registered for VAT, so prices do not include value added tax and no VAT is charged. If we become VAT-registered later, we will notify you and make it clear before it affects you. Payment is by card through Stripe. We don’t store your card number.</p>
<p>Paid plans are billed monthly or yearly, in advance, and <strong>renew automatically</strong> for a new period until you cancel. If you upgrade in the middle of a period, you may be charged pro rata for the rest of the period. We may change prices with at least 30 days’ notice by email. A change applies from the next period, and you can cancel before it takes effect.</p>
<p>If a payment fails, Stripe usually retries. If the payment still fails, we may move the account to the free plan. You then lose features that only belong to the paid plan, but your data is not deleted because of that.</p>`],
    ["cancellation", "Cancellation", `
<p>You can cancel at any time in the dashboard under subscription (Stripe’s customer portal). Cancellation takes effect at the end of the period you have already paid for, and you keep access until then. The account then moves to the free plan. You can also ask us to delete the account completely, see the section on data below.</p>
<p>We don’t refund amounts for a period that has already begun, unless mandatory law requires it or we have materially breached the agreement.</p>`],
    ["withdrawal", "No right of withdrawal", `
<p>Pintrail is sold only to businesses and self-employed professionals. <strong>Consumer rights such as the statutory 14-day right of withdrawal therefore do not apply.</strong> The free plan lets you try the service at no cost before you buy. A sole proprietor buying for use in their business is treated as a business customer.</p>`],
    ["use", "Rules of use", `
<p>You may only use Pintrail for lawful work for your own clients. You must <strong>not</strong></p>
<ul>
<li>upload, display or collect unlawful content, or content that infringes the rights of others</li>
<li>use the comment view to mirror a website you have no right to display, impersonate another business, or trick people into giving up passwords, payment details or other information (phishing)</li>
<li>use the service for spam, malicious code or unauthorised access, or to overload or bypass limits in it</li>
<li>use automated tools to extract data from the service beyond normal use</li>
</ul>
<h3>The comment view</h3>
<p>You warrant that you have the right to display the websites you enter in the comment view. That normally means sites you have built for the client, with the client’s consent. The view is intended only for reviewing drafts, not as a public copy of anyone’s website. We may rate-limit requests, block addresses and shut down views that appear to break these rules.</p>
<h3>Reporting abuse</h3>
<p>If you suspect abuse, for example a view being used for phishing, email <a href="mailto:${c.support}">${c.support}</a> with the address. We remove content that clearly breaches the terms and may share relevant information with the police or other authorities when the law requires it.</p>`],
    ["content", "Content and rights", `
<p>You own the content that you and your clients put into Pintrail (text, images, files, comments, approvals). You give us a limited right to store, process and display it, and to copy it technically, as far as needed to provide the service to you. We don’t use it for other purposes, and not to train models.</p>
<p>We own Pintrail, the code, the design and the name. You get a non-exclusive right to use the service for as long as the agreement lasts. We may use feedback you give us about the service freely.</p>`],
    ["availability", "Availability and support", `
<p>We aim for Pintrail to be available and stable, but we don’t guarantee uninterrupted operation and have no agreed uptime percentage. We may take the service down for maintenance, and we depend on suppliers (see the privacy policy). Support is given by email to <a href="mailto:${c.support}">${c.support}</a>, as quickly as we can on business days.</p>
<p>You are responsible for keeping what you need. Download receipts and important files regularly.</p>`],
    ["liability", "Liability", `
<p>The service is provided “as is”. We are liable for direct losses you suffer as a result of our breach of contract, but <strong>our total liability is limited to what you have paid us in the 12 months before the claim arose</strong>. We are not liable for indirect losses, such as lost profit, lost revenue, lost data or lost goodwill, or for losses caused by your not keeping your own data.</p>
<p>We are not liable for the content you or your clients enter, for the websites you display in the comment view, for what an approval means legally between you and your client, or for errors and outages at third parties we use. These limitations do not apply if we have acted intentionally or with gross negligence, or where the law does not allow limitation. You are liable to us and to third parties for content and use that breaches these terms, and you will indemnify us against third-party claims arising from it.</p>`],
    ["suspension", "Suspension and termination", `
<p>We may suspend the account temporarily or terminate the agreement if you materially breach the terms, don’t pay, or your use threatens security or other users. We give notice by email first where that is possible and reasonable. If we terminate without your having breached the agreement, you get a pro rata refund of prepaid amounts for the rest of the period.</p>
<p>You may ask for your data for 30 days after the agreement ends. After that it is deleted, as described in the data processing agreement and the privacy policy.</p>`],
    ["changes", "Changes to the terms", `
<p>We may change these terms. For material changes we notify you by email at least 30 days before they take effect. If you keep using the service after that, the new terms apply. If you disagree, you can cancel before the change takes effect. The current version is always the one on this page.</p>`],
    ["law", "Governing law and disputes", `
<p>The agreement is governed by Norwegian law. Disputes are first resolved through dialogue and, if that fails, by the Norwegian courts.</p>
<h3>Contact</h3>
<p>${c.company}, org. no. ${c.org}, ${c.todoAddr}. Email: <a href="mailto:${c.support}">${c.support}</a>.</p>`],
  ];
  return {
    title: "Terms of Service – Pintrail", desc: "The terms for using Pintrail: plans, payment, cancellation, rules of use and liability.",
    eyebrow: "Last updated 16 December 2026", h1: "Terms of Service",
    lede: "These terms apply when you use Pintrail. They explain what you get, what it costs, how to cancel, and which rules apply.",
    toc: "On this page", sections: S,
  };
};

// ---------------------------------------------------------------- DATABEHANDLERAVTALE (norsk)
const dpaNb = () => {
  const c = P.nb;
  const S = [
    ["innledning", "1. Innledning og parter", `
<p>Denne avtalen er inngått mellom kunden som har opprettet en Pintrail-konto («<strong>den behandlingsansvarlige</strong>») og <strong>${c.company}</strong>, org.nr. ${c.org}, ${c.todoAddr} («<strong>databehandleren</strong>»). Den regulerer databehandlerens behandling av personopplysninger på vegne av den behandlingsansvarlige, jf. personvernforordningen (GDPR) artikkel 28 nr. 3, og er en del av avtalen om bruk av Pintrail (se <a href="/no/vilkar">vilkårene</a>). Den inngås når den behandlingsansvarlige godtar vilkårene ved registrering.</p>
<p>Avtalen er bygget på strukturen i den standardavtalen Datatilsynet i Danmark har publisert, som norske Datatilsynet har sagt kan brukes også i Norge. Den består av avtaleteksten (punkt 1–13) og fire vedlegg (A–D).</p>
<p>Avtalen går foran andre avtaler om samme behandling. Begreper som «personopplysninger», «behandle» og «brudd på personopplysningssikkerheten» har samme betydning som i GDPR og personopplysningsloven.</p>`],
    ["ansvarlig", "2. Den behandlingsansvarliges rettigheter og plikter", `
<p>Den behandlingsansvarlige er ansvarlig for at behandlingen skjer i samsvar med personvernregelverket, har et gyldig rettslig grunnlag, og at den behandlingsansvarliges kunder har fått den informasjonen regelverket krever. Den behandlingsansvarlige bestemmer formålet med og midlene for behandlingen.</p>`],
    ["instruks", "3. Databehandleren handler etter instruks", `
<p>Databehandleren skal bare behandle personopplysninger etter dokumentert instruks fra den behandlingsansvarlige, med mindre EU-rett eller norsk rett krever noe annet. Da skal databehandleren gi beskjed før behandlingen, med mindre loven forbyr det. Instruksen ved avtalens start er beskrevet i vedlegg A og C. Senere instrukser kan gis skriftlig, for eksempel gjennom funksjonene i Pintrail eller på e-post.</p>
<p>Databehandleren skal straks si fra hvis en instruks etter databehandlerens syn strider mot personvernregelverket.</p>`],
    ["taushet", "4. Taushetsplikt", `
<p>Databehandleren sørger for at bare personer som trenger tilgang for å levere tjenesten får det, og at de er underlagt taushetsplikt eller er rettslig forpliktet til å holde opplysningene konfidensielle. Tilgangene gjennomgås ved behov.</p>`],
    ["sikkerhet", "5. Sikkerhet i behandlingen", `
<p>Databehandleren skal etter GDPR artikkel 32 gjennomføre egnede tekniske og organisatoriske tiltak, med hensyn til risikoen ved behandlingen. Som et minimum gjelder tiltakene i vedlegg C. Databehandleren hjelper den behandlingsansvarlige med å oppfylle sine plikter om sikkerhet, ved å gi nødvendig informasjon om tiltakene og risikoene.</p>`],
    ["underleverandorer", "6. Bruk av underdatabehandlere", `
<p>Den behandlingsansvarlige gir med dette databehandleren en generell tillatelse til å bruke underdatabehandlere. De som brukes ved avtalens start står i vedlegg B.</p>
<p>Databehandleren skal varsle den behandlingsansvarlige skriftlig (på e-post eller i appen) minst <strong>30 dager</strong> før en underdatabehandler legges til eller byttes ut. Den behandlingsansvarlige kan protestere innen den fristen, med saklig grunn. Hvis partene ikke finner en løsning, kan den behandlingsansvarlige si opp avtalen om bruk av Pintrail ved fristens utløp.</p>
<p>Databehandleren inngår en skriftlig avtale med hver underdatabehandler som pålegger dem de samme databeskyttelsesforpliktelsene som i denne avtalen. Databehandleren er ansvarlig overfor den behandlingsansvarlige for at underdatabehandlerne oppfyller sine plikter.</p>`],
    ["tredjeland", "7. Overføring til tredjeland", `
<p>Databehandleren overfører bare personopplysninger til land utenfor EØS etter dokumentert instruks fra den behandlingsansvarlige, eller når det er nødvendig på grunn av en underdatabehandler i vedlegg B, og bare med gyldig overføringsgrunnlag etter GDPR kapittel V. Hovedlagringen skjer i EU (Irland). Hvor underdatabehandlerne kan behandle opplysninger utenfor EØS, og på hvilket grunnlag (EU–US Data Privacy Framework eller EUs standard personvernbestemmelser), står i vedlegg B. Med dette gir den behandlingsansvarlige instruks om overføringene som er oppført der.</p>`],
    ["bistand", "8. Bistand til den behandlingsansvarlige", `
<p>Databehandleren hjelper den behandlingsansvarlige, så langt det er mulig og med tanke på behandlingens art, med å svare på de registrertes rettigheter (innsyn, retting, sletting, begrensning, dataportabilitet og protest). Mottar databehandleren en slik henvendelse direkte, sender den videre til den behandlingsansvarlige uten ugrunnet opphold.</p>
<p>Databehandleren hjelper også med plikten til sikkerhet, melding om brudd, vurdering av personvernkonsekvenser og forhåndsdrøfting med tilsynsmyndigheten (GDPR artikkel 32–36), ut fra hva databehandleren har tilgang til. Rimelig tidsbruk utover vanlig støtte kan databehandleren avtale en pris for på forhånd.</p>`],
    ["brudd", "9. Melding om brudd på personopplysningssikkerheten", `
<p>Blir databehandleren kjent med et brudd på personopplysningssikkerheten, skal den varsle den behandlingsansvarlige <strong>uten ugrunnet opphold og senest innen 48 timer</strong>, slik at den behandlingsansvarlige kan melde fra til Datatilsynet innen 72 timer. Varselet sendes til e-postadressen som er registrert på kontoen.</p>
<p>Varselet skal så langt mulig beskrive bruddets art, kategorier og omtrentlig antall registrerte og opplysninger, sannsynlige konsekvenser, og tiltak som er gjort eller foreslått. Opplysninger som ikke er klare ennå, gis fortløpende.</p>`],
    ["sletting", "10. Sletting og tilbakelevering", `
<p>Når tjenesten opphører, skal databehandleren etter den behandlingsansvarliges valg slette eller levere tilbake alle personopplysninger og slette eksisterende kopier, med mindre lov krever lagring. Den behandlingsansvarlige kan i <strong>30 dager</strong> etter at avtalen er avsluttet be om å få dataene utlevert. Etter det slettes kontoen og prosjektene, inkludert innhold, filer, kommentarer, skjermbilder og godkjenninger. Sikkerhetskopier hos underdatabehandlere slettes etter deres faste syklus, og senest innen 90 dager.</p>
<p>Den behandlingsansvarlige kan når som helst slette enkeltprosjekter selv. Da slettes dataene i prosjektet.</p>`],
    ["revisjon", "11. Revisjon og kontroll", `
<p>Databehandleren gir den behandlingsansvarlige nødvendig informasjon for å vise at pliktene i GDPR artikkel 28 er oppfylt, og deltar i revisjoner, inkludert inspeksjoner, som den behandlingsansvarlige eller en uavhengig revisor på dennes vegne gjennomfører. Dette skjer med rimelig varsel (minst 30 dager), én gang i året med mindre det er konkret mistanke om brudd, i ordinær arbeidstid, uten å forstyrre driften unødig, og med taushetsplikt. Kostnadene dekkes av den behandlingsansvarlige. Databehandleren kan i stedet legge fram en nyere uavhengig revisjonsrapport eller sertifisering fra underdatabehandleren der det dekker behovet. Tilsynsmyndighetens rett til tilgang går alltid foran.</p>`],
    ["varighet", "12. Varighet og opphør", `
<p>Avtalen gjelder fra den behandlingsansvarlige godtar vilkårene og så lenge databehandleren behandler personopplysninger for vedkommende. Den kan ikke sies opp alene så lenge behandlingen pågår, men opphører når tjenesten opphører og dataene er slettet eller levert tilbake etter punkt 10. Punktene om sletting, taushet og ansvar gjelder også etter det. Ansvaret mellom partene følger vilkårene, med de unntakene GDPR krever overfor de registrerte.</p>`],
    ["kontakt", "13. Kontaktpersoner", `
<p>For databehandleren: <a href="mailto:${c.mail}">${c.mail}</a>. For den behandlingsansvarlige: e-postadressen som er registrert på kontoen. Partene gir hverandre beskjed hvis kontaktopplysningene endres.</p>`],
    ["vedlegg-a", "Vedlegg A: Opplysninger om behandlingen", `
<p><strong>Formål:</strong> Å levere Pintrail, en kundeportal der den behandlingsansvarlige (webdesigneren eller byrået) samler inn innhold, får kommentarer og får godkjenning fra egne kunder.</p>
<p><strong>Behandlingens art:</strong> Lagring, gjengivelse, utsending av e-postvarsler, opprettelse av PDF-kvitteringer, speiling av nettsider i kommentarvisningen, sikkerhetskopiering og sletting.</p>
<p><strong>Typer personopplysninger:</strong></p>
<ul>
<li>navn og e-postadresse til kunder og teammedlemmer</li>
<li>innhold og filer som lastes opp (tekst, bilder, dokumenter) og kan inneholde personopplysninger</li>
<li>kommentarer, skjermbilder av området som er kommentert, skjermstørrelse, enhet og nettleser</li>
<li>navn, tidspunkt, IP-adresse og nettleser ved godkjenninger</li>
</ul>
<p>Behandlingen er ikke ment for særlige kategorier av personopplysninger (GDPR artikkel 9) eller opplysninger om straffedommer. Den behandlingsansvarlige skal ikke legge slike inn.</p>
<p><strong>Kategorier av registrerte:</strong> den behandlingsansvarliges kunder og deres ansatte som bruker lenkene, og den behandlingsansvarliges teammedlemmer.</p>
<p><strong>Varighet:</strong> Til prosjektet eller kontoen slettes, og ellers etter punkt 10.</p>`],
    ["vedlegg-b", "Vedlegg B: Godkjente underdatabehandlere", `
<div class="legal__table" role="region" aria-label="Underdatabehandlere" tabindex="0">
<table>
<thead><tr><th>Underdatabehandler</th><th>Hva de gjør</th><th>Sted</th><th>Overføringsgrunnlag</th></tr></thead>
<tbody>
<tr><td>Supabase, Inc.</td><td>Database, fillagring og innlogging</td><td>EU (Irland, eu-west-1)</td><td>Lagring i EU. Brukes bare med databehandleravtale. Støtteadgang fra USA dekkes av EU–US Data Privacy Framework eller SCC.</td></tr>
<tr><td>Vercel Inc.</td><td>Drift av nettsiden og appen (serverløs kjøring og logger)</td><td>EU (Dublin) for kjøring</td><td>EU–US Data Privacy Framework eller SCC</td></tr>
<tr><td>Resend (Plus Five Five, Inc.)</td><td>Utsending av e-post (invitasjoner, varsler)</td><td>EU (Irland)</td><td>EU–US Data Privacy Framework eller SCC</td></tr>
</tbody>
</table>
</div>
<p>Betalingsopplysninger (kort, fakturering) behandles av Stripe som egen behandlingsansvarlig for betalingen av abonnementet. Stripe er ikke underdatabehandler for innholdet i prosjektene.</p>`],
    ["vedlegg-c", "Vedlegg C: Instruks og sikkerhetstiltak", `
<p><strong>Instruks:</strong> Databehandleren behandler opplysningene bare for å levere Pintrail slik tjenesten er beskrevet i vilkårene, og for å følge opp denne avtalen. Ingen bruk til egne formål, markedsføring, profilering eller opplæring av modeller.</p>
<p><strong>Sikkerhetstiltak (minimum):</strong></p>
<ul>
<li>All trafikk er kryptert med HTTPS/TLS. Data lagres kryptert hos underdatabehandleren.</li>
<li>Passord lagres aldri i klartekst. Innlogging og økter håndteres av Supabase Auth.</li>
<li>Tilgangsstyring på radnivå (RLS) i databasen. Kontoholdere ser bare egne prosjekter. Kunder når aldri databasen direkte, men bruker hemmelige lenker som sjekkes på serveren.</li>
<li>Kommentarvisningen ligger på eget domene (view.pintrail.io), atskilt fra kontoen.</li>
<li>Tilgang til produksjonssystemer er begrenset til personer som trenger det, og beskyttet med personlig innlogging.</li>
<li>Serverlogger (blant annet IP-adresse, tidspunkt og side) slettes automatisk senest etter 30 dager.</li>
<li>Prosjekter og kontoer kan slettes, og slettingen fjerner innhold, filer, kommentarer og godkjenninger.</li>
</ul>`],
    ["vedlegg-d", "Vedlegg D: Partenes regulering", `
<p>Her kan partene avtale særskilte forhold. Ved avtalens start er det ingen avvik eller tillegg utover det som står i punkt 1–13 og vedlegg A–C. Avvik krever skriftlig avtale mellom partene.</p>`],
  ];
  return {
    title: "Databehandleravtale – Pintrail", desc: "Databehandleravtalen mellom deg og Pintrail etter GDPR artikkel 28: instruks, sikkerhet, underdatabehandlere, brudd og sletting.",
    eyebrow: "Sist oppdatert 16. desember 2026", h1: "Databehandleravtale",
    lede: "Du er behandlingsansvarlig for opplysningene om kundene dine, og Pintrail er databehandler. Denne avtalen oppfyller kravet i GDPR artikkel 28 og godtas samtidig med vilkårene ved registrering.",
    toc: "Innhold på siden", sections: S,
  };
};

// ---------------------------------------------------------------- DPA (engelsk)
const dpaEn = () => {
  const c = P.en;
  const S = [
    ["preamble", "1. Preamble and parties", `
<p>This agreement is made between the customer who has created a Pintrail account (the “<strong>Controller</strong>”) and <strong>${c.company}</strong>, org. no. ${c.org}, ${c.todoAddr} (the “<strong>Processor</strong>”). It governs the Processor’s processing of personal data on behalf of the Controller under Article 28(3) of the General Data Protection Regulation (GDPR), and forms part of the agreement for use of Pintrail (see the <a href="/terms">terms</a>). It is entered into when the Controller accepts the terms at registration.</p>
<p>The agreement follows the structure of the standard contractual clauses published by the Danish Data Protection Agency, which the Norwegian Data Protection Authority (Datatilsynet) has said can also be used in Norway. It consists of the clauses (1–13) and four appendices (A–D).</p>
<p>It takes precedence over other agreements on the same processing. Terms such as “personal data”, “processing” and “personal data breach” have the meaning they have in the GDPR.</p>`],
    ["controller", "2. Rights and obligations of the Controller", `
<p>The Controller is responsible for ensuring that processing complies with data protection law, has a valid legal basis, and that the Controller’s clients have received the information the law requires. The Controller determines the purposes and means of the processing.</p>`],
    ["instructions", "3. The Processor acts on instructions", `
<p>The Processor shall process personal data only on documented instructions from the Controller, unless EU or Norwegian law requires otherwise. In that case the Processor shall inform the Controller before processing, unless the law prohibits it. The instructions at the start of the agreement are set out in Appendices A and C. Later instructions may be given in writing, for example through features in Pintrail or by email.</p>
<p>The Processor shall immediately inform the Controller if, in the Processor’s opinion, an instruction infringes data protection law.</p>`],
    ["confidentiality", "4. Confidentiality", `
<p>The Processor ensures that only persons who need access to deliver the service have it, and that they are bound by a duty of confidentiality or are under a statutory obligation of confidentiality. Access is reviewed as needed.</p>`],
    ["security", "5. Security of processing", `
<p>Under GDPR Article 32 the Processor shall implement appropriate technical and organisational measures, taking into account the risk of the processing. As a minimum, the measures in Appendix C apply. The Processor assists the Controller in meeting its security obligations by providing the necessary information about the measures and the risks.</p>`],
    ["subprocessors", "6. Use of sub-processors", `
<p>The Controller gives the Processor a general authorisation to use sub-processors. Those in use at the start of the agreement are listed in Appendix B.</p>
<p>The Processor shall notify the Controller in writing (by email or in the app) at least <strong>30 days</strong> before a sub-processor is added or replaced. The Controller may object within that period, on reasonable grounds. If the parties cannot agree, the Controller may terminate the agreement for use of Pintrail when the period ends.</p>
<p>The Processor concludes a written agreement with each sub-processor that imposes the same data protection obligations as this agreement. The Processor remains liable to the Controller for the sub-processors’ performance.</p>`],
    ["transfers", "7. Transfers to third countries", `
<p>The Processor transfers personal data outside the EEA only on documented instructions from the Controller, or where necessary because of a sub-processor in Appendix B, and only with a valid transfer mechanism under GDPR Chapter V. Main storage is in the EU (Ireland). Where sub-processors may process data outside the EEA, and on what basis (the EU–US Data Privacy Framework or the EU Standard Contractual Clauses), is stated in Appendix B. The Controller hereby instructs the transfers listed there.</p>`],
    ["assistance", "8. Assistance to the Controller", `
<p>The Processor assists the Controller, as far as possible and taking into account the nature of the processing, in responding to data subjects’ rights (access, rectification, erasure, restriction, data portability and objection). If the Processor receives such a request directly, it forwards it to the Controller without undue delay.</p>
<p>The Processor also assists with the obligations on security, breach notification, data protection impact assessments and prior consultation with the supervisory authority (GDPR Articles 32–36), based on the information available to the Processor. The Processor may agree a price in advance for reasonable time beyond ordinary support.</p>`],
    ["breach", "9. Notification of personal data breach", `
<p>If the Processor becomes aware of a personal data breach, it shall notify the Controller <strong>without undue delay and no later than 48 hours</strong>, so that the Controller can notify Datatilsynet within 72 hours. The notice is sent to the email address registered on the account.</p>
<p>The notice shall, as far as possible, describe the nature of the breach, the categories and approximate number of data subjects and records, the likely consequences, and the measures taken or proposed. Information that is not yet available is provided as it becomes available.</p>`],
    ["erasure", "10. Erasure and return of data", `
<p>When the service ends, the Processor shall, at the Controller’s choice, delete or return all personal data and delete existing copies, unless the law requires storage. The Controller may request the data for <strong>30 days</strong> after the agreement ends. After that the account and projects are deleted, including content, files, comments, screenshots and approvals. Backups held by sub-processors are deleted on their regular cycle, and no later than 90 days.</p>
<p>The Controller can delete individual projects at any time. The data in the project is then deleted.</p>`],
    ["audit", "11. Audit and inspection", `
<p>The Processor provides the Controller with the information necessary to demonstrate compliance with GDPR Article 28, and contributes to audits, including inspections, carried out by the Controller or an independent auditor on its behalf. This happens with reasonable notice (at least 30 days), once a year unless there is a specific suspicion of a breach, during normal business hours, without unnecessarily disrupting operations, and subject to confidentiality. The Controller bears the cost. The Processor may instead present a recent independent audit report or certification from the sub-processor where that meets the need. The supervisory authority’s right of access always takes precedence.</p>`],
    ["term", "12. Term and termination", `
<p>The agreement applies from when the Controller accepts the terms, and for as long as the Processor processes personal data for the Controller. It cannot be terminated separately while processing continues, but ends when the service ends and the data has been deleted or returned under clause 10. The provisions on erasure, confidentiality and liability continue to apply after that. Liability between the parties follows the terms, subject to what the GDPR requires towards data subjects.</p>`],
    ["contacts", "13. Contact persons", `
<p>For the Processor: <a href="mailto:${c.mail}">${c.mail}</a>. For the Controller: the email address registered on the account. The parties tell each other if the contact details change.</p>`],
    ["appendix-a", "Appendix A: Information about the processing", `
<p><strong>Purpose:</strong> To provide Pintrail, a client portal where the Controller (the web designer or agency) collects content, receives comments and gets approval from its own clients.</p>
<p><strong>Nature of the processing:</strong> Storage, rendering, sending email notifications, producing PDF receipts, mirroring websites in the comment view, backup and deletion.</p>
<p><strong>Types of personal data:</strong></p>
<ul>
<li>name and email address of clients and team members</li>
<li>content and files uploaded (text, images, documents), which may contain personal data</li>
<li>comments, screenshots of the commented area, screen size, device and browser</li>
<li>name, time, IP address and browser at approvals</li>
</ul>
<p>The processing is not intended for special categories of personal data (GDPR Article 9) or data about criminal convictions. The Controller shall not enter such data.</p>
<p><strong>Categories of data subjects:</strong> the Controller’s clients and their employees who use the links, and the Controller’s team members.</p>
<p><strong>Duration:</strong> Until the project or account is deleted, and otherwise under clause 10.</p>`],
    ["appendix-b", "Appendix B: Approved sub-processors", `
<div class="legal__table" role="region" aria-label="Sub-processors" tabindex="0">
<table>
<thead><tr><th>Sub-processor</th><th>What they do</th><th>Location</th><th>Transfer basis</th></tr></thead>
<tbody>
<tr><td>Supabase, Inc.</td><td>Database, file storage and sign-in</td><td>EU (Ireland, eu-west-1)</td><td>Storage in the EU. Used under a data processing agreement. Support access from the US is covered by the EU–US Data Privacy Framework or SCCs.</td></tr>
<tr><td>Vercel Inc.</td><td>Hosting the website and app (serverless execution and logs)</td><td>EU (Dublin) for execution</td><td>EU–US Data Privacy Framework or SCCs</td></tr>
<tr><td>Resend (Plus Five Five, Inc.)</td><td>Sending email (invitations, notifications)</td><td>EU (Ireland)</td><td>EU–US Data Privacy Framework or SCCs</td></tr>
</tbody>
</table>
</div>
<p>Payment details (card, billing) are processed by Stripe as an independent controller for the subscription payment. Stripe is not a sub-processor for the content of projects.</p>`],
    ["appendix-c", "Appendix C: Instructions and security measures", `
<p><strong>Instructions:</strong> The Processor processes the data only to provide Pintrail as described in the terms, and to follow up this agreement. No use for its own purposes, marketing, profiling or training models.</p>
<p><strong>Security measures (minimum):</strong></p>
<ul>
<li>All traffic is encrypted with HTTPS/TLS. Data is stored encrypted at the sub-processor.</li>
<li>Passwords are never stored in plain text. Sign-in and sessions are handled by Supabase Auth.</li>
<li>Row-level security (RLS) in the database. Account holders see only their own projects. Clients never reach the database directly, but use secret links that are checked on the server.</li>
<li>The comment view runs on a separate domain (view.pintrail.io), apart from the account.</li>
<li>Access to production systems is limited to people who need it, and protected by personal sign-in.</li>
<li>Server logs (including IP address, time and page) are deleted automatically after 30 days at the latest.</li>
<li>Projects and accounts can be deleted, and deletion removes content, files, comments and approvals.</li>
</ul>`],
    ["appendix-d", "Appendix D: The parties’ regulation of other subjects", `
<p>This is where the parties can agree special terms. At the start of the agreement there are no deviations or additions beyond clauses 1–13 and Appendices A–C. Deviations require a written agreement between the parties.</p>`],
  ];
  return {
    title: "Data Processing Agreement – Pintrail", desc: "The data processing agreement between you and Pintrail under GDPR Article 28: instructions, security, sub-processors, breaches and erasure.",
    eyebrow: "Last updated 16 December 2026", h1: "Data Processing Agreement",
    lede: "You are the controller of the data about your clients, and Pintrail is the processor. This agreement meets GDPR Article 28 and is accepted together with the terms when you register.",
    toc: "On this page", sections: S,
  };
};

// ---------------------------------------------------------------- Bygg sidene
const PAGES = [
  { key: "terms", en: "/terms", nb: "/no/vilkar", build: { en: termsEn, nb: termsNb } },
  { key: "dpa", en: "/dpa", nb: "/no/databehandleravtale", build: { en: dpaEn, nb: dpaNb } },
];
const TEMPLATE = { nb: "public/no/personvern.html", en: "public/privacy.html" };

for (const lang of ["nb", "en"]) {
  const other = lang === "nb" ? "en" : "nb";
  const tpl = readFileSync(TEMPLATE[lang], "utf8");
  for (const p of PAGES) {
    const d = p.build[lang]();
    const heading = (p.key === "terms" ? { nb: "Vilkår", en: "Terms" } : { nb: "Databehandleravtale", en: "Data processing" })[lang];
    const main = `<main id="innhold" class="legal">
    <div class="wrap legal__wrap">
      <p class="eyebrow">${d.eyebrow}</p>
      <h1>${d.h1}</h1>
      <p class="legal__lede">${d.lede}</p>

      <nav class="legal__toc" aria-label="${d.toc}">
        ${toc(d.sections.map(([id, h]) => [id, h]))}
      </nav>

${d.sections.map(([id, h, body]) => sec(id, h, body)).join("\n")}    </div>
  </main>`;
    const html = tpl
      .replace(/<title>[^<]*<\/title>/, `<title>${d.title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${d.desc}`)
      .replace(/<link rel="alternate" hreflang="nb" href="[^"]*">/, `<link rel="alternate" hreflang="nb" href="${SITE}${p.nb}">`)
      .replace(/<link rel="alternate" hreflang="en" href="[^"]*">/, `<link rel="alternate" hreflang="en" href="${SITE}${p.en}">`)
      .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${SITE}${p.en}">`)
      .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}${p[lang]}">`)
      .replace(/(<a class="langlink" href=")[^"]*/, `$1${p[other]}`)
      .replace(/<main id="innhold" class="legal">[\s\S]*<\/main>/, main);
    void heading;
    writeFileSync(`public${p[lang]}.html`, html);
  }
}
console.log("Laget", PAGES.length * 2, "sider:", PAGES.flatMap((p) => [p.nb, p.en]).join(" "));
