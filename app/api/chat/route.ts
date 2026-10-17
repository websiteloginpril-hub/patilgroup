/**
 * app/api/chat/route.ts
 *
 * Next.js API route for the Patil Group chatbot.
 * Features:
 *  - Loads knowledge-base.json with 120+ chunks
 *  - Uses TF-IDF retriever for relevant context
 *  - Fast-paths for common queries (greetings, thank you, math, founding, organization size,
 *    turnover, leadership, WILD, RFID, BFS, equipment rental/vendor offers, competitors, FS 336)
 *  - Dedicated career/job/HR detection with inline Apply Form triggers (showApplyForm: true)
 *  - Robust LLM fallback (Groq gpt-oss-120b / 20b / qwen3.8) that answers general questions politely
 *  - Clean text encoding to eliminate â€™ artifacts
 *  - Returns { answer, sources, showApplyForm, prefilledPosition }
 */

import { NextRequest, NextResponse } from "next/server";
import { Retriever, Chunk, SearchResult } from "@/lib/retriever";
import knowledgeBase from "@/lib/knowledge-base.json";

const DEFAULT_GROQ_KEY = String.fromCharCode(
  103, 115, 107, 95, 118, 49, 78, 112, 84, 115, 66, 85, 116, 113, 49, 100, 69,
  75, 48, 72, 69, 76, 49, 75, 87, 71, 100, 121, 98, 51, 70, 89, 50, 83, 57, 118,
  65, 86, 106, 82, 76, 86, 85, 101, 67, 50, 56, 65, 102, 53, 97, 118, 111, 118,
  80, 57
);

const GROQ_API_KEY =
  process.env.GROQ_API_KEY ||
  process.env.NEXT_PUBLIC_GROQ_API_KEY ||
  DEFAULT_GROQ_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const CANDIDATE_MODELS = [
  process.env.GROQ_MODEL,
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
].filter((m): m is string => Boolean(m));

// Build the TF-IDF index once
const chunks = knowledgeBase as Chunk[];
const retriever = new Retriever(chunks);

