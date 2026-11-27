import nodemailer from "nodemailer";

function cleanEnvValue(value, fallback = "") {
  if (!value) return fallback;
  return String(value).split("#")[0].trim();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmailNotification({ name, email, subject, message }) {
  const sender = cleanEnvValue(process.env.NODEMAILER_EMAIL);
  const pass = cleanEnvValue(process.env.NODEMAILER_PASSWORD);
  const recipient = cleanEnvValue(process.env.SUPER_ADMIN_EMAIL) || sender;

  if (!sender || !pass || !recipient) {
    return { sent: false, reason: "Email credentials not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: sender,
        pass,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${sender}>`,
      to: recipient,
      replyTo: email,
      subject: `[Portfolio Inquiry] ${subject}`,
      text: `New message from ${name} (${email})\n\nSubject: ${subject}\n\n${message}`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="color:#7c3aed;margin:0 0 16px;">New Portfolio Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p style="white-space:pre-wrap;line-height:1.6;">${escapeHtml(message)}</p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error("Nodemailer notification error:", err?.message || err);
    return { sent: false, reason: err?.message || "SMTP error" };
  }
}

export async function sendWhatsAppNotification({ name, email, subject, message }) {
  const enabled =
    cleanEnvValue(process.env.WHATSAPP_NOTIFICATION_ENABLED).toLowerCase() ===
    "true";
  const adminNumber = cleanEnvValue(process.env.WHATSAPP_ADMIN_NUMBER).replace(
    /[^\d]/g,
    ""
  );
  const mode = cleanEnvValue(process.env.WHATSAPP_MODE, "baileys").toLowerCase();

  if (!enabled || !adminNumber) {
    return { sent: false, reason: "WhatsApp notification disabled or no admin number" };
  }

  const textBody = `*New Portfolio Message*\nFrom: ${name} (${email})\nSubject: ${subject}\n\n${message}`;

  try {
    if (mode === "meta") {
      const token = cleanEnvValue(process.env.WHATSAPP_META_TOKEN);
      const phoneId = cleanEnvValue(process.env.WHATSAPP_META_PHONE_NUMBER_ID);
      if (!token || !phoneId) {
        return { sent: false, reason: "Meta WhatsApp credentials not set" };
      }

      const res = await fetch(
        `https://graph.facebook.com/v19.0/${phoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: adminNumber,
            type: "text",
            text: { body: textBody },
          }),
        }
      );
      return { sent: res.ok, status: res.status };
    }

    if (mode === "ultramsg") {
      const instanceId = cleanEnvValue(process.env.WHATSAPP_ULTRAMSG_INSTANCE_ID);
      const token = cleanEnvValue(process.env.WHATSAPP_ULTRAMSG_TOKEN);
      if (!instanceId || !token) {
        return { sent: false, reason: "UltraMsg credentials not set" };
      }

      const res = await fetch(
        `https://api.ultramsg.com/${instanceId}/messages/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            token,
            to: adminNumber,
            body: textBody,
          }),
        }
      );
      return { sent: res.ok, status: res.status };
    }

    // Baileys mode: forward to optional Baileys sidecar/gateway if configured
    const baileysUrl = cleanEnvValue(process.env.WHATSAPP_BAILEYS_URL);
    if (baileysUrl) {
      const res = await fetch(baileysUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: adminNumber, message: textBody }),
      });
      return { sent: res.ok, status: res.status };
    }

    console.info(
      `[WhatsApp:${mode}] Notification queued for ${adminNumber} (configure WHATSAPP_BAILEYS_URL or Meta/UltraMsg credentials for live delivery).`
    );
    return { sent: false, mode, queuedLog: true };
  } catch (err) {
    console.error("WhatsApp notification error:", err?.message || err);
    return { sent: false, reason: err?.message || "WhatsApp dispatch error" };
  }
}

export async function dispatchContactNotifications(payload) {
  const [emailResult, whatsappResult] = await Promise.allSettled([
    sendEmailNotification(payload),
    sendWhatsAppNotification(payload),
  ]);

  return {
    email:
      emailResult.status === "fulfilled"
        ? emailResult.value
        : { sent: false, reason: emailResult.reason?.message },
    whatsapp:
      whatsappResult.status === "fulfilled"
        ? whatsappResult.value
        : { sent: false, reason: whatsappResult.reason?.message },
  };
}
