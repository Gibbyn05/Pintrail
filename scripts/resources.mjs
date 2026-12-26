const tools = [
  [
    "prompt-optimizer",
    "Prompt optimizer",
    "Turn rough notes into a ready-to-use prompt for ChatGPT, Claude, Gemini or Codex.",
    "prompt",
  ],
  [
    "scope-creep-calculator",
    "Scope creep calculator",
    "See what unbilled work costs you per year and how much of your fixed fee it consumes.",
    "scope",
  ],
  [
    "website-revision-calculator",
    "Website revision calculator",
    "Price extra revision rounds separately from the changes included in your quote.",
    "revision",
  ],
  [
    "freelance-hourly-rate-calculator",
    "Freelance hourly rate calculator",
    "Set an hourly revenue target using annual income, expenses, weeks off and billable hours.",
    "rate",
  ],
  [
    "website-maintenance-calculator",
    "Website maintenance calculator",
    "Estimate a monthly retainer from routine tasks, support capacity and recurring costs.",
    "maintenance",
  ],
  [
    "website-proposal-generator",
    "Website proposal generator",
    "Build a fixed-price quote with deliverables, revision limits and a payment schedule.",
    "proposal",
  ],
  [
    "website-content-checklist",
    "Website content checklist generator",
    "Build a content request by page, add your own items and print a checklist for your client.",
    "content",
  ],
  [
    "website-launch-checklist",
    "Website launch checklist",
    "Track preflight checks, launch tasks and follow-up in a printable project checklist.",
    "launch",
  ],
  [
    "web-design-brief-generator",
    "Web design brief generator",
    "Capture the audience, main action, visual direction and technical limits before the first design.",
    "brief",
  ],
  [
    "website-handover-generator",
    "Website handover generator",
    "Document ownership, training, support and renewals without including passwords.",
    "handover",
  ],
  [
    "client-feedback-form-generator",
    "Client feedback form generator",
    "Prepare specific review questions and space for answers for a client meeting.",
    "feedback",
  ],
  [
    "free-website-feedback",
    "Free website feedback link",
    "Create a shared discussion for one public URL. Anyone with the link can read and post up to five comments in total for seven days.",
    "room",
  ],
].map(([slug, label, desc, kind]) => ({
  slug,
  label,
  title: label + " | Free web design tool",
  desc,
  kind,
}));