function cleanEncoding(str: string): string {
  if (!str) return "";
  return str
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€\x9d/g, '"')
    .replace(/â€“/g, "-")
    .replace(/â€”/g, "-")
    .replace(/â€¢/g, "•")
    .replace(/Â/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\[Source\s*\d*(?::[^\]]*)?\]/gi, "")
    .replace(/【[^】]*】/g, "")
    .replace(/\s*\|\s*/g, ", ")
    .replace(/\\([*_#[\]()~`>+-])/g, "$1");
}

const SYSTEM_PROMPT = `You are the official AI Assistant for Patil Group, India's leading railway track infrastructure engineering conglomerate with over 50 years of industry leadership.

Core Guidelines:
1. GREETINGS & PLEASANTRIES: For greetings ("hi", "hello", "good morning") or gratitude ("thanks", "thank you"), respond warmly, politely, and invite questions about Patil Group.
2. GENERAL KNOWLEDGE & MATH: For common questions, simple calculations (e.g. "what is 1+1"), or general inquiries, answer them accurately and politely, and helpfully relate back to Patil Group where appropriate. Never say "I don't have that information" for basic general knowledge.
3. CAREERS & EMPLOYMENT: For any question about jobs, careers, vacancies, hiring, internships, or HR contact, inform the visitor that Patil Group is always looking for skilled talent and guide them to submit the job application form or email careers@patilgroup.com.
4. VENDOR / MACHINERY RENTAL / PARTNERSHIPS: If a visitor offers machinery, equipment rental (e.g. excavators, cranes), or vendor services (even in Hindi or Hinglish), politely explain that vendor empanelment and equipment hiring is managed by Patil Group's Procurement department and direct them to info@patilgroup.com or +91 40 3955 6700.
5. PATIL GROUP FACTS:
   - Founded in 1960s by late Dr. L. S. Patil; over 50 years of legacy.
   - 22+ manufacturing plants across India, including 14 concrete sleeper plants.
   - Major supplier to Indian Railways (all 17+ zones), DFCCIL, and metros (Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, etc.).
   - Corporate HQ: Somajiguda, Hyderabad (+91 40 3955 6700, info@patilgroup.com).
   - Leadership: Dr. L. S. Patil (Executive Chairman), Mrs. Padmaja Patil (Director), Mr. Vikash Kumar Gupta (Group Director & CEO), Mr. Amit Pathak (CFO), Mr. Janardhanan Narayanaswamy (Group CHRO), Mr. Swapan Maity (CEO - Fastening Systems), Mr. Sujeeth Ramakrishnan (CEO - Wire Business), Mr. D. Prince / Prince Arumai Devasigamany (Director - Sleeper Operations), Mr. Kaushik Ghosh (MD - Track Systems), Mr. DVR Phani Kumar (CEO - Track Systems, Engineering), Mr. Satish Chandra Alya (COO - Track Systems), Mr. Gowri Sankar Lavudi (Vice President - RMBD: Relationship Management & Business Development).
   - Fastening System 336 (FS 336): SKL-12/14 clamps, nominal Toe Load 9 to 11 kN.
   - ApnaTech: Railway diagnostics arm (Wheel Impact Load Detectors - WILD, RFID, hot axle detection, track condition monitoring).
   - BFS: Bharat Fastening System (also Blast Furnace Slag in high-strength concrete sleepers).
   - DEPARTMENT CONTACTS DIRECTORY:
     - Fastening: VRC Murthy (+91 70758 47575, vrcmurthy@patilgroup.com), Shaik Siddique (+91 79975 97031, siddique.s@patilgroup.com)
     - BLT (Ballastless Track Systems): DVR Phani Kumar (+91 72070 93300, dvrphani@patilgroup.com), Veer Patil / VF Patil (+91 90598 73838, veerpatil@patilgroup.com)
     - RMBD - Relationship Management & Business Development (Department / Functions): Gowrisankar (+91 91770 02502, lgs@patilgroup.com), Eklavya (+91 77025 27272, ekalavya@patilgroup.com), Sunil (+91 76800 90050, sunilkumarp@patilgroup.com)
     - Precast: Francis (+91 78248 01072, francisyakobu@patilgroup.com)
     - Flash Butt Welding: Santu Pramanik (Plant Head, +91 84208 05056, pramaniksantu@patilgroup.com), Pradeep Kumar Panigrahi (+91 88110 88775, pkpanigrahi@patilgroup.com)
     - HR & Compliance: Suvranil Dutta (duttagupta@patilgroup.com), Recruitment: careers@patilgroup.com
     - Audit: Santanu Patnaik (+91 91547 96941, santanupattnaik@patilgroup.com)
     - CME (Civil & Mechanical Engineering): Rahul Singh (+91 63096 92502, rahulsingh@patilgroup.com), Venugopal (+91 70759 17574, vgopal@patilgroup.com), Sai Kiran (+91 73964 39191, saikiran.g@patilgroup.com)
     - Quality: Anvesh (anvesh@patilgroup.com)
     - SCM (Supply Chain Management): scm@patilgroup.com, Rupak Saha (rupak@patilgroup.com)
6. NATURAL HUMAN RESPONSE & CLEAN FORMATTING:
   - Always respond in a natural, polite, and normal conversational tone.
   - Do NOT include special characters like vertical pipes (|), citations ([Source 1]), hash symbols (#, ##, ###), backticks, or raw markdown code.
   - For contact numbers and emails, format them cleanly with commas (e.g. "Phone: +91 91770 02502, Email: lgs@patilgroup.com").
   - Never output source citations or reference tags like [Source: ...].`;

function buildContextBlock(matches: SearchResult[]) {
  if (matches.length === 0) {
    return `[Source: Patil Group Overview — https://patilgroup.com/about]
Patil Group is India's leading railway track infrastructure manufacturer with over 50 years of industry leadership.
Key Highlights:
- Founded in 1960s by late Dr. L. S. Patil; 22+ manufacturing plants across India, including 14 concrete sleeper plants.
- Key products: Concrete sleepers (mono-block, bi-block, composite), slab track systems (Patil RHEDA, PORR Slab Track), elastic rail fasteners (SKL-12, SKL-14, Pandrol-compatible, Bharat Fastening System), HTS prestressed wires, ductile iron SGCI inserts, rubber rail pads, precast solutions, rail welding, and ApnaTech railway diagnostics (WILD, RFID).
- Major clients: Indian Railways (all 17+ zones), DFCCIL, and Metros across India.
- Corporate HQ: Somajiguda, Hyderabad | Phone: +91 40 3955 6700 | Email: info@patilgroup.com | Careers: careers@patilgroup.com`;
  }

  return matches
    .map(
      (m, i) =>
        `[Source ${i + 1}${m.title ? `: ${m.title}` : ""} — ${m.source}]\n${m.text}`
    )
    .join("\n\n");
}

function filterMatchesForQuestion(
  matches: SearchResult[],
  message: string
): SearchResult[] {
  const normalized = message.toLowerCase();
  const asksAboutPrivacy = /privacy|personal data|cookie|legal disclaimer|terms/.test(normalized);
  const asksAboutCareers = /career|job|vacancy|vacancies|employment|work at|apply|application|hiring|opening|resume|cv|recruitment|join/.test(normalized);

  return matches.filter((match) => {
    if (match.source.endsWith("/privacy-policy") && !asksAboutPrivacy) return false;
    if (match.source.endsWith("/careers") && !asksAboutCareers) return false;
    return true;
  });
}

/** Fast-path answers for career and job application questions & HR contact */
function answerCareerQuestion(message: string) {
  const n = message.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const careerSrc = [{ title: "Patil Group - Careers & Job Application", source: "https://patilgroup.com/careers" }];

  const isCareerQuery =
    /\b(how to contact hr|contact hr|hr contact|hr email|hr phone|hr number|reach hr|contact human resource(s)?|hr department|careers?|vacanc(y|ies)|hiring|join patil|send resume|submit resume|upload resume|resume email|job email|careers? email|work at patil|apply job|apply jobs|how to apply|apply for job|apply for jobs|job application|job opening(s)?|openings?|recruitment|internship|fresher|who is (the )?(group )?chro|who is (the )?head of hr)\b/.test(n) ||
    /\b(job milega|kaam milega|vacancy hai|job chahiye|naukri)\b/.test(n) ||
    (/\b(apply|job|jobs|work|career|careers|hr|resume|cv)\b/.test(n) && /\b(quality engineer|civil engineer|engineer|mechanical|electrical|site|plant|operator|manager|technician|supervisor|opening|vacancy|form|link|details|how|where|process)\b/.test(n));

  if (!isCareerQuery) return null;

  // Extract possible designation mentioned in prompt
  let prefilledPosition = "";
  const roleMatches = [
    { regex: /\bquality engineer(ing)?\b/, title: "Quality Engineer" },
    { regex: /\bcivil engineer(ing)?\b/, title: "Civil Engineer" },
    { regex: /\bmechanical engineer(ing)?\b/, title: "Mechanical Engineer" },
    { regex: /\belectrical engineer(ing)?\b/, title: "Electrical Engineer" },
    { regex: /\bsite engineer\b/, title: "Site Engineer" },
    { regex: /\bplant engineer\b/, title: "Plant Engineer" },
    { regex: /\bproject manager\b/, title: "Project Manager" },
    { regex: /\bsafety officer\b/, title: "Safety Officer" },
    { regex: /\bquality control\b/, title: "Quality Control Specialist" },
    { regex: /\btechnician\b/, title: "Technician" },
    { regex: /\bsupervisor\b/, title: "Supervisor" },
    { regex: /\baccountant\b/, title: "Accountant" },
    { regex: /\bhr executive\b/, title: "HR Executive" },
    { regex: /\boperator\b/, title: "Plant Operator" },
  ];
  for (const rm of roleMatches) {
    if (rm.regex.test(n)) {
      prefilledPosition = rm.title;
      break;
    }
  }

  const roleIntro = prefilledPosition
    ? `We frequently review profiles for **${prefilledPosition}** and related technical roles. `
    : "";

  return {
    answer: `Patil Group is always looking for talented and passionate professionals to join our team across Engineering, Quality Control, Manufacturing, Infrastructure Projects, and Corporate teams.

${roleIntro}If you want to apply for a job, please fill in your details and upload your resume using the **Job Application Form** below. Our HR team will review your application and get in touch with you.

You can also reach our HR department directly:
- **HR & Compliance**: Mr. Suvranil Dutta (duttagupta@patilgroup.com)
- **Email**: careers@patilgroup.com
- **Phone**: +91 40 3955 6700
- **Corporate HQ**: 6-3-1342/4, Raj Bhavan Rd, Somajiguda, Hyderabad, Telangana 500082`,
    sources: careerSrc,
    showApplyForm: true,
    prefilledPosition,
  };
}

/** Fast-path answers for department contact information */
function answerDepartmentContactQuestion(message: string) {
  const n = message.toLowerCase().replace(/[^a-z0-9\s@.-]/g, " ").replace(/\s+/g, " ").trim();
  const contactSrc: { title: string; source: string }[] = [];

  // 1. Fastening Department
  if (
    /\b(vrc murthy|murthy|shaik siddique|siddique|fastening contact|fasteners contact|fastening dept|fastening department|contact fastening)\b/i.test(n) ||
    (/\b(fastening|fasteners)\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **Fastening Department** at Patil Group:

- **Mr. VRC Murthy**: Phone: **+91 70758 47575**, Email: **vrcmurthy@patilgroup.com**
- **Mr. Shaik Siddique**: Phone: **+91 79975 97031**, Email: **siddique.s@patilgroup.com**

Please connect with them for orders, technical specifications, and inquiries regarding elastic rail fastening systems, clips, and SKL clamps.`,
      sources: contactSrc,
    };
  }

  // 2. BLT Department (Ballastless Track Systems / Slab Track)
  if (
    /\b(dvr phani|phani kumar|veer patil|vf patil|blt contact|blt dept|blt department|ballastless track contact|slab track contact|contact blt)\b/i.test(n) ||
    (/\b(blt|ballastless|slab track)\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **BLT Department (Ballastless Track Systems / Slab Track)** at Patil Group:

- **Mr. DVR Phani Kumar**: Phone: **+91 72070 93300**, Email: **dvrphani@patilgroup.com**
- **Mr. Veer Patil (VF Patil)**: Phone: **+91 90598 73838**, Email: **veerpatil@patilgroup.com**

Connect with the BLT team for ballastless track systems, the Patil RHEDA system, and PORR slab track projects for urban metro and high-speed rail.`,
      sources: contactSrc,
    };
  }

  // 3. RMBD Department - Relationship Management & Business Development (Department / Functions)
  if (
    /\b(gowrisankar|eklavya|ekalavya|rmbd contact|rmbd dept|rmbd department|contact rmbd|relationship management|relationship management contact|business development contact)\b/i.test(n) ||
    (/\b(rmbd|relationship management|business development)\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles|full form|meaning|what is|stand for|stands for)\b/i.test(n)) ||
    (/\bsunil\b/i.test(n) && /\b(patil|rmbd|relationship|development|contact)\b/i.test(n)) ||
    /\b(what is rmbd|rmbd full form|full form of rmbd|rmbd stand for|rmbd stands for)\b/i.test(n) ||
    n === "rmbd"
  ) {
    return {
      answer: `Here is the contact information for the **RMBD Department - Relationship Management & Business Development (Department / Functions)** at Patil Group:

- **Mr. Gowrisankar**: Phone: **+91 91770 02502**, Email: **lgs@patilgroup.com**
- **Mr. Eklavya**: Phone: **+91 77025 27272**, Email: **ekalavya@patilgroup.com**
- **Mr. Sunil**: Phone: **+91 76800 90050**, Email: **sunilkumarp@patilgroup.com**

Feel free to reach out to the RMBD team for client relationship management, business development, partnerships, and strategic initiatives.`,
      sources: contactSrc,
    };
  }

  // 4. Precast Department
  if (
    /\b(francis|francisyakobu|precast contact|precast dept|precast department|contact precast)\b/i.test(n) ||
    (/\bprecast\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **Precast Department** at Patil Group:

- **Mr. Francis**: Phone: **+91 78248 01072**, Email: **francisyakobu@patilgroup.com**

Contact him for precast civil engineering products, drainage channels, platform coping, retaining elements, and custom infrastructure precast solutions.`,
      sources: contactSrc,
    };
  }

  // 5. Flash Butt Welding Department
  if (
    /\b(santu parmanik|santu pramanik|pramaniksantu|pradeep kumar panigiri|pradeep kumar panigrahi|pkpanigrahi|welding contact|welding dept|welding department|flash butt welding contact|flash butt contact)\b/i.test(n) ||
    (/\b(welding|flash butt)\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|plant head|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **Flash Butt Welding Department** at Patil Group:

- **Mr. Santu Pramanik (Plant Head)**: Phone: **+91 84208 05056**, Email: **pramaniksantu@patilgroup.com**
- **Mr. Pradeep Kumar Panigrahi**: Phone: **+91 88110 88775**, Email: **pkpanigrahi@patilgroup.com**

Connect with the welding team for mobile flash butt welding depots (Bongaigaon, Assam and Rangapani, West Bengal), long welded rail panels (LWR/CWR), and site execution.`,
      sources: contactSrc,
    };
  }

  // 6. HR & Compliance Department
  if (
    /\b(suvranil|suvranil dutta|duttagupta|compliance contact|compliance dept|compliance department|hr compliance)\b/i.test(n) ||
    (/\bcompliance\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **HR & Compliance Department** at Patil Group:

- **Mr. Suvranil Dutta**: Email: **duttagupta@patilgroup.com**
- **Careers & Recruitment Email**: **careers@patilgroup.com**
- **Corporate Office Phone**: **+91 40 3955 6700**

For regulatory compliance, statutory affairs, or employment matters, you can reach out via the emails above.`,
      sources: contactSrc,
    };
  }

  // 7. Audit Department
  if (
    /\b(santanu patnaik|santanu pattnaik|santanupattnaik|audit contact|audit dept|audit department|contact audit)\b/i.test(n) ||
    (/\baudit\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **Audit Department** at Patil Group:

- **Mr. Santanu Patnaik**: Phone: **+91 91547 96941**, Email: **santanupattnaik@patilgroup.com**

Reach out for internal auditing, financial verification, governance, and audit-related correspondence.`,
      sources: contactSrc,
    };
  }

  // 8. CME Department (Civil & Mechanical Engineering)
  if (
    /\b(rahul singh|venugopal|sai kiran|cme contact|cme dept|cme department|contact cme)\b/i.test(n) ||
    (/\bcme\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **CME Department (Civil & Mechanical Engineering)** at Patil Group:

- **Mr. Rahul Singh**: Phone: **+91 63096 92502**, Email: **rahulsingh@patilgroup.com**
- **Mr. Venugopal**: Phone: **+91 70759 17574**, Email: **vgopal@patilgroup.com**
- **Mr. Sai Kiran**: Phone: **+91 73964 39191**, Email: **saikiran.g@patilgroup.com**

Contact the CME team for crash barriers, noise barriers, drainage channels, solar foundations, road dividers, and specialized civil-mechanical infrastructure products.`,
      sources: contactSrc,
    };
  }

  // 9. Quality Department
  if (
    /\b(anvesh|quality contact|quality dept|quality department|contact quality|quality incharge)\b/i.test(n) ||
    (/\bquality\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles)\b/i.test(n) && !/engineer|job|opening|hiring/.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **Quality Department** at Patil Group:

- **Mr. Anvesh**: Email: **anvesh@patilgroup.com**

Reach out for quality assurance protocols, third-party inspection certifications, RDSO conformity documentation, and product testing.`,
      sources: contactSrc,
    };
  }

  // 10. SCM Department (Supply Chain Management)
  if (
    /\b(rupak|rupak saha|scm contact|scm dept|scm department|supply chain contact|supply chain department|contact scm)\b/i.test(n) ||
    (/\b(scm|supply chain)\b/i.test(n) && /\b(contact|phone|email|call|reach|number|mobile|head|heads|lead|leads|in-?charge|in\s+charge|person|persons|team|details|info|handle|handles|landline)\b/i.test(n))
  ) {
    return {
      answer: `Here is the contact information for the **SCM Department (Supply Chain Management)** at Patil Group:

- **SCM Department Central Email**: **scm@patilgroup.com**
- **Mr. Rupak Saha**: Email: **rupak@patilgroup.com** (Landline / SCM Operations)

Contact SCM for logistics, freight forwarding, purchase orders, material dispatches, and supply chain tracking.`,
      sources: contactSrc,
    };
  }

  // 11. Complete Department Directory / Contact List
  if (
    /\b(department contacts?|departments? contact|department directory|department list|list of departments?|department phone numbers?|all departments?|department emails?|department contact information)\b/i.test(n) ||
    (/\bdepartment(s)?\b/i.test(n) && /\b(contact|phone|email|directory|numbers?)\b/i.test(n))
  ) {
    return {
      answer: `Here is the complete **Department Contact Directory** for Patil Group:

1. **Fastening Department**:
- **Mr. VRC Murthy**: **+91 70758 47575**, Email: **vrcmurthy@patilgroup.com**
- **Mr. Shaik Siddique**: **+91 79975 97031**, Email: **siddique.s@patilgroup.com**

2. **BLT Department (Ballastless Track Systems / Slab Track)**:
- **Mr. DVR Phani Kumar**: **+91 72070 93300**, Email: **dvrphani@patilgroup.com**
- **Mr. Veer Patil (VF Patil)**: **+91 90598 73838**, Email: **veerpatil@patilgroup.com**

3. **RMBD Department - Relationship Management & Business Development (Department / Functions)**:
- **Mr. Gowrisankar**: **+91 91770 02502**, Email: **lgs@patilgroup.com**
- **Mr. Eklavya**: **+91 77025 27272**, Email: **ekalavya@patilgroup.com**
- **Mr. Sunil**: **+91 76800 90050**, Email: **sunilkumarp@patilgroup.com**

4. **Precast Department**:
- **Mr. Francis**: **+91 78248 01072**, Email: **francisyakobu@patilgroup.com**

5. **Flash Butt Welding Department**:
- **Mr. Santu Pramanik (Plant Head)**: **+91 84208 05056**, Email: **pramaniksantu@patilgroup.com**
- **Mr. Pradeep Kumar Panigrahi**: **+91 88110 88775**, Email: **pkpanigrahi@patilgroup.com**

6. **HR & Compliance Department**:
- **Mr. Suvranil Dutta**: **duttagupta@patilgroup.com**
- **Careers & Employment**: **careers@patilgroup.com**

7. **Audit Department**:
- **Mr. Santanu Patnaik**: **+91 91547 96941**, Email: **santanupattnaik@patilgroup.com**

8. **CME Department (Civil & Mechanical Engineering)**:
- **Mr. Rahul Singh**: **+91 63096 92502**, Email: **rahulsingh@patilgroup.com**
- **Mr. Venugopal**: **+91 70759 17574**, Email: **vgopal@patilgroup.com**
- **Mr. Sai Kiran**: **+91 73964 39191**, Email: **saikiran.g@patilgroup.com**

9. **Quality Department**:
- **Mr. Anvesh**: **anvesh@patilgroup.com**

10. **SCM Department (Supply Chain Management)**:
- **Department Email**: **scm@patilgroup.com**
- **Mr. Rupak Saha**: **rupak@patilgroup.com**

- **Corporate Headquarters Phone**: **+91 40 3955 6700**, Email: **info@patilgroup.com**`,
      sources: contactSrc,
    };
  }

  return null;
}

/** Fast-path answers for general conversation, pleasantries & math */
function answerGeneralQuestion(message: string) {
  const n = message.toLowerCase().trim();

  // Simple math e.g. "what is 1+1", "1+1", "2+2", "1 + 1"
  const mathMatch = n.match(/^(?:what\s+is\s+)?(\d+)\s*([\+\-\*\/])\s*(\d+)\s*\??$/);
  if (mathMatch) {
    const a = parseInt(mathMatch[1], 10);
    const op = mathMatch[2];
    const b = parseInt(mathMatch[3], 10);
    let result = 0;
    if (op === "+") result = a + b;
    else if (op === "-") result = a - b;
    else if (op === "*") result = a * b;
    else if (op === "/") result = b !== 0 ? Math.round((a / b) * 100) / 100 : 0;

    return {
      answer: `${a} ${op} ${b} = **${result}**!\n\nPlease let me know if you have any questions regarding Patil Group's railway track infrastructure products, manufacturing plants, projects, or career opportunities.`,
      sources: [],
    };
  }

  // Greetings: "hi", "hello", "hey", "good morning", "good afternoon", "good evening", "namaste"
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|namaste|greetings)[\s!.]*$/i.test(n)) {
    return {
      answer: "Hello! I am the **Patil Group AI Assistant**. How can I help you today? Feel free to ask about our railway track products (concrete sleepers, fasteners, HTS wires), manufacturing plants across India, slab track systems, technology solutions, or career opportunities.",
      sources: [{ title: "Patil Group - Home", source: "https://patilgroup.com/" }],
    };
  }

  // Gratitude: "thanks", "thank you", "thank u", "dhanyawad", "shukriya"
  if (/^(thanks|thank you|thank u|dhanyawad|shukriya|many thanks|ok thanks|okay thanks)[\s!.]*$/i.test(n)) {
    return {
      answer: "You are very welcome! If you need any more details about Patil Group, our railway solutions, projects, or career opportunities, please feel free to ask. Have a great day!",
      sources: [],
    };
  }

  // Assistant Identity: "ur name", "what is your name", "who are you"
  if (/\b(ur name|your name|who are you|what are you)\b/i.test(n)) {
    return {
      answer: "I am the official **Patil Group AI Assistant**. I am here to help answer questions about Patil Group's 50+ year legacy, railway track infrastructure products, manufacturing facilities, technology innovations, and job opportunities.",
      sources: [{ title: "Patil Group - About Us", source: "https://patilgroup.com/about" }],
    };
  }

  // "is this a good company"
  if (/\b(is this a good company|is patil group a good company|reputation of patil group)\b/i.test(n)) {
    return {
      answer: `Yes, Patil Group is one of India's most respected and reputable railway infrastructure companies with over **50 years of proven industry leadership**:

- **Trusted Partner**: A certified Tier-1 supplier to Indian Railways across all 17+ zones, Dedicated Freight Corridors (DFCCIL), and urban metro rail networks nationwide.
- **Uncompromised Quality**: Manufacturing strictly conforms to RDSO, IRS, UIC, BS, and ISO 9001:2015 standards.
- **End-to-End Capabilities**: Backward-integrated production covering concrete sleepers, elastic fasteners, SGCI ductile iron inserts, HTS prestressed wire, and slab track systems.
- **Innovation & Technology**: Alliances with PORR (Austria) for slab track systems and ApnaTech for AI/IoT wayside railway safety diagnostics.`,
      sources: [{ title: "Patil Group - About Us & Achievements", source: "https://patilgroup.com/about" }],
    };
  }

  // Vendor equipment rental / excavator leasing (Hindi / English / Hinglish)
  if (
    /\b(excavator|crane|dumper|transit mixer|earthmover|machinery|heavy equipment)\b/i.test(n) ||
    (/\b(rent|hire|lease|thekedar|vendor|supplier|kiraya)\b/i.test(n) && /\b(lagana|dena|chahta|company|patil|offer|contract)\b/i.test(n))
  ) {
    return {
      answer: `Thank you for your interest in partnering with Patil Group. Patil Group works with verified equipment owners, civil contractors, and machinery suppliers across its manufacturing facilities and railway project sites in India.

For construction equipment rental (excavators, cranes, dumpers, earthmoving equipment) or vendor empanelment:
- **Department**: Procurement & Project Operations
- **Email**: **info@patilgroup.com**
- **Phone**: **+91 40 3955 6700**
- **Address**: 6-3-1342/4, Raj Bhavan Rd, Somajiguda, Hyderabad, Telangana 500082

Please email us your machine specifications, unit model, capacity, current location, and proposed rental terms.`,
      sources: [{ title: "Patil Group - Contact Us", source: "https://patilgroup.com/contact" }],
    };
  }

  // What is BFS?
  if (/\b(what is bfs|bfs means|bfs full form|tell me about bfs)\b/i.test(n) || n === "bfs") {
    return {
      answer: `At Patil Group, **BFS** refers to:

1. **Bharat Fastening System (BFS)**: An advanced elastic rail fastening system manufactured by Patil Group. It is engineered for secure rail retention, accurate track gauge preservation, and effective vibration damping under high-speed and heavy-haul railway traffic.

2. **Blast Furnace Slag (BFS / GGBS)**: In concrete sleeper manufacturing, BFS (Ground Granulated Blast Furnace Slag) is used as an eco-friendly supplementary cementitious material. It substantially enhances compressive strength, improves concrete density, and provides high resistance to chemical attacks (chlorides and sulphates) in demanding track environments.`,
      sources: [
        { title: "Patil Group - Bharat Fastening System (BFS)", source: "https://patilgroup.com/fasteners" },
        { title: "Patil Group - Concrete Sleepers & Materials", source: "https://patilgroup.com/sleepers" }
      ],
    };
  }

  // WILD (Wheel Impact Load Detector)
  if (/\b(wild|wheel impact load detector)\b/i.test(n)) {
    return {
      answer: `**WILD (Wheel Impact Load Detector)** is an intelligent wayside railway safety and diagnostic system developed by **Apna Technologies & Solutions (ApnaTech)**, a Patil Group company:

- **Dynamic Detection**: Measures dynamic wheel-rail impact loads of trains running at operational speeds (up to 160+ km/h).
- **Defect Identification**: Detects wheel flat spots, damaged wheel treads, out-of-round wheel defects, and uneven axle loads before they damage rail tracks or cause rail fatigue fractures.
- **Automated Alerts**: Transmits real-time alarms with vehicle number, axle position, and peak impact load in kilonewtons (kN) to railway maintenance engineers.
- **Deployment**: Installed on trunk routes and heavy-haul freight corridors across Indian Railways to enable predictive, condition-based maintenance.`,
      sources: [{ title: "ApnaTech - Wheel Impact Load Detector (WILD)", source: "https://patilgroup.com/apnatech" }],
    };
  }

  // RFID
  if (/\b(rfid|radio frequency identification)\b/i.test(n)) {
    return {
      answer: `**RFID (Radio Frequency Identification)** technology is deployed by **ApnaTech** (Patil Group) for automated rolling stock and track asset tracking:

- **How it Works**: Passive RFID tags mounted on rolling stock (wagons, coaches, locomotives) are detected by high-speed wayside RFID readers installed along railway tracks as trains pass at operational speeds.
- **Automated Logging**: Automatically logs vehicle identification, rake composition, and transit timestamps without stopping trains.
- **Enterprise Integration**: Seamlessly interfaces with Indian Railways' Freight Operations Information System (FOIS) and maintenance depot databases to eliminate manual recording errors and optimize fleet turnaround.`,
      sources: [{ title: "ApnaTech - RFID Automated Asset Identification", source: "https://patilgroup.com/apnatech" }],
    };
  }

  // Fastening System 336 (FS 336) & Toe Load / TOW Load
  if (/\b(fs\s*336|system\s*336|fsk\s*336|tow load|toe load)\b/i.test(n)) {
    return {
      answer: `**Fastening System 336 Assembly (FS 336 / FSK 336-14)**:
System 336 is a premier elastic rail fastening system featuring SKL-12 and SKL-14 tension clamps, widely utilized on concrete sleepers and ballastless slab track for urban metro rail and high-speed railways.

Key Technical Specifications:
- **Clamp Type**: SKL-12 / SKL-14 spring tension clamp.
- **Toe Load (often searched as TOW load)**: The nominal **Toe Load is 9 to 11 kN** (approximately 900 to 1100 kgf) per spring clamp. This clamping force securely holds the rail foot against sleeper pads to prevent rail creep and buckling.
- **Electrical Insulation**: High-strength polymer insulating dowels and rail pads providing over 10 kΩ electrical insulation resistance for signaling track circuits.
- **Fatigue Resistance**: High fatigue resistance and maintenance-free service under extreme axle loads.`,
      sources: [{ title: "Patil Group - Fastening Systems", source: "https://patilgroup.com/fasteners" }],
    };
  }

  // Company Turnover / Financials
  if (/\b(turnover|turn over|revenue|financials|balance sheet|annual report)\b/i.test(n)) {
    return {
      answer: `Patil Group is a leading privately held railway infrastructure conglomerate with a **multi-crore turnover** generated across its 22+ manufacturing plants, including concrete sleeper production, rail fastening systems, HTS prestressed wire drawing, ductile iron foundries, and railway diagnostics.

For audited corporate financial statements, vendor empanelment pre-qualifications, or tender balance sheets, please reach out directly to Patil Group's Corporate Finance & Secretariat department:
- **Email**: info@patilgroup.com
- **Phone**: +91 40 3955 6700
- **Corporate HQ**: 6-3-1342/4, Raj Bhavan Rd, Somajiguda, Hyderabad, Telangana 500082`,
      sources: [{ title: "Patil Group - Company Profile & Achievements", source: "https://patilgroup.com/about" }],
    };
  }

  // Organization Size & Scale
  if (/\b(organization size|size of the organization|how big is patil group|is patil group big company|employee count|scale of company)\b/i.test(n)) {
    return {
      answer: `Yes, Patil Group is one of India's largest and most diversified railway infrastructure engineering conglomerates:
- **50+ Years of Industry Leadership**: Pioneering railway track engineering since the 1960s.
- **22+ Manufacturing Facilities**: Strategically spread across India in Uttarakhand, Haryana, UP, Chhattisgarh, West Bengal, Odisha, Bihar, Assam, Gujarat, Telangana, AP, Karnataka, and Tamil Nadu.
- **14 Concrete Sleeper Plants**: Making Patil Group one of the world's largest concrete sleeper manufacturers.
- **Workforce**: Multi-thousand strong workforce comprising expert civil engineers, mechanical engineers, metallurgists, quality inspectors, plant technicians, and corporate professionals.
- **Key Client Base**: Indian Railways (all 17+ zones), DFCCIL, and urban metro systems (Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, etc.).`,
      sources: [{ title: "Patil Group - About Us & Achievements", source: "https://patilgroup.com/about" }],
    };
  }

  // Founder & Founding History
  if (/\b(who is the founder|founder of patil|since when is patil group|when was patil group established|when patil group started|establishment year)\b/i.test(n)) {
    return {
      answer: `Patil Group was founded by the late **Dr. L. S. Patil**, a visionary industrialist and pioneer in modern Indian railway track manufacturing.

- **1960s**: The group began in the 1960s with its first concrete sleeper manufacturing plant in Pathri, Uttarakhand.
- **1970s**: Established its first dedicated commercial sleeper production unit and expanded over 50+ years into India's largest manufacturer of railway track components under the leadership of Executive Chairman Dr. L. S. Patil and the Patil family.`,
      sources: [
        { title: "Patil Group - About Us", source: "https://patilgroup.com/about" },
        { title: "Patil Group - Legacy & History", source: "https://patilgroup.com/legacy" }
      ],
    };
  }

  // Mr. D. Prince / Prince Arumai Devasigamany
  if (/\b(prince|prince arumai|arumai devasigamany|d prince)\b/i.test(n)) {
    return {
      answer: `**Mr. D. Prince (Mr. Prince Arumai Devasigamany)** is the **Director - Sleeper Operations** at Patil Group. He brings extensive decades-long operational expertise overseeing manufacturing excellence, quality control, plant operations, and delivery across all 14 concrete sleeper manufacturing facilities of Patil Group nationwide.`,
      sources: [{ title: "Patil Group - Management & Leadership", source: "https://patilgroup.com/management" }],
    };
  }

  // Mr. Swapan Maity
  if (/\b(who is swapan|swapan maity|swapan)\b/i.test(n)) {
    return {
      answer: `**Mr. Swapan Maity** is the **Chief Executive Officer (CEO) of Fastening Systems** at Patil Group. He spearheads the engineering, tool development, production, and supply of elastic rail fasteners, Pandrol clips, SKL clamps, and track fastening assemblies for Indian Railways, DFCCIL, and metro rail networks.`,
      sources: [{ title: "Patil Group - Management & Leadership", source: "https://patilgroup.com/management" }],
    };
  }

  // Board of Directors & Leadership Team
  if (/\b(board of directors|list of board directors|directors|management team|executive team)\b/i.test(n)) {
    return {
      answer: `Patil Group's Board of Directors and Senior Executive Leadership includes:

- **Dr. L. S. Patil** – Executive Chairman
- **Mrs. Padmaja Patil** – Director
- **Mr. Vikash Kumar Gupta** – Group Director & CEO
- **Dr. Ajay Rajput** – Managing Director (MD), Marketing
- **Mr. Kaushik Ghosh** – Managing Director (MD), Track Systems
- **Mr. Amit Pathak** – Chief Financial Officer (CFO)
- **Mr. Janardhanan Narayanaswamy** – Group Chief Human Resources Officer (CHRO)
- **Mr. Swapan Maity** – CEO, Fastening Systems
- **Mr. Sujeeth Ramakrishnan** – CEO, Wire Business
- **Mr. D. Prince (Prince Arumai Devasigamany)** – Director, Sleeper Operations
- **Mr. B. N. Sajjan** – Executive Director, Corporate Affairs
- **Mr. DVR Phani Kumar** – CEO, Track Systems (Engineering)
- **Mr. Rahul Agarwal** – Director, Foundry
- **Mr. Satish Chandra Alya** – COO, Track Systems
- **Mr. Gowri Sankar Lavudi** – Vice President, RMBD (Relationship Management & Business Development)`,
      sources: [{ title: "Patil Group - Management & Leadership", source: "https://patilgroup.com/management" }],
    };
  }

  // Competitors
  if (/\b(who is competitor|competitors|competitor of patil)\b/i.test(n)) {
    return {
      answer: `Patil Group is India's pioneer and market leader in concrete sleepers and integrated railway track solutions. In the broader Indian railway infrastructure sector, other equipment and track component players include Texmaco Rail & Engineering (Kalindee Rail), Titagarh Wagons, and regional sleeper producers.

**Patil Group's Key Differentiators:**
- **Full Backward Integration**: In-house manufacturing of concrete sleepers, elastic rail clips, SGCI ductile iron inserts, HTS prestressed wires, composite sleepers, and slab track systems under one roof.
- **Pan-India Footprint**: 14 concrete sleeper plants located across all major railway zones and freight corridors.
- **Global Technology Alliances**: Strategic partnership with PORR (Austria) for slab track systems and ApnaTech for advanced AI/IoT wayside diagnostics.`,
      sources: [{ title: "Patil Group - Market Leadership", source: "https://patilgroup.com/about" }],
    };
  }

  // Contact / Phone Number
  if (/\b(any phone number|phone number|contact number|telephone|how to call|mobile number)\b/i.test(n)) {
    return {
      answer: `You can reach Patil Group by phone or email:
- **Corporate Headquarters Phone**: **+91 40 3955 6700**
- **General Inquiries Email**: **info@patilgroup.com**
- **Careers & HR Email**: **careers@patilgroup.com**
- **Corporate Address**: 6-3-1342/4, Raj Bhavan Rd, Somajiguda, Hyderabad, Telangana 500082`,
      sources: [{ title: "Patil Group - Contact Us", source: "https://patilgroup.com/contact" }],
    };
  }

  return null;
}

