import { NextResponse } from "next/server";
import { getJob } from "@/lib/careers-api";
import { CV_MAX_BYTES, CV_TYPES, jobIsExpired } from "@/lib/careers";
import { DEFAULT_HR_EMAIL, getSmtpConfig, sendApplicationEmail } from "@/lib/careers-email";

export const runtime = "nodejs";

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function fieldString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid application form data." }, { status: 400 });
  }

  const jobSlug = fieldString(form, "jobSlug");
  const name = fieldString(form, "name");
  const email = fieldString(form, "email");
  const phone = fieldString(form, "phone");
  const coverLetter = fieldString(form, "coverLetter");
  const answersRaw = fieldString(form, "answers");

  if (!jobSlug) {
    return NextResponse.json({ error: "Missing job reference." }, { status: 400 });
  }
  if (!name || name.length > 200) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (phone.length > 50) {
    return NextResponse.json({ error: "Phone number is too long." }, { status: 400 });
  }
  if (coverLetter.length > 10000) {
    return NextResponse.json({ error: "Cover letter must be 10,000 characters or fewer." }, { status: 400 });
  }

  let answers: { question: string; answer: string }[] = [];
  if (answersRaw) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(answersRaw);
    } catch {
      return NextResponse.json({ error: "Application answers must be valid JSON." }, { status: 400 });
    }
    if (!Array.isArray(parsed) || parsed.length > 20) {
      return NextResponse.json({ error: "Too many application answers." }, { status: 400 });
    }
    for (const item of parsed) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return NextResponse.json({ error: "Invalid application answer format." }, { status: 400 });
      }
      const q = (item as Record<string, unknown>).question;
      const a = (item as Record<string, unknown>).answer;
      if (typeof q !== "string" || typeof a !== "string") {
        return NextResponse.json({ error: "Invalid application answer fields." }, { status: 400 });
      }
      answers.push({ question: q.slice(0, 500), answer: a.slice(0, 2000) });
    }
  }

  let cvPayload: { filename: string; content: Buffer; contentType: string } | null = null;
  const cvEntry = form.get("cv");
  if (cvEntry instanceof File && cvEntry.size > 0) {
    if (!CV_TYPES.includes(cvEntry.type)) {
      return NextResponse.json(
        { error: "Please upload a PDF or Word document (.pdf, .doc, .docx)." },
        { status: 400 },
      );
    }
    if (cvEntry.size > CV_MAX_BYTES) {
      return NextResponse.json({ error: "Your CV must be no larger than 5 MB." }, { status: 400 });
    }
    const buffer = Buffer.from(await cvEntry.arrayBuffer());
    cvPayload = {
      filename: cvEntry.name || "cv.pdf",
      content: buffer,
      contentType: cvEntry.type,
    };
  }

  let job;
  try {
    job = await getJob(jobSlug);
  } catch (err) {
    console.error("Failed to verify vacancy from CMS:", err);
    return NextResponse.json(
      { error: "Unable to verify this vacancy right now. Please try again shortly." },
      { status: 502 },
    );
  }

  if (!job) {
    return NextResponse.json({ error: "Job not found or no longer accepting applications." }, { status: 404 });
  }
  if (jobIsExpired(job)) {
    return NextResponse.json(
      { error: "The application deadline for this role has passed." },
      { status: 400 },
    );
  }

  const smtpConfig = getSmtpConfig();
  if (!smtpConfig) {
    const targetEmail = process.env.CAREERS_HR_EMAIL?.trim() || DEFAULT_HR_EMAIL;
    return NextResponse.json(
      {
        error: `Email delivery is not configured yet. Please configure SMTP settings or send your application directly to ${targetEmail}.`,
      },
      { status: 503 },
    );
  }

  try {
    const { to } = await sendApplicationEmail({
      job,
      applicant: {
        name,
        email,
        phone: phone || undefined,
        coverLetter: coverLetter || undefined,
        answers,
      },
      cv: cvPayload,
    });
    return NextResponse.json(
      {
        ok: true,
        message: `Application submitted successfully. Your application has been sent to ${to}.`,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("SMTP delivery failed for careers application:", err);
    return NextResponse.json(
      {
        error: `We could not deliver your application email right now. Please try again or email ${smtpConfig.to} directly.`,
      },
      { status: 502 },
    );
  }
}
