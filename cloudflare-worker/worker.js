/**
 * AI Vahana Mitra - Cloudflare Email OTP Worker
 * Deployed on Cloudflare Workers to deliver real 6-digit OTP verification emails.
 *
 * Supports:
 *   1. Cloudflare Email Service binding (env.EMAIL.send)
 *   2. Resend API (env.RESEND_API_KEY)
 *   3. Brevo Transactional Email API (env.BREVO_API_KEY - works with Gmail sender)
 */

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

    if (request.method === "GET") {
      return Response.json({
        service: "AI Vahana Mitra Email OTP Worker",
        status: "ONLINE",
        configured_transports: {
          cloudflare_email: Boolean(env.EMAIL),
          resend: Boolean(env.RESEND_API_KEY),
          brevo: Boolean(env.BREVO_API_KEY),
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

    const sender = from || env.SENDER_EMAIL || "AI Vahana Mitra <onboarding@resend.dev>";
    const mailSubject = subject || `${otp} is your AI Vahana Mitra verification OTP`;
    const plainText = text || `Your AI Vahana Mitra verification OTP is: ${otp}`;
    const htmlBody = html || `<p>Your AI Vahana Mitra verification OTP is: <strong>${otp}</strong></p>`;

    // Path 1: Cloudflare Email Service binding (env.EMAIL)
    if (env.EMAIL) {
      const res = await env.EMAIL.send({
        to,
        from: sender,
        subject: mailSubject,
        text: plainText,
        html: htmlBody,
      });
      return Response.json({ success: true, provider: "cloudflare-email-service", messageId: res?.messageId });
    }

    // Path 2: Resend API
    if (env.RESEND_API_KEY) {
      const resendFrom = sender.includes("vahanamitra.gov.in")
        ? "AI Vahana Mitra <onboarding@resend.dev>"
        : sender;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `avm-worker-${crypto.randomUUID()}`,
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [to],
          subject: mailSubject,
          text: plainText,
          html: htmlBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return Response.json({ error: "Resend email dispatch failed", detail: data }, { status: 502 });
      }
      return Response.json({ success: true, provider: "cloudflare-worker-resend", id: data.id });
    }

    // Path 3: Brevo Transactional Email API
    if (env.BREVO_API_KEY) {
      const senderEmail = sender.includes("<") ? sender.split("<")[1].replace(">", "").trim() : sender;
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": env.BREVO_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "AI Vahana Mitra", email: senderEmail },
          to: [{ email: to }],
          subject: mailSubject,
          textContent: plainText,
          htmlContent: htmlBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return Response.json({ error: "Brevo email dispatch failed", detail: data }, { status: 502 });
      }
      return Response.json({ success: true, provider: "cloudflare-worker-brevo", messageId: data.messageId });
    }

    return Response.json(
      {
        error: "Worker is live, but no email provider secret (RESEND_API_KEY, BREVO_API_KEY, or Cloudflare EMAIL binding) is attached yet.",
      },
      { status: 503 }
    );
  },
};
