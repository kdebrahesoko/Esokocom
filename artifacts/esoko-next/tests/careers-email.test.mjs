import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HR_EMAIL,
  getSmtpConfig,
  buildApplicationEmail,
  sendApplicationEmail,
} from "../src/lib/careers-email.ts";
import { submitCrmApplication } from "../src/lib/careers.ts";

const sampleJob = {
  slug: "field-agent-role",
  title: "Field Agent",
  department: "Operations",
  location: "Accra, Ghana",
  type: "Full Time",
  deadline: "2099-12-31",
};

test("getSmtpConfig returns null when required SMTP secrets are missing", () => {
  assert.equal(getSmtpConfig({}), null);
  assert.equal(getSmtpConfig({ SMTP_HOST: "smtp.example.invalid", SMTP_USER: "u" }), null);
});

test("getSmtpConfig defaults recipient to hr@esoko.com and port to 587", () => {
  const cfg = getSmtpConfig({
    SMTP_HOST: "smtp.example.invalid",
    SMTP_USER: "careers@esoko.com",
    SMTP_PASS: "test-pass",
  });
  assert.ok(cfg);
  assert.equal(cfg.host, "smtp.example.invalid");
  assert.equal(cfg.port, 587);
  assert.equal(cfg.secure, false);
  assert.equal(cfg.to, DEFAULT_HR_EMAIL);
  assert.equal(cfg.to, "hr@esoko.com");
  assert.equal(cfg.from, "Esoko Careers <careers@esoko.com>");
});

test("getSmtpConfig uses secure TLS on port 465 and respects custom overrides", () => {
  const cfg = getSmtpConfig({
    SMTP_HOST: "smtp.example.invalid",
    SMTP_PORT: "465",
    SMTP_USER: "careers@esoko.com",
    SMTP_PASS: "test-pass",
    SMTP_FROM: "Esoko Hiring <noreply@esoko.com>",
    CAREERS_HR_EMAIL: "talent@esoko.com",
  });
  assert.ok(cfg);
  assert.equal(cfg.port, 465);
  assert.equal(cfg.secure, true);
  assert.equal(cfg.from, "Esoko Hiring <noreply@esoko.com>");
  assert.equal(cfg.to, "talent@esoko.com");
});

test("buildApplicationEmail escapes HTML, strips header injection, and attaches CV", () => {
  const msg = buildApplicationEmail(
    {
      job: sampleJob,
      applicant: {
        name: "Ama <script>alert(1)</script>\r\nBcc: evil@example.invalid",
        email: "ama@example.invalid",
        phone: "+233 20 000 0000",
        coverLetter: "Excited to join & help farmers!",
        answers: [{ question: "Years in field?", answer: "4 years" }],
      },
      cv: {
        filename: "../../Ama Mensah CV (2026).pdf",
        content: Buffer.from("%PDF-1.4 test"),
        contentType: "application/pdf",
      },
    },
    { from: "Esoko Careers <careers@esoko.com>", to: "hr@esoko.com" },
  );

  assert.equal(msg.to, "hr@esoko.com");
  assert.equal(msg.replyTo, "ama@example.invalid");
  assert.doesNotMatch(msg.subject, /[\r\n]/);
  assert.doesNotMatch(msg.html, /<script>/);
  assert.match(msg.html, /&lt;script&gt;/);
  assert.match(msg.text, /Field Agent/);
  assert.match(msg.text, /Years in field\?/);
  assert.equal(msg.attachments?.length, 1);
  assert.equal(msg.attachments?.[0].contentType, "application/pdf");
  assert.doesNotMatch(msg.attachments?.[0].filename ?? "", /\.\./);
});

test("sendApplicationEmail invokes transport with hr@esoko.com and fails clearly when unconfigured", async () => {
  await assert.rejects(
    sendApplicationEmail(
      { job: sampleJob, applicant: { name: "Ama", email: "ama@example.invalid" } },
      { env: {} },
    ),
    /SMTP_NOT_CONFIGURED/,
  );

  const sent = [];
  const result = await sendApplicationEmail(
    { job: sampleJob, applicant: { name: "Ama", email: "ama@example.invalid" } },
    {
      env: {
        SMTP_HOST: "smtp.example.invalid",
        SMTP_USER: "careers@esoko.com",
        SMTP_PASS: "secret",
      },
      transport: {
        async sendMail(options) {
          sent.push(options);
        },
      },
    },
  );

  assert.equal(result.to, "hr@esoko.com");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "hr@esoko.com");
  assert.match(sent[0].subject, /Field Agent/);
});

test("submitCrmApplication posts multipart form with jobSlug to careers-apply endpoint", async () => {
  let calledUrl = "";
  let sentSlug = "";
  const message = await submitCrmApplication(
    "field-agent-role",
    {
      name: "Ama Mensah",
      email: "ama@example.invalid",
      phone: "",
      coverLetter: "Hello",
      questions: [],
      answers: [],
      cv: null,
    },
    async (url, init) => {
      calledUrl = String(url);
      assert.equal(init?.method, "POST");
      assert.ok(init?.body instanceof FormData);
      sentSlug = String(init.body.get("jobSlug"));
      return new Response(
        JSON.stringify({ ok: true, message: "Application sent to hr@esoko.com." }),
        { status: 201 },
      );
    },
  );
  assert.equal(calledUrl, "/esoko-next/careers-apply/");
  assert.equal(sentSlug, "field-agent-role");
  assert.equal(message, "Application sent to hr@esoko.com.");
});
