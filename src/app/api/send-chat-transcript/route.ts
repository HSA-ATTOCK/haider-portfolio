import nodemailer from "nodemailer";

import { fromThisSite, limiter, oneLine, readMessages, type ChatMessage } from "../guard";

export const maxDuration = 60;

const EMAIL_REGEX = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const allowed = limiter(10, 60);

function createTransporter() {
  return nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// Haider reads his copy in Pakistan time, visitors in their own
function formatTime(timeZone: string) {
  const options = { dateStyle: "medium", timeStyle: "short" } as const;
  try {
    return new Date().toLocaleString("en-US", { ...options, timeZone });
  } catch {
    return `${new Date().toLocaleString("en-US", { ...options, timeZone: "UTC" })} UTC`;
  }
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Convert basic markdown to HTML for email display
function mdToHtml(text: string) {
  const lines = escapeHtml(text).split("\n");
  const output: string[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length) {
      output.push(`<ul style="margin:6px 0 6px 18px;padding:0;">${listItems.join("")}</ul>`);
      listItems = [];
    }
  };

  const parseBold = (str: string) => str.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  lines.forEach((raw) => {
    const line = raw.trim();
    if (line.startsWith("* ") || line.startsWith("- ")) {
      listItems.push(`<li style="margin-bottom:3px;">${parseBold(line.slice(2))}</li>`);
    } else {
      flushList();
      if (line === "") {
        output.push(`<div style="height:6px;"></div>`);
      } else {
        output.push(`<p style="margin:0 0 5px 0;">${parseBold(line)}</p>`);
      }
    }
  });

  flushList();
  return output.join("");
}

function buildTranscriptRows(messages: ChatMessage[], userName: string) {
  return messages
    .map((msg) => {
      const isUser = msg.type === "user";
      const bgColor = isUser ? "#22e8f5" : "#0d1220";
      const textColor = isUser ? "#05060a" : "#ffffff";
      const labelColor = isUser ? "#22e8f5" : "#ff2fd0";
      const label = isUser ? userName || "Visitor" : "Haider's Assistant";
      const align = isUser ? "right" : "left";

      return `
        <tr>
          <td style="padding: 8px 0;">
            <div style="text-align: ${align};">
              <span style="font-size: 11px; color: ${labelColor}; font-weight: bold; display: block; margin-bottom: 4px;">
                ${label}
              </span>
              <div style="display: inline-block; max-width: 80%; background-color: ${bgColor}; color: ${textColor}; padding: 10px 15px; border-radius: ${
                isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px"
              }; font-size: 14px; line-height: 1.6; text-align: left;">
                ${mdToHtml(msg.text)}
              </div>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

const EMAIL_STYLES = `
  :root { color-scheme: light; }
  body { background-color: #05060a !important; color: #e6f7fb !important; }
`;

function ownerTranscriptHTML(
  userName: string,
  userEmail: string,
  messages: ChatMessage[],
  time: string,
  continued: boolean
) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${EMAIL_STYLES}</style>
</head>
<body style="margin: 0; padding: 0; background-color: #05060a;">
  <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background-color: #05060a; color: #e6f7fb; padding: 30px; border-radius: 12px;">
    <h2 style="color: #22e8f5; border-bottom: 2px solid #22e8f5; padding-bottom: 10px; margin-top: 0;">
      💬 ${continued ? "Chat Continued" : "New Chat Transcript"}
    </h2>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; background-color: #0d1220; border-radius: 8px;">
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5; width: 100px;">Name:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;">${userName}</td>
      </tr>
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5;">Email:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;"><a href="mailto:${userEmail}" style="color: #22e8f5;">${userEmail}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5;">Time:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;">${time}</td>
      </tr>
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5;">Messages:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;">${
          messages.filter((m) => m.type === "user").length
        } from visitor</td>
      </tr>
    </table>
    <h3 style="color: #22e8f5; margin-bottom: 16px;">Conversation</h3>
    <table style="width: 100%; border-collapse: collapse;">
      ${buildTranscriptRows(messages, userName)}
    </table>
    <p style="margin-top: 28px; font-size: 12px; color: rgba(255,255,255,0.35); text-align: center;">
      Sent automatically from your portfolio chatbot · ${time}
    </p>
  </div>
</body>
</html>`;
}

function visitorTranscriptHTML(
  userName: string,
  userEmail: string,
  messages: ChatMessage[],
  time: string,
  continued: boolean
) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${EMAIL_STYLES}</style>
</head>
<body style="margin: 0; padding: 0; background-color: #05060a;">
  <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background-color: #05060a; color: #e6f7fb; padding: 30px; border-radius: 12px;">
    <h2 style="color: #22e8f5; border-bottom: 2px solid #22e8f5; padding-bottom: 10px; margin-top: 0;">
      💬 Your Conversation with Haider's Assistant${continued ? " (continued)" : ""}
    </h2>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; background-color: #0d1220; border-radius: 8px;">
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5; width: 100px;">Name:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;">${userName}</td>
      </tr>
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5;">Email:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;"><a href="mailto:${userEmail}" style="color: #22e8f5;">${userEmail}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 16px; font-weight: bold; color: #22e8f5;">Time:</td>
        <td style="padding: 8px 16px; color: #e6f7fb;">${time}</td>
      </tr>
    </table>
    <h3 style="color: #22e8f5; margin-bottom: 16px;">Conversation</h3>
    <table style="width: 100%; border-collapse: collapse;">
      ${buildTranscriptRows(messages, userName)}
    </table>
    <div style="margin-top: 32px; background-color: #0d1220; border-radius: 10px; padding: 20px;">
      <p style="margin: 0 0 12px; font-weight: bold; color: #22e8f5;">Want to follow up? Reach Haider directly:</p>
      <p style="margin: 4px 0; font-size: 14px; color: #e6f7fb;">📧 <a href="mailto:me@haidersajjad.com" style="color: #22e8f5;">me@haidersajjad.com</a></p>
      <p style="margin: 4px 0; font-size: 14px; color: #e6f7fb;">🌐 <a href="https://www.haidersajjad.com" style="color: #22e8f5;">www.haidersajjad.com</a></p>
      <p style="margin: 4px 0; font-size: 14px; color: #e6f7fb;">💼 <a href="https://www.upwork.com/freelancers/~011382bef96a02b3f6" style="color: #22e8f5;">Hire on Upwork</a></p>
    </div>
    <p style="margin-top: 24px; font-size: 12px; color: rgba(255,255,255,0.35); text-align: center;">
      This email was sent automatically from haidersajjad.com · ${time}
    </p>
  </div>
</body>
</html>`;
}

/** Sends an email, trying a second time if the first try fails. */
async function deliver(
  transporter: ReturnType<typeof createTransporter>,
  mail: nodemailer.SendMailOptions
) {
  try {
    await transporter.sendMail(mail);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await transporter.sendMail(mail);
  }
}

export async function POST(req: Request) {
  if (!fromThisSite(req)) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (!allowed(req)) return Response.json({ error: "Too many requests" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const messages = readMessages(body?.messages);
  const name = oneLine(body?.userName, 80);
  const email = oneLine(body?.userEmail, 200);
  const chatId = oneLine(body?.chatId, 60).replace(/[^\w-]/g, "");
  const from = Number(body?.from);
  if (
    !messages?.length ||
    !name ||
    !EMAIL_REGEX.test(email) ||
    !chatId ||
    !Number.isInteger(from) ||
    from < 0
  ) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  // Set when the visitor came back after an earlier copy. This email then holds
  // only the new messages and joins the earlier one in the inbox.
  const continued = from > 0;
  const re = continued ? "Re: " : "";
  const ids = (to: string) => ({
    messageId: `<${chatId}.${from}.${to}@haidersajjad.com>`,
    ...(continued && {
      inReplyTo: `<${chatId}.0.${to}@haidersajjad.com>`,
      references: `<${chatId}.0.${to}@haidersajjad.com>`,
    }),
  });

  const transporter = createTransporter();
  const safe = [escapeHtml(name), escapeHtml(email), messages] as const;
  const results = await Promise.allSettled([
    deliver(transporter, {
      ...ids("owner"),
      from: `"Portfolio Chatbot" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      replyTo: email,
      subject: `${re}💬 Chat Transcript — ${name} (${email})`,
      html: ownerTranscriptHTML(...safe, formatTime("Asia/Karachi"), continued),
    }),
    deliver(transporter, {
      ...ids("visitor"),
      from: `"Haider Sajjad" <${process.env.EMAIL_USER}>`,
      to: email,
      replyTo: process.env.EMAIL_TO,
      subject: `${re}Your conversation with Haider's AI Assistant`,
      html: visitorTranscriptHTML(...safe, formatTime(oneLine(body.timeZone, 60)), continued),
    }),
  ]);

  const failed = results.flatMap((r) => (r.status === "rejected" ? [r.reason] : []));
  failed.forEach((reason) => console.error("Chat transcript email error:", reason));
  // An error makes the browser send this again later, so it is only for when
  // neither email went out
  return failed.length === results.length
    ? Response.json({ error: "Failed to send" }, { status: 500 })
    : Response.json({ success: true });
}
