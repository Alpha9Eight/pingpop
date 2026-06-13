const intentInput = document.querySelector("#intent");
const receivedInput = document.querySelector("#receivedMessage");
const receivedGroup = document.querySelector("#receivedGroup");
const emailTypeInput = document.querySelector("#emailType");
const recipientInput = document.querySelector("#recipient");
const lengthInput = document.querySelector("#length");
const languageInput = document.querySelector("#language");
const generateButton = document.querySelector("#generateButton");
const copyButton = document.querySelector("#copyButton");
const subjectLine = document.querySelector("#subjectLine");
const emailBody = document.querySelector("#emailBody");
const themeButton = document.querySelector("#themeButton");
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutNote = document.querySelector("#checkoutNote");
const waitlistForm = document.querySelector("#waitlistForm");
const waitlistNote = document.querySelector("#waitlistNote");
const feedbackForm = document.querySelector("#feedbackForm");
const feedbackNote = document.querySelector("#feedbackNote");
const responseCount = document.querySelector("#responseCount");
const exportButton = document.querySelector("#exportButton");

let currentDraft = "";
let currentContext = null;
let currentMode = "new";

const storageKey = "pingpopTestResponses";

const typeConfig = {
  "Follow up": {
    subject: "Following Up",
    subjectFallback: "Following Up",
    close: "Thank you for your time, and I look forward to hearing from you.",
  },
  Apply: {
    subject: "Application",
    subjectFallback: "Application",
    close: "Thank you for your consideration. I would be grateful for the opportunity to connect further.",
  },
  Reply: {
    subject: "Re:",
    subjectFallback: "Re:",
    close: "Please let me know if there is anything else you need from me.",
  },
  Request: {
    subject: "Request",
    subjectFallback: "Request",
    close: "I appreciate your time and would be grateful for your help.",
  },
  "Thank you": {
    subject: "Thank You",
    subjectFallback: "Thank You",
    close: "I truly appreciate your time and support.",
  },
  Apologize: {
    subject: "My Apologies",
    subjectFallback: "My Apologies",
    close: "Thank you for your understanding. I will make sure to handle this more carefully moving forward.",
  },
  Network: {
    subject: "Connecting",
    subjectFallback: "Connecting",
    close: "Thank you for your time. I would be glad to connect whenever convenient.",
  },
  "Sales outreach": {
    subject: "Quick Question",
    subjectFallback: "Quick Question",
    close: "If this sounds useful, I would be happy to share more details.",
  },
  "Customer support": {
    subject: "Support Request",
    subjectFallback: "Support Request",
    close: "Thank you for your help. I look forward to your response.",
  },
  "Professor note": {
    subject: "Class Question",
    subjectFallback: "Class Question",
    close: "Thank you for your time and guidance.",
  },
};

const toneConfig = {
  Professional: {
    greeting: "Hello",
    style: "clear, polished, and respectful",
    signoff: "Best regards",
  },
  Friendly: {
    greeting: "Hi",
    style: "approachable, clear, and positive",
    signoff: "Best",
  },
  Confident: {
    greeting: "Hello",
    style: "direct, composed, and confident",
    signoff: "Sincerely",
  },
  Short: {
    greeting: "Hi",
    style: "brief, useful, and easy to act on",
    signoff: "Best",
  },
  Warm: {
    greeting: "Hi",
    style: "thoughtful, warm, and professional",
    signoff: "Warmly",
  },
  Persuasive: {
    greeting: "Hello",
    style: "clear, persuasive, and easy to say yes to",
    signoff: "Best regards",
  },
};