const templates = [
  [
    "website-design-proposal",
    "Website design proposal",
    "Describe what the fee covers and when each installment is due.",
    "Goal|Turn [visitor need] into [measurable action].\nDeliverables|Design and build [pages] for phone and desktop. Include [integrations].\nSchedule|Start [date] after content arrives. Review [date]. Target launch [date].\nFee|[amount and currency]. Deposit [amount]. Balance due [milestone].\nRevisions|Includes [number] consolidated rounds. Quote additions separately.\nAcceptance|Client name, signature and date",
  ],
  [
    "website-approval",
    "Website approval",
    "Record approval of a particular design version before starting development.",
    "Design reviewed|[Link and version date]\nIncluded views|[Pages, devices and states]\nExceptions|[Changes still required and owner]\nDecision|I approve the listed designs for development. Publishing requires a separate decision.\nRepresentative|Name, signature and date",
  ],
  [
    "client-onboarding-checklist",
    "Client onboarding checklist",
    "Assign kickoff tasks to the client and the project lead.",
    "Contacts|☐ Identify the decision maker and billing contact.\n☐ Agree where to post questions.\nAccess|☐ Invite the project lead to hosting and CMS accounts with the required permissions.\nAssets|☐ Share brand files and licensed imagery.\n☐ Assign a writer to each page.\nKickoff|☐ Agree review dates and revision limits.\n☐ Confirm the first milestone.",
  ],
  [
    "website-project-timeline",
    "Website project timeline",
    "Map out dependencies, owners and review dates for a four-week build.",
    "Week 1 · Discovery|[Owner] confirms sitemap and collects final copy by [date].\nWeek 2 · Design|[Designer] shares homepage and mobile layout. [Reviewer] returns one list by [date].\nWeek 3 · Build|[Developer] builds approved layouts, connects forms and shares staging URL.\nWeek 4 · Release|[Tester] checks devices. [Client] signs off. [Lead] publishes and monitors forms.\nContingency|If content is late, revisit the release date with [owner].",
  ],
  [
    "website-feedback",
    "Website feedback",
    "Help reviewers turn a vague impression into a reproducible request.",
    "Location|Page URL, element and device\nGoal|What were you trying to do?\nObservation|What happened and what did you expect?\nRequested change|Provide replacement text or a reference if available.\nPriority|Launch blocker / next round / optional\nReviewer|Name and review date",
  ],
  [
    "website-revision-policy",
    "Website revision policy",
    "Set expectations about rounds, deadlines and additional estimates.",
    "Included work|The project includes [number] review rounds for [deliverables].\nOne round|[Contact] sends one consolidated list within [days] working days of each draft.\nCorrections|Report issues against the agreed specification separately from new requests.\nAdditional work|We estimate new pages or extra rounds at [rate]. Work starts after written approval.\nTiming|We agree a revised delivery date if the scope or review window changes.",
  ],
  [
    "website-handover",
    "Website handover",
    "Give the site owner a practical reference for running the finished website.",
    "Live site|[Domain] and launch date\nAccount owners|Registrar [owner], hosting [owner], CMS [owner]. Transfer access by invitation.\nTraining|Editing guide and recording links\nContinuity|Backup location, restore contact and last restore test\nRenewals|Provider, next date and budget owner\nSupport|Contact, hours and scope after handover",
  ],
  [
    "website-content-collection",
    "Website content collection",
    "Collect final copy and licensed assets with one named owner for every page.",
    "Home|Headline, supporting line, primary action and hero image\nAbout|Company story, team names, portraits and image credits\nServices|Service names, benefits, pricing and examples\nContact|Address, opening hours and destination for form submissions\nDelivery|[Owner] shares approved files at [location] by [date]. Confirm usage rights.",
  ],
  [
    "website-launch-approval",
    "Website launch approval",
    "Get a release decision for a specific domain, version and publication window.",
    "Release|[Staging URL and version] to [production domain]\nWindow|[Date, time and timezone]\nChecks|Forms tested by [name]. Backup verified by [name].\nKnown issues|[Issue, owner and resolution date]\nRollback|[Contact and recovery plan]\nAuthorization|I authorize publication of the release described above.\nApproved by|Name, signature and date",
  ],
  [
    "website-change-request",
    "Website change request",
    "Estimate a scope change before committing to extra work.",
    "Requested by|Name and date\nOriginal scope|Reference the agreed deliverable.\nChange|Describe the new result and why it matters.\nCost|[Hours] × [rate] plus [expenses] = [total]\nTiming|New milestone date and dependencies\nDecision|Approved / deferred / declined\nConfirmed by|Name, signature and date",
  ],
].map(([slug, label, desc, body]) => ({
  slug: slug + "-template",
  label: label + " template",
  title: label + " template",
  desc,
  body,
  kind: "template",
}));

