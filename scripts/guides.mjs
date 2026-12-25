// Fordypning på de viktigste engelske sidene. Teksten legges inn under verktøyet eller introen av english-pages.mjs.
// Påstander om Pintrail skal stemme med koden: kvitteringen viser navn, tid, runde, IP og enhet, men ingen kopi av siden.
export const UPDATED = "2026-12-23";

const table = (head, rows) =>
  `<div class="guide__table"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c, i) => `<td data-label="${head[i + 1]}">${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

export const guides = {
  "website-sign-off-form-generator": {
    title: "Website sign-off form: free generator and wording",
    desc: "Fill in a website sign-off form and save it as a PDF. Includes a completed example, wording for each stage and an email to send with it.",
    body: `
<h2>What a website sign-off form should say</h2>
<p>A sign-off form records one decision: this person accepts this version of these pages. If any of those three parts is missing, the form is easy to argue with later. The generator asks for them in this order.</p>
${table(["Field", "What to write", "Why it matters"], [
  ["Reviewed URL or version", "The staging address plus a date or version number", "A staging site keeps changing. The date tells you which state the client saw."],
  ["Scope of approval", "The pages by name, and whether mobile layouts are included", "“The website” can mean five pages to you and twelve to the client."],
  ["Exceptions", "Anything still open, with an owner. Write “None” if there is nothing.", "The client can approve now without giving up the fixes you already agreed on."],
  ["Client representative", "Full name of the person who can accept the work", "A colleague who “had a quick look” may not be able to approve on behalf of the company."],
])}

<h2>A completed example</h2>
<p>This is a made-up project, filled in the way we would do it.</p>
<div class="guide__sample"><dl>
<dt>Approval type</dt><dd>Authorization to publish</dd>
<dt>Project</dt><dd>Harbor Studio redesign</dd>
<dt>Reviewed URL or version</dt><dd>staging.example.com, version 3, reviewed January 14</dd>
<dt>Scope of approval</dt><dd>Home, Services, About and Contact, on phone and desktop. Contact form tested by the client on January 13.</dd>
<dt>Exceptions</dt><dd>Two team photos arrive after launch. Harbor Studio sends them by January 30 and we add them at no extra cost.</dd>
</dl></div>
<p>Notice the exception. It names what is missing, who delivers it, when, and who pays. That is what stops a small leftover from holding up the launch or the final invoice.</p>

<h2>Design approval or permission to publish?</h2>
<p>These are two decisions, often weeks apart, so the form asks you to pick one.</p>
<ul>
<li><strong>Design approval</strong> comes before you build. The client accepts the layout and visual direction. Changing the layout after this point is new work.</li>
<li><strong>Authorization to publish</strong> comes when the site is finished. The client accepts the content and functions, and says you may put it live.</li>
</ul>
<p>On a small site you can use one form at the end. On a larger one, use both. A client who approved a mockup in March has not approved the finished site in June.</p>

<h2>Email to send with the form</h2>
<div class="guide__sample"><p>Hi [First name],</p>
<p>The site is ready for your approval: [staging link]</p>
<p>Please go through the pages listed on the attached form, on your phone as well as your computer. Check names, prices, phone numbers and opening hours carefully, since those are the details only you can confirm.</p>
<p>If everything is right, sign the form and send it back by [date]. If something needs to change, reply with all of it in one list and I will send a new version.</p>
<p>We go live on [date] if I have the signed form by [date].</p></div>

<h2>If the client will not sign</h2>
<p>Ask what is stopping them. It is usually one of three things:</p>
<ul>
<li><strong>They have not looked properly.</strong> Offer a 20-minute call and go through the pages together. Send the form while you are still talking.</li>
<li><strong>Someone else has to agree.</strong> Get that person’s name and a date. Then ask for one combined reply.</li>
<li><strong>They think signing ends all support.</strong> Write in the exceptions field how you handle errors found after launch.</li>
</ul>
<p>Avoid treating silence as approval unless your contract already says so.</p>

<h2>Common questions</h2>
<h3>Does the form need a handwritten signature?</h3>
<p>The generator leaves room for one. Many small projects also rely on a clear written reply by email. What counts depends on your contract and where you work, so ask a lawyer if the project is large or already in dispute.</p>
<h3>Is this a contract?</h3>
<p>No. Price, ownership and payment terms belong in your agreement. The sign-off form only records that a delivery was accepted.</p>
<h3>Do you store what I type?</h3>
<p>No. The form is filled in and printed in your own browser.</p>
<p>Prefer to get the approval as an email reply? Copy the <a href="/blog/website-approval-template">website approval email template</a>. If new wishes come in after sign-off, use the <a href="/website-change-request-template">change request template</a>.</p>`,
  },

  "client-approval-software": {
    title: "Client approval software for website projects",
    desc: "Send one link, let the client approve a page or the whole website, and keep a PDF receipt with their name, the time and the revision round.",
    body: `
<h2>What ends up on the receipt</h2>
<p>When the client presses Approve, Pintrail records the decision and creates a PDF receipt that you can download. It shows:</p>
<ul>
<li>what was approved: one page, one file or the whole website</li>
<li>the name the client entered, with the date and time in UTC</li>
<li>which revision round it was, and how many rounds you included</li>
<li>the website address on the project</li>
<li>the IP address and device used, plus a receipt ID</li>
</ul>
<h3>What it does not do</h3>
<p>The receipt does not contain a copy of the website. If the staging address will be reused, save a screenshot or an export of the approved version next to it. Pintrail also does not check the client’s identity the way an e-signature service can. It records who used the project link and what name they gave. For the contract itself, use a signing service.</p>

<h2>Four ways to get a website approved</h2>
<p>You may not need software. This is how the usual options compare on a website project.</p>
${table(["Method", "Works well when", "Watch out for"], [
  ["Email reply", "The site is small and one person decides", "“Looks great!” does not say which pages or which version"],
  ["Signed PDF form", "The client’s company wants a document on file", "You have to chase the signature, and feedback lives somewhere else"],
  ["E-signature service", "You are signing the contract or a large milestone", "It is built for documents, so it knows nothing about the draft or the open comments"],
  ["Approval inside a review tool", "The client is already commenting on the draft", "Check what the record contains and whether you can export it"],
])}
<p>If a signed form is enough for you, use the <a href="/website-sign-off-form-generator">free sign-off form generator</a>. It needs no account.</p>

<h2>Questions to ask before you pick a tool</h2>
<ol>
<li><strong>Does the client need an account?</strong> Every extra step gives a busy client a reason to answer by text message instead. In Pintrail they open a link.</li>
<li><strong>Can they approve one page at a time?</strong> That lets you start on the finished pages while the client is still writing the About page.</li>
<li><strong>Can you take the record with you?</strong> A status inside an app disappears if you cancel. A PDF stays in your project folder.</li>
<li><strong>Does it track rounds?</strong> An approval in round four of an agreed two tells you there is extra work to discuss before the final invoice.</li>
<li><strong>What does it cost at your size?</strong> Count active projects, team members and clients. Some tools charge for each of them.</li>
</ol>

<h2>A sign-off routine that takes five minutes</h2>
<ol>
<li>Go through the comments and mark each one as fixed, or agree in writing that it waits.</li>
<li>Stop editing the draft. If you change something while the client is reviewing, tell them.</li>
<li>Tell the client which decision you need: approval of the design, or permission to publish.</li>
<li>Give them a date, and say what happens to the launch if it passes.</li>
<li>Download the receipt and save it with a copy of the approved version.</li>
</ol>

<h2>Common questions</h2>
<h3>Can the client still comment after approving?</h3>
<p>Yes. Approving does not lock the project. If the new comment asks for something you had not agreed on, answer it with a <a href="/website-change-request-template">change request</a> before you start.</p>
<h3>Can I use it for logos, PDFs or video?</h3>
<p>Yes. You can upload images, PDFs and video, and the client approves one file or the whole delivery.</p>
<h3>What does it cost?</h3>
<p>You can try Pintrail free with one active project. The <a href="/pricing">pricing page</a> lists what each plan includes.</p>`,
  },

  "scope-creep-calculator": {
    title: "Scope creep calculator for web designers",
    desc: "Enter your fee, rate and unpaid hours to see what scope creep costs per project and per year. Includes a worked example and replies you can send.",
    body: `
<h2>How to read the result</h2>
<p>The calculator multiplies your projects per month by the unpaid hours on each one, your hourly rate and twelve months. With the example numbers that is 3 projects × 6 hours × $85 × 12, or <strong>$18,360 a year</strong>.</p>
<p>That is the value of the hours, not money you have definitely lost. You could only have billed them if the client had agreed to pay, or if you had other work to fill the time. The figure per project is often more useful: 6 unpaid hours are worth $510, which is 17% of a $3,000 fee.</p>

<h3>What it does to your real hourly rate</h3>
<p>Say you quoted $3,000 and planned 35 hours of work. That is about $86 an hour. Add the 6 unpaid hours and the same fee covers 41 hours, or about $73 an hour. Each request looked small, but together they lowered your rate by 15%.</p>

<h2>Finding your unpaid hours</h2>
<p>Most people guess too low, because the small jobs are never written down. Open your last three finished projects and look for:</p>
<ul>
<li>emails and messages that arrived after the last agreed revision round</li>
<li>pages or sections that exist on the site but not in the quote</li>
<li>copy you wrote or images you found because the client was late</li>
<li>support after launch that nobody had agreed on</li>
</ul>
<p>Estimate the time for each, add it up and divide by three. Use that number in the calculator instead of a guess.</p>

<h2>Is it scope creep or your job?</h2>
<p>Not every late request is extra work. Sort it before you answer.</p>
${table(["Request", "Usually", "Why"], [
  ["“The form doesn’t send.”", "Included", "A form that works is part of what you sold"],
  ["“There’s a typo in our address.”", "Included", "It takes a minute, and charging for it costs more goodwill than it earns"],
  ["“Can the headline be shorter?”", "Included in a round", "This is what revision rounds are for"],
  ["“Can we try a different layout?” after design approval", "Extra", "You are redoing work that was already accepted"],
  ["“Could you add a booking page?”", "Extra", "It was never in the quote"],
])}

<h2>Three replies you can send</h2>
<h3>When it is clearly new work</h3>
<div class="guide__sample"><p>Good idea. A booking page isn’t part of what we agreed, so I’ve priced it separately: [hours] hours, [amount]. It moves the launch by [days]. Shall I go ahead, or save it for after launch?</p></div>
<h3>When the rounds are used up</h3>
<div class="guide__sample"><p>We’ve now been through the two rounds in the quote. I’m happy to do another at [amount]. Could you collect everything in one list first, so that one round is enough?</p></div>
<h3>When you choose to do it for free</h3>
<div class="guide__sample"><p>I’ll include this one at no charge. It would normally be [amount], and it isn’t part of the quote, so I’ll price the next addition separately.</p></div>
<p>The last one matters most. A favor nobody knows about becomes the new normal.</p>

<h2>Preventing it on the next project</h2>
<ul>
<li>List the pages in your quote by name, and write down what is not included.</li>
<li>Agree on a number of rounds and define what one round is. Here is <a href="/blog/revision-rounds-in-a-web-design-contract">wording for revision rounds in a contract</a>.</li>
<li>Put your rate for extra work in the quote, before anyone needs it.</li>
<li>Answer every addition with a <a href="/website-change-request-template">short change request</a>, even the free ones.</li>
</ul>
<p>In Pintrail you set the number of included rounds on the project. Comments in later rounds are marked as extra, and the client sees that too.</p>`,
  },

  "website-change-request-template": {
    title: "Website change request template with example",
    desc: "Fill in a one-page change request with cost, timing and a decision. Includes a completed example and advice on when you need one.",
    body: `
<h2>A completed example</h2>
<p>A made-up client asks for online booking two weeks before launch. This is the whole request:</p>
<div class="guide__sample"><dl>
<dt>Requested by</dt><dd>Dana Reyes, Harbor Studio, January 9</dd>
<dt>Original scope</dt><dd>Contact page with a form that sends an email (quote, item 4)</dd>
<dt>Change</dt><dd>Visitors choose a time slot and get a confirmation, so the studio no longer books by phone</dd>
<dt>Cost</dt><dd>5 hours × $85 = $425. The booking service costs $15 a month and is paid by the client.</dd>
<dt>Timing</dt><dd>Launch moves from January 23 to January 28. We need the list of services and opening hours by January 14.</dd>
<dt>Decision</dt><dd>Approved</dd>
<dt>Confirmed by</dt><dd>Dana Reyes, January 10</dd>
</dl></div>
<p>It fits on one page and takes about five minutes to write. The client can say yes, no or later without a meeting.</p>

<h2>The lines people forget</h2>
<ul>
<li><strong>Original scope.</strong> Point to the exact line in your quote. It shows that something was agreed on, and that this is different.</li>
<li><strong>Running costs.</strong> A plugin license or booking service keeps costing money after you are done. Say who pays.</li>
<li><strong>Timing.</strong> Clients often accept the price and are then surprised that the launch moves. Give the new date.</li>
<li><strong>What you need from them.</strong> If the change depends on their text or photos, the new date depends on it too.</li>
</ul>

<h2>When to use one</h2>
${table(["Situation", "What to do"], [
  ["Something doesn’t work the way you agreed", "Fix it. This is not a change request."],
  ["A small edit inside an agreed round", "Handle it in the round with the other comments."],
  ["A new page, feature or integration", "Send a change request before you start."],
  ["Reworking something the client already approved", "Send a change request and refer to the approval."],
  ["Something you want to do for free", "Send it with the cost set to 0, so it is clear that it was extra."],
])}

<h2>How to price a change</h2>
<p>Start with the hours, then add what is easy to miss: testing on phone and desktop, updating the content, and going through it with the client. If you think it takes 3 hours to build, 4 or 5 is often closer to the total.</p>
<p>If you can’t estimate it yet, don’t guess. Quote a fixed price for finding out first, for example two hours of research, and price the rest afterward.</p>
<p>Not sure what small additions already cost you? Try the <a href="/scope-creep-calculator">scope creep calculator</a>.</p>

<h2>Email to send with it</h2>
<div class="guide__sample"><p>Hi [First name],</p>
<p>Thanks for the idea about [change]. It isn’t part of the original quote, so I’ve written up what it would take. It comes to [amount], and the launch would move to [date].</p>
<p>Reply “Approved” and I’ll start on [date]. If you’d rather launch first and add it later, that works too. Nothing changes until I hear from you.</p></div>

<h2>Common questions</h2>
<h3>Should I stop working while I wait?</h3>
<p>Carry on with everything the change does not affect. Leave the part in question alone, so you don’t build it twice.</p>
<h3>Can several changes go on one form?</h3>
<p>Only if the client has to accept them together. Otherwise use one per change, so a no to one doesn’t hold up the others.</p>
<h3>Does it need a signature?</h3>
<p>The template has a line for it. A clear written yes from the person who approves the budget is common on small projects, but check what your contract says about changes.</p>
<p>When the change is finished, get the result accepted as well. The <a href="/website-sign-off-form-generator">website sign-off form</a> covers that step.</p>`,
  },

  "website-feedback-tool": {
    title: "Website feedback tool for client reviews",
    desc: "Clients click the part of the page they want changed and write a comment. No account or browser extension. Free for one active project.",
    body: `
<h2>What you get with each comment</h2>
<p>“The button looks weird” is not much to go on. A comment in Pintrail is attached to an element on the page, and these details are saved with it:</p>
<ul>
<li>the page address and a screenshot</li>
<li>the screen size, and whether it was a phone, tablet or desktop</li>
<li>the priority the client picked: low, medium or high</li>
<li>the revision round it belongs to</li>
</ul>
<p>If you change the page and the element is gone, the comment moves to a separate list with its screenshot. It is never placed on the wrong element.</p>

<h2>Four kinds of website feedback tool</h2>
<p>The main difference is how the comments get onto the page. That decides what you have to install and what your client has to do.</p>
${table(["Type", "Good for", "The catch"], [
  ["Review link", "Clients who should only open a link and click", "Usually can’t reach pages behind a login"],
  ["Script on your site", "Sites you control, including pages behind a login", "You must add code, and remember to remove it"],
  ["Browser extension", "Teams that test many different sites", "Every reviewer has to install it, which many clients won’t do"],
  ["Screenshot or design upload", "Early concepts and artwork", "Nobody can test menus, forms or mobile layouts"],
])}
<p>Pintrail uses a review link, and you can also upload images, PDFs and video. It shows your site on its own domain with the comment panel on top, so there is no code to add.</p>

<h2>When Pintrail is the wrong choice</h2>
<ul>
<li><strong>Your pages sit behind a login form.</strong> Pintrail can’t open those yet. Staging sites with a username and password pop-up do work, because you can save those details on the project.</li>
<li><strong>You need technical bug reports.</strong> If your testers need console logs and network data, choose a tool made for QA.</li>
<li><strong>You run support for live sites.</strong> Pintrail is made for a project that ends with an approval, not for an endless ticket queue.</li>
</ul>

<h2>Test any tool in ten minutes</h2>
<ol>
<li>Open a real draft, not the vendor’s demo page. Try one with a menu, a slider or a cookie banner.</li>
<li>Send the link to someone who has never seen the tool. Don’t explain anything.</li>
<li>Ask them to request one change on their phone.</li>
<li>See whether you could make that change without asking a follow-up question.</li>
<li>Edit the page, open the link again and check where the comment ended up.</li>
</ol>
<p>If step two needs a phone call, your clients will go back to email.</p>

<h2>What to write to your client</h2>
<p>The tool only solves half of it. A client who gets a link and “let me know what you think” will tell you what they think. Ask for what you need:</p>
<div class="guide__sample"><p>Hi [First name],</p>
<p>The first draft is ready: [link]. Click anything you want changed and write what it should say or do instead. You don’t need an account.</p>
<p>Please look at these three things first: Is the text correct? Is anything missing? Can you find [main task] on your phone?</p>
<p>Collect comments from everyone on your side by [date]. This is round 1 of 2.</p></div>
<p>There is more on this in <a href="/blog/how-to-get-website-feedback-from-clients">how to get useful website feedback from clients</a>.</p>

<h2>Common questions</h2>
<h3>Does it work with WordPress, Webflow, Framer and Squarespace?</h3>
<p>It works with most public websites, whatever they are built with. The quickest check is to add your own draft and open it.</p>
<h3>Can visitors to the real site see the comments?</h3>
<p>No. They are only shown to people who open the Pintrail link.</p>
<h3>What does it cost?</h3>
<p>One active project is free, with unlimited clients and comments. Paid plans for more projects are on the <a href="/pricing">pricing page</a>.</p>
<p>When the comments are done, you can <a href="/client-approval-software">get the draft approved on the same link</a>.</p>`,
  },
};

// Vises fortsatt for besøkende, men holdes utenfor Google og sitemap til de har fått eget innhold.
export const hidden = new Set([
  // Bransjesider som deler nesten all tekst
  "for-shopify-designers",
  "for-squarespace-designers",
  "for-wix-designers",
  "for-elementor-designers",
  "for-web-design-agencies",
  "for-graphic-designers",
  "for-creative-agencies",
  "for-solo-developers",
  // Samme tema som en bedre side eller artikkel
  "collect-website-content-from-clients",
  "manage-website-revisions",
  "website-annotation-tool",
  "website-proofing-software",
  "client-feedback-software",
  "pdf-feedback-tool",
  "website-approval-template",
  "website-launch-approval-template",
  "website-feedback-template",
  "website-content-collection-template",
  "website-handover-template",
  "website-design-proposal-template",
  // Sammenligninger uten nok egne fakta
  "markup-io-alternative",
  "bugherd-alternative",
  "pastel-alternative",
  "atarim-alternative",
  "ruttl-alternative",
  "best-website-feedback-tools",
  "best-client-portals-for-web-designers",
]);
