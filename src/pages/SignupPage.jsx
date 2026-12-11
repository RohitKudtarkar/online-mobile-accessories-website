// src/pages/SignupPage.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserPlus,
  Sparkles,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  CheckCircle2,
  X,
  Bot,
  Flame,
  Zap,
  Bird,
} from "lucide-react";

const SIGNUP_BG_URL = "/images/Image-7.png";
const REGISTERED_USERS_KEY = "storefront_registered_users";
const PBKDF2_ITERATIONS = 310000;
const SALT_BYTE_LENGTH = 16;

const AVATAR_OPTIONS = [
  {
    id: "tech-bot",
    label: "Tech Bot",
    Icon: Bot,
    tone: "from-blue-600 to-cyan-500",
  },
  {
    id: "pulse-fox",
    label: "Pulse Fox",
    Icon: Flame,
    tone: "from-amber-500 to-orange-600",
  },
  {
    id: "volt-cat",
    label: "Volt Cat",
    Icon: Zap,
    tone: "from-indigo-600 to-blue-500",
  },
  {
    id: "scout-owl",
    label: "Scout Owl",
    Icon: Bird,
    tone: "from-cyan-600 to-teal-500",
  },
];

function createUserStorageKey(email) {
  return `storefront_user_activity_${email.trim().toLowerCase()}`;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function generateSaltHex() {
  const saltBytes = new Uint8Array(SALT_BYTE_LENGTH);
  window.crypto.getRandomValues(saltBytes);
  return bytesToHex(saltBytes);
}

async function derivePasswordHashHex(passwordText, saltHex) {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(passwordText),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function validateAvatar(avatarValue) {
  if (!avatarValue || !AVATAR_OPTIONS.some((item) => item.id === avatarValue)) {
    return "Please select an avatar before creating your account.";
  }
  return "";
}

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
  const lastParts = parts.slice(1);
  const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/;

  if (firstName.length < 2 || !namePattern.test(firstName)) {
    return "First name must be at least 2 characters.";
  }
  if (lastParts.some((seg) => seg.length < 2 || !namePattern.test(seg))) {
    return "Last name must be at least 2 characters.";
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
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  const [, domain] = trimmed.split("@");
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) {
    return "Please enter a valid email domain.";
  }
  return "";
}

function validatePassword(rawValue) {
  if (!rawValue) {
    return "Please enter a password.";
  }
  if (rawValue.length < 8) {
    return "Password must be at least 8 characters.";
  }
  return "";
}

function validateConfirmPassword(passwordValue, confirmValue) {
  if (!confirmValue) {
    return "Please confirm your password.";
  }
  if (passwordValue !== confirmValue) {
    return "Passwords do not match.";
  }
  return "";
}

function loadExistingUserActivity(email) {
  const key = createUserStorageKey(email);
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function SignupPage() {
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [touched, setTouched] = useState({
    avatar: false,
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const [errors, setErrors] = useState({
    avatar: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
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

  const runFieldValidation = (field, val, nextPassword = password) => {
    let msg = "";
    if (field === "avatar") msg = validateAvatar(val);
    if (field === "fullName") msg = validateFullName(val);
    if (field === "email") msg = validateEmail(val);
    if (field === "password") msg = validatePassword(val);
    if (field === "confirmPassword") {
      msg = validateConfirmPassword(nextPassword, val);
    }
    setErrors((prev) => ({ ...prev, [field]: msg }));
    return msg;
  };

  const handleAvatarSelect = (avatarId) => {
    setSelectedAvatar(avatarId);
    setTouched((prev) => ({ ...prev, avatar: true }));
    runFieldValidation("avatar", avatarId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      avatar: true,
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    const nextErrors = {
      avatar: validateAvatar(selectedAvatar),
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };

    setErrors(nextErrors);

    const firstError = [
      nextErrors.avatar && {
        title: "Avatar Required",
        message: nextErrors.avatar,
      },
      nextErrors.fullName && {
        title: "Invalid Full Name",
        message: nextErrors.fullName,
      },
      nextErrors.email && {
        title: "Invalid Email Address",
        message: nextErrors.email,
      },
      nextErrors.password && {
        title: "Invalid Password",
        message: nextErrors.password,
      },
      nextErrors.confirmPassword && {
        title: "Password Mismatch",
        message: nextErrors.confirmPassword,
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

    setIsSubmitting(true);
    try {
      const cleanName = fullName.trim().replace(/\s+/g, " ");
      const cleanEmail = email.trim().toLowerCase();
      const userKey = createUserStorageKey(cleanEmail);
      const existing = loadExistingUserActivity(cleanEmail);

      const passwordSalt = generateSaltHex();
      const passwordHash = await derivePasswordHashHex(password, passwordSalt);

      const userActivityRecord = {
        userKey,
        profile: {
          name: cleanName,
          email: cleanEmail,
          avatar: selectedAvatar,
          passwordHash,
          passwordSalt,
          hashAlgorithm: "PBKDF2-SHA256",
          hashIterations: PBKDF2_ITERATIONS,
          createdAt: existing?.profile?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        orders: existing?.orders || [],
        wishlist: existing?.wishlist || [],
        cart: existing?.cart || [],
        recentViews: existing?.recentViews || [],
      };

      try {
        localStorage.setItem(userKey, JSON.stringify(userActivityRecord));

        const existingRegistryRaw = localStorage.getItem(REGISTERED_USERS_KEY);
        const registry = existingRegistryRaw
          ? JSON.parse(existingRegistryRaw)
          : [];
        const registryList = Array.isArray(registry) ? registry : [];
        const entrySummary = {
          name: cleanName,
          email: cleanEmail,
          avatar: selectedAvatar,
          passwordHash,
          passwordSalt,
          hashAlgorithm: "PBKDF2-SHA256",
          hashIterations: PBKDF2_ITERATIONS,
        };
        const idx = registryList.findIndex(
          (item) =>
            typeof item?.email === "string" &&
            item.email.toLowerCase() === cleanEmail
        );
        if (idx >= 0) {
          registryList[idx] = { ...registryList[idx], ...entrySummary };
        } else {
          registryList.push(entrySummary);
        }
        localStorage.setItem(
          REGISTERED_USERS_KEY,
          JSON.stringify(registryList)
        );

        localStorage.setItem(
          "storefront_active_user",
          JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            avatar: selectedAvatar,
            activityKey: userKey,
          })
        );
        window.dispatchEvent(
          new CustomEvent("storefront-user-changed", {
            detail: userActivityRecord,
          })
        );
      } catch {
        // Ignore storage quota errors in restricted environments
      }

      const chosenAvatarLabel =
        AVATAR_OPTIONS.find((a) => a.id === selectedAvatar)?.label || "";

      setPopup({
        type: "success",
        details: {
          name: cleanName,
          email: cleanEmail,
          avatarLabel: chosenAvatarLabel,
          ordersCount: userActivityRecord.orders.length,
          wishlistCount: userActivityRecord.wishlist.length,
          isReturningUser: Boolean(existing),
        },
      });

      setSelectedAvatar("");
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setTouched({
        avatar: false,
        fullName: false,
        email: false,
        password: false,
        confirmPassword: false,
      });
      setErrors({
        avatar: "",
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch {
      setPopup({
        type: "error",
        title: "Security Error",
        message: "Unable to hash password in this browser environment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const showAvatarError = touched.avatar && Boolean(errors.avatar);
  const showNameError = touched.fullName && Boolean(errors.fullName);
  const showEmailError = touched.email && Boolean(errors.email);
  const showPasswordError = touched.password && Boolean(errors.password);
  const showConfirmError =
    touched.confirmPassword && Boolean(errors.confirmPassword);

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950">
      <style>{`
        @keyframes signupHeroMotion {
          0% {
            transform: scale(1.06) translate3d(-1.5%, -1%, 0);
          }
          50% {
            transform: scale(1.12) translate3d(1%, 1%, 0);
          }
          100% {
            transform: scale(1.08) translate3d(1.8%, -1.2%, 0);
          }
        }
        .signup-hero-motion {
          animation: signupHeroMotion 18s ease-in-out infinite alternate;
          will-change: transform;
        }
      `}</style>

      {/* Top Hero Banner with Animated Background Image Above */}
      <header className="relative w-full overflow-hidden bg-slate-950 pt-24 sm:pt-28 pb-12 sm:pb-14">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url('${SIGNUP_BG_URL}')` }}
          className="signup-hero-motion pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-blue-950/65 to-slate-950/80"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-blue-400 bg-slate-900/75 hover:bg-slate-900/95 text-blue-300 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-200 cursor-default">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Account Setup</span>
          </span>

          <h1 className="w-fit text-3xl sm:text-5xl font-extrabold tracking-tight text-white hover:-translate-y-1 drop-shadow-md hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.45)] transition-all duration-200 cursor-default">
            Sign{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Up
            </span>
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm text-slate-200/90 leading-relaxed">
            Create your account to keep your personal orders, wishlist, and
            cart activity separate.
          </p>
        </div>
      </header>

      {/* Sign Up Form Card Positioned Cleanly Below Banner */}
      <main className="perspective-1400 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <section className="animate-fade-up card-3d group/card relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-9 shadow-md hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 space-y-6 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-blue-500/8 dark:bg-blue-500/15 group-hover/card:bg-blue-500/15 transition-colors duration-500 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-60 h-60 rounded-full bg-cyan-500/8 dark:bg-cyan-400/12 group-hover/card:bg-cyan-500/15 transition-colors duration-500 blur-3xl"
          />

          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative z-10 space-y-4"
          >
            {/* Required Avatar Selector */}
            <div className="space-y-2">
              <span className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                Choose Avatar <span className="text-rose-500">*</span>
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AVATAR_OPTIONS.map((item) => {
                  const IconComponent = item.Icon;
                  const isSelected = selectedAvatar === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-invalid={showAvatarError}
                      onClick={() => handleAvatarSelect(item.id)}
                      className={`group/av relative flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-2xl border text-xs font-bold shadow-2xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "border-blue-600 dark:border-blue-400 bg-blue-50/90 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-200 ring-2 ring-blue-500/25 shadow-md shadow-blue-600/20"
                          : showAvatarError
                          ? "border-rose-500/80 bg-rose-50/40 dark:bg-rose-950/20 text-slate-700 dark:text-slate-200 hover:border-rose-500"
                          : "border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-400 hover:bg-white dark:hover:bg-slate-800 hover:shadow-blue-600/15"
                      }`}
                    >
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center absolute top-2 right-2 shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                      <span
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${item.tone} text-white flex items-center justify-center shadow-sm group-hover/av:scale-105 transition-transform duration-200`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {showAvatarError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.avatar}</span>
                </p>
              )}
            </div>

            {/* Full Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-fullname"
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
                    id="signup-fullname"
                    type="text"
                    value={fullName}
                    aria-invalid={showNameError}
                    aria-describedby={
                      showNameError ? "signup-fullname-error" : undefined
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
                    id="signup-fullname-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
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
                    id="signup-email"
                    type="email"
                    value={email}
                    aria-invalid={showEmailError}
                    aria-describedby={
                      showEmailError ? "signup-email-error" : undefined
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
                    id="signup-email-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-password"
                  className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
                >
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative group/field">
                  <Lock
                    className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      showPasswordError
                        ? "text-rose-500"
                        : "text-slate-400 group-hover/field:text-blue-500"
                    }`}
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    aria-invalid={showPasswordError}
                    aria-describedby={
                      showPasswordError ? "signup-password-error" : undefined
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setPassword(val);
                      if (touched.password) runFieldValidation("password", val);
                      if (touched.confirmPassword) {
                        runFieldValidation(
                          "confirmPassword",
                          confirmPassword,
                          val
                        );
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, password: true }));
                      runFieldValidation("password", password);
                    }}
                    placeholder="At least 8 characters"
                    className={`w-full pl-10 pr-11 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      showPasswordError
                        ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                        : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {showPasswordError && (
                  <p
                    id="signup-password-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
                >
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative group/field">
                  <Lock
                    className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      showConfirmError
                        ? "text-rose-500"
                        : "text-slate-400 group-hover/field:text-blue-500"
                    }`}
                  />
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    aria-invalid={showConfirmError}
                    aria-describedby={
                      showConfirmError ? "signup-confirm-error" : undefined
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setConfirmPassword(val);
                      if (touched.confirmPassword) {
                        runFieldValidation("confirmPassword", val, password);
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, confirmPassword: true }));
                      runFieldValidation(
                        "confirmPassword",
                        confirmPassword,
                        password
                      );
                    }}
                    placeholder="Re-enter your password"
                    className={`w-full pl-10 pr-11 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      showConfirmError
                        ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                        : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {showConfirmError && (
                  <p
                    id="signup-confirm-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.confirmPassword}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Submit & Login Link */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-3d group/btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                <UserPlus className="w-4 h-4 transition-transform duration-200 group-hover/btn:scale-105" />
                <span>
                  {isSubmitting ? "Securing Account..." : "Create Account"}
                </span>
              </button>

              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Login
                </Link>
              </p>
            </div>
          </form>
        </section>
      </main>

      {/* Single Centered Popup Notification */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signup-popup-title"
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
                    id="signup-popup-title"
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
                      id="signup-popup-title"
                      className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                    >
                      {popup.details.isReturningUser
                        ? "Account Loaded"
                        : "Account Created"}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Only this user's activity is linked to this session.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Name:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {popup.details.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Avatar:
                    </span>
                    <span className="font-bold text-blue-600 dark:text-cyan-300">
                      {popup.details.avatarLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Personal Orders:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {popup.details.ordersCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Saved Wishlist:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {popup.details.wishlistCount}
                    </span>
                  </div>
                </div>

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