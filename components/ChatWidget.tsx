"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { usePathname } from "next/navigation";
import {
  ChatSession,
  getStoredSessions,
  getStoredActiveSessionId,
  saveSession,
  saveActiveSessionId,
  deleteSession,
  clearAllStoredSessions,
  formatHistoryTimestamp,
  deriveSessionTitle,
} from "@/lib/chat-history";
import { isJobInquiry } from "@/lib/knowledge-base";

/**
 * PatilGroupChatWidget
 * ---------------------
 * Floating chat widget backed by the /api/chat route.
 * - Calls Next.js /api/chat which uses TF-IDF retrieval over 120+ real website chunks
 * - Returns { answer, sources, showApplyForm, prefilledPosition }
 * - Embedded Career Application Form when questions are related to HR, careers, jobs or vacancies
 * - Answers common, general, and pleasantry questions intelligently
 * - Submits both chatbot conversation logs and career applications to Netlify
 * - Device-level Chat History feature: saves conversations locally so users on any device can view what they entered
 */

const BOT_NAME = "Patil Group Assistant";
const FONT_IMPORT_ID = "patil-chat-fonts";
const API_URL = "/api/chat";

// Clean UTF-8 artifacts, citations, pipe separators, and unwanted special characters
export function cleanEncoding(str: string): string {
  if (!str) return "";
  return str
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€\x9d/g, '"')
    .replace(/â€“/g, "-")
    .replace(/â€”/g, "-")
    .replace(/â€¢/g, "•")
    .replace(/Â/g, "")
    .replace(/Ã¢â‚¬â„¢/g, "'")
    .replace(/Ã¢â‚¬Å“/g, '"')
    .replace(/Ã¢â‚¬Â/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\[Source\s*\d*(?::[^\]]*)?\]/gi, "")
    .replace(/【[^】]*】/g, "")
    .replace(/\s*\|\s*/g, ", ")
    .replace(/\\([*_#[\]()~`>+-])/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

// ---- types ----
interface Source {
  title: string;
  source: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  showApplyForm?: boolean;
  prefilledPosition?: string;
}

type Status = "connected" | "thinking" | "error";

// ---- font loader ----
function useFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_IMPORT_ID)) return;
    const style = document.createElement("style");
    style.id = FONT_IMPORT_ID;
    style.textContent = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');`;
    document.head.appendChild(style);
  }, []);
}

// ---- inline icons ----
const Icon = {
  Dots: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...p}>
      <circle cx="5" cy="12" r="1.8" fill="currentColor" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      <circle cx="19" cy="12" r="1.8" fill="currentColor" />
    </svg>
  ),
  Close: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  Chevron: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Send: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Bubble: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...p}>
      <path
        d="M4 12a8 8 0 1 1 3.2 6.4L4 20l1.1-3.4A7.96 7.96 0 0 1 4 12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  ),
  History: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  ),
  Plus: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Trash: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Search: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  ArrowLeft: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  ChatPrompt: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Device: (p: React.SVGProps<SVGSVGElement>) => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  ),
};

function LogoBadge({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#FFFFFF",
        border: "2px solid #F0A527",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/pg.png"
        alt="Patil Group"
        style={{ width: "82%", height: "82%", objectFit: "contain" }}
      />
    </div>
  );
}

