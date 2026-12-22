(() => {
  const get = (id) => document.getElementById(id);
  const form = get("optimizer"),
    draft = get("draft"),
    model = get("target");
  const submit = get("optimize"),
    feedback = get("feedback"),
    panel = get("optimized");
  const result = get("result"),
    copy = get("copy-result");
  let current;
  function update() {
    current?.abort();
    current = null;
    panel.hidden = true;
    feedback.textContent = "";
    copy.textContent = "Copy prompt";
    get("length").textContent =
      draft.value.length.toLocaleString("en-US") + " / 5,000";
    submit.disabled = !draft.value.trim();
    submit.textContent = "Optimize prompt";
  }
  form.oninput = update;
  model.onchange = update;
  draft.onkeydown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!submit.disabled) form.requestSubmit();
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (current || !draft.value.trim()) return;
    const request = (current = new AbortController());
    submit.disabled = true;
    panel.hidden = true;
    feedback.textContent =
      "Rewriting for " + model.selectedOptions[0].textContent + "…";
    submit.textContent = "Optimizing…";
    try {
      const response = await fetch("/api/optimize-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: draft.value, model: model.value }),
        signal: request.signal,
      });
      const data = await response.json();
      if (request !== current) return;
      if (!response.ok) {
        feedback.textContent = data.error;
        return;
      }
      result.textContent = data.prompt;
      panel.hidden = false;
      feedback.textContent =
        "Your prompt is ready." +
        (Number.isInteger(data.left)
          ? ` You have ${data.left} of 7 left this week.`
          : "");
      copy.textContent = "Copy prompt";
      panel.scrollIntoView({ block: "nearest" });
    } catch {
      if (request === current)
        feedback.textContent = "Unable to connect. Please try again.";
    } finally {
      if (request === current) {
        current = null;
        submit.disabled = false;
        submit.textContent = "Optimize prompt";
      }
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.textContent);
      copy.textContent = "Copied";
    } catch {
      window.getSelection().selectAllChildren(result);
      feedback.textContent = "Text selected. Use your device’s Copy command.";
    }
  };
  update();
})();