const guides = [
  [
    "for-shopify-designers",
    "Shopify designers",
    "Review a storefront from product page to cart",
    "Can customers tell which size they selected?",
    "Compare a sold-out variant and an available one. Ask for notes on product imagery and size labels. Do a separate test order in the store’s test environment.",
    "2-draft",
  ],
  [
    "for-squarespace-designers",
    "Squarespace designers",
    "Collect the assets for a Squarespace portfolio",
    "Which photo should lead the gallery?",
    "Request original images, captions and credits in the portal. Have the client check cropping in the published layout on their phone.",
    "1-collect",
  ],
  [
    "for-wix-designers",
    "Wix designers",
    "Check a Wix booking journey with your client",
    "Where do I choose a different appointment?",
    "Have a reviewer find one service from the homepage. Ask them to flag the first point where the booking instructions feel unclear.",
    "3-feedback",
  ],
  [
    "for-elementor-designers",
    "Elementor designers",
    "Trace a layout change across Elementor pages",
    "Can we make this banner shorter everywhere?",
    "Check whether the banner comes from a shared template. After editing in Elementor, compare a short page and a long page at the reported width.",
    "2-draft",
  ],
  [
    "for-web-design-agencies",
    "Web design agencies",
    "Route client feedback to the right teammate",
    "Who is updating the testimonials?",
    "Assign copy, design and development notes to their owners. Review open launch blockers together before requesting a decision.",
    "3-feedback",
  ],
  [
    "for-graphic-designers",
    "Graphic designers",
    "Review artwork before sending the final files",
    "Can you move the credit below the illustration?",
    "Upload an image or a PDF proof. Ask for a pin at the exact location and check the revised spacing against the approved artwork.",
    "3-feedback",
  ],
  [
    "for-creative-agencies",
    "Creative agencies",
    "Keep a campaign review tied to its assets",
    "Which version of the campaign headline is final?",
    "Collect the approved headline once and compare it across artwork and landing pages. Identify one person to reconcile conflicting feedback.",
    "1-collect",
  ],
  [
    "for-solo-developers",
    "Solo developers",
    "Make client bug reports easier to reproduce",
    "The menu disappears when I rotate my phone.",
    "Ask for the steps leading up to the problem. Use the recorded width to reproduce it, then ask the client to repeat the steps after the fix.",
    "2-draft",
  ],
  [
    "collect-website-content-from-clients",
    "Website content collection",
    "Collect website content from clients",
    "Do you need a logo for the dark header too?",
    "Break the sitemap into individual requests. Specify the image format, word count and destination page so the client knows when each item is ready.",
    "1-collect",
  ],
  [
    "manage-website-revisions",
    "Website revision management",
    "Manage website revisions on a fixed budget",
    "Does this count as another round?",
    "Set the included rounds from your quote. Ask for a single consolidated list per round and estimate additional work before you begin.",
    "2-draft",
  ],
  [
    "website-annotation-tool",
    "Website annotation tool",
    "Pin an edit to the exact part of a page",
    "Which of the three buttons should change?",
    "Open the review link and select Add comment. Click the button and include the exact replacement label so the designer can make the change in one pass.",
    "3-feedback",
  ],
  [
    "website-proofing-software",
    "Website proofing software",
    "Proof a site before the launch decision",
    "Is the old phone number still in the footer?",
    "Check shared navigation, footer details and contact pages first. Mark recurring mistakes once and verify every affected page after the fix.",
    "4-approval",
  ],
  [
    "pdf-feedback-tool",
    "PDF feedback tool",
    "Review a PDF page by page",
    "Can we replace the figure on page six?",
    "Upload a PDF and ask reviewers to pin edits beside the figure. Check captions and page references again when the replacement changes pagination.",
    "3-feedback",
  ],
  [
    "client-feedback-software",
    "Client feedback software",
    "Give clients one place to review a draft",
    "Which comments still need my input?",
    "Share the portal link with the decision maker. Keep each comment focused on a single change and use priorities to identify blockers.",
    "2-draft",
  ],
].map(([slug, label, heading, example, detail, image]) => ({
  slug,
  label,
  title: heading + " | " + label,
  heading,
  example,
  image,
  desc: detail,
  steps: [
    [
      "Prepare the review",
      image === "1-collect"
        ? "Start with a checklist for the client. Separate text, files and decisions so each request has a clear outcome."
        : slug.includes("pdf") || slug.includes("graphic")
          ? "Create a file project and upload the version to review. Give it a clear name and date."
          : "Add a reviewable website URL and send the client their Pintrail link. Use a screenshot for private or login-only states.",
    ],
    [
      "Clarify the request",
      "Ask the reviewer to identify the affected page or asset and describe the result they expect. Agree which edits need to happen before launch.",
    ],
    [
      "Confirm the result",
      slug.includes("revision")
        ? "Record any extra round and agree on the new cost before delivering the final draft."
        : "Check the updated version with the reviewer. Resolve outstanding notes and record approval for the agreed scope.",
    ],
  ],
}));

const products = [
  [
    "markup-io",
    "MarkUp.io",
    "https://www.markup.io/",
    "You review many media formats and want a browser extension to capture screenshots.",
    "a mixed set of design assets",
  ],
  [
    "bugherd",
    "BugHerd",
    "https://bugherd.com/",
    "Your QA team needs screenshots and technical context attached to tasks automatically.",
    "a reproducible layout bug",
  ],
  [
    "pastel",
    "Pastel",
    "https://usepastel.com/",
    "You want to connect visual review comments to an AI agent that can act on them.",
    "a batch of copy edits",
  ],
  [
    "atarim",
    "Atarim",
    "https://atarim.io/",
    "Your agency handles ongoing support and wants incoming email requests turned into tasks.",
    "a maintenance request from a client",
  ],
  [
    "ruttl",
    "Ruttl",
    "https://ruttl.com/",
    "You need feedback across mobile apps, web applications and PDFs.",
    "a mobile app screen and its companion site",
  ],
  [
    "dubsado",
    "Dubsado",
    "https://www.dubsado.com/",
    "You want to book clients, send contracts and invoice from the same business workflow.",
    "a new client booking",
  ],
];
function comparison(title, items) {
  return `<section class="next-step"><h2>When to choose Pintrail</h2><p>You sell fixed-price websites and need to collect content, track included revision rounds and keep a PDF approval receipt. Try one project with a real client before choosing a plan.</p><a href="/#stage">Try the client view<i class="i i-go" aria-hidden="true"></i></a></section>
  <h2>When to consider ${title}</h2>${items.map(([, name, url, reason, test]) => `<section class="choice"><h3><a href="${url}">${name}<i class="i i-out" aria-hidden="true"></i></a></h3><div>${reason} Try both products with ${test}. Compare what the reviewer must install, what the team receives and how you document completion.</div></section>`).join("")}
  <p>Written by Pintrail. Product links go to each vendor’s own description. Check the plan you intend to use for feature limits.</p>`;
}
const comparisons = products.slice(0, 5).map(([slug, name], i) => ({
  slug: slug + "-alternative",
  label: name + " alternative",
  title: name + " alternative for web design teams",
  desc:
    "Compare " +
    name +
    " and Pintrail for client reviews. Decide which workflow fits your next project.",
  custom: comparison(name, [products[i]]),
}));
for (const [slug, title, items] of [
  [
    "best-website-feedback-tools",
    "Best website feedback tools for client reviews",
    products.slice(0, 5),
  ],
  [
    "best-client-portals-for-web-designers",
    "Best client portals for web designers",
    [products[3], products[5]],
  ],
])
  comparisons.push({
    slug,
    label: title,
    title,
    desc: "Choose by the work your clients do most often. Compare review, support and handoff needs before you commit.",
    custom: comparison("other tools", items),
  });

