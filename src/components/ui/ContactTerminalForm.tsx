"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  Terminal,
  AlertCircle,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import {
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  GITHUB_URL,
  LEETCODE_URL,
  LINKEDIN_URL,
} from "@/data/portfolio";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactTerminalForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // Honeypot
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = "Enter your name (at least 2 characters).";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = "Enter a valid email address so I can reply.";
    }
    if (message.trim().length < 10) {
      next.message = "Write at least 10 characters about the role, project, or idea.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) {
      if (status === "success") {
        setStatus("idle");
        setFeedback("");
      }
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          company,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fallbackMailto?: boolean;
      };

      if (response.ok && data.ok) {
        setStatus("success");
        setFeedback(
          data.message || "Transmission delivered. Manish will respond shortly."
        );
        setName("");
        setEmail("");
        setMessage("");
        setErrors({});
        return;
      }

      if (data.fallbackMailto) {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
        const body = encodeURIComponent(
          `Hi Manish,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`
        );
        window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`;
      }

      setStatus("error");
      setFeedback(
        data.error ||
          `Could not send right now. Please email ${EMAIL_ADDRESS} directly.`
      );
    } catch {
      setStatus("error");
      setFeedback(
        `Network error while sending. Please reach out via ${EMAIL_ADDRESS}.`
      );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 3D Terminal Form */}
      <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#ef4444]/30 bg-[#0b0b0d]/95 shadow-[0_24px_60px_rgba(0,0,0,0.82),0_0_28px_rgba(220,38,38,0.12)]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-[#f5f0e6]/10 bg-[#141414] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
            <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#a3a3a3]">
              <Terminal className="h-3.5 w-3.5 text-[#ef4444]" aria-hidden="true" />
              manish@command-center:~/comms$
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            TLS // READY
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4">
          {/* Honeypot field hidden from human users & screen readers */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-company-hp">Company</label>
            <input
              id="contact-company-hp"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3] mb-1.5"
              >
                &gt; Name <span className="text-[#ef4444]">*</span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Priya Sharma / Hiring Team"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className="w-full rounded-lg border border-[#f5f0e6]/14 bg-[#050505] px-3.5 py-2.5 text-sm text-[#f5f0e6] placeholder-[#a3a3a3]/45 transition focus:border-[#ef4444]"
              />
              {errors.name && (
                <p
                  id="contact-name-error"
                  role="alert"
                  className="mt-1 font-mono text-xs text-[#fca5a5]"
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3] mb-1.5"
              >
                &gt; Email <span className="text-[#ef4444]">*</span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="priya@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className="w-full rounded-lg border border-[#f5f0e6]/14 bg-[#050505] px-3.5 py-2.5 text-sm text-[#f5f0e6] placeholder-[#a3a3a3]/45 transition focus:border-[#ef4444]"
              />
              {errors.email && (
                <p
                  id="contact-email-error"
                  role="alert"
                  className="mt-1 font-mono text-xs text-[#fca5a5]"
                >
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3] mb-1.5"
            >
              &gt; Message <span className="text-[#ef4444]">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              data-lenis-prevent
              data-lenis-prevent
              placeholder="Tell me about a full-stack role, internship opportunity, hackathon team, or project collaboration..."
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
              className="w-full resize-y rounded-lg border border-[#f5f0e6]/14 bg-[#050505] px-3.5 py-2.5 text-sm text-[#f5f0e6] placeholder-[#a3a3a3]/45 transition focus:border-[#ef4444]"
            />
            {errors.message && (
              <p
                id="contact-message-error"
                role="alert"
                className="mt-1 font-mono text-xs text-[#fca5a5]"
              >
                {errors.message}
              </p>
            )}
          </div>

          {status === "success" && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div className="font-mono space-y-0.5">
                <p className="font-semibold text-emerald-300">
                  [200 OK] TRANSMISSION DELIVERED
                </p>
                <p>{feedback}</p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-[#ef4444]/45 bg-[#7f1d1d]/25 p-3.5 text-xs text-[#fecaca]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4444]" />
              <div className="font-mono space-y-0.5">
                <p className="font-semibold text-[#fca5a5]">
                  [WARN] RELAY INTERRUPTED
                </p>
                <p>{feedback}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="font-mono text-[11px] text-[#a3a3a3]">
              Direct inbox:{" "}
              <a
                href={EMAIL_MAILTO}
                className="text-[#f5f0e6] underline decoration-[#ef4444]/60 underline-offset-4 hover:text-[#ef4444]"
              >
                {EMAIL_ADDRESS}
              </a>
            </p>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center gap-2 rounded-lg border border-[#ef4444]/80 bg-[#dc2626] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(220,38,38,0.35)] transition hover:bg-[#b91c1c] disabled:opacity-60 cursor-pointer"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Transmitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Message
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Direct Channels Card */}
      <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#f5f0e6]/10 bg-[#0e0e10]/90 p-5 sm:p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ef4444]">
            DIRECT CHANNELS
          </p>
          <h3 className="mt-1.5 font-heading text-xl font-bold text-[#f5f0e6]">
            Connect in One Click
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#a3a3a3]">
            Based in Pune, Maharashtra. Open to full-stack software engineering
            roles, internships, open-source collaborations, and hackathons.
          </p>

          <div className="mt-5 grid gap-2.5">
            <a
              href={EMAIL_MAILTO}
              className="group flex items-center justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#141414] px-4 py-3 transition hover:border-[#ef4444]/60 hover:bg-[#1b1213]"
            >
              <span className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-mono text-[#a3a3a3]">
                    Email
                  </span>
                  <span className="text-sm font-medium text-[#f5f0e6]">
                    {EMAIL_ADDRESS}
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#a3a3a3] transition group-hover:text-[#ef4444]" />
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#141414] px-4 py-3 transition hover:border-[#ef4444]/60 hover:bg-[#1b1213]"
            >
              <span className="flex items-center gap-3">
                <LinkedinIcon className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-mono text-[#a3a3a3]">
                    LinkedIn
                  </span>
                  <span className="text-sm font-medium text-[#f5f0e6]">
                    in/manish-motirale
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#a3a3a3] transition group-hover:text-[#ef4444]" />
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#141414] px-4 py-3 transition hover:border-[#ef4444]/60 hover:bg-[#1b1213]"
            >
              <span className="flex items-center gap-3">
                <GithubIcon className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-mono text-[#a3a3a3]">
                    GitHub (30+ Public Repos)
                  </span>
                  <span className="text-sm font-medium text-[#f5f0e6]">
                    @manishmotirale
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#a3a3a3] transition group-hover:text-[#ef4444]" />
            </a>

            <a
              href={LEETCODE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#141414] px-4 py-3 transition hover:border-[#ef4444]/60 hover:bg-[#1b1213]"
            >
              <span className="flex items-center gap-3">
                <Code2 className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-mono text-[#a3a3a3]">
                    LeetCode (C++ &amp; DSA)
                  </span>
                  <span className="text-sm font-medium text-[#f5f0e6]">
                    u/manish_is_here
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#a3a3a3] transition group-hover:text-[#ef4444]" />
            </a>
          </div>
        </div>

        <p className="mt-5 border-t border-[#f5f0e6]/10 pt-3 font-mono text-[11px] text-[#a3a3a3]">
          Privacy note: Phone contact is reserved strictly inside the
          downloadable PDF resume.
        </p>
      </div>
    </div>
  );
}
