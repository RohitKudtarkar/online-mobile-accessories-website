// src/pages/ContactPage.jsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Sparkles,
  User,
  Mail,
  MessageSquare,
  Tag,
  ChevronDown,
  Check,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  X,
  Headphones,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 1000;

const TOPIC_OPTIONS = [
  { value: "", label: "Select a topic..." },
  {
    value: "Accessory Compatibility Inquiry",
    label: "Accessory Compatibility Inquiry",
  },
  {
    value: "Order & Shipping Question",
    label: "Order & Shipping Question",
  },
  {
    value: "Warranty & Product Care",
    label: "Warranty & Product Care",
  },
  {
    value: "Bulk & Custom Accessory Request",
    label: "Bulk & Custom Accessory Request",
  },
];

function validateFullName(rawValue) {
  const trimmed = rawValue.trim().replace(/\s+/g, " ");
  if (!trimmed) {
    return "Please enter your full name (first and last name).";
  }
  const parts = trimmed.split(" ");
  if (parts.length < 2) {
    return "Please enter both your first name and last name.";
  }
  const firstName = parts[0];
  const lastName = parts.slice(1).join(" ");
  const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/;

  if (firstName.length < 2 || !namePattern.test(firstName)) {
    return "First name must be at least 2 letters.";
  }
  const lastParts = lastName.split(" ");
  if (lastParts.some((seg) => seg.length < 2 || !namePattern.test(seg))) {
    return "Last name must be at least 2 letters.";
  }
  return "";
}

function validateEmail(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return "Please enter your email address.";
  }
  if (/\s/.test(trimmed)) {
    return "Email address cannot contain spaces.";
  }
  const strictEmailRegex =
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!strictEmailRegex.test(trimmed)) {
    return "Please enter a valid email address (e.g., name@domain.com).";
  }
  const [, domain] = trimmed.split("@");
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) {
    return "Please enter a valid email domain.";
  }
  return "";
}

function validateTopic(value) {
  if (!value || !value.trim()) {
    return "Please select a topic from the dropdown.";
  }
  return "";
}

