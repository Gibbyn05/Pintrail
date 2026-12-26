import { resources, resourcePage } from "./resources.mjs";
import { guides, hidden, UPDATED } from "./guides.mjs";
import { readFileSync, writeFileSync } from "node:fs";

const tool = "website-sign-off-form-generator";
const pages = [
  {
    slug: "for-webflow-designers", label: "Webflow designers",
    title: "Client feedback for Webflow designers", heading: "Review your Webflow site before it goes live",
    desc: "Give clients a link to your Webflow staging site in Pintrail. They can pin comments to the draft without opening the Designer.",
    image: "2-draft", example: "Can we change this headline on every case study?",
    steps: [
      ["Share the staging URL", "Publish your draft to a staging address that Pintrail can open. Add that URL to the project and send the client their review link."],
      ["Check the CMS template", "Ask the client to flag one example and specify whether the edit applies to that item or the whole collection. Check a second item with a longer title."],
      ["Review the published fix", "Update the design in Webflow, republish to staging and mark the note as fixed. Ask the client to approve that version before publishing to their domain."]
    ]
  },
  {
    slug: "for-framer-designers", label: "Framer designers",
    title: "Website feedback for Framer designers", heading: "See what your Framer client sees on mobile",
    desc: "Collect comments on a published Framer draft. Pintrail records the screen width with each note so you can check the right layout.",
    image: "3-feedback", example: "On my phone the button covers the last line of text.",
    steps: [
      ["Start with a preview", "Use a published website URL the reviewer can open. Send the Pintrail link and ask them to try the main flow on their own phone."],
      ["Recreate the issue", "Read the pinned note and check its screen width. In Framer, test the design around that width to see where the text starts wrapping."],
      ["Retest on the same device", "Republish the adjusted draft. Ask the reviewer to repeat the same action on their phone before you close the round."]
    ]
  },
  {
    slug: "for-wordpress-agencies", label: "WordPress agencies",
    title: "Client review for WordPress agencies", heading: "Keep WordPress reviews out of wp-admin",
    desc: "Collect copy, assign feedback and get client approval on a WordPress staging site. Clients review the pages without a WordPress account.",
    image: "1-collect", example: "Use the new team photo here and on the careers page.",
    steps: [
      ["Collect assets by page", "Create checklist items for the team photo, author bios and service descriptions. Give the client one portal link for uploads and review."],
      ["Triage staging notes", "Share a reviewable staging URL through Pintrail. Assign copy changes to the editor and shared theme changes to the developer."],
      ["Clear the launch list", "Check shared blocks on more than one page. Record any deferred edits, then request approval for the reviewed staging version before deployment."]
    ]
  },
  {
    slug: "for-freelance-web-designers", label: "Freelance web designers",
    title: "Client portal for freelance web designers", heading: "Keep fixed-price web projects in scope",
    desc: "Give each client one link for content, website feedback and final approval. Track the revision rounds you included in your quote.",
    image: "2-draft", example: "Could we add a pricing page before Friday?",
    steps: [
      ["Set the boundary early", "If your quote includes two rounds, set that limit on the project. Ask the client to gather their team’s notes before closing each round."],
      ["Separate fixes from new work", "A typo and a new pricing page need different responses. Pintrail flags extra rounds so you can agree on price and timing before taking on more work."],
      ["Close the project", "Share the final draft for approval and keep the PDF receipt with your project files. Use it as a reference when a new request arrives."]
    ]
  },
  {
    slug: "website-feedback-tool", label: "Website feedback tool",
    title: "Website feedback tool for client reviews", heading: "Get feedback right on the website",
    desc: "Clients click the part of the page they want changed, write a note and set a priority. You get a list of edits tied to the draft.",
    image: "3-feedback", example: "Change this button to “Book a visit” on mobile.",
    steps: [
      ["Open the draft", "Add the site URL to Pintrail and share the client link. For an early concept, upload an image or PDF for review instead."],
      ["Pin a specific change", "Ask the client to click the element, describe the desired result and choose a priority. A pin shows which button they mean, even if several have the same label."],
      ["Work through the list", "Move notes from open to in progress and fixed as you edit the site. Ask the client to check the changes and approve the finished draft."]
    ]
  },
  {
    slug: "client-approval-software", label: "Client approval software",
    title: "Client approval software for website projects", heading: "Know which website draft your client approved",
    desc: "Request approval through the client portal and download a PDF receipt with the approver’s name and time of approval.",
    image: "4-approval", example: "Are we approving the design or giving the go-ahead to launch?",
    steps: [
      ["Define the decision", "Name the version, list the pages and say whether you need design approval or permission to publish. Keep a separate copy of the draft if the URL will change."],
      ["Resolve outstanding notes", "Check the open comments with the client. Agree which changes need to happen first and which belong in a future round."],
      ["Keep the receipt", "Ask the designated reviewer to approve through their project link. Download the PDF receipt and file it with the version they reviewed."]
    ]
  },
  {
    slug: tool, label: "Website sign-off form generator", title: "Free Website Sign-Off Form Generator",
    desc: "Create a website sign-off form with the reviewed version, scope and signature lines. Print it or save as PDF for free, without an account."
  }
];

const fields = [
  ["project", "Project", "Harbor Studio redesign"],
  ["client", "Client", "Harbor Studio"],
  ["designer", "Prepared by", "Designer or agency"],
  ["version", "Reviewed URL or version", "staging.example.com · v3"],
  ["scope", "Scope of approval", "Homepage, services and contact pages", 3],
  ["exceptions", "Exceptions or follow-up work", "List any exclusions or enter None", 2]
];