const templates = {
  internship: {
    type: "Follow up",
    tone: "Professional",
    recipient: "Hiring Manager",
    intent: "Follow up on an internship application I submitted last week. Ask politely if there are any updates.",
  },
  professor: {
    type: "Professor note",
    tone: "Warm",
    recipient: "Professor",
    intent: "Request a short extension on an assignment because I have had a busy week. Be respectful and take responsibility.",
  },
  refund: {
    type: "Request",
    tone: "Professional",
    recipient: "Customer Support",
    intent: "Request a refund for an order that arrived damaged. Include that I can provide photos if needed.",
  },
  networking: {
    type: "Network",
    tone: "Friendly",
    recipient: "Alex",
    intent: "Introduce myself and ask for a quick conversation about their career path in marketing.",
  },
  interview: {
    type: "Thank you",
    tone: "Warm",
    recipient: "Interview Team",
    intent: "Thank the team after an interview and mention I am excited about the role.",
  },
  client: {
    type: "Customer support",
    tone: "Confident",
    recipient: "Client",
    intent: "Send a project update saying the first version is ready for review and ask for feedback by Friday.",
  },
};

function getTone() {
  return document.querySelector("input[name='tone']:checked").value;
}

function setTone(tone) {
  const input = document.querySelector(`input[name='tone'][value='${tone}']`);
  if (input) input.checked = true;
}

function cleanText(value) {
  return value.trim().replace(/\s+/g, " ");
}

function polishDetail(intent, type) {
  const usefulParts = intent
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !/\b(sound|tone|keep it|make it|write it)\b/i.test(part));

  let detail = (usefulParts[0] || intent)
    .replace(/[.!?]+$/g, "")
    .replace(/^i\s+(want|need|would like)\s+to\s+/i, "")
    .replace(/^please\s+/i, "");

  if (type === "Follow up") detail = detail.replace(/^follow\s+up\s+(on|about|regarding)\s+/i, "");
  if (type === "Apply") detail = detail.replace(/^apply\s+(for|to)\s+/i, "");
  if (type === "Request") detail = detail.replace(/^request\s+/i, "");

  return detail.charAt(0).toLowerCase() + detail.slice(1);
}