function parseBold(text: string): React.ReactNode {
  const sanitized = text.replace(/\s*\|\s*/g, ", ");
  const parts = sanitized.split(/\*\*([^*]+)\*\*/g);
  if (parts.length === 1) {
    return sanitized.replace(/[*_~`\\]/g, "");
  }
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} style={{ fontWeight: 700, color: "inherit" }}>
        {part.replace(/[*_~`\\]/g, "")}
      </strong>
    ) : (
      part.replace(/[*_~`\\]/g, "")
    )
  );
}

function parseInlineFormatting(text: string): React.ReactNode {
  const cleaned = text.replace(/\s*\|\s*/g, ", ");
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      parts.push(parseBold(cleaned.substring(lastIndex, match.index)));
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <a
        key={`link-${match.index}`}
        href={url}
        target={url.startsWith("http") ? "_blank" : "_self"}
        rel="noopener noreferrer"
        style={{ color: "#8C2622", fontWeight: 600, textDecoration: "underline" }}
      >
        {label}
      </a>
    );
    lastIndex = linkRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    parts.push(parseBold(cleaned.substring(lastIndex)));
  }

  return parts;
}

function formatContent(rawText: string) {
  const text = cleanEncoding(rawText);
  const blocks = text.split(/```/g);
  return blocks.map((block, idx) => {
    if (idx % 2 === 1) {
      return (
        <pre
          key={idx}
          style={{
            background: "#2A1815",
            borderRadius: 8,
            padding: "10px 12px",
            margin: "8px 0",
            overflowX: "auto",
            fontFamily: "monospace",
            fontSize: 12.5,
            color: "#F3D9C4",
            lineHeight: 1.6,
          }}
        >
          {block.trim()}
        </pre>
      );
    }

    const lines = block.split("\n");
    return (
      <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {lines.map((line, lineIdx) => {
          // Horizontal line rule (e.g. ---, ***, ___)
          if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
            return (
              <hr
                key={lineIdx}
                style={{
                  border: "none",
                  borderTop: "1px solid #D6C7B8",
                  margin: "8px 0",
                }}
              />
            );
          }

          // Headers (e.g. #, ##, ###, ####)
          const headerMatch = line.match(/^(\#{1,4})\s+(.*)$/);
          if (headerMatch) {
            const level = headerMatch[1].length;
            const headerText = headerMatch[2];
            const fontSize = level === 1 ? 15.5 : level === 2 ? 14.5 : 13.5;
            return (
              <div
                key={lineIdx}
                style={{
                  fontWeight: 700,
                  fontSize,
                  color: "#8C2622",
                  marginTop: level <= 2 ? 6 : 4,
                  marginBottom: 2,
                  lineHeight: 1.3,
                }}
              >
                {parseInlineFormatting(headerText)}
              </div>
            );
          }

          // Bullet match (- item, * item, • item, or 1. item)
          const bulletMatch = line.match(/^(\s*)([-*•]|\d+\.)\s+(.*)$/);
          const isBullet = !!bulletMatch;
          const bulletSymbol = isBullet ? bulletMatch[2] : "";
          const textToParse = isBullet ? bulletMatch[3] : line;

          const content = parseInlineFormatting(textToParse);

          if (isBullet) {
            const isNumbered = /^\d+\.$/.test(bulletSymbol);
            return (
              <div
                key={lineIdx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 6,
                  paddingLeft: 6,
                  marginTop: 2,
                }}
              >
                <span
                  style={{
                    color: "#F0A527",
                    fontSize: isNumbered ? 12.5 : 14,
                    fontWeight: isNumbered ? 700 : 400,
                    lineHeight: "18px",
                    flexShrink: 0,
                  }}
                >
                  {isNumbered ? bulletSymbol : "•"}
                </span>
                <span style={{ flex: 1 }}>{content}</span>
              </div>
            );
          }

          if (!line.trim()) {
            return <div key={lineIdx} style={{ height: 4 }} />;
          }

          return <div key={lineIdx}>{content}</div>;
        })}
      </div>
    );
  });
}

// ---- Netlify Form submission helper for chatbot response logging ----
async function submitChatbotResponseToNetlify(data: {
  conversationId: string;
  userMessage: string;
  botResponse: string;
  sources?: Source[];
  pageUrl: string;
  status: "success" | "error";
}) {
  try {
    const formattedSources =
      data.sources && data.sources.length > 0
        ? data.sources.map((s) => `${s.title} (${s.source})`).join("; ")
        : "";

    const body = new URLSearchParams({
      "form-name": "chatbot-response",
      "bot-field": "",
      conversation_id: data.conversationId,
      user_message: cleanEncoding(data.userMessage),
      bot_response: cleanEncoding(data.botResponse),
      sources: formattedSources,
      page_url: data.pageUrl,
      status: data.status,
      timestamp: new Date().toISOString(),
    }).toString();

    await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  } catch (err) {
    console.error("Failed to submit chatbot response to Netlify form:", err);
  }
}

// ---- Inline Career Apply Form Component ----
interface InlineCareerApplyFormProps {
  prefilledPosition?: string;
  onSubmitted?: () => void;
}

function InlineCareerApplyForm({ prefilledPosition, onSubmitted }: InlineCareerApplyFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState(prefilledPosition || "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const ext = "." + (file.name.split(".").pop() || "").toLowerCase();

    if (file.size > maxSize) {
      return "File size must be less than 10MB.";
    }
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(ext)) {
      return "Please upload a PDF, DOC, or DOCX file.";
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      setFileError(null);
      return;
    }
    const err = validateFile(file);
    if (err) {
      setFileError(err);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } else {
      setFileError(null);
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!name.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setSubmitError("Please enter a valid email address.");
      return;
    }
    if (!phone.trim()) {
      setSubmitError("Please enter your phone number.");
      return;
    }
    if (!designation.trim()) {
      setSubmitError("Please enter the designation you are applying for.");
      return;
    }
    if (!selectedFile) {
      setSubmitError("Please upload your resume (PDF, DOC, or DOCX).");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("form-name", "career-application");
      formData.append("name", name.trim());
      formData.append("first-name", name.trim().split(" ")[0] || name.trim());
      formData.append("last-name", name.trim().split(" ").slice(1).join(" ") || "-");
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("position", designation.trim());
      formData.append("resume", selectedFile);
      formData.append("source", "chatbot-widget");
      formData.append("timestamp", new Date().toISOString());

      // Submit via POST to root (for Netlify) and backup to /api/career-apply
      try {
        await fetch("/", {
          method: "POST",
          body: formData,
        });
      } catch (err) {
        // Fallback to API route if local or fetch root is unavailable
        await fetch("/api/career-apply", {
          method: "POST",
          body: formData,
        }).catch(() => {});
      }

      setIsSubmitted(true);
      if (onSubmitted) onSubmitted();
    } catch (err: any) {
      setSubmitError("Failed to submit. Please try again or email careers@patilgroup.com");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div
        style={{
          marginTop: 10,
          background: "#F4FAF5",
          border: "1.5px solid #86EFAC",
          borderRadius: 12,
          padding: "12px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#166534", fontWeight: 700, fontSize: 13 }}>
          <span style={{ fontSize: 14, background: "#DCFCE7", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</span>
          Application Submitted Successfully!
        </div>
        <p style={{ fontSize: 12, color: "#1F2937", margin: "2px 0 0", lineHeight: 1.45 }}>
          Thank you, <strong>{name}</strong>! We have received your application for <strong>{designation}</strong> along with your resume (<em>{selectedFile?.name}</em>).
        </p>
        <p style={{ fontSize: 11.5, color: "#4B5563", margin: "2px 0 0", lineHeight: 1.4 }}>
          Our HR team will review your application and contact you at <strong>{email}</strong> within 5–7 business days.
        </p>
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a
            href="mailto:careers@patilgroup.com"
            style={{ fontSize: 11, color: "#8C2622", textDecoration: "underline", fontWeight: 600 }}
          >
            careers@patilgroup.com
          </a>
          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setName("");
              setEmail("");
              setPhone("");
              setDesignation("");
              setSelectedFile(null);
            }}
            style={{
              background: "none",
              border: "none",
              color: "#6B7280",
              fontSize: 11,
              textDecoration: "underline",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        marginTop: 10,
        background: "#FFFFFF",
        border: "1.5px solid #E6D8CA",
        borderRadius: 12,
        padding: "12px 13px",
        boxShadow: "0 3px 10px rgba(110,27,24,0.06)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#8C2622", fontWeight: 700, fontSize: 13 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
        <span>Patil Group Job Application</span>
      </div>
      <p style={{ fontSize: 11.5, color: "#6B5E55", margin: 0, lineHeight: 1.35 }}>
        If you want to apply for a job, please upload your resume and enter your details below:
      </p>

      {/* Name */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#4A3E36", marginBottom: 2 }}>
          Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          required
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "6px 9px",
            fontSize: 12,
            border: "1.2px solid #D6C7B8",
            borderRadius: 6,
            background: "#FAF7F2",
            color: "#2B231F",
            boxSizing: "border-box",
            outline: "none",
          }}
        />
      </div>

      {/* Mail ID */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#4A3E36", marginBottom: 2 }}>
          Mail ID (Email) *
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          required
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "6px 9px",
            fontSize: 12,
            border: "1.2px solid #D6C7B8",
            borderRadius: 6,
            background: "#FAF7F2",
            color: "#2B231F",
            boxSizing: "border-box",
            outline: "none",
          }}
        />
      </div>

      {/* Phone */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#4A3E36", marginBottom: 2 }}>
          Phone Number *
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
          required
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "6px 9px",
            fontSize: 12,
            border: "1.2px solid #D6C7B8",
            borderRadius: 6,
            background: "#FAF7F2",
            color: "#2B231F",
            boxSizing: "border-box",
            outline: "none",
          }}
        />
      </div>

      {/* Designation to applying */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#4A3E36", marginBottom: 2 }}>
          Designation to applying *
        </label>
        <input
          type="text"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="e.g. Quality Engineer, Civil Engineer, Plant Operator"
          required
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "6px 9px",
            fontSize: 12,
            border: "1.2px solid #D6C7B8",
            borderRadius: 6,
            background: "#FAF7F2",
            color: "#2B231F",
            boxSizing: "border-box",
            outline: "none",
          }}
        />
      </div>

      {/* Upload resume option */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#4A3E36", marginBottom: 2 }}>
          Upload Resume Option (PDF, DOC, DOCX - max 10MB) *
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          style={{ display: "none" }}
          id="chat-resume-upload-input"
          disabled={isSubmitting}
        />

        {!selectedFile ? (
          <label
            htmlFor="chat-resume-upload-input"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "7px 10px",
              background: "#FBF7F0",
              border: "1.5px dashed #D4A373",
              borderRadius: 7,
              cursor: isSubmitting ? "not-allowed" : "pointer",
              color: "#8C2622",
              fontSize: 11.5,
              fontWeight: 600,
              transition: "background 0.15s ease",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Choose Resume / CV File
          </label>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "5px 9px",
              background: "#F1F8F4",
              border: "1px solid #86EFAC",
              borderRadius: 7,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, overflow: "hidden" }}>
              <span style={{ color: "#166534", fontSize: 13 }}>📄</span>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#166534", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 180 }}>
                  {selectedFile.name}
                </div>
                <div style={{ fontSize: 9.5, color: "#6B7280" }}>
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveFile}
              disabled={isSubmitting}
              style={{
                background: "none",
                border: "none",
                color: "#DC2626",
                fontSize: 12,
                cursor: "pointer",
                padding: "2px 4px",
                fontWeight: 700,
              }}
              title="Remove file"
            >
              ✕
            </button>
          </div>
        )}

        {fileError && (
          <div style={{ fontSize: 10.5, color: "#DC2626", marginTop: 2 }}>
            {fileError}
          </div>
        )}
      </div>

      {submitError && (
        <div style={{ fontSize: 11, color: "#DC2626", background: "#FEF2F2", padding: "4px 8px", borderRadius: 5 }}>
          {submitError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          marginTop: 2,
          padding: "7px 14px",
          background: isSubmitting
            ? "#D1C7BD"
            : "linear-gradient(135deg, #F0A527, #D9860F)",
          color: isSubmitting ? "#6E6258" : "#2E1404",
          border: "none",
          borderRadius: 999,
          fontWeight: 700,
          fontSize: 12,
          cursor: isSubmitting ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          boxShadow: isSubmitting ? "none" : "0 3px 8px rgba(217,134,15,0.35)",
          transition: "opacity 0.15s ease",
        }}
      >
        {isSubmitting ? "Submitting application..." : "Submit Application"}
      </button>

      <div style={{ textAlign: "center", fontSize: 10, color: "#7A6E65", marginTop: 1 }}>
        Direct HR: <a href="mailto:careers@patilgroup.com" style={{ color: "#8C2622", textDecoration: "underline", fontWeight: 600 }}>careers@patilgroup.com</a>
      </div>
    </form>
  );
}