function generator() {
  return `<section class="tool-intro"><p class="eyebrow">Free tool / No account required</p>
    <h1>Website sign-off form generator</h1>
    <p>Fill in the details, then choose “Save as PDF” in the print dialog. Your entries stay in this browser.</p></section>
    <div class="workspace">
      <form id="details" autocomplete="off">
        <label>Approval type<select name="decision"><option>Design approval</option><option>Authorization to publish</option></select></label>
        ${fields.map(([key, label, hint, rows]) => `<label>${label}${rows
          ? `<textarea name="${key}" rows="${rows}" maxlength="600" placeholder="${hint}"></textarea>`
          : `<input name="${key}" maxlength="160" placeholder="${hint}">`}</label>`).join("")}
        <button class="btn btn--dark" type="button" id="print">Print or save PDF</button>
        <button type="reset" class="clear-form">Clear form</button>
        <noscript>Enable JavaScript to update the preview and print your form.</noscript>
      </form>
      <div class="desk"><article id="sheet" aria-label="Form preview">
        <strong data-field="decision">Design approval</strong><h2>Website sign-off</h2>
        <dl>${fields.map(([key,label]) => `<div><dt>${label}</dt><dd data-field="${key}"></dd></div>`).join("")}</dl>
        <div class="signature"><p id="statement"></p><div>Client representative (print name)</div><div>Signature</div><div>Date</div></div>
      </article></div>
      <button type="button" class="btn btn--dark mobile-print">Print or save PDF</button>
    </div>
    <aside class="next-step"><h2>Need a record of the decision?</h2>
    <p>This form is unsigned. Have the client sign and date a copy, or request approval through Pintrail to get a PDF receipt.</p>
    <a href="/client-approval-software">See how online approval works<i class="i i-go" aria-hidden="true"></i></a></aside>
    <script src="/sign-off.js" defer></script>`;
}

function landing(page) {
  const alt = {"1-collect":"Content checklist in the portal","2-draft":"Website draft with two pinned comments","3-feedback":"A client adding a comment to the page","4-approval":"Client approval with name and time"};
  return `<section class="pitch"><div><p class="eyebrow">${page.label}</p><h1>${page.heading}</h1><p>${page.desc}</p>
    <a class="btn btn--dark" href="/lang?to=en&amp;next=/signup">Start a free project</a> <a href="/#stage">Try the demo</a></div>
    <figure><img width="1600" height="1000" src="/steps/en/${page.image}.webp" alt="${alt[page.image]}"><figcaption>“${page.example}”</figcaption></figure></section>
    <section class="workflow"><h2>How it works for ${page.image === "4-approval" ? "final sign-off" : page.slug === "website-feedback-tool" ? "a review round" : page.label.replace(/^Freelance/, "freelance")}</h2>
    <ol>${page.steps.map(([title,body]) => `<li><h3>${title}</h3><p>${body}</p></li>`).join("")}</ol></section>
    <aside class="next-step"><h2>Ready for sign-off?</h2><p>Document the scope and leave room for your client’s signature. No account required.</p>
    <a href="/${tool}">Create a free website sign-off form<i class="i i-go" aria-hidden="true"></i></a></aside>`;
}

const original = pages.slice();
pages.push(...resources);
writeFileSync("scripts/english-routes.json", JSON.stringify(pages.map(p=>p.slug), null, 2)+"\n");
const updatedText = new Date(UPDATED).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
const home = readFileSync("public/index.html", "utf8");
for (const page of pages) {
  const url = "https://pintrail.io/" + page.slug;
  const guide = guides[page.slug];
  const title = (guide ?? page).title + " | Pintrail";
  const head = home.slice(0, home.indexOf("<main"))
    .replace(/<title>.*<\/title>/, `<title>${title}</title>`)
    .replace(/(:title" content=")[^"]*/g, `$1${title}`)
    .replace(/(description" content=")[^"]*/g, `$1${(guide ?? page).desc}`)
    .replace(/.*<link rel="alternate".*\n/g, "")
    .replace(/.*<script type="application\/ld\+json".*\n/, "")
    .replace(/<link rel="canonical".*>/, `<link rel="canonical" href="${url}">\n  <link rel="stylesheet" href="/english-pages.css">`)
    .replace("</head>", `  <meta property="og:url" content="${url}">\n${hidden.has(page.slug) ? '  <meta name="robots" content="noindex, follow">\n' : ""}</head>`)
    .replace("Pintrail, back to top", "Pintrail, home");
  const links = [...resources.slice(0,2), ...original].filter(p => p !== page).map(p => `<a href="/${p.slug}">${p.label}</a>`).join("\n");
  const tail = home.slice(home.indexOf("</main>")).replace(/ *<template[\s\S]*?<\/template>/g, "");
  writeFileSync(`public/${page.slug}.html`, `${head}<main id="innhold" class="wrap english">
    ${page.slug === tool ? generator() : page.steps ? landing(page) : resourcePage(page, original.at(-1))}${guide ? `
    <article class="guide">${guide.body}
<p class="guide__meta">Written by the maker of Pintrail. Updated ${updatedText}.</p></article>` : ""}
    <nav class="related" aria-label="Explore Pintrail">${links}</nav>
  ${tail}`);
}

const sitemap = readFileSync("public/sitemap.xml", "utf8").replace(/  <!-- english-pages -->[\s\S]*?<!-- end english-pages -->\n/, "");
const urls = pages.filter(p => !hidden.has(p.slug)).map(p => `  <url><loc>https://pintrail.io/${p.slug}</loc>${guides[p.slug] ? `<lastmod>${UPDATED}</lastmod>` : ""}</url>`).join("\n");
writeFileSync("public/sitemap.xml", sitemap.replace("</urlset>", `  <!-- english-pages -->\n${urls}\n  <!-- end english-pages -->\n</urlset>`));
