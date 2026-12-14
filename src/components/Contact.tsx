"use client";

import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import {
  Mail,
  Linkedin,
  Github,
  Briefcase,
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Button3D from "./Button3D";
import RevealOnScroll from "./RevealOnScroll";
import MessageLaunch from "./three/MessageLaunch";
import WaveGrid from "./three/WaveGrid";

const contactLinks = [
  {
    icon: Mail,
    label: "me@haidersajjad.com",
    href: "mailto:me@haidersajjad.com",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/haidersajjadazmat/",
  },
  {
    icon: Briefcase,
    label: "Upwork",
    href: "https://www.upwork.com/freelancers/~011382bef96a02b3f6",
  },
  { icon: Github, label: "GitHub", href: "https://github.com/HSA-ATTOCK" },
  {
    icon: FileText,
    label: "Resume",
    href: "https://drive.google.com/file/d/1R4En0yEt5az3472uJsF63AIcoWdQKLGP/view?usp=drivesdk",
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

type Errors = Partial<Record<keyof typeof EMPTY_FORM, string>>;

export default function Contact() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [launched, setLaunched] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const handleLanding = () => {
    setStatus({ success: true, message: launched ?? "Message sent." });
    setFormData(EMPTY_FORM);
    setLaunched(null);
  };

  const validate = (data: typeof EMPTY_FORM) => {
    const errs: Errors = {};
    if (!data.name.trim()) errs.name = "Full name is required.";
    if (!data.email.trim()) {
      errs.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!data.subject.trim()) errs.subject = "Subject is required.";
    if (!data.message.trim()) errs.message = "Message is required.";
    if (data.phone.trim() && !PHONE_REGEX.test(data.phone.trim())) {
      errs.phone = "Invalid phone number (e.g. +92 300 1234567).";
    }
    return errs;
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof Errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);

    const clientErrors = validate(formData);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "Failed to send message.");
      }

      // The form folds up and flies off first; then the confirmation shows.
      setLaunched(data.message);
    } catch (error) {
      setStatus({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to send message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-void py-28">
      <WaveGrid className="inset-x-0 bottom-0 h-full opacity-70 [mask-image:linear-gradient(to_bottom,transparent,black_35%)]" />
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_70%)]" />

      <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
        <RevealOnScroll className="mb-16 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Get In Touch
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
            Contact <span className="text-gradient">Me!</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-gray-400">
            Have a project in mind or need to automate a workflow? Let&apos;s
            build something exceptional together.
          </p>
        </RevealOnScroll>

        <div className="grid gap-10 lg:grid-cols-5">
          <RevealOnScroll y={40} className="lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-8 rounded-xl border border-white/10 bg-panel/50 p-8 backdrop-blur-sm">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Let&apos;s Build Something Exceptional
                </h3>
                <p className="mt-3 font-body text-sm leading-relaxed text-gray-400">
                  Open for work, ai solutions, automation builds, and full-stack
                  web development work. Reach out through any channel below.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                {contactLinks.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 font-body text-sm text-gray-300 transition-colors hover:text-cyan-neon"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-cyan-neon transition-all group-hover:border-cyan-neon/50 group-hover:shadow-glow-cyan">
                      <Icon size={16} />
                    </span>
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll y={40} delay={0.1} className="lg:col-span-3">
            <form
              ref={form}
              onSubmit={handleSubmit}
              noValidate
              className={`message-form flex flex-col gap-5 rounded-xl border border-white/10 bg-panel/50 p-8 backdrop-blur-sm ${
                launched !== null ? "is-launched" : ""
              }`}
            >
              {status && (
                <div
                  role="status"
                  className={`flex items-center gap-2 rounded-md border px-4 py-3 font-body text-sm ${
                    status.success
                      ? "border-cyan-neon/40 bg-cyan-neon/10 text-cyan-neon"
                      : "border-red-400/40 bg-red-400/10 text-red-300"
                  }`}
                >
                  {status.success ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  {status.message}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name *"
                    value={formData.name}
                    onChange={handleChange}
                    className={`rounded-md border bg-white/[0.02] px-4 py-3 font-body text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-cyan-neon/60 ${
                      errors.name ? "border-red-400/60" : "border-white/10"
                    }`}
                  />
                  {errors.name && (
                    <span className="font-body text-xs text-red-400">
                      {errors.name}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address *"
                    value={formData.email}
                    onChange={handleChange}
                    className={`rounded-md border bg-white/[0.02] px-4 py-3 font-body text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-cyan-neon/60 ${
                      errors.email ? "border-red-400/60" : "border-white/10"
                    }`}
                  />
                  {errors.email && (
                    <span className="font-body text-xs text-red-400">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Mobile Number (optional)"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`rounded-md border bg-white/[0.02] px-4 py-3 font-body text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-cyan-neon/60 ${
                      errors.phone ? "border-red-400/60" : "border-white/10"
                    }`}
                  />
                  {errors.phone && (
                    <span className="font-body text-xs text-red-400">
                      {errors.phone}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <input
                    type="text"
                    name="subject"
                    placeholder="Subject *"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`rounded-md border bg-white/[0.02] px-4 py-3 font-body text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-cyan-neon/60 ${
                      errors.subject ? "border-red-400/60" : "border-white/10"
                    }`}
                  />
                  {errors.subject && (
                    <span className="font-body text-xs text-red-400">
                      {errors.subject}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Your Message *"
                  value={formData.message}
                  onChange={handleChange}
                  className={`resize-none rounded-md border bg-white/[0.02] px-4 py-3 font-body text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-cyan-neon/60 ${
                    errors.message ? "border-red-400/60" : "border-white/10"
                  }`}
                />
                {errors.message && (
                  <span className="font-body text-xs text-red-400">
                    {errors.message}
                  </span>
                )}
              </div>

              <Button3D
                tone="magenta"
                type="submit"
                disabled={isSubmitting || launched !== null}
                className="mt-2 w-full"
              >
                {isSubmitting ? (
                  "Sending..."
                ) : (
                  <>
                    <Send size={16} /> Send Message
                  </>
                )}
              </Button3D>
            </form>
          </RevealOnScroll>
        </div>
      </div>

      {launched !== null && (
        <MessageLaunch from={form.current} onDone={handleLanding} />
      )}
    </section>
  );
}