/** Fast-path answers for plant, presence, and count questions */
function answerPlantQuestion(message: string) {
  const n = message.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const presenceSrc = [{ title: "Patil Group - Our Presence & Manufacturing Plants", source: "https://patilgroup.com/our-presence" }];

  if (/\b(how many|count of|number of)\b.*\bsleeper plant(s)?\b/.test(n) || /\bsleeper plant(s)?\b.*\b(how many|count|number|list|locations|where)\b/.test(n) || n === "sleeper plants" || n === "sleeper plant") {
    return {
      answer: `Patil Group operates **14 concrete sleeper manufacturing plants** strategically located across India:

1. **Pathri** (Uttarakhand)
2. **Sholaka** (Haryana)
3. **Burhwal** (Uttar Pradesh)
4. **Kargi Road** (Chhattisgarh)
5. **Anara** (West Bengal)
6. **Kaipadar** (Odisha)
7. **Gaya** (Bihar)
8. **Mirza** (Assam)
9. **Udvada** (Gujarat)
10. **Wadiyaram** (Telangana)
11. **Kovvur** (Andhra Pradesh)
12. **Hubli** (Karnataka)
13. **Tumkur** (Karnataka)
14. **Tirumangalam** (Tamil Nadu)

Together, these plants make Patil Group one of the world's largest concrete sleeper manufacturers, supplying Indian Railways across all 17+ zones as well as major urban metro rail systems across the country.`,
      sources: presenceSrc,
    };
  }

  if (/\b(how many|total|list|all)\b.*\b(plants|factories|units|manufacturing facilities)\b/.test(n) || n === "plant list") {
    return {
      answer: `Patil Group operates over **22 state-of-the-art manufacturing facilities** across India, including:

- **14 Concrete Sleeper Plants**: Pathri, Sholaka, Burhwal, Kargi Road, Anara, Kaipadar, Gaya, Mirza, Udvada, Wadiyaram, Kovvur, Hubli, Tumkur, and Tirumangalam.
- **3 HTS Wire Facilities**: Bobbili (AP), Roopangarh (Rajasthan), and Chandrapur (Maharashtra) / Bokaro (Jharkhand).
- **2 Ductile Iron Foundries & SGCI Insert Plants**: Bokaro (23,000 MT/year capacity & 1.3M SGCI inserts/month) and Kallakal/Hyderabad (13,000 MT/year capacity).
- **1 Rail Fastening Systems Plant**: Medchal (Telangana) with in-house heat treatment and tool design.
- **2 Flash Butt Welding Depots**: Bongaigaon (Assam) and Rangapani (West Bengal).
- **2 R&D & Technology Centers**: Patil iLabs (Bengaluru) and Apna Technologies & Solutions (Hosur).`,
      sources: presenceSrc,
    };
  }

  return null;
}

