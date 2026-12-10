import nodemailer from "nodemailer";
import type { PublicJob } from "./careers";

export const DEFAULT_HR_EMAIL = "hr@esoko.com";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
}

export interface ApplicationEmailPayload {
  job: Pick<PublicJob, "slug" | "title" | "department" | "location" | "type" | "deadline">;
  applicant: {
    name: string;
    email: string;
    phone?: string;
    coverLetter?: string;
    answers?: { question: string; answer: string }[];
  };
  cv?: {
    filename: string;
    content: Buffer;
    contentType: string;
  } | null;
}

export interface MailTransport {
  sendMail(options: {
    from: string;
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
    html: string;
    attachments?: { filename: string; content: Buffer; contentType: string }[];
  }): Promise<unknown>;
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .replace(/\.{2,}/g, ".")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^[._]+|[._]+$/g, "");
  return cleaned.slice(0, 120) || "cv-attachment";
}

export function getSmtpConfig(env: Record<string, string | undefined> = process.env): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim() ?? "";
  const user = env.SMTP_USER?.trim() ?? "";
  const pass = env.SMTP_PASS?.trim() ?? "";
  if (!host || !user || !pass) return null;

  const rawPort = env.SMTP_PORT?.trim();
  const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : 587;
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 587;
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE.trim().toLowerCase() === "true" : port === 465;
  const from = env.SMTP_FROM?.trim() || `Esoko Careers <${user}>`;
  const to = env.CAREERS_HR_EMAIL?.trim() || DEFAULT_HR_EMAIL;

  return { host, port, secure, user, pass, from, to };
}

export function buildApplicationEmail(payload: ApplicationEmailPayload, config: Pick<SmtpConfig, "from" | "to">) {
  const { job, applicant, cv } = payload;
  const roleTitle = stripHeaderBreaks(job.title);
  const applicantName = stripHeaderBreaks(applicant.name);
  const applicantEmail = stripHeaderBreaks(applicant.email);
  const subject = `Job Application: ${roleTitle} — ${applicantName}`;

  const textLines: string[] = [
    `New job application submitted via Esoko Careers`,
    ``,
    `Position: ${roleTitle}`,
    `Role Slug: ${job.slug}`,
    ...(job.department ? [`Department: ${job.department}`] : []),
    ...(job.location ? [`Location: ${job.location}`] : []),
    ...(job.type ? [`Employment Type: ${job.type}`] : []),
    ...(job.deadline ? [`Deadline: ${job.deadline}`] : []),
    ``,
    `Applicant Details`,
    `-----------------`,
    `Name: ${applicantName}`,
    `Email: ${applicantEmail}`,
    ...(applicant.phone ? [`Phone: ${applicant.phone}`] : []),
    `CV Attached: ${cv ? `${safeFilename(cv.filename)} (${Math.ceil(cv.content.length / 1024)} KB)` : "No"}`,
  ];

  if (applicant.coverLetter) {
    textLines.push(``, `Cover Letter`, `------------`, applicant.coverLetter);
  }

  if (applicant.answers && applicant.answers.length > 0) {
    textLines.push(``, `Application Questions`, `---------------------`);
    for (const qa of applicant.answers) {
      textLines.push(`Q: ${qa.question}`, `A: ${qa.answer || "(No answer provided)"}`, ``);
    }
  }

  const metaRows = [
    ["Position", job.title],
    ["Role Slug", job.slug],
    ...(job.department ? [["Department", job.department]] : []),
    ...(job.location ? [["Location", job.location]] : []),
    ...(job.type ? [["Employment Type", job.type]] : []),
    ...(job.deadline ? [["Deadline", job.deadline]] : []),
  ];

  const applicantRows = [
    ["Full Name", applicant.name],
    ["Email", applicant.email],
    ...(applicant.phone ? [["Phone", applicant.phone]] : []),
    ["CV Attachment", cv ? `${safeFilename(cv.filename)} (${Math.ceil(cv.content.length / 1024)} KB)` : "None provided"],
  ];

  const renderRows = (rows: string[][]) =>
    rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#111827;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#374151;">${escapeHtml(value)}</td></tr>`,
      )
      .join("");

  const htmlParts: string[] = [
    `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;color:#111827;line-height:1.5;">`,
    `<h2 style="margin:0 0 16px;color:#065f46;">New Job Application: ${escapeHtml(job.title)}</h2>`,
    `<table style="border-collapse:collapse;width:100%;margin-bottom:20px;">${renderRows(metaRows)}</table>`,
    `<h3 style="margin:20px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:6px;">Applicant Details</h3>`,
    `<table style="border-collapse:collapse;width:100%;margin-bottom:20px;">${renderRows(applicantRows)}</table>`,
  ];

  if (applicant.coverLetter) {
    htmlParts.push(
      `<h3 style="margin:20px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:6px;">Cover Letter</h3>`,
      `<p style="white-space:pre-wrap;margin:0 0 20px;color:#374151;">${escapeHtml(applicant.coverLetter)}</p>`,
    );
  }

  if (applicant.answers && applicant.answers.length > 0) {
    htmlParts.push(`<h3 style="margin:20px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:6px;">Application Questions</h3>`);
    for (const qa of applicant.answers) {
      htmlParts.push(
        `<p style="margin:0 0 12px;"><strong>${escapeHtml(qa.question)}</strong><br /><span style="white-space:pre-wrap;color:#374151;">${escapeHtml(qa.answer || "(No answer provided)")}</span></p>`,
      );
    }
  }

  htmlParts.push(`</div>`);

  const attachments = cv
    ? [{ filename: safeFilename(cv.filename), content: cv.content, contentType: cv.contentType }]
    : undefined;

  return {
    from: config.from,
    to: config.to,
    replyTo: applicantEmail,
    subject,
    text: textLines.join("\n"),
    html: htmlParts.join(""),
    attachments,
  };
}

export async function sendApplicationEmail(
  payload: ApplicationEmailPayload,
  options: { env?: Record<string, string | undefined>; transport?: MailTransport } = {},
): Promise<{ to: string }> {
  const config = getSmtpConfig(options.env);
  if (!config) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  const transport: MailTransport =
    options.transport ??
    nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });

  const message = buildApplicationEmail(payload, config);
  await transport.sendMail(message);
  return { to: config.to };
}