function sentenceCase(text) {
  const cleaned = cleanText(text).replace(/[.!?]+$/g, "");
  if (!cleaned) return "";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function removeInstructionPhrases(text) {
  return text
    .replace(/\b(ask politely|politely ask|keep it polite|be respectful|sound professional|sound friendly|sound confident)\b/gi, "")
    .replace(/\b(i want to|i need to|please)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function closingFor(type, tone) {
  if (tone === "Warm") return "Thank you again for your time. I really appreciate it.";
  if (tone === "Confident") return "Thank you for your time. I look forward to hearing from you soon.";
  if (tone === "Persuasive") return "If this is a fit, I would be glad to share more details or discuss next steps.";
  return typeConfig[type].close;
}

function inferSubject(type, intent) {
  const base = typeConfig[type].subject;
  const lower = intent.toLowerCase();

  if (lower.includes("internship")) return `${base}: Internship Opportunity`;
  if (lower.includes("interview")) return `${base}: Interview`;
  if (lower.includes("professor") || lower.includes("class") || lower.includes("assignment")) return `${base}: Class Question`;
  if (lower.includes("refund")) return `${base}: Refund`;
  if (lower.includes("meeting") || lower.includes("conversation")) return `${base}: Meeting`;
  if (lower.includes("job") || lower.includes("role")) return `${base}: Job Opportunity`;
  if (lower.includes("project")) return `${base}: Project Update`;

  return base;
}

function languageNote(language) {
  if (language === "English") return "";
  return `\n\nLanguage selected: ${language}.`;
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => removeInstructionPhrases(part))
    .filter(Boolean);
}

function detailFromContext(intent, type) {
  const detail = polishDetail(removeInstructionPhrases(intent), type);
  return detail || "this";
}

function contextLine(intent, type) {
  const detail = detailFromContext(intent, type);

  if (detail.includes("internship application")) return "the internship application I submitted";
  if (detail.includes("application")) return "my application";
  if (detail.includes("assignment")) return "the assignment";
  if (detail.includes("refund")) return "a refund request";
  if (detail.includes("project")) return "the project";
  if (detail.includes("interview")) return "the interview";

  return detail;
}

function lengthMiddle(length, type, tone, intent) {
  const detail = detailFromContext(intent, type);
  const context = contextLine(intent, type);
  const sentences = splitSentences(intent);
  const extra = sentences.length > 1 ? sentenceCase(sentences.slice(1).join(" ")) : "";

  if (length === "Short") {
    if (type === "Follow up") return `I wanted to follow up on ${context}. I remain interested and would appreciate any updates when you have a chance.`;
    if (type === "Request") return `I wanted to ask about ${context}. I would appreciate any help or guidance you can provide.`;
    if (type === "Thank you") return `Thank you for ${detail}. I appreciate your time and support.`;
    return `I wanted to reach out about ${detail}. Please let me know if there are any next steps.`;
  }

  const addExtra = extra ? ` ${extra}.` : "";

  if (type === "Follow up") {
    return `I wanted to follow up on ${context}. I remain very interested and wanted to check whether there are any updates you may be able to share.${addExtra} I am happy to provide any additional information if helpful.`;
  }

  if (type === "Apply") {
    return `I am writing to express my interest in ${detail}. I would be grateful for the opportunity to be considered and believe my background, work ethic, and interest in the role would allow me to contribute meaningfully.${addExtra}`;
  }

  if (type === "Reply") {
    return `Thank you for reaching out. I appreciate the context and wanted to respond clearly: ${detail}.${addExtra}`;
  }

  if (type === "Request") {
    return `I am reaching out to ask about ${context}. If this is possible, I would be grateful for your help.${addExtra} Please let me know if there is anything you need from me.`;
  }

  if (type === "Thank you") {
    return `I wanted to thank you for ${detail}. I genuinely appreciate the time, support, and consideration.${addExtra}`;
  }

  if (type === "Apologize") {
    return `I wanted to sincerely apologize for ${detail}. I take responsibility for the situation and appreciate your patience as I work to make it right.${addExtra}`;
  }

  if (type === "Network") {
    return `I wanted to reach out because ${detail}. I would be grateful for the chance to connect briefly and learn from your experience.${addExtra}`;
  }

  if (type === "Sales outreach") {
    return `I wanted to reach out about ${detail}. I think there may be a useful opportunity to help, and I would be glad to share a quick overview if it is relevant.${addExtra}`;
  }

  if (type === "Customer support") {
    return `I am reaching out because ${detail}. I would appreciate your help reviewing this and letting me know the best next step.${addExtra}`;
  }

  if (type === "Professor note") {
    return `I hope you are doing well. I wanted to ask about ${context}. I understand your time is limited, and I appreciate any guidance you are able to provide.${addExtra}`;
  }

  return `I wanted to reach out about ${detail}.${addExtra}`;
}

function makeDraft({ intent, type, tone, recipient, length, language, mode, received }) {
  const config = typeConfig[type];
  const toneDetails = toneConfig[tone];
  const who = recipient || "there";
  const subject = inferSubject(type, intent || received);
  const sourceText = intent || received;
  const replyLine = mode === "reply" && received ? "\n\nThank you for your message. I appreciate you reaching out." : "";
  const middle = lengthMiddle(length, type, tone, sourceText);
  const close = closingFor(type, tone);

  if (mode === "rewrite") {
    return {
      subject,
      body: `${toneDetails.greeting} ${who},\n\n${middle}\n\n${close}\n\n${toneDetails.signoff},\n[Your Name]${languageNote(language)}`,
    };
  }

  return {
    subject,
    body: `${toneDetails.greeting} ${who},${replyLine}\n\n${middle}\n\n${close}\n\n${toneDetails.signoff},\n[Your Name]${languageNote(language)}`,
  };
}

function renderDraft(draft, context) {
  subjectLine.textContent = `Subject: ${draft.subject}`;
  emailBody.textContent = draft.body;
  currentDraft = `Subject: ${draft.subject}\n\n${draft.body}`;
  currentContext = context;
}

function generateDraft() {
  const intent = cleanText(intentInput.value);
  const received = cleanText(receivedInput.value);

  if (!intent && !received) {
    intentInput.focus();
    subjectLine.textContent = "Tell PingPop what you need first";
    emailBody.textContent = "Add a few words about the situation, then generate your polished draft.";
    return;
  }

  const context = {
    intent,
    received,
    mode: currentMode,
    type: emailTypeInput.value,
    tone: getTone(),
    recipient: cleanText(recipientInput.value),
    length: lengthInput.value,
    language: languageInput.value,
  };

  renderDraft(makeDraft(context), context);
}

function reviseDraft(mode) {
  if (!currentContext) {
    generateDraft();
    return;
  }

  const revisedContext = { ...currentContext };

  if (mode === "shorter") revisedContext.length = "Short";
  if (mode === "formal") revisedContext.tone = "Professional";
  if (mode === "warmer") revisedContext.tone = "Warm";
  if (mode === "stronger") revisedContext.tone = "Confident";

  renderDraft(makeDraft(revisedContext), revisedContext);
}

async function copyDraft() {
  if (!currentDraft) generateDraft();
  if (!currentDraft) return;

  await navigator.clipboard.writeText(currentDraft);
  copyButton.textContent = "Copied";
  window.setTimeout(() => {
    copyButton.textContent = "Copy";
  }, 1200);
}

function setMode(mode) {
  currentMode = mode;
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  receivedGroup.classList.toggle("hidden", mode !== "reply");
  if (mode === "reply") emailTypeInput.value = "Reply";
}

function applyTemplate(templateName) {
  const template = templates[templateName];
  if (!template) return;

  intentInput.value = template.intent;
  emailTypeInput.value = template.type;
  recipientInput.value = template.recipient;
  setTone(template.tone);
  setMode("new");
  generateDraft();
  document.querySelector("#app").scrollIntoView({ behavior: "smooth", block: "start" });
}

function getResponses() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
}

function saveResponse(response) {
  const responses = getResponses();
  responses.push({ ...response, savedAt: new Date().toISOString() });
  localStorage.setItem(storageKey, JSON.stringify(responses));
  updateResponseCount();
}

function updateResponseCount() {
  responseCount.textContent = String(getResponses().length);
}

function csvEscape(value) {
  return `"${String(value || "").replaceAll('"', '""')}"`;
}

function exportResponses() {
  const responses = getResponses();
  const headers = ["kind", "email", "userType", "rating", "feedback", "savedAt"];
  const rows = responses.map((response) => headers.map((header) => csvEscape(response[header])).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pingpop-test-responses.csv";
  link.click();
  URL.revokeObjectURL(url);
}

generateButton.addEventListener("click", generateDraft);
copyButton.addEventListener("click", copyDraft);
themeButton.addEventListener("click", () => document.body.classList.toggle("dark"));

document.querySelectorAll("[data-revise]").forEach((button) => {
  button.addEventListener("click", () => reviseDraft(button.dataset.revise));
});

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

document.querySelectorAll("[data-template]").forEach((button) => {
  button.addEventListener("click", () => applyTemplate(button.dataset.template));
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  checkoutNote.textContent =
    "In production, this button will create a Stripe Checkout session and redirect users to a secure payment page.";
});

waitlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveResponse({
    kind: "waitlist",
    email: document.querySelector("#waitlistEmail").value,
    userType: document.querySelector("#userType").value,
  });
  waitlistNote.textContent = "Saved. This is enough to test demand for free.";
  waitlistForm.reset();
});

feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveResponse({
    kind: "feedback",
    rating: document.querySelector("#rating").value,
    feedback: document.querySelector("#feedbackText").value,
  });
  feedbackNote.firstChild.nodeValue = "Saved. Responses saved: ";
  updateResponseCount();
  feedbackForm.reset();
});

exportButton.addEventListener("click", exportResponses);

intentInput.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    generateDraft();
  }
});

updateResponseCount();
