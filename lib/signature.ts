import { site } from "./site";

export type SignatureData = {
  name: string;
  title: string;
  mobile: string;
  email: string;
  variant: "full" | "compact" | "aog";
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const ASSET = `${site.url}/brand/email`;
const tel = (s: string) => s.replace(/[^\d+]/g, "");

/**
 * Email-client-safe signature HTML (tables + inline styles, web-safe fonts, hosted PNG logo).
 * Tested layout approach for Gmail, Outlook (desktop/web), Apple Mail.
 */
export function renderSignature(d: SignatureData) {
  const name = esc(d.name || "[Full Name]");
  const title = esc(d.title || "[Job Title]");
  const mobile = d.mobile ? `<a href="tel:${tel(d.mobile)}" style="color:#020748;text-decoration:none">${esc(d.mobile)}</a>` : "[+971 XX XXX XXXX]";
  const email = esc(d.email || `[name]@${site.domain}`);
  const font = "font-family:Arial,Helvetica,sans-serif;";
  const label = `<span style="color:#1474dc;font-weight:bold;font-size:10px;letter-spacing:1px">`;

  if (d.variant === "compact")
<<<<<<< HEAD
    return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="${font}color:#0b2545;border-collapse:collapse">
<tr><td style="padding:0 14px 0 0;vertical-align:middle;border-right:2px solid #3ba7f5"><a href="${site.url}"><img src="${ASSET}/purvi-mark-email.png" width="38" height="38" alt="Purvi Aerospace LLC" style="display:block;border:0"></a></td>
<td style="padding:0 0 0 14px;vertical-align:middle;font-size:12px;line-height:17px"><b style="font-size:14px">${name}</b> &nbsp;<span style="color:#5a7391">${title}</span><br>${mobile} &nbsp;·&nbsp; <a href="mailto:${email}" style="color:#0b2545;text-decoration:none">${email}</a><br><a href="${site.url}" style="color:#3ba7f5;text-decoration:none;font-weight:bold">${site.domain}</a></td></tr>
=======
    return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="${font}color:#020748;border-collapse:collapse">
<tr><td style="padding:0 14px 0 0;vertical-align:middle;border-right:2px solid #1474dc"><a href="${site.url}"><img src="${ASSET}/purvi-mark-email.png" width="80" height="35" alt="Purvi Aerospace LLC" style="display:block;border:0"></a></td>
<td style="padding:0 0 0 14px;vertical-align:middle;font-size:12px;line-height:17px"><b style="font-size:14px">${name}</b> &nbsp;<span style="color:#5a6591">${title}</span><br>${mobile} &nbsp;·&nbsp; <a href="mailto:${email}" style="color:#020748;text-decoration:none">${email}</a><br><a href="${site.url}" style="color:#1474dc;text-decoration:none;font-weight:bold">${site.domain}</a></td></tr>
>>>>>>> claude/logo-branding-redesign-02d7db
</table>`;

  const aogBar =
    d.variant === "aog"
      ? `<tr><td style="padding:12px 0 0"><table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr><td style="background:#ff3b3b;color:#ffffff;${font}font-size:11px;font-weight:bold;letter-spacing:1px;padding:6px 10px">AOG 24/7</td><td style="background:#1a0b0d;color:#ffffff;${font}font-size:11px;padding:6px 10px"><a href="mailto:${site.email.aog}" style="color:#ffffff;text-decoration:none">${site.email.aog}</a></td></tr></table></td></tr>`
      : "";

  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="${font}color:#020748;border-collapse:collapse;max-width:480px">
<tr><td style="padding:0 0 10px;font-size:12px;line-height:17px"><b style="font-size:16px;letter-spacing:.2px">${name}</b><br><span style="color:#5a6591">${title}</span></td></tr>
<tr><td style="border-left:3px solid #1474dc;padding:2px 0 2px 12px;font-size:12px;line-height:19px">
${label}M</span>&nbsp;&nbsp;${mobile}<br>
${label}E</span>&nbsp;&nbsp;<a href="mailto:${email}" style="color:#020748;text-decoration:none">${email}</a><br>
${label}RFQ</span>&nbsp;&nbsp;<a href="mailto:${site.email.rfq}" style="color:#020748;text-decoration:none">${site.email.rfq}</a><br>
${label}W</span>&nbsp;&nbsp;<a href="${site.url}" style="color:#020748;text-decoration:none;font-weight:bold">${site.domain}</a>
</td></tr>
<tr><td style="padding:16px 0 0"><a href="${site.url}"><img src="${ASSET}/purvi-logo-tagline-email.png" width="240" height="39" alt="Purvi Aerospace LLC" style="display:block;border:0"></a></td></tr>
${aogBar}
<tr><td style="padding:12px 0 0;font-size:10px;line-height:14px;color:#7d87ad">${site.legalName} · ${site.address.country}<br>Aviation consumables · chemicals · spares</td></tr>
<tr><td style="padding:10px 0 0;font-size:9px;line-height:12px;color:#a7acc2">This email and any attachments are confidential and intended solely for the addressee. If you received it in error, please notify the sender and delete it. Quotations are subject to our terms of sale.</td></tr>
</table>`;
}
