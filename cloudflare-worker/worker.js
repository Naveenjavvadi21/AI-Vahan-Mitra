/**
 * AI Vahana Mitra - Cloudflare Email OTP Worker
 * Sends real 6-digit verification OTP emails from Cloudflare's edge network.
 *
 * Supports:
 *   1. Resend API over fetch() (set RESEND_API_KEY as Worker secret)
 *   2. Cloudflare Email Routing Send Email binding (env.SEND_EMAIL)
 */
import { EmailMessage } from "cloudflare:email";

function buildRawMime({ from, to, subject, text, html }) {
  const boundary = "----=_Part_" + crypto.randomUUID();
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "",
    text,
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "",
    html,
    "",
    `--${boundary}--`,
  ].join("\r\n");
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, X-Worker-Secret",
        },
      });
    }

    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    if (env.WORKER_SECRET) {
      const provided = request.headers.get("X-Worker-Secret") || "";
      if (provided !== env.WORKER_SECRET) {
        return Response.json({ error: "Unauthorized worker secret" }, { status: 401 });
      }
    }

    const body = await request.json();
    const { to, from, subject, otp, text, html } = body;
    if (!to || !otp) {
      return Response.json({ error: "Missing 'to' or 'otp'" }, { status: 400 });
    }

    const sender = from || env.SENDER_EMAIL || "noreply@vahanamitra.gov.in";
    const mailSubject = subject || `${otp} is your AI Vahana Mitra OTP`;
    const plainText = text || `Your AI Vahana Mitra verification OTP is: ${otp}`;
    const htmlBody = html || `<p>Your AI Vahana Mitra verification OTP is: <strong>${otp}</strong></p>`;

    // Path 1: Resend API via Cloudflare Worker
    if (env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: [to],
          subject: mailSubject,
          text: plainText,
          html: htmlBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return Response.json({ error: "Email dispatch failed", detail: data }, { status: 502 });
      }
      return Response.json({ success: true, provider: "cloudflare-worker-resend", id: data.id });
    }

    // Path 2: Native Cloudflare Email Routing SEND_EMAIL binding
    if (env.SEND_EMAIL) {
      const raw = buildRawMime({ from: sender, to, subject: mailSubject, text: plainText, html: htmlBody });
      const msg = new EmailMessage(sender, to, raw);
      await env.SEND_EMAIL.send(msg);
      return Response.json({ success: true, provider: "cloudflare-email-binding" });
    }

    return Response.json(
      { error: "Configure RESEND_API_KEY or SEND_EMAIL binding in Cloudflare Worker." },
      { status: 500 }
    );
  },
};