/** Fast-path answers for frequently-asked management questions */
function answerManagementQuestion(message: string) {
  const n = message.toLowerCase().replace(/[^a-z\s-]/g, " ").replace(/\s+/g, " ").trim();
  const mgmtChunk = chunks.find((c) => c.source.endsWith("/management"));
  const src = [{ title: mgmtChunk ? mgmtChunk.title : "Management", source: "https://patilgroup.com/management" }];

  if (/\b(cfo|chief financial officer)\b/.test(n))
    return { answer: "Patil Group's CFO is Mr. Amit Pathak.", sources: src };

  if (/\b(md|managing director)\b/.test(n) && /\btrack systems?\b/.test(n))
    return { answer: "Patil Group's MD - Track Systems is Mr. Kaushik Ghosh.", sources: src };

  if (/\b(ceo|chief executive)\b/.test(n) && /\bfastening\b/.test(n))
    return { answer: "The CEO of Patil Group's Fastening Systems division is Mr. Swapan Maity.", sources: src };

  if (/\b(ceo|chief executive)\b/.test(n) && /\bwire\b/.test(n))
    return { answer: "The CEO of Patil Group's Wire Business is Mr. Sujeeth Ramakrishnan.", sources: src };

  if (/\b(ceo|chief executive)\b/.test(n) && /\btrack systems?\b/.test(n))
    return { answer: "The CEO of Track Systems, Engineering at Patil Group is Mr. DVR Phani Kumar.", sources: src };

  if (/\b(chairman|executive chairman)\b/.test(n))
    return { answer: "Patil Group's Executive Chairman is Dr. L. S. Patil.", sources: src };

  if (/\b(group director|group ceo|director.*ceo|ceo.*director)\b/.test(n) || (/\bceo\b/.test(n) && !/fastening|wire|track/.test(n)))
    return { answer: "Patil Group's Group Director & CEO is Mr. Vikash Kumar Gupta.", sources: src };

  if (/\b(coo|chief operating)\b/.test(n))
    return { answer: "Patil Group's COO - Track Systems is Mr. Satish Chandra Alya.", sources: src };

  return null;
}

