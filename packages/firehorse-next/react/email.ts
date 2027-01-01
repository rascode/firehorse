// The email itself. Mail programs drop stylesheets and custom properties, so this writes plain tables with the light colors spelled out.
// A test holds these values to the ones in spec/setting/color.json.
export const mailColors = { page: "#f6f6f5", card: "#ffffff", row: "#f6f6f5", text: "#1b1b1a", muted: "#5c5c58" };
export type MailLetter = { /** Who sends it: "Maya, for Halden Dental". */ from: string; /** Full https address of a square picture. */ photo?: string; subject: string; /** The line an inbox shows after the subject. */ preview?: string; title: string; text: string; rows?: { title: string; sub?: string }[]; /** One button, for the one job this letter has. */ action?: { name: string; href: string }; /** Why they get it, and how to stop it. */ foot: string };
const safe = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const web = (href: string) => { if (!/^(https:\/\/|mailto:)/i.test(href)) throw new Error("A letter's link must start with https:// or mailto:"); return safe(href); };
/** The same words as <LetterPage>, ready to hand to a mail service. */
export function letterHtml({ from, photo, subject, preview, title, text, rows, action, foot }: MailLetter) {
  const c = mailColors, font = "font-family:Inter,-apple-system,Segoe UI,Helvetica,Arial,sans-serif", head = "font-family:'Inter Tight',Inter,-apple-system,Segoe UI,Helvetica,Arial,sans-serif";
  const row = (r: { title: string; sub?: string }, n: number) => `<tr><td style="padding:${n ? 0 : 14}px 16px 14px;${font};font-size:15px;line-height:1.4;color:${c.text}"><strong style="font-weight:600">${safe(r.title)}</strong>${r.sub ? `<br><span style="font-size:13px;color:${c.muted}">${safe(r.sub)}</span>` : ""}</td></tr>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${safe(subject)}</title></head>
<body style="margin:0;padding:0;background:${c.page}">${preview ? `<div style="display:none;max-height:0;overflow:hidden">${safe(preview)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.page}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;text-align:left">
<tr><td style="padding:0 8px 18px;${font};font-size:15px;font-weight:600;color:${c.text}">${photo ? `<img src="${web(photo)}" width="40" height="40" alt="" style="vertical-align:middle;border-radius:12px;margin-right:12px">` : ""}${safe(from)}</td></tr>
<tr><td style="padding:32px 28px;border-radius:20px;background:${c.card}">
<h1 style="margin:0;${head};font-size:30px;line-height:1.15;letter-spacing:-.03em;font-weight:700;color:${c.text}">${safe(title)}</h1>
<p style="margin:12px 0 0;${font};font-size:16px;line-height:1.55;color:${c.muted}">${safe(text)}</p>
${rows?.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border-radius:14px;background:${c.row}">${rows.map(row).join("")}</table>` : ""}
${action ? `<p style="margin:24px 0 0"><a href="${web(action.href)}" style="display:inline-block;padding:14px 24px;border-radius:99px;background:${c.text};${font};font-size:16px;font-weight:600;color:${c.card};text-decoration:none">${safe(action.name)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:18px 8px 0;${font};font-size:13px;line-height:1.55;color:${c.muted}">${safe(foot)}</td></tr>
</table></td></tr></table></body></html>`;
}