const INITIAL_MESSAGE: Message = {
  id: "m0",
  role: "assistant",
  content:
    "Hi! I am the Patil Group AI Assistant. Ask me anything about our products, projects, track systems, plants, or career opportunities.",
};

export default function PatilGroupChatWidget() {
  useFonts();
  const pathname = usePathname();

  const [conversationId, setConversationId] = useState<string>(
    () => `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  );
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"chat" | "history">("chat");
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>("connected");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Restore saved sessions and active conversation from device localStorage on mount
  useEffect(() => {
    try {
      const stored = getStoredSessions();
      setSessions(stored);

      const activeId = getStoredActiveSessionId();
      if (activeId) {
        const found = stored.find((s) => s.id === activeId);
        if (found && found.messages && found.messages.length > 0) {
          setConversationId(found.id);
          setMessages(found.messages);
        }
      } else if (stored.length > 0) {
        // Automatically restore the most recent conversation if one exists
        const mostRecent = stored[0];
        if (mostRecent && mostRecent.messages && mostRecent.messages.length > 0) {
          setConversationId(mostRecent.id);
          setMessages(mostRecent.messages);
          saveActiveSessionId(mostRecent.id);
        }
      }
    } catch (e) {
      console.warn("Failed to load chat history from device:", e);
    }
  }, []);

  // Helper to persist session to localStorage on this device
  const persistSession = useCallback((convId: string, msgs: Message[]) => {
    const userMsg = msgs.find((m) => m.role === "user" && m.content.trim());
    if (!userMsg) return;

    const existingSessions = getStoredSessions();
    const existing = existingSessions.find((s) => s.id === convId);

    const session: ChatSession = {
      id: convId,
      title: existing?.title || deriveSessionTitle(userMsg.content),
      firstUserPrompt: existing?.firstUserPrompt || userMsg.content,
      createdAt: existing?.createdAt || Date.now(),
      updatedAt: Date.now(),
      messages: msgs,
    };

    saveSession(session);
    setSessions(getStoredSessions());
  }, []);

  // Auto-scroll when messages update
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (viewMode === "chat") {
      scrollToBottom();
    }
  }, [messages, status, open, viewMode, scrollToBottom]);

  // Track chat widget open in Google Analytics
  useEffect(() => {
    if (open && typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "chatbot_opened", {
        event_category: "Chatbot",
        event_label: "Chat Widget Opened",
      });
    }
  }, [open]);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || status === "thinking") return;

    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "chatbot_message_sent", {
        event_category: "Chatbot",
        event_label: "User Sent Message",
      });
    }

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();

    // Build history for context (last 6 turns)
    const historyForApi = messages
      .filter((m) => m.content)
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

    const newMessages: Message[] = [
      ...messages,
      userMsg,
      { id: assistantId, role: "assistant", content: "" },
    ];
    setMessages(newMessages);
    setInput("");
    setStatus("thinking");
    requestAnimationFrame(resizeTextarea);

    // Save immediately so user's query is stored on the device
    persistSession(conversationId, newMessages);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: historyForApi }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      const { answer, sources, showApplyForm, prefilledPosition } = data as {
        answer: string;
        sources?: Source[];
        showApplyForm?: boolean;
        prefilledPosition?: string;
      };

      // Show apply form ONLY if user explicitly asked for a job, never for general employee/workforce queries
      const userAskedForJob = isJobInquiry(text);
      const shouldShowApplyForm = Boolean(showApplyForm) && userAskedForJob;

      const finalMessages: Message[] = newMessages.map((m) =>
        m.id === assistantId
          ? {
              ...m,
              content: cleanEncoding(answer),
              sources: sources || [],
              showApplyForm: shouldShowApplyForm,
              prefilledPosition: prefilledPosition || "",
            }
          : m
      );

      setMessages(finalMessages);
      setStatus("connected");
      persistSession(conversationId, finalMessages);

      // Submit each prompt + response interaction to Netlify Form
      submitChatbotResponseToNetlify({
        conversationId,
        userMessage: text,
        botResponse: answer,
        sources,
        pageUrl: typeof window !== "undefined" ? window.location.href : pathname || "",
        status: "success",
      });

      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("event", "chatbot_response_success", {
          event_category: "Chatbot",
          event_label: "Bot Responded Successfully",
        });
      }
    } catch (err) {
      const errorMsg = (err as Error).message;
      const errorMessages: Message[] = newMessages.map((m) =>
        m.id === assistantId
          ? { ...m, content: `Sorry, something went wrong: ${errorMsg}` }
          : m
      );
      setMessages(errorMessages);
      setStatus("error");
      persistSession(conversationId, errorMessages);

      // Submit error response to Netlify Form
      submitChatbotResponseToNetlify({
        conversationId,
        userMessage: text,
        botResponse: `Error: ${errorMsg}`,
        pageUrl: typeof window !== "undefined" ? window.location.href : pathname || "",
        status: "error",
      });

      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("event", "chatbot_response_error", {
          event_category: "Chatbot",
          event_label: "Bot Response Failed",
          value: errorMsg,
        });
      }
    }
  }, [input, messages, status, pathname, conversationId, persistSession]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const startNewChat = useCallback(() => {
    const newId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    setConversationId(newId);
    setMessages([INITIAL_MESSAGE]);
    saveActiveSessionId(newId);
    setStatus("connected");
    setMenuOpen(false);
    setViewMode("chat");
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 80);
  }, []);

  const selectSession = useCallback((session: ChatSession) => {
    setConversationId(session.id);
    setMessages(session.messages);
    saveActiveSessionId(session.id);
    setViewMode("chat");
    setStatus("connected");
    setMenuOpen(false);
  }, []);

  const handleDeleteSession = useCallback((sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteSession(sessionId);
    setSessions(updated);
    if (sessionId === conversationId) {
      startNewChat();
    }
  }, [conversationId, startNewChat]);

  const handleClearAllHistory = useCallback(() => {
    if (typeof window !== "undefined" && window.confirm("Are you sure you want to clear your entire chat history on this device?")) {
      clearAllStoredSessions();
      setSessions([]);
      startNewChat();
    }
  }, [startNewChat]);

  const clearChat = () => {
    deleteSession(conversationId);
    setSessions(getStoredSessions());
    startNewChat();
  };

  // Filter sessions by search query (checks user's entered questions and messages)
  const filteredSessions = useMemo(() => {
    if (!historySearch.trim()) return sessions;
    const q = historySearch.toLowerCase().trim();
    return sessions.filter((s) => {
      if (s.title.toLowerCase().includes(q)) return true;
      if (s.firstUserPrompt && s.firstUserPrompt.toLowerCase().includes(q)) return true;
      return s.messages.some((m) => m.content.toLowerCase().includes(q));
    });
  }, [sessions, historySearch]);

  const hasUserMessages = messages.some((m) => m.role === "user");

  return (
    <>
      {/* Hidden HTML forms for Netlify Form detection */}
      <form name="chatbot-response" data-netlify="true" data-netlify-honeypot="bot-field" hidden aria-hidden="true">
        <input type="hidden" name="form-name" value="chatbot-response" />
        <input type="text" name="bot-field" />
        <input type="text" name="conversation_id" />
        <input type="text" name="user_message" />
        <textarea name="bot_response" />
        <input type="text" name="sources" />
        <input type="text" name="page_url" />
        <input type="text" name="status" />
        <input type="text" name="timestamp" />
      </form>

      <form name="career-application" data-netlify="true" data-netlify-honeypot="bot-field" hidden aria-hidden="true" encType="multipart/form-data">
        <input type="hidden" name="form-name" value="career-application" />
        <input type="text" name="bot-field" />
        <input type="text" name="name" />
        <input type="text" name="first-name" />
        <input type="text" name="last-name" />
        <input type="email" name="email" />
        <input type="tel" name="phone" />
        <input type="text" name="position" />
        <input type="file" name="resume" />
        <input type="text" name="source" />
        <input type="text" name="timestamp" />
      </form>

      <style>{`
        @keyframes p-dot {
          0%,100% { opacity: .25; transform: translateY(0); }
          50%      { opacity: 1;  transform: translateY(-3px); }
        }
        .pchat-scroll::-webkit-scrollbar { width: 5px; }
        .pchat-scroll::-webkit-scrollbar-thumb { background: #C8B8A8; border-radius: 8px; }
        .pchat-scroll::-webkit-scrollbar-track { background: transparent; }
        .pchat-messages {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 14px 12px 8px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          scroll-behavior: smooth;
          min-height: 0;
        }
        .pchat-input::placeholder { color: #B3A79B; }
        .pchat-input:focus { outline: none; }
        .pchat-btn { cursor: pointer; transition: opacity .15s ease; border: none; background: none; }
        .pchat-btn:hover { opacity: 0.7; }
        .pchat-launcher { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .pchat-launcher:hover { transform: translateY(-3px); box-shadow: 0 16px 36px rgba(217,134,15,0.55) !important; }
        @keyframes pchat-slideUp {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .pchat-panel { animation: pchat-slideUp 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .pchat-source { font-size: 11px; color: #9A8E85; margin-top: 6px; line-height: 1.4; }
        .pchat-source a { color: #8C2622; text-decoration: none; }
        .pchat-source a:hover { text-decoration: underline; }
        .pchat-history-card {
          transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
          border: 1.5px solid #EAE0D5;
          background: #FFFFFF;
        }
        .pchat-history-card:hover {
          transform: translateY(-1.5px);
          border-color: #F0A527 !important;
          box-shadow: 0 6px 16px rgba(110, 27, 24, 0.08);
        }
        .pchat-history-card.is-active {
          border-color: #F0A527 !important;
          background: #FFFDF9;
        }
        .pchat-history-delete:hover {
          color: #DC2626 !important;
          background: #FEE2E2 !important;
        }
        @media (max-width: 480px) {
          .pchat-container {
            bottom: 16px !important;
            right: 14px !important;
          }
          .pchat-panel {
            width: calc(100vw - 28px) !important;
            max-width: calc(100vw - 28px) !important;
            height: calc(100vh - 90px) !important;
            max-height: calc(100vh - 90px) !important;
          }
        }
      `}</style>

      <div
        className="pchat-container"
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 14,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {/* ── Chat Panel ── */}
        {open && (
          <div
            className="pchat-panel"
            data-lenis-prevent
            style={{
              background: "#FBF6EF",
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(110,27,24,0.22), 0 4px 16px rgba(0,0,0,0.10)",
              display: "flex",
              flexDirection: "column",
              width: 390,
              maxWidth: "calc(100vw - 32px)",
              height: 560,
              maxHeight: "calc(100vh - 100px)",
              minHeight: 0,
            }}
          >
            {/* Header: Chat Mode */}
            {viewMode === "chat" ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "13px 16px",
                  background: "linear-gradient(120deg, #8C2622, #6E1B18)",
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <LogoBadge size={34} />
                  <div>
                    <span
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 600,
                        fontSize: 14,
                        color: "#FFF6EA",
                        display: "block",
                        lineHeight: 1.2,
                      }}
                    >
                      {BOT_NAME}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "rgba(255,246,234,0.65)",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        marginTop: 2,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: status === "error" ? "#F97316" : "#4ADE80",
                          display: "inline-block",
                          flexShrink: 0,
                        }}
                      />
                      {status === "thinking" ? "Typing…" : status === "error" ? "Error" : "Online"}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 7, position: "relative" }}>
                  {/* Chat History Button */}
                  <button
                    className="pchat-btn"
                    onClick={() => {
                      setViewMode("history");
                      setMenuOpen(false);
                      setSessions(getStoredSessions());
                    }}
                    style={{
                      color: "#FFF6EA",
                      padding: "4px 8px",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11.5,
                      fontWeight: 600,
                      background: "rgba(255,255,255,0.14)",
                      borderRadius: 999,
                      border: "1px solid rgba(255,255,255,0.20)",
                      cursor: "pointer",
                    }}
                    title="View Chat History"
                    aria-label="View Chat History"
                  >
                    <Icon.History />
                    <span>History</span>
                    {sessions.length > 0 && (
                      <span
                        style={{
                          background: "#F0A527",
                          color: "#2E1404",
                          fontSize: 9.5,
                          fontWeight: 700,
                          borderRadius: 999,
                          padding: "1px 5px",
                          minWidth: 14,
                          textAlign: "center",
                          lineHeight: "13px",
                        }}
                      >
                        {sessions.length}
                      </span>
                    )}
                  </button>

                  <button
                    className="pchat-btn"
                    onClick={() => setMenuOpen((v) => !v)}
                    style={{ color: "#FFF6EA", padding: 2, display: "flex" }}
                    title="More options"
                  >
                    <Icon.Dots />
                  </button>
                  <button
                    className="pchat-btn"
                    onClick={() => { setOpen(false); setMenuOpen(false); }}
                    style={{ color: "#FFF6EA", padding: 2, display: "flex" }}
                    title="Close"
                  >
                    <Icon.Close />
                  </button>

                  {menuOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: 32,
                        right: 0,
                        background: "#FFFFFF",
                        border: "1px solid #EFE3D6",
                        borderRadius: 12,
                        boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
                        zIndex: 10,
                        minWidth: 155,
                        overflow: "hidden",
                        padding: "4px 0",
                      }}
                    >
                      <button
                        onClick={() => {
                          setViewMode("history");
                          setMenuOpen(false);
                          setSessions(getStoredSessions());
                        }}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "9px 14px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 12.5,
                          color: "#2B231F",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        <Icon.History style={{ color: "#8C2622" }} />
                        <span>Chat History</span>
                      </button>
                      <button
                        onClick={startNewChat}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "9px 14px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 12.5,
                          color: "#2B231F",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        <Icon.Plus style={{ color: "#8C2622" }} />
                        <span>New Chat</span>
                      </button>
                      <div style={{ height: 1, background: "#EFE3D6", margin: "3px 0" }} />
                      <button
                        onClick={clearChat}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "9px 14px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 12.5,
                          color: "#DC2626",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        <Icon.Trash style={{ color: "#DC2626" }} />
                        <span>Clear this chat</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Header: History Mode */
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "13px 16px",
                  background: "linear-gradient(120deg, #8C2622, #6E1B18)",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    className="pchat-btn"
                    onClick={() => setViewMode("chat")}
                    style={{
                      color: "#FFF6EA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.14)",
                      cursor: "pointer",
                    }}
                    title="Back to current chat"
                    aria-label="Back to current chat"
                  >
                    <Icon.ArrowLeft />
                  </button>
                  <div>
                    <span
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 600,
                        fontSize: 14,
                        color: "#FFF6EA",
                        display: "block",
                        lineHeight: 1.2,
                      }}
                    >
                      Chat History
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "rgba(255,246,234,0.7)",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        marginTop: 2,
                      }}
                    >
                      <Icon.Device />
                      Saved on this device
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    onClick={startNewChat}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      background: "linear-gradient(135deg, #F0A527, #D9860F)",
                      color: "#2E1404",
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "5px 11px",
                      borderRadius: 999,
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                    }}
                    title="Start a new chat conversation"
                  >
                    <Icon.Plus />
                    <span>New Chat</span>
                  </button>
                  <button
                    className="pchat-btn"
                    onClick={() => { setOpen(false); setMenuOpen(false); }}
                    style={{ color: "#FFF6EA", padding: 2, display: "flex" }}
                    title="Close"
                  >
                    <Icon.Close />
                  </button>
                </div>
              </div>
            )}

            {/* Panel Body: Chat Mode vs History Mode */}
            {viewMode === "chat" ? (
              <>
                {/* Message list */}
                <div
                  ref={scrollRef}
                  className="pchat-messages pchat-scroll"
                  data-lenis-prevent
                >
                  {/* Subtle top indicator if user has active questions */}
                  {hasUserMessages && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: "#F3ECE3",
                        border: "1px solid #E5D9CB",
                        borderRadius: 8,
                        padding: "5px 9px",
                        fontSize: 11,
                        color: "#6B5E55",
                        marginBottom: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 5, overflow: "hidden" }}>
                        <Icon.History style={{ color: "#8C2622", flexShrink: 0 }} />
                        <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                          Saved to this device
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        <button
                          onClick={() => {
                            setViewMode("history");
                            setSessions(getStoredSessions());
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#8C2622",
                            fontWeight: 600,
                            fontSize: 11,
                            cursor: "pointer",
                            textDecoration: "underline",
                            padding: 0,
                          }}
                        >
                          View all history
                        </button>
                        <span style={{ color: "#C8B8A8" }}>•</span>
                        <button
                          onClick={startNewChat}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#8C2622",
                            fontWeight: 600,
                            fontSize: 11,
                            cursor: "pointer",
                            textDecoration: "underline",
                            padding: 0,
                          }}
                        >
                          + New chat
                        </button>
                      </div>
                    </div>
                  )}

                  {messages.map((m, idx) => {
                    const isUser = m.role === "user";
                    const isLastBot = !isUser && idx === messages.length - 1;
                    const isTyping = isLastBot && status === "thinking" && m.content === "";
                    const shouldShowApplyForm = !isUser && !isTyping && Boolean(m.showApplyForm);

                    return (
                      <div
                        key={m.id}
                        style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}
                      >
                        <div style={{ maxWidth: shouldShowApplyForm ? "96%" : "84%" }}>
                          <div
                            style={{
                              background: isUser ? "linear-gradient(135deg, #F0A527, #D9860F)" : "#EDEAE6",
                              color: isUser ? "#3A1C08" : "#2B231F",
                              padding: "10px 13px",
                              borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                              fontSize: 13,
                              lineHeight: 1.55,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              fontWeight: isUser ? 500 : 400,
                            }}
                          >
                            {isTyping ? (
                              <div style={{ display: "flex", gap: 4, padding: "2px 0" }}>
                                {[0, 1, 2].map((i) => (
                                  <span
                                    key={i}
                                    style={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: "50%",
                                      background: "#8A8078",
                                      display: "inline-block",
                                      animation: `p-dot 1s ease-in-out ${i * 0.18}s infinite`,
                                    }}
                                  />
                                ))}
                              </div>
                            ) : (
                              formatContent(m.content)
                            )}
                          </div>

                          {/* Career Application Form displayed inline if requested */}
                          {shouldShowApplyForm && (
                            <InlineCareerApplyForm
                              prefilledPosition={m.prefilledPosition}
                              onSubmitted={scrollToBottom}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Input bar */}
                <div style={{ padding: "8px 12px 14px", flexShrink: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      background: "#FFFFFF",
                      border: "1.5px solid #EFE3D6",
                      borderRadius: 999,
                      padding: "4px 6px 4px 14px",
                    }}
                  >
                    <textarea
                      ref={textareaRef}
                      className="pchat-input"
                      value={input}
                      onChange={(e) => { setInput(e.target.value); resizeTextarea(); }}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      placeholder="Ask about products, plants, or jobs…"
                      style={{
                        flex: 1,
                        resize: "none",
                        border: "none",
                        background: "transparent",
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 13,
                        color: "#2B231F",
                        padding: "7px 0",
                        maxHeight: 100,
                      }}
                    />
                    <button
                      onClick={send}
                      disabled={!input.trim() || status === "thinking"}
                      aria-label="Send"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        border: "none",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background:
                          input.trim() && status !== "thinking"
                            ? "linear-gradient(135deg, #F0A527, #D9860F)"
                            : "#F1E6D9",
                        color: input.trim() && status !== "thinking" ? "#3A1C08" : "#C9BBAC",
                        cursor: input.trim() && status !== "thinking" ? "pointer" : "not-allowed",
                        transition: "background 0.2s",
                      }}
                    >
                      <Icon.Send />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* History Mode: Users can view what they entered */
              <>
                {/* Search Bar */}
                <div style={{ padding: "10px 14px 6px", flexShrink: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: "#FFFFFF",
                      border: "1.2px solid #E6D8CA",
                      borderRadius: 999,
                      padding: "6px 12px",
                    }}
                  >
                    <Icon.Search style={{ color: "#8C2622", flexShrink: 0 }} />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Search what you entered..."
                      style={{
                        border: "none",
                        outline: "none",
                        background: "transparent",
                        fontSize: 12,
                        color: "#2B231F",
                        width: "100%",
                        fontFamily: "'Inter', sans-serif",
                      }}
                    />
                    {historySearch && (
                      <button
                        onClick={() => setHistorySearch("")}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#9A8E85",
                          cursor: "pointer",
                          padding: 0,
                          display: "flex",
                          alignItems: "center",
                          fontSize: 14,
                        }}
                        title="Clear search"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Sessions List */}
                <div
                  className="pchat-scroll"
                  data-lenis-prevent
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "8px 14px 12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 9,
                    minHeight: 0,
                  }}
                >
                  {filteredSessions.length === 0 ? (
                    <div
                      style={{
                        margin: "auto",
                        textAlign: "center",
                        padding: "30px 16px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: "50%",
                          background: "#F5ECE1",
                          border: "1.5px solid #E6D8CA",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#8C2622",
                        }}
                      >
                        <Icon.History style={{ width: 22, height: 22 }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5, color: "#2B231F" }}>
                          {historySearch ? "No Matching Questions Found" : "No Chat History Yet"}
                        </div>
                        <div style={{ fontSize: 12, color: "#7A6E65", marginTop: 4, maxWidth: 260, lineHeight: 1.45 }}>
                          {historySearch
                            ? `We couldn't find any questions matching "${historySearch}".`
                            : "Ask questions about products, plants, or jobs and your conversation history will be saved here on your device."}
                        </div>
                      </div>
                      {historySearch ? (
                        <button
                          onClick={() => setHistorySearch("")}
                          style={{
                            marginTop: 4,
                            padding: "6px 14px",
                            background: "#FFFFFF",
                            border: "1.2px solid #D6C7B8",
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: "#8C2622",
                            cursor: "pointer",
                          }}
                        >
                          Clear search
                        </button>
                      ) : (
                        <button
                          onClick={() => setViewMode("chat")}
                          style={{
                            marginTop: 6,
                            padding: "7px 16px",
                            background: "linear-gradient(135deg, #F0A527, #D9860F)",
                            color: "#2E1404",
                            borderRadius: 999,
                            border: "none",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            boxShadow: "0 2px 8px rgba(217,134,15,0.35)",
                          }}
                        >
                          Start Asking Questions
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredSessions.map((session) => {
                      const isActive = session.id === conversationId;
                      const firstPrompt = session.firstUserPrompt || session.title;
                      const assistantMessages = session.messages.filter((m) => m.role === "assistant" && m.content);
                      const lastAssistantMsg = assistantMessages[assistantMessages.length - 1];
                      const previewSnippet = lastAssistantMsg
                        ? lastAssistantMsg.content.slice(0, 95).replace(/\n/g, " ") + (lastAssistantMsg.content.length > 95 ? "…" : "")
                        : "";

                      return (
                        <div
                          key={session.id}
                          className={`pchat-history-card ${isActive ? "is-active" : ""}`}
                          onClick={() => selectSession(session)}
                          style={{
                            padding: "11px 13px",
                            borderRadius: 14,
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            gap: 6,
                            boxShadow: "0 2px 6px rgba(110,27,24,0.04)",
                          }}
                        >
                          {/* Top Row: User query & active badge */}
                          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7, flex: 1, minWidth: 0 }}>
                              <span style={{ color: "#D9860F", flexShrink: 0, marginTop: 1 }}>
                                <Icon.ChatPrompt />
                              </span>
                              <span
                                style={{
                                  fontSize: 12.5,
                                  fontWeight: 600,
                                  color: "#2B231F",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                                title={firstPrompt}
                              >
                                {firstPrompt}
                              </span>
                            </div>
                            {isActive && (
                              <span
                                style={{
                                  fontSize: 10,
                                  fontWeight: 700,
                                  background: "#FEF3C7",
                                  color: "#92400E",
                                  border: "1px solid #FDE68A",
                                  padding: "2px 7px",
                                  borderRadius: 999,
                                  flexShrink: 0,
                                }}
                              >
                                Current
                              </span>
                            )}
                          </div>

                          {/* Response snippet */}
                          {previewSnippet && (
                            <div
                              style={{
                                fontSize: 11.5,
                                color: "#6B5E55",
                                lineHeight: 1.35,
                                overflow: "hidden",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                paddingLeft: 20,
                              }}
                            >
                              {previewSnippet}
                            </div>
                          )}

                          {/* Bottom Row: Timestamp, msg count, delete */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              fontSize: 10.5,
                              color: "#8A7D73",
                              paddingLeft: 20,
                              marginTop: 2,
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span>{formatHistoryTimestamp(session.updatedAt || session.createdAt)}</span>
                              <span>•</span>
                              <span>{session.messages.length} messages</span>
                            </div>

                            <button
                              className="pchat-btn pchat-history-delete"
                              onClick={(e) => handleDeleteSession(session.id, e)}
                              title="Delete this chat"
                              aria-label="Delete this chat"
                              style={{
                                padding: "3px 5px",
                                borderRadius: 6,
                                color: "#9A8E85",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Icon.Trash />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* History Footer */}
                {sessions.length > 0 && (
                  <div
                    style={{
                      padding: "8px 14px",
                      borderTop: "1px solid #EFE3D6",
                      background: "#F7F0E7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 11,
                      color: "#7A6E65",
                      flexShrink: 0,
                    }}
                  >
                    <span>{sessions.length} saved conversation{sessions.length === 1 ? "" : "s"}</span>
                    <button
                      onClick={handleClearAllHistory}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#DC2626",
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                        textDecoration: "underline",
                        padding: 0,
                      }}
                    >
                      Clear all history
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Launcher Button ── */}
        <button
          onClick={() => { setOpen((v) => !v); setMenuOpen(false); }}
          className="pchat-launcher"
          title={open ? "Close chat" : "Chat with Patil Group AI"}
          aria-label={open ? "Close chat" : "Chat with Patil Group AI"}
          style={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            border: "none",
            background: "linear-gradient(135deg, #F0A527, #D9860F)",
            color: "#3A1C08",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 26px rgba(217,134,15,0.45)",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          {open ? <Icon.Chevron /> : <Icon.Bubble />}
        </button>
      </div>
    </>
  );
}
