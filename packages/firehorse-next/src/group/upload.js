// Firehorse upload. No dependencies. The native file input covers the whole zone, so clicking, keyboard and dropping a file
// work without this script; the script only shows the chosen file name and size and marks the zone while a file is dragged over it.
const size = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);

export class Upload {
  constructor(el) {
    this.el = el;
    this.zone = el.querySelector(".fh-upload__zone");
    this.input = el.querySelector(".fh-upload__input");
    this.name = el.querySelector(".fh-upload__name");
    this.empty = this.name?.textContent.trim() || "No file chosen";
    this.max = Number(el.dataset.maxSize) || 0; // bytes; 0 means no limit
    const on = () => { this.zone.dataset.dragging = ""; };
    const off = () => { delete this.zone.dataset.dragging; };
    this.zone.addEventListener("dragenter", on); this.zone.addEventListener("dragover", on);
    this.zone.addEventListener("dragleave", off); this.zone.addEventListener("drop", off); this.zone.addEventListener("dragend", off);
    this.input.addEventListener("change", () => this.show());
    el.dataset.ready = "true"; el.fhUpload = this;
  }
  show() {
    const files = [...this.input.files];
    if (!files.length) { this.name.textContent = this.empty; this.input.setCustomValidity(""); return; }
    const total = files.reduce((n, f) => n + f.size, 0);
    this.name.textContent = files.length === 1 ? `${files[0].name}, ${size(files[0].size)}` : `${files.length} files, ${size(total)}`;
    const tooBig = this.max && files.some((f) => f.size > this.max);
    this.input.setCustomValidity(tooBig ? `Each file must be under ${size(this.max)}` : "");
    if (tooBig) this.name.textContent += `. Each file must be under ${size(this.max)}.`;
    this.el.dispatchEvent(new CustomEvent("fh:upload-change", { bubbles: true, detail: { files } }));
  }
}

export function boot(root = document) { for (const el of root.querySelectorAll(".fh-upload:not([data-ready])")) new Upload(el); }
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
