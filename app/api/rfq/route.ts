import { NextResponse } from "next/server";
import { site } from "@/lib/site";

type Line = { pn: string; alt?: string; desc?: string; qty?: string; unit?: string; condition?: string };
type Body = { reference: string; aog?: boolean; contact: Record<string, string>; lines: Line[] };

const esc = (s: unknown) =>
  String(s ?? "")
    .slice(0, 2000)
    .replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { contact = {}, lines = [], aog = false, reference = "" } = body;

  // Honeypot: pretend success for bots
  if (contact.website) return NextResponse.json({ ok: true });

  if (!contact.company || !contact.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email || "")) {
    return NextResponse.json({ error: "Please fill in company, name and a valid email." }, { status: 422 });
  }
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 200) {
    return NextResponse.json({ error: "Add at least one line." }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "Email delivery not configured" }, { status: 503 });

  const to = aog ? site.email.aog : process.env.RFQ_TO_EMAIL || site.email.rfq;
  const from = process.env.RFQ_FROM_EMAIL || `Purvi Aerospace LLC RFQ Desk <rfq-desk@${site.domain}>`;
  const rows = lines
    .map(
      (l, i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee;font-family:monospace">${i + 1}</td><td style="padding:8px;border-bottom:1px solid #eee"><b>${esc(l.pn)}</b>${
          l.desc ? `<br><span style="color:#667;font-size:12px">${esc(l.desc)}</span>` : ""
        }</td><td style="padding:8px;border-bottom:1px solid #eee">${esc(l.alt)}</td><td style="padding:8px;border-bottom:1px solid #eee">${esc(l.qty)} ${esc(l.unit)}</td><td style="padding:8px;border-bottom:1px solid #eee">${esc(l.condition)}</td></tr>`,
    )
    .join("");

  const html = `<div style="font-family:Arial,sans-serif;color:#0b2545;max-width:760px">
  ${aog ? `<div style="background:#ff3b3b;color:#fff;padding:12px 16px;font-weight:bold;letter-spacing:.05em">AOG PRIORITY</div>` : ""}
  <h2 style="margin:16px 0 4px">RFQ ${esc(reference)}</h2>
  <p style="margin:0 0 16px;color:#556">${esc(contact.company)} · ${esc(contact.name)} · <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a> · ${esc(contact.phone)}</p>
  <p style="margin:0 0 16px"><b>Platform:</b> ${esc(contact.platform) || "—"} &nbsp; <b>Cert:</b> ${esc(contact.cert)} &nbsp; <b>Needed by:</b> ${esc(contact.date) || "—"}</p>
  <table style="border-collapse:collapse;width:100%;font-size:14px"><thead><tr style="background:#eef4fb;text-align:left"><th style="padding:8px">#</th><th style="padding:8px">P/N / product</th><th style="padding:8px">Alt</th><th style="padding:8px">Qty</th><th style="padding:8px">Cond.</th></tr></thead><tbody>${rows}</tbody></table>
  <p style="margin-top:16px"><b>Notes</b><br>${esc(contact.notes).replace(/\n/g, "<br>") || "—"}</p>
</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: contact.email,
      subject: `${aog ? "[AOG] " : ""}RFQ ${reference} — ${contact.company} (${lines.length} line${lines.length === 1 ? "" : "s"})`,
      html,
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "Email delivery not configured" }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
