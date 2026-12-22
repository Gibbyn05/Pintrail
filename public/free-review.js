(() => {
  const root = document.querySelector("#utility");
  root.innerHTML = `<div id="details">
    <form id="start"><label>Public website URL<input required type="url" name="site" maxlength="500" placeholder="https://example.com"></label>
    <p>Use a public HTTPS link without access codes or confidential information. The URL and comments are stored for this discussion. Keep this browser to save the review.</p>
    <button class="btn btn--dark">Create feedback link</button></form>
    <section hidden id="discussion"><h2>Guest review</h2>
      <p>This external site was submitted by a visitor. Check its address before opening it.</p>
      <a id="external" target="_blank" rel="noopener noreferrer nofollow ugc"></a>
      <label>Share this review<input readonly id="share"></label>
      <button type="button" id="copy" class="btn btn--dark">Copy link</button>
      <button type="button" id="refresh" class="clear-form">Refresh comments</button>
      <p id="count"></p><ol id="thread"></ol>
      <form id="comment"><label>Page, location and requested change<textarea name="body" maxlength="600" required rows="3"></textarea></label><button class="btn btn--dark">Post comment</button></form>
      <form hidden id="keep"><h3>Save to your workspace</h3>
        <p><a target="_blank" rel="noopener" href="/signup">Create an account</a> or <a target="_blank" rel="noopener" href="/login">log in</a>, then return here. Saving creates a project, imports the comments as messages and closes this link.</p>
        <label>Client name<input name="client" maxlength="120" required></label>
        <button class="btn btn--dark">Save and close review</button></form>
    </section><p role="status" id="status"></p><a href="/free-website-feedback">Start another review</a>
  </div>`;
  const $ = (id) => document.getElementById(id);
  let token = location.hash.slice(1);
  const storage = () => "review-owner-" + token;
  async function run(action) {
    $("status").textContent = "Working…";
    root.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      const payload = { action, token };
      if (action === "create") {
        localStorage.setItem("review-storage-test", "1");
        localStorage.removeItem("review-storage-test");
        payload.site = $("start").elements.site.value;
      }
      if (action === "comment") payload.body = $("comment").elements.body.value;
      if (action === "keep") {
        payload.secret = localStorage.getItem(storage());
        payload.client = $("keep").elements.client.value;
      }
      const res = await fetch("/api/free-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        $("status").textContent = data.error;
        return;
      }
      if (action === "create") {
        token = data.token;
        localStorage.setItem(storage(), data.secret);
        history.replaceState(null, "", "#" + token);
        return await run("read");
      }
      if (action === "keep") {
        localStorage.removeItem(storage());
        location.assign("/dashboard/projects/" + data.project + "/meldinger");
        return;
      }
      $("status").textContent = "";
      $("start").hidden = true;
      $("discussion").hidden = false;
      $("external").href = data.site;
      $("external").textContent = data.site;
      $("share").value = location.href;
      $("count").textContent =
        data.notes.length +
        " of 5 comments · Expires " +
        new Date(data.expires_at).toLocaleString();
      $("thread").replaceChildren(
        ...data.notes.map((note) => {
          const li = document.createElement("li");
          li.textContent = note.body;
          return li;
        }),
      );
      if (action === "comment") $("comment").reset();
      $("comment").hidden = data.notes.length >= 5;
      $("keep").hidden = !localStorage.getItem(storage());
    } catch {
      $("status").textContent =
        "Unable to open this review. Check your connection and browser storage.";
    } finally {
      root.querySelectorAll("button").forEach((b) => (b.disabled = false));
    }
  }
  for (const [name, action] of [
    ["start", "create"],
    ["comment", "comment"],
    ["keep", "keep"],
  ]) {
    $(name).onsubmit = (e) => {
      e.preventDefault();
      run(action);
    };
  }
  $("refresh").onclick = () => run("read");
  $("copy").onclick = async () => {
    $("share").select();
    try {
      await navigator.clipboard.writeText($("share").value);
      $("copy").textContent = "Copied";
    } catch {
      $("status").textContent = "Copy the selected link manually.";
    }
  };
  window.addEventListener("hashchange", () => location.reload());
  if (token) {
    $("start").hidden = true;
    run("read");
  }
})();
