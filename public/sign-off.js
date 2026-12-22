(() => {
  const form = document.getElementById("details");
  const outputs = document.querySelectorAll("#sheet [data-field]");
  function preview() {
    for (const output of outputs) {
      output.textContent = form.elements.namedItem(output.dataset.field).value.trim();
    }
    document.getElementById("statement").textContent = form.elements.decision.selectedIndex === 1
      ? "I authorize publication of the version identified above within the stated scope and subject to the listed exceptions."
      : "I approve the design of the version identified above within the stated scope and subject to the listed exceptions. Publication requires separate approval.";
  }
  form.addEventListener("input", preview);
  form.addEventListener("reset", () => requestAnimationFrame(preview));
  form.addEventListener("submit", event => event.preventDefault());
  window.addEventListener("pageshow", preview);
  window.addEventListener("beforeprint", preview);
  for (const button of document.querySelectorAll("#print, .mobile-print")) {
    button.addEventListener("click", () => window.print());
  }
  preview();
})();
