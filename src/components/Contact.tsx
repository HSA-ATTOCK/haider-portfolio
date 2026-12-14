"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from "react";
import { Mail } from "lucide-react";
import { EMAIL, profiles } from "./profiles";
import RevealOnScroll from "./RevealOnScroll";
import SectionTitle from "./SectionTitle";
import { useWires } from "./contact/wires";
import MessageLaunch from "./three/MessageLaunch";
import WaveGrid from "./three/WaveGrid";
import "./contact/contact.css";

const channels = [{ icon: Mail, label: "Email", href: `mailto:${EMAIL}` }, ...profiles];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };
type Field = keyof typeof EMPTY_FORM;
type Errors = Partial<Record<Field, string>>;

const fields: { name: Field; label: string; type?: string; autoComplete?: string }[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "phone", label: "Mobile number (optional)", type: "tel", autoComplete: "tel" },
  { name: "subject", label: "Subject", type: "text", autoComplete: "off" },
  { name: "message", label: "Your message" },
];
const required = fields.filter(({ name }) => name !== "phone");

const validate = (data: typeof EMPTY_FORM) => {
  const errs: Errors = {};
  if (!data.name.trim()) errs.name = "Please add your name.";
  if (!data.email.trim()) {
    errs.email = "Please add your email address.";
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errs.email = "Please check the email address.";
  }
  if (!data.subject.trim()) errs.subject = "Please add a subject.";
  if (!data.message.trim()) errs.message = "Please write a short message.";
  if (data.phone.trim() && !PHONE_REGEX.test(data.phone.trim())) {
    errs.phone = "Please check the number, for example +92 300 1234567.";
  }
  return errs;
};

/**
 * Contact form wired like one of Haider's automations: every good answer
 * sends energy down its wire, and the last one switches the button on.
 */
export default function Contact() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [launched, setLaunched] = useState<string | null>(null);

  const board = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLButtonElement>(null);
  const wires = useWires(board, errors);

  const problems = validate(formData);
  const isLit = (name: Field) => !!formData[name].trim() && !problems[name];
  const connected = required.filter(({ name }) => isLit(name)).length;
  const ready = connected === required.length;
  const busy = isSubmitting || launched !== null;

  const handleLanding = () => {
    setStatus({ success: true, message: launched ?? "Message sent." });
    setFormData(EMPTY_FORM);
    setLaunched(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setStatus(null);
    if (errors[name as Field]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setStatus(null);

    setErrors(problems);
    const first = fields.find(({ name }) => problems[name]);
    if (first) {
      board.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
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

      // The message flies off first; then the confirmation shows.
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

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        <div className="mb-14 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Get In Touch
          </span>
          <SectionTitle
            className="mt-3 text-4xl font-bold leading-tight sm:text-5xl"
            effect="stamp"
          >
            Contact *Me!*
          </SectionTitle>
          <RevealOnScroll>
            <p className="mx-auto mt-4 max-w-xl font-body text-gray-400">
              Have a project in mind or need to automate a workflow? Let&apos;s
              build something exceptional together.
            </p>
          </RevealOnScroll>
        </div>

        <RevealOnScroll y={40}>
          <form onSubmit={handleSubmit} noValidate>
            <div
              ref={board}
              className="power"
              style={{ "--connected": connected } as CSSProperties}
            >
              <svg className="power-wires" aria-hidden>
                {fields.map(
                  ({ name }) =>
                    wires[name] && (
                      <g key={name} className={isLit(name) ? "is-lit" : ""}>
                        <path d={wires[name]} />
                        <path className="power-flow" pathLength={1} d={wires[name]} />
                        <path className="power-pulse" pathLength={1} d={wires[name]} />
                      </g>
                    )
                )}
              </svg>

              <div>
                {fields.map(({ name, label, type, autoComplete }) => {
                  const shared = {
                    name,
                    value: formData[name],
                    onChange: handleChange,
                    readOnly: busy,
                    "aria-invalid": !!errors[name],
                    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
                  };
                  return (
                    <div key={name}>
                      <label
                        data-node={name}
                        className={`power-node ${isLit(name) ? "is-lit" : ""} ${
                          errors[name] ? "is-wrong" : ""
                        }`}
                      >
                        <span>{label}</span>
                        {type ? (
                          <input type={type} autoComplete={autoComplete} {...shared} />
                        ) : (
                          <textarea rows={4} data-lenis-prevent {...shared} />
                        )}
                      </label>
                      <p id={`contact-${name}-error`} role="alert" className="power-error">
                        {errors[name]}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="power-hub">
                <button
                  ref={core}
                  data-core
                  type="submit"
                  aria-disabled={busy}
                  className={`power-core ${ready ? "is-on" : ""} ${
                    isSubmitting ? "is-sending" : ""
                  } ${launched !== null ? "is-fired" : ""}`}
                >
                  {busy ? (
                    "Sending…"
                  ) : ready ? (
                    <>
                      Send
                      <br />
                      message
                    </>
                  ) : (
                    <>
                      {connected} of {required.length}
                      <br />
                      connected
                    </>
                  )}
                </button>

                <p
                  role="status"
                  className={`power-status ${status && !status.success ? "is-wrong" : ""}`}
                >
                  {status
                    ? status.message
                    : ready
                      ? "All connected. Press the button to send."
                      : "Fill in the form to power up the button."}
                </p>

                <div className="power-plugs">
                  {channels.map(({ icon: Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                    >
                      <span>
                        <Icon size={20} />
                      </span>
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </form>
        </RevealOnScroll>
      </div>

      {launched !== null && <MessageLaunch from={core.current} onDone={handleLanding} />}
    </section>
  );
}
