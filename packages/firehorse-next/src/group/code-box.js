// Firehorse code box. No dependencies. The Copy button is a native button, so keyboard and screen readers work; the script copies the code,
// says the result in the status line (spoken, role=status) and puts the button label back after two seconds.
export class CodeBox {
  constructor(el) {
    this.el = el;
    this.button = el.querySelector("[data-fh-copy]");
    this.code = el.querySelector(".fh-code-box__code");
    this.status = el.querySelector(".fh-code-box__status");
    this.label = this.button.textContent;
    this.button.addEventListener("click", () => this.copy());
    el.dataset.ready = "true"; el.fhCodeBox = this;
  }
  say(text) { if (this.status) this.status.textContent = text; }
  select() { const r = document.createRange(); r.selectNodeContents(this.code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  async copy() {
    const text = this.code.textContent;
    try {
      await navigator.clipboard.writeText(text);
      this.button.textContent = "Copied"; this.say("Copied");
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { this.button.textContent = this.label; this.say(""); }, 2000);
      this.el.dispatchEvent(new CustomEvent("fh:code-copied", { bubbles: true, detail: { text } }));
    } catch {
      this.select();
      this.say(`Press ${/Mac|iPhone|iPad/.test(navigator.platform) ? "Cmd" : "Ctrl"}+C to copy`);
    }
  }
}

export function boot(root = document) { for (const el of root.querySelectorAll(".fh-code-box:not([data-ready])")) if (el.querySelector("[data-fh-copy]")) new CodeBox(el); }
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