function validateMessage(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return `Please enter a message (${MIN_MESSAGE_LENGTH} to ${MAX_MESSAGE_LENGTH} characters).`;
  }
  if (trimmed.length < MIN_MESSAGE_LENGTH) {
    return `Message must be at least ${MIN_MESSAGE_LENGTH} characters (${trimmed.length}/${MIN_MESSAGE_LENGTH}).`;
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters (${trimmed.length}/${MAX_MESSAGE_LENGTH}).`;
  }
  return "";
}

function TopicDropdown({ value, options, onChange, hasError }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${open ? "z-50" : "z-20"}`}>
      <button
        type="button"
        aria-label="Select inquiry topic"
        aria-expanded={open}
        aria-invalid={hasError}
        onClick={() => setOpen((prev) => !prev)}
        className={`group/dd w-full flex items-center justify-between gap-2.5 px-4 py-3 rounded-2xl border bg-gradient-to-b from-white to-slate-50/90 dark:from-slate-800/95 dark:to-slate-900/95 text-left text-sm shadow-xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 cursor-pointer ${
          hasError
            ? "border-rose-500 ring-2 ring-rose-500/20 text-slate-900 dark:text-white hover:border-rose-500 hover:shadow-rose-600/15"
            : open
            ? "border-blue-500 ring-2 ring-blue-500/25 shadow-lg shadow-blue-600/20 -translate-y-0.5 text-slate-900 dark:text-white"
            : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-400 hover:shadow-blue-600/15 text-slate-900 dark:text-white"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Tag
            className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
              hasError
                ? "text-rose-500"
                : open
                ? "text-blue-600 dark:text-blue-400"
                : "text-slate-400 group-hover/dd:text-blue-500"
            }`}
          />
          <span
            className={`font-semibold truncate ${
              !value ? "text-slate-400 dark:text-slate-400 font-normal" : ""
            }`}
          >
            {selectedOption?.label}
          </span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 group-hover/dd:text-blue-500 transition-transform duration-200 ${
            open ? "rotate-180 text-blue-600 dark:text-blue-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select inquiry topic"
          className="animate-fade-up absolute left-0 right-0 mt-2 z-50 rounded-2xl border border-blue-500/40 dark:border-blue-400/40 bg-white dark:bg-slate-900 p-1.5 shadow-2xl shadow-slate-950/25 dark:shadow-black/75"
        >
          {options
            .filter((opt) => opt.value !== "")
            .map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all duration-150 hover:translate-x-0.5 cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                      : "text-slate-700 dark:text-slate-200 hover:bg-blue-50/90 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-300"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");

  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    topic: false,
    message: false,
  });

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    topic: "",
    message: "",
  });

  const [popup, setPopup] = useState(null);

  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPopup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [popup]);

  const runFieldValidation = (field, val) => {
    let msg = "";
    if (field === "fullName") msg = validateFullName(val);
    if (field === "email") msg = validateEmail(val);
    if (field === "topic") msg = validateTopic(val);
    if (field === "message") msg = validateMessage(val);

    setErrors((prev) => ({ ...prev, [field]: msg }));
    return msg;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setTouched({
      fullName: true,
      email: true,
      topic: true,
      message: true,
    });

    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      topic: validateTopic(topic),
      message: validateMessage(message),
    };

    setErrors(nextErrors);

    const firstError = [
      nextErrors.fullName && {
        title: "Invalid Full Name",
        message: nextErrors.fullName,
      },
      nextErrors.email && {
        title: "Invalid Email Address",
        message: nextErrors.email,
      },
      nextErrors.topic && {
        title: "Topic Required",
        message: nextErrors.topic,
      },
      nextErrors.message && {
        title: "Invalid Message",
        message: nextErrors.message,
      },
    ].find(Boolean);

    if (firstError) {
      setPopup({
        type: "error",
        title: firstError.title,
        message: firstError.message,
      });
      return;
    }

    const trimmedName = fullName.trim().replace(/\s+/g, " ");
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    setPopup({
      type: "success",
      details: {
        fullName: trimmedName,
        email: trimmedEmail,
        topic,
        charCount: trimmedMessage.length,
        submittedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    });

    setFullName("");
    setEmail("");
    setTopic("");
    setMessage("");
    setTouched({
      fullName: false,
      email: false,
      topic: false,
      message: false,
    });
    setErrors({
      fullName: "",
      email: "",
      topic: "",
      message: "",
    });
  };

  const handleReset = () => {
    setFullName("");
    setEmail("");
    setTopic("");
    setMessage("");
    setTouched({
      fullName: false,
      email: false,
      topic: false,
      message: false,
    });
    setErrors({
      fullName: "",
      email: "",
      topic: "",
      message: "",
    });
    setPopup(null);
  };

  const showNameError = touched.fullName && Boolean(errors.fullName);
  const showEmailError = touched.email && Boolean(errors.email);
  const showTopicError = touched.topic && Boolean(errors.topic);
  const showMessageError = touched.message && Boolean(errors.message);

  const messageLength = message.length;
  const trimmedLength = message.trim().length;
  const isOverMax = messageLength > MAX_MESSAGE_LENGTH;
  const isUnderMin = trimmedLength > 0 && trimmedLength < MIN_MESSAGE_LENGTH;

  return (
    <div className="perspective-1400 overflow-x-hidden pb-16">
      {/* Top Hero Banner Featuring /images/Image-6.png */}
      <section className="relative min-h-[340px] sm:min-h-[380px] bg-slate-900 text-white pt-28 sm:pt-32 pb-12 sm:pb-14 flex items-end overflow-hidden">
        <img
          src="/images/Image-6.png"
          alt="White wireless earbuds floating beside an open white charging case over colorful waves"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-90 animate-ken-burns"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/50 to-slate-900/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/40" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 min-w-0">
          <div className="space-y-3 max-w-xl min-w-0">
            <span className="animate-fade-up inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-300/45 bg-blue-600/30 hover:bg-blue-600/45 hover:border-blue-200/80 text-blue-100 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-md shadow-md hover:shadow-xl hover:shadow-blue-500/35 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Interactive Inquiry Form</span>
            </span>

            <h1 className="animate-rise-hero text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-xs hover:-translate-y-0.5 transition-transform duration-200">
              Contact{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-200">
                Us
              </span>
            </h1>

            <p className="animate-fade-up-delay-1 text-xs sm:text-sm lg:text-base text-slate-200 leading-relaxed">
              Send a sample inquiry below to test client-side form validation and
              notification feedback.
            </p>
          </div>

          {/* Right-Side Pills with Catalog Button Directly Below Audio & Gear */}
          <div className="animate-fade-up-delay-2 flex flex-wrap items-start justify-start lg:justify-end gap-3 min-w-0 shrink-0">
            <div className="flex flex-col items-start gap-3">
              <div className="card-3d inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-300/60 bg-slate-950/65 backdrop-blur-md text-xs shadow-lg hover:shadow-cyan-500/20">
                <Headphones className="w-4 h-4 text-cyan-300 shrink-0" />
                <div className="text-left">
                  <span className="block font-extrabold text-white">
                    Audio & Gear
                  </span>
                  <span className="block text-[10px] text-slate-300">
                    Compatibility & Specs
                  </span>
                </div>
              </div>

              <Link
                to="/products"
                className="btn-3d inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold"
              >
                <span>Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="card-3d inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-300/60 bg-slate-950/65 backdrop-blur-md text-xs shadow-lg hover:shadow-cyan-500/20">
              <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
              <div className="text-left">
                <span className="block font-extrabold text-white">
                  Live Validation
                </span>
                <span className="block text-[10px] text-slate-300">
                  Instant Feedback
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Centered Form Below Hero */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-20 space-y-6 min-w-0">
        <section className="animate-fade-up card-3d group/form relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-8 shadow-md hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-blue-500/8 dark:bg-blue-500/15 group-hover/form:bg-blue-500/15 transition-colors duration-500 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-cyan-500/8 dark:bg-cyan-400/12 group-hover/form:bg-cyan-500/15 transition-colors duration-500 blur-3xl"
          />

          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative z-10 space-y-5"
          >
            {/* Full Name & Email Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5 min-w-0">
                <label
                  htmlFor="contact-fullname"
                  className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative group/field">
                  <User
                    className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      showNameError
                        ? "text-rose-500"
                        : "text-slate-400 group-hover/field:text-blue-500"
                    }`}
                  />
                  <input
                    id="contact-fullname"
                    type="text"
                    value={fullName}
                    aria-invalid={showNameError}
                    aria-describedby={
                      showNameError ? "contact-fullname-error" : undefined
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setFullName(val);
                      if (touched.fullName) runFieldValidation("fullName", val);
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, fullName: true }));
                      runFieldValidation("fullName", fullName);
                    }}
                    placeholder="First and last name"
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      showNameError
                        ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                        : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                </div>
                {showNameError && (
                  <p
                    id="contact-fullname-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-1.5 min-w-0">
                <label
                  htmlFor="contact-email"
                  className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative group/field">
                  <Mail
                    className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      showEmailError
                        ? "text-rose-500"
                        : "text-slate-400 group-hover/field:text-blue-500"
                    }`}
                  />
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    aria-invalid={showEmailError}
                    aria-describedby={
                      showEmailError ? "contact-email-error" : undefined
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setEmail(val);
                      if (touched.email) runFieldValidation("email", val);
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, email: true }));
                      runFieldValidation("email", email);
                    }}
                    placeholder="Enter your email address"
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      showEmailError
                        ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                        : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                </div>
                {showEmailError && (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Topic Selection */}
            <div className="space-y-1.5 min-w-0">
              <span className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                Topic <span className="text-rose-500">*</span>
              </span>
              <TopicDropdown
                value={topic}
                options={TOPIC_OPTIONS}
                hasError={showTopicError}
                onChange={(val) => {
                  setTopic(val);
                  setTouched((prev) => ({ ...prev, topic: true }));
                  runFieldValidation("topic", val);
                }}
              />
              {showTopicError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.topic}</span>
                </p>
              )}
            </div>

            {/* Message Input + Live Character Counter Below */}
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="contact-message"
                className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
              >
                Message <span className="text-rose-500">*</span>
              </label>
              <div className="relative group/field">
                <MessageSquare
                  className={`w-4 h-4 transition-colors absolute left-3.5 top-3.5 pointer-events-none ${
                    showMessageError || isOverMax
                      ? "text-rose-500"
                      : "text-slate-400 group-hover/field:text-blue-500"
                  }`}
                />
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  aria-invalid={showMessageError || isOverMax}
                  aria-describedby={
                    showMessageError
                      ? "contact-message-error"
                      : "message-counter"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setMessage(val);
                    if (touched.message) runFieldValidation("message", val);
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, message: true }));
                    runFieldValidation("message", message);
                  }}
                  placeholder="Write your message (10 to 1,000 characters)..."
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 resize-y ${
                    showMessageError || isOverMax
                      ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                      : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                  }`}
                />
              </div>

              {/* Live Character Counter Below Message Box */}
              <div
                id="message-counter"
                className="flex items-center justify-between gap-2 text-xs pt-0.5 tabular-nums"
              >
                <span
                  className={`font-semibold ${
                    isOverMax
                      ? "text-rose-600 dark:text-rose-400"
                      : isUnderMin
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {isOverMax
                    ? `Exceeds limit by ${
                        messageLength - MAX_MESSAGE_LENGTH
                      } characters`
                    : `Min ${MIN_MESSAGE_LENGTH} – Max ${MAX_MESSAGE_LENGTH} characters`}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold border ${
                    isOverMax
                      ? "border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300"
                      : trimmedLength >= MIN_MESSAGE_LENGTH
                      ? "border-emerald-300/80 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {messageLength} / {MAX_MESSAGE_LENGTH}
                </span>
              </div>

              {showMessageError && (
                <p
                  id="contact-message-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.message}</span>
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="btn-3d group/btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
              >
                <Send className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                <span>Send Demo Message</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/75 dark:bg-blue-950/45 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-xs font-bold text-blue-600 dark:text-blue-400 shadow-xs hover:shadow-lg hover:shadow-blue-600/30 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Form</span>
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Centered Single Popup Notification (Error or Success) */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-popup-title"
          onClick={() => setPopup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${
              popup.type === "error"
                ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
                : "border-blue-400/50 dark:border-cyan-400/40 shadow-blue-950/40"
            }`}
          >
            <button
              type="button"
              aria-label="Close notification popup"
              onClick={() => setPopup(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {popup.type === "error" ? (
              <>
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                    <AlertCircle className="w-7 h-7" />
                  </span>

                  <h2
                    id="contact-popup-title"
                    className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {popup.title}
                  </h2>
                </div>

                <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
                  {popup.message}
                </div>

                <button
                  type="button"
                  onClick={() => setPopup(null)}
                  className="btn-3d w-full py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer"
                >
                  OK
                </button>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/35">
                    <CheckCircle2 className="w-7 h-7" />
                  </span>

                  <div className="space-y-1">
                    <h2
                      id="contact-popup-title"
                      className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                    >
                      Inquiry Validated & Sent
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Recorded at {popup.details.submittedAt}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Full Name:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {popup.details.fullName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Email:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {popup.details.email}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Topic:
                    </span>
                    <span className="font-bold text-blue-600 dark:text-cyan-300 truncate">
                      {popup.details.topic}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Message Length:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {popup.details.charCount} characters
                    </span>
                  </div>
                </div>

                <p className="rounded-xl border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/75 dark:bg-blue-950/45 px-3.5 py-2.5 text-center text-xs font-semibold text-blue-700 dark:text-cyan-200">
                  Note: This is a demo preview, so no actual message was sent.
                </p>

                <button
                  type="button"
                  onClick={() => setPopup(null)}
                  className="btn-3d w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