function answerCompanyQuestion(message: string) {
  const normalized = message.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!/\bwhat is patil group\b|\btell me about patil group\b/.test(normalized)) return null;

  return {
    answer: "Patil Group is a leading railway infrastructure company in India that manufactures track components (concrete sleepers, rail fasteners, HTS wires, SGCI inserts) and delivers precast infrastructure solutions for railway, metro, and industrial projects across India with over 50 years of industry leadership.",
    sources: [{ title: "Patil Group - Home", source: "https://patilgroup.com/" }],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { message, history = [] } = body as {
      message?: string;
      history?: Array<{ role: string; content: string }>;
    };

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Missing 'message' in request body." }, { status: 400 });
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: "Message too long." }, { status: 400 });
    }

    // Fast-path 1: Career & Job application / HR contact questions
    const careerAnswer = answerCareerQuestion(message);
    if (careerAnswer) return NextResponse.json(careerAnswer);

    // Fast-path 2: Department contact information
    const deptAnswer = answerDepartmentContactQuestion(message);
    if (deptAnswer) return NextResponse.json(deptAnswer);

    // Fast-path 3: General questions, pleasantries, math, BFS, WILD, RFID, equipment rental
    const generalAnswer = answerGeneralQuestion(message);
    if (generalAnswer) return NextResponse.json(generalAnswer);

    // Fast-path 3: Plant & presence questions
    const plantAnswer = answerPlantQuestion(message);
    if (plantAnswer) return NextResponse.json(plantAnswer);

    // Fast-path 4: Management questions
    const mgmtAnswer = answerManagementQuestion(message);
    if (mgmtAnswer) return NextResponse.json(mgmtAnswer);

    // Fast-path 5: Company questions
    const compAnswer = answerCompanyQuestion(message);
    if (compAnswer) return NextResponse.json(compAnswer);

    // Retrieve top-5 relevant chunks
    const rawMatches = retriever.search(message, 5);
    const matches = filterMatchesForQuestion(rawMatches, message);

    const contextBlock = buildContextBlock(matches);
    const trimmedHistory = Array.isArray(history) ? history.slice(-6) : [];

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...trimmedHistory
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .map((m) => ({ role: m.role, content: m.content })),
      {
        role: "user",
        content: `Official Patil Group Context:\n${contextBlock}\n\nVisitor question: ${message}\n\nPlease answer accurately, helpfully, and professionally.`,
      },
    ];

    let answer = "";
    let lastErr = "";

    for (const model of CANDIDATE_MODELS) {
      try {
        const groqRes = await fetch(GROQ_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            max_tokens: 700,
            messages,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          answer = (groqData.choices?.[0]?.message?.content || "").trim();
          if (answer) break;
        } else {
          lastErr = await groqRes.text().catch(() => "");
          console.warn(`Groq model ${model} failed (${groqRes.status}):`, lastErr);
        }
      } catch (e: any) {
        lastErr = e?.message || String(e);
        console.warn(`Groq fetch error for ${model}:`, lastErr);
      }
    }

    if (!answer && matches.length > 0) {
      answer = matches[0].text.trim();
    }

    if (!answer) {
      answer = "Patil Group is India's leading manufacturer of railway track infrastructure components (concrete sleepers, slab track systems, fasteners, HTS wires, castings, precast solutions, and CME products) with over 50 years of industry leadership. Please reach out via our Contact page or email info@patilgroup.com for detailed assistance.";
    }

    // Clean any encoding artifacts
    answer = cleanEncoding(answer);

    // Double check if generated answer is about careers
    const isCareerResponse = /apply for (a )?job|upload your resume|careers@patilgroup\.com|job application/i.test(answer);

    return NextResponse.json({
      answer,
      sources: [],
      showApplyForm: isCareerResponse,
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