const hub = (slug, title, desc) => ({
  slug,
  title,
  label: title,
  desc,
  kind: "hub",
});
export const resources = [
  hub(
    "free-tools",
    "Free tools for web designers",
    "Quote a project, prepare a client review or check a launch. No account required.",
  ),
  hub(
    "templates",
    "Web design templates",
    "Edit each document in your browser. Replace the sample details, then print or save as PDF.",
  ),
  ...tools,
  ...templates,
  ...guides,
  ...comparisons,
];
function cards(items) {
  return `<div class="catalog">${items.map((p) => `<a href="/${p.slug}"><h3>${p.label}<i class="i i-next" aria-hidden="true"></i></h3><p>${p.desc}</p></a>`).join("")}</div>`;
}
export function resourcePage(page, signoff) {
  const intro = `<header class="tool-intro"><p class="eyebrow"><a href="/free-tools">Free tools</a> / <a href="/templates">Templates</a></p><h1>${page.label}</h1><p>${page.desc}</p></header>`;
  if (page.kind === "prompt") return `<link rel="stylesheet" href="/optimizer.css">
    <header class="tool-intro"><p class="eyebrow"><a href="/free-tools">Free tools</a> / Writing</p>
    <h1>Prompt optimizer</h1>
    <p>Write in your own words. Get a prompt tailored to your model, in English unless you ask for another language.</p></header>
    <form id="optimizer">
      <div class="editor-head"><label for="draft">Your prompt</label>
        <select id="target" aria-label="Target model">
          <option value="chatgpt">ChatGPT</option><option value="claude">Claude</option>
          <option value="gemini">Gemini</option><option value="codex">Codex</option>
        </select>
      </div>
      <textarea id="draft" required maxlength="5000" rows="7" placeholder="What would you like the model to do?" aria-describedby="privacy"></textarea>
      <div class="editor-foot"><span id="length">0 / 5,000</span><button id="optimize" class="btn btn--dark" disabled>Optimize prompt</button></div>
    </form>
    <p id="privacy">Your choice tells us which model to write for. Online, we send your draft to OpenAI via Vercel AI Gateway when you press Optimize. Leave out secrets and client data. You get 7 free prompts per week. <a href="/privacy">Privacy</a></p>
    <noscript>Enable JavaScript to optimize a prompt.</noscript>
    <div id="feedback" role="status"></div>
    <section id="optimized" hidden><div class="editor-head"><h2>Optimized prompt</h2><button type="button" id="copy-result" class="btn btn--dark">Copy prompt</button></div>
    <div id="result" tabindex="-1"></div></section>
    <script src="/optimizer-guard.js" defer></script>
    <script src="/optimizer.js" defer></script>`;
  if (page.custom) return intro + page.custom;
  if (page.slug === "templates") return intro + cards(templates);
  if (page.slug === "free-tools")
    return (
      intro +
      cards([...tools, signoff, resources[1]]) +
      "<h2>Find your workflow</h2>" +
      cards(guides) +
      "<h2>Compare software</h2>" +
      cards(comparisons)
    );
  return (
    intro +
    `<section id="utility" data-kind="${page.kind}">${page.body ? `<textarea hidden id="source">${page.body}</textarea>` : ""}<noscript>Enable JavaScript to use this tool.</noscript></section>
  <aside class="next-step"><h2>Bring your client into the project</h2><p>Collect files, review changes and request approval in one place.</p><a href="/lang?to=en&amp;next=/signup">Start a free project<i class="i i-go" aria-hidden="true"></i></a></aside>
  <script src="/${page.kind === "room" ? "free-review" : "utilities"}.js" defer></script>`
  );
}
