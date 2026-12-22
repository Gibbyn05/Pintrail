(() => {
  const root = document.querySelector("#utility");
  const kind = root.dataset.kind;
  const title = document.querySelector("h1").textContent;
  const source = document.querySelector("#source")?.value;
  const recipes = {
    scope: [
      ["Project fee", 3000],
      ["Projects per month", 3],
      ["Hourly rate", 85],
      ["Unpaid hours per project", 6],
    ],
    revision: [
      ["Included rounds", 2],
      ["Requested rounds", 4],
      ["Hours per extra round", 3],
      ["Hourly rate", 85],
    ],
    rate: [
      ["Target annual income before tax", 65000],
      ["Annual expenses", 12000],
      ["Weeks worked per year", 46],
      ["Billable hours per week", 25],
    ],
    maintenance: [
      ["Monthly upkeep hours", 2],
      ["Monthly support hours", 3],
      ["Hourly rate", 85],
      ["Monthly hosting and licenses", 35],
    ],
  };
  const docs = {
    proposal: [
      ["Project", "Studio website"],
      ["Client", "Harbour Studio"],
      [
        "Deliverables",
        "Design and build a homepage, service page and contact form.",
      ],
      [
        "Delivery schedule",
        "First draft in two weeks after receipt of content.",
      ],
      ["Included rounds", 2],
      ["Project fee", 3000],
      ["Deposit (%)", 30],
      ["Hourly rate for extras", 85],
    ],
    brief: [
      ["Project", "Portfolio redesign"],
      ["Audience", "Local businesses looking for a photographer"],
      ["Primary action", "Request a quote"],
      ["Pages", "Home, work, about, contact"],
      ["Visual direction", "Large images, quiet typography"],
      ["Requirements", "Mobile gallery and accessible inquiry form"],
      ["Budget and deadline", "Confirm before kickoff"],
    ],
    handover: [
      ["Project", "Website handover"],
      ["Domain and owner", "Add the URL and responsible person"],
      ["Access", "Confirm transfer by invitation. Never enter credentials."],
      ["Editing guide", "Add links to training resources"],
      ["Hosting and renewals", "Provider, billing owner and dates"],
      ["Backups", "Restore instructions and contact"],
      ["Support", "Hours, response times and coverage"],
    ],
    feedback: [
      ["Website or draft", "Homepage v2"],
      ["Reviewer", "Client team"],
      ["Return by", "Friday"],
      [
        "Questions",
        "What did you try to do first?\nWhere did you hesitate?\nWhich text should change and why?\nWhich changes must happen before launch?",
      ],
    ],
    prompt: [
      ["Draft prompt", "Design a homepage for a local bakery"],
      ["Task", ["Design", "Code", "Copy", "Critique", "General"]],
      ["Audience", "Local customers on mobile"],
      ["Desired outcome", "Increase pickup orders"],
      ["Constraints", "Use accessible contrast and plain language"],
      ["Output format", "Prioritized sections with short explanations"],
    ],
  };
  const checks = {
    launch: {
      "Before launch": [
        "Confirm scope and written sign-off",
        "Check mobile and desktop layouts",
        "Test keyboard navigation and focus",
        "Verify titles, descriptions and image text",
        "Test forms and confirm delivery",
        "Check links, redirects and error pages",
        "Test backup and restore",
      ],
      "At launch": [
        "Verify DNS and HTTPS",
        "Remove staging restrictions from production",
        "Check canonical URLs, robots and sitemap",
        "Verify privacy and analytics settings",
      ],
      "After launch": [
        "Submit a live inquiry",
        "Review error logs and redirects",
        "Transfer access and confirm support contact",
      ],
    },
    content: {
      Brand: [
        "Vector logo and light version",
        "Brand colors and fonts",
        "Licensed images and credits",
      ],
      Homepage: ["Headline and primary action", "Introduction and hero image"],
      About: ["Company story", "Team photos and biographies"],
      Services: [
        "Service descriptions and pricing",
        "Case studies and approved testimonials",
      ],
      Shop: ["Product photos and variants", "Shipping and return information"],
      Contact: ["Opening hours and address", "Form recipient and phone number"],
      Footer: ["Social profiles", "Privacy and legal copy"],
    },
  };
  const isList = !!checks[kind];
  const isCalc = !!recipes[kind];
  const currency = isCalc || kind === "proposal";
  const fields =
    recipes[kind] ||
    docs[kind] ||
    (source
      ? [
          ["Project", "Project name"],
          ...source.split(/\n(?=[^\n|]+\|)/).map((row) => row.split("|")),
        ]
      : [
          ["Project", "Website redesign"],
          ...Object.keys(checks[kind]).map((group) => [group, true]),
          ["Extra tasks (one per line)", ""],
        ]);
  root.className = "workspace";
  root.innerHTML = `<form id="details"><div id="inputs"></div><button type="reset" class="clear-form">Reset example</button></form>
    <div class="desk"><article id="sheet" aria-live="polite"></article><div class="actions"><button type="button" class="btn btn--dark" id="copy">Copy text</button><button type="button" class="clear-form" id="print">Print or save PDF</button></div></div>`;
  function add(parent, tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
  }
  const form = root.querySelector("form");
  const sheet = root.querySelector("#sheet");
  const inputs = root.querySelector("#inputs");
  function field([label, value]) {
    const box = add(inputs, "label", label);
    if (Array.isArray(value)) {
      const select = add(box, "select");
      for (const option of value) add(select, "option", option);
      return select;
    }
    if (typeof value === "boolean") {
      const input = add(box, "input");
      input.type = "checkbox";
      input.defaultChecked = true;
      box.prepend(input);
      return input;
    }
    if (typeof value === "number") {
      const input = add(box, "input");
      input.type = "number";
      input.min = kind === "rate" && /Weeks|hours/.test(label) ? "1" : "0";
      input.max = String(
        {
          "Deposit (%)": 100,
          "Weeks worked per year": 52,
          "Billable hours per week": 168,
        }[label] || 100000000,
      );
      input.step = /rounds/.test(label) ? "1" : "any";
      input.required = true;
      input.defaultValue = String(value);
      return input;
    }
    const input = add(box, "textarea");
    input.rows = value.length > 80 || !value ? 4 : value.length > 30 ? 2 : 1;
    if (kind === "prompt") {
      input.placeholder = value;
      input.rows = label === "Draft prompt" ? 4 : 2;
      input.required = label === "Draft prompt";
    } else input.defaultValue = value;
    return input;
  }
  const unit =
    currency &&
    field(["Currency", ["USD", "EUR", "GBP", "NOK", "CAD", "AUD", "INR"]]);
  const controls = fields.map(field);
  if (kind === "prompt") {
    form.querySelector(".clear-form").textContent = "Clear";
    const example = add(form, "button", "Load example");
    example.type = "button";
    example.className = "clear-form";
    example.onclick = () => {
      controls.forEach((field, i) => {
        field.value = i === 1 ? "Design" : field.placeholder;
      });
      render();
    };
  }
  const completed = new Set();
  const lines = (value) =>
    value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  function render() {
    sheet.replaceChildren();
    root.querySelector("#copy").textContent = "Copy text";
    const valid =
      form.checkValidity() && (kind !== "prompt" || !!controls[0].value.trim());
    for (const button of root.querySelectorAll(".actions button"))
      button.disabled = !valid;
    if (!valid)
      return add(
        sheet,
        "p",
        kind === "prompt"
          ? "Enter a draft to preview your optimized prompt, or load the bakery example."
          : "Check the highlighted amounts and limits before continuing.",
      );
    const values = controls.map((el) =>
      el.type === "number"
        ? el.valueAsNumber
        : el.type === "checkbox"
          ? el.checked
          : el.value.trim(),
    );
    const money = (n) =>
      n.toLocaleString("en-US", { style: "currency", currency: unit.value });
    const section = (name, text) => {
      add(sheet, "h3", name);
      add(sheet, "div", text);
    };
    if (isCalc) {
      const [a, b, c, d] = values;
      const results = {
        scope: () => [
          money(b * c * d * 12),
          "Unbilled value per year",
          b * d * 12 +
            " hours at your hourly rate. " +
            money(c * d) +
            " per project" +
            (a
              ? " (" + (((c * d) / a) * 100).toFixed(1) + "% of your fee)."
              : "."),
          "Monthly projects × extra hours × rate × 12. This is potential revenue, assuming those hours could be billed.",
        ],
        revision: () => [
          money(Math.max(0, b - a) * c * d),
          "Extra revision fee",
          Math.max(0, b - a) +
            " additional rounds · " +
            Math.max(0, b - a) * c +
            " extra hours",
          "Rounds above the allowance × hours per round × rate.",
        ],
        rate: () => [
          money((a + b) / (c * d)),
          "Target hourly rate",
          money(a + b) + " annual revenue across " + c * d + " billable hours.",
          "Income plus expenses divided by annual billable hours. Allow for time off when choosing weeks.",
        ],
        maintenance: () => [
          money((a + b) * c + d),
          "Monthly retainer",
          money(((a + b) * c + d) * 12) +
            " per year · " +
            (a + b) +
            " hours per month",
          "Upkeep and support hours × rate, plus recurring expenses. Excludes taxes and overages.",
        ],
      };
      const [amount, label, detail, formula] = results[kind]();
      add(sheet, "strong", label);
      add(sheet, "h2", amount);
      add(sheet, "p", detail);
      section("Calculation", formula);
    } else if (kind === "prompt") {
      const [draft, task, audience, goal, constraints, format] = values;
      const cleaned =
        draft
          .replace(/^(?:please\s+)?(?:can|could|would) you (?:please )?/i, "")
          .trim() || draft;
      const request = cleaned[0].toUpperCase() + cleaned.slice(1);
      const missing = [
        !audience && "audience",
        !goal && "goal",
        !format && "deliverable",
      ].filter(Boolean);
      const instruction = {
        Design:
          "Describe the visual hierarchy, layout, responsive behavior and interaction states. Explain each major design decision.",
        Code: "Provide an implementation, identify affected files and include tests for edge cases.",
        Copy: "Write three distinct options with a clear headline, supporting copy and call to action. Avoid unsupported claims.",
        Critique:
          "Rank findings by impact. For each, explain the evidence, the user impact and a concrete fix.",
        General:
          "Break the task into concrete steps and supply a usable final deliverable.",
      };
      add(
        sheet,
        "div",
        [
          request,
          missing.length &&
            "Before starting, clarify the " +
              missing.join(", ") +
              " if unclear.",
          audience && "Write for " + audience + ".",
          goal && "Aim to achieve this outcome: " + goal,
          instruction[task],
          constraints && "Follow these constraints: " + constraints,
          format && "Return the result in this format: " + format,
          "Flag missing information and state any assumptions. Check the result against the stated requirements.",
        ]
          .filter(Boolean)
          .join("\n\n"),
      );
    } else if (isList) {
      add(sheet, "h2", values[0]);
      const progress = add(sheet, "strong");
      const boxes = [];
      function update() {
        progress.textContent =
          boxes.filter((b) => b.checked).length +
          " of " +
          boxes.length +
          " complete";
      }
      fields.slice(1).forEach(([group], i) => {
        const selected = values[i + 1];
        if (!selected) return;
        add(sheet, "h3", selected === true ? group : "Additional tasks");
        (selected === true ? checks[kind][group] : lines(selected)).forEach(
          (task, index) => {
            const key = group + index + task;
            const label = add(sheet, "label");
            const box = add(label, "input");
            box.type = "checkbox";
            box.checked = completed.has(key);
            box.onchange = () => {
              if (box.checked) completed.add(key);
              else completed.delete(key);
              update();
            };
            label.append(task);
            boxes.push(box);
          },
        );
      });
      update();
    } else {
      add(sheet, "h2", title.replace(/ (template|generator)$/, ""));
      fields.forEach(([label], i) => {
        if (kind === "proposal" && i >= 5) return;
        if (label === "Questions")
          lines(values[i]).forEach((q) =>
            section(q, "________________________"),
          );
        else section(label, values[i]);
      });
      if (kind === "proposal") {
        const fee = values[5],
          deposit = Math.round(fee * values[6]) / 100;
        section("Total", money(fee));
        section(
          "Payment",
          money(deposit) +
            " to start. " +
            money(fee - deposit) +
            " on final approval.",
        );
        section(
          "Additional work",
          money(values[7]) + " per hour after written confirmation.",
        );
        section(
          "Accepted by",
          "Name, signature and date\n\n________________________",
        );
      }
    }
  }
  form.oninput = render;
  form.onsubmit = (e) => e.preventDefault();
  form.onreset = () => {
    completed.clear();
    requestAnimationFrame(render);
  };
  root.querySelector("#print").onclick = () => window.print();
  root.querySelector("#copy").onclick = async (event) => {
    const button = event.currentTarget;
    const copy = sheet.cloneNode(true);
    for (const box of copy.querySelectorAll("input"))
      box.replaceWith(box.checked ? "☑ " : "☐ ");
    try {
      await navigator.clipboard.writeText(
        [...copy.children].map((el) => el.textContent).join("\n"),
      );
      button.textContent = "Copied";
    } catch {
      button.textContent = "Select the preview to copy manually";
    }
  };
  render();
})();
