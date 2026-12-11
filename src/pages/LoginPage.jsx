import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LogIn,
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  X,
} from "lucide-react";
import { signInDemoAs } from "../redux/userSlice";

const LOGIN_BG_URL = "/images/Image-8.png";
const REMEMBERED_EMAIL_KEY = "storefront_remembered_email";
const REGISTERED_USERS_KEY = "storefront_registered_users";
const ACTIVE_USER_KEY = "storefront_active_user";
const PBKDF2_ITERATIONS = 310000;
const SALT_BYTE_LENGTH = 16;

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

async function derivePasswordHashHex(
  passwordText,
  saltHex,
  iterations = PBKDF2_ITERATIONS
) {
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
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function timingSafeEqualHex(aHex, bHex) {
  if (typeof aHex !== "string" || typeof bHex !== "string") return false;
  const a = aHex.toLowerCase();
  const b = bHex.toLowerCase();
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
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
    return "Please enter your password.";
  }
  if (rawValue.length < 8) {
    return "Password must be at least 8 characters.";
  }
  return "";
}

function readJsonStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function findExistingUserAccount(email) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return null;

  const userActivity = readJsonStorage(createUserStorageKey(normalizedEmail));
  if (userActivity?.profile?.email) {
    return {
      source: "activity",
      record: userActivity,
      profile: userActivity.profile,
    };
  }

  const registry = readJsonStorage(REGISTERED_USERS_KEY, []);
  if (Array.isArray(registry)) {
    const matched = registry.find(
      (u) =>
        typeof u?.email === "string" && u.email.toLowerCase() === normalizedEmail
    );
    if (matched) {
      return {
        source: "registry",
        record: null,
        profile: matched,
      };
    }
  }

  const activeUser = readJsonStorage(ACTIVE_USER_KEY);
  if (activeUser?.email?.toLowerCase() === normalizedEmail) {
    return {
      source: "active",
      record: null,
      profile: activeUser,
    };
  }

  return null;
}

function getRememberedEmailState() {
  try {
    const saved = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (saved && saved.trim()) {
      return { email: saved.trim().toLowerCase(), remember: true };
    }
  } catch {
    // Ignore storage errors
  }
  return { email: "", remember: false };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const initialRememberState = getRememberedEmailState();

  const [email, setEmail] = useState(initialRememberState.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(initialRememberState.remember);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const [popup, setPopup] = useState(() => {
    if (location.state?.reviewAuthNotice) {
      return {
        type: "info",
        title: "Login Required",
        message: location.state.reviewAuthNotice,
      };
    }
    return null;
  });

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotTouched, setForgotTouched] = useState({
    email: false,
    newPassword: false,
    confirmNewPassword: false,
  });
  const [forgotErrors, setForgotErrors] = useState({
    email: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  useEffect(() => {
    if (location.state?.reviewAuthNotice) {
      setPopup({
        type: "info",
        title: "Login Required",
        message: location.state.reviewAuthNotice,
      });
    }
  }, [location.state?.reviewAuthNotice]);

  useEffect(() => {
    const syncRememberedEmail = () => {
      const next = getRememberedEmailState();
      setEmail(next.email);
      setRememberMe(next.remember);
    };

    window.addEventListener("storefront-user-logout", syncRememberedEmail);
    window.addEventListener("storefront-remember-changed", syncRememberedEmail);
    window.addEventListener("storage", syncRememberedEmail);
    return () => {
      window.removeEventListener("storefront-user-logout", syncRememberedEmail);
      window.removeEventListener(
        "storefront-remember-changed",
        syncRememberedEmail
      );
      window.removeEventListener("storage", syncRememberedEmail);
    };
  }, []);

  useEffect(() => {
    if (!popup && !forgotOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (popup) setPopup(null);
        else if (forgotOpen) setForgotOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [popup, forgotOpen]);

  const runFieldValidation = (field, val) => {
    const msg = field === "email" ? validateEmail(val) : validatePassword(val);
    setErrors((prev) => ({ ...prev, [field]: msg }));
    return msg;
  };

  const navigateAfterCustomerSignIn = () => {
    dispatch(signInDemoAs("customer"));
    const targetPath = location.state?.postLoginPath || "/customer";
    const openCheckout = Boolean(location.state?.openCheckout);
    const pendingReview = location.state?.pendingReview;
    const nextState = {
      ...(openCheckout ? { openCheckout: true } : {}),
      ...(pendingReview ? { pendingReview } : {}),
    };
    navigate(targetPath, {
      replace: true,
      state: Object.keys(nextState).length > 0 ? nextState : undefined,
    });
  };

  const handleDemoPortalLogin = (portal) => {
    if (portal === "admin") {
      dispatch(signInDemoAs("admin"));
      navigate("/admin");
      return;
    }

    navigateAfterCustomerSignIn();
  };

  const openForgotPasswordModal = () => {
    setForgotEmail(email.trim());
    setNewPassword("");
    setConfirmNewPassword("");
    setShowNewPassword(false);
    setForgotTouched({
      email: false,
      newPassword: false,
      confirmNewPassword: false,
    });
    setForgotErrors({
      email: "",
      newPassword: "",
      confirmNewPassword: "",
    });
    setForgotOpen(true);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();

    setForgotTouched({
      email: true,
      newPassword: true,
      confirmNewPassword: true,
    });

    const emailErr = validateEmail(forgotEmail);
    const passErr = validatePassword(newPassword);
    let confirmErr = "";
    if (!confirmNewPassword) {
      confirmErr = "Please confirm your new password.";
    } else if (newPassword !== confirmNewPassword) {
      confirmErr = "New passwords do not match.";
    }

    const nextForgotErrors = {
      email: emailErr,
      newPassword: passErr,
      confirmNewPassword: confirmErr,
    };
    setForgotErrors(nextForgotErrors);

    if (emailErr) {
      setPopup({
        type: "error",
        title: "Invalid Email Address",
        message: emailErr,
      });
      return;
    }

    const existing = findExistingUserAccount(forgotEmail);
    if (!existing) {
      const notFoundMsg =
        "No account found with this email address. Please sign up first or check your email.";
      setForgotErrors((prev) => ({ ...prev, email: notFoundMsg }));
      setPopup({
        type: "error",
        title: "Account Not Found",
        message: notFoundMsg,
      });
      return;
    }

    if (passErr || confirmErr) {
      setPopup({
        type: "error",
        title: passErr ? "Invalid New Password" : "Password Mismatch",
        message: passErr || confirmErr,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = forgotEmail.trim().toLowerCase();
      const userKey = createUserStorageKey(cleanEmail);
      const existingActivity = readJsonStorage(userKey);

      const passwordSalt = generateSaltHex();
      const passwordHash = await derivePasswordHashHex(
        newPassword,
        passwordSalt,
        PBKDF2_ITERATIONS
      );

      const cleanProfile = { ...(existing.profile || {}) };
      delete cleanProfile.password;

      const updatedActivity = {
        userKey,
        profile: {
          ...cleanProfile,
          name: cleanProfile.name || cleanEmail.split("@")[0],
          email: cleanEmail,
          passwordHash,
          passwordSalt,
          hashAlgorithm: "PBKDF2-SHA256",
          hashIterations: PBKDF2_ITERATIONS,
          updatedAt: new Date().toISOString(),
        },
        orders: existingActivity?.orders || existing.record?.orders || [],
        wishlist: existingActivity?.wishlist || existing.record?.wishlist || [],
        cart: existingActivity?.cart || existing.record?.cart || [],
        recentViews:
          existingActivity?.recentViews || existing.record?.recentViews || [],
      };

      writeJsonStorage(userKey, updatedActivity);

      const registry = readJsonStorage(REGISTERED_USERS_KEY, []);
      if (Array.isArray(registry)) {
        const idx = registry.findIndex(
          (u) =>
            typeof u?.email === "string" &&
            u.email.toLowerCase() === cleanEmail
        );
        if (idx >= 0) {
          const updatedEntry = { ...registry[idx] };
          delete updatedEntry.password;
          registry[idx] = {
            ...updatedEntry,
            passwordHash,
            passwordSalt,
            hashAlgorithm: "PBKDF2-SHA256",
            hashIterations: PBKDF2_ITERATIONS,
          };
          writeJsonStorage(REGISTERED_USERS_KEY, registry);
        }
      }

      setForgotOpen(false);
      setEmail(cleanEmail);
      setPassword("");
      setPopup({
        type: "success",
        title: "Password Updated",
        message: `Password updated for ${cleanEmail}. You can now log in with your new password.`,
        details: {
          email: cleanEmail,
          action: "Password Reset",
        },
      });
    } catch {
      setPopup({
        type: "error",
        title: "Security Error",
        message: "Unable to hash new password in this browser environment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      email: true,
      password: true,
    });

    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setErrors({
      email: emailErr,
      password: passwordErr,
    });

    if (emailErr || passwordErr) {
      setPopup({
        type: "error",
        title: emailErr ? "Invalid Email Address" : "Invalid Password",
        message: emailErr || passwordErr,
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = findExistingUserAccount(cleanEmail);

    if (!existing) {
      const noAccountMsg =
        "No account exists with this email. Please create an account on the Sign Up page.";
      setErrors((prev) => ({ ...prev, email: noAccountMsg }));
      setPopup({
        type: "error",
        title: "Account Does Not Exist",
        message: noAccountMsg,
      });
      return;
    }

    const storedHash =
      existing.profile?.passwordHash || existing.record?.profile?.passwordHash;
    const storedSalt =
      existing.profile?.passwordSalt || existing.record?.profile?.passwordSalt;
    const storedIterations =
      existing.profile?.hashIterations ||
      existing.record?.profile?.hashIterations ||
      PBKDF2_ITERATIONS;

    if (!storedHash || !storedSalt) {
      const legacyPass =
        existing.profile?.password || existing.record?.profile?.password;
      if (legacyPass && legacyPass !== password) {
        const wrongPassMsg = "Incorrect password for this account.";
        setErrors((prev) => ({ ...prev, password: wrongPassMsg }));
        setPopup({
          type: "error",
          title: "Incorrect Password",
          message: wrongPassMsg,
        });
        return;
      }
    } else {
      setIsSubmitting(true);
      try {
        const derivedHash = await derivePasswordHashHex(
          password,
          storedSalt,
          storedIterations
        );
        if (!timingSafeEqualHex(derivedHash, storedHash)) {
          const wrongPassMsg = "Incorrect password for this account.";
          setErrors((prev) => ({ ...prev, password: wrongPassMsg }));
          setPopup({
            type: "error",
            title: "Incorrect Password",
            message: wrongPassMsg,
          });
          return;
        }
      } catch {
        setPopup({
          type: "error",
          title: "Verification Error",
          message: "Unable to verify password in this browser.",
        });
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    const userKey = createUserStorageKey(cleanEmail);
    const existingActivity = readJsonStorage(userKey);
    const profileName =
      existing.profile?.name ||
      existingActivity?.profile?.name ||
      cleanEmail.split("@")[0];
    const profileAvatar =
      existing.profile?.avatar || existingActivity?.profile?.avatar || "tech-bot";

    const cleanProfile = {
      ...(existing.profile || {}),
      ...(existingActivity?.profile || {}),
    };
    delete cleanProfile.password;

    const sessionRecord = {
      userKey,
      profile: {
        ...cleanProfile,
        name: profileName,
        email: cleanEmail,
        avatar: profileAvatar,
        passwordHash: storedHash,
        passwordSalt: storedSalt,
        hashAlgorithm: "PBKDF2-SHA256",
        hashIterations: storedIterations,
        lastLoginAt: new Date().toISOString(),
      },
      orders: existingActivity?.orders || existing.record?.orders || [],
      wishlist: existingActivity?.wishlist || existing.record?.wishlist || [],
      cart: existingActivity?.cart || existing.record?.cart || [],
      recentViews:
        existingActivity?.recentViews || existing.record?.recentViews || [],
    };

    writeJsonStorage(userKey, sessionRecord);
    writeJsonStorage(ACTIVE_USER_KEY, {
      name: profileName,
      email: cleanEmail,
      avatar: profileAvatar,
      activityKey: userKey,
      rememberMe,
    });

    dispatch(signInDemoAs("customer"));

    try {
      window.dispatchEvent(
        new CustomEvent("storefront-user-changed", {
          detail: { ...sessionRecord, rememberMe },
        })
      );
    } catch {
      // Ignore event dispatch errors
    }

    setPopup({
      type: "success",
      title: "Login Successful",
      message: "Your personal storefront session is now active.",
      details: {
        name: profileName,
        email: cleanEmail,
        rememberMe: rememberMe ? "Enabled (Email saved)" : "Disabled",
        ordersCount: sessionRecord.orders.length,
        wishlistCount: sessionRecord.wishlist.length,
      },
    });
  };

  const showEmailError = touched.email && Boolean(errors.email);
  const showPasswordError = touched.password && Boolean(errors.password);

  const showForgotEmailError =
    forgotTouched.email && Boolean(forgotErrors.email);
  const showNewPassError =
    forgotTouched.newPassword && Boolean(forgotErrors.newPassword);
  const showConfirmNewPassError =
    forgotTouched.confirmNewPassword && Boolean(forgotErrors.confirmNewPassword);

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950">
      <style>{`
        @keyframes loginHeroMotion {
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
        .login-hero-motion {
          animation: loginHeroMotion 18s ease-in-out infinite alternate;
          will-change: transform;
        }
      `}</style>

      {/* Top Hero Banner with Animated Background Image Above */}
      <header className="relative w-full overflow-hidden bg-slate-950 pt-24 sm:pt-28 pb-12 sm:pb-14">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url('${LOGIN_BG_URL}')` }}
          className="login-hero-motion pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-blue-950/65 to-slate-950/80"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-blue-400 bg-slate-900/75 hover:bg-slate-900/95 text-blue-300 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-200 cursor-default">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Member Access</span>
          </span>

          <h1 className="w-fit text-3xl sm:text-5xl font-extrabold tracking-tight text-white hover:-translate-y-1 drop-shadow-md hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.45)] transition-all duration-200 cursor-default">
            Log{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              In
            </span>
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm text-slate-200/90 leading-relaxed">
            Sign in with your registered account to access your personal orders,
            wishlist, and cart activity.
          </p>
        </div>
      </header>

      {/* Login Form Card Positioned Cleanly Below Banner */}
      <main className="perspective-1400 max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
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
            {/* Email Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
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
                  id="login-email"
                  type="email"
                  value={email}
                  aria-invalid={showEmailError}
                  aria-describedby={
                    showEmailError ? "login-email-error" : undefined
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
                  placeholder="Enter your registered email address"
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    showEmailError
                      ? "border-rose-500 focus:ring-rose-500 focus:border-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                      : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500 focus:border-blue-500"
                  }`}
                />
              </div>
              {showEmailError && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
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
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  aria-invalid={showPasswordError}
                  aria-describedby={
                    showPasswordError ? "login-password-error" : undefined
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    if (touched.password) runFieldValidation("password", val);
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, password: true }));
                    runFieldValidation("password", password);
                  }}
                  placeholder="Enter your password"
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
                  id="login-password-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setRememberMe(checked);
                    if (!checked) {
                      try {
                        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
                      } catch {
                        // Ignore storage errors
                      }
                    } else if (email.trim()) {
                      try {
                        localStorage.setItem(
                          REMEMBERED_EMAIL_KEY,
                          email.trim().toLowerCase()
                        );
                      } catch {
                        // Ignore storage errors
                      }
                    }
                  }}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={openForgotPasswordModal}
                className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit & Sign Up Link */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-3d group/btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                <LogIn className="w-4 h-4 transition-transform duration-200 group-hover/btn:scale-105" />
                <span>{isSubmitting ? "Verifying..." : "Login"}</span>
              </button>

              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </div>

            {/* Direct Demo Portal Access */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleDemoPortalLogin("customer")}
                className="btn-3d px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                Demo Customer Portal
              </button>
              <button
                type="button"
                onClick={() => handleDemoPortalLogin("admin")}
                className="btn-3d px-4 py-2.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
              >
                Demo Admin Portal
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          onClick={() => setForgotOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-blue-400/50 dark:border-cyan-400/40 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close forgot password dialog"
              onClick={() => setForgotOpen(false)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-2 pt-1">
              <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/35">
                <KeyRound className="w-6 h-6" />
              </span>
              <h2
                id="forgot-password-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Forgot Password
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We'll verify your existing account email before setting a new
                password.
              </p>
            </div>

            <form
              onSubmit={handleForgotSubmit}
              noValidate
              className="space-y-3.5"
            >
              <div className="space-y-1">
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Registered Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={forgotEmail}
                  aria-invalid={showForgotEmailError}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForgotEmail(val);
                    if (forgotTouched.email) {
                      setForgotErrors((prev) => ({
                        ...prev,
                        email: validateEmail(val),
                      }));
                    }
                  }}
                  onBlur={() => {
                    setForgotTouched((prev) => ({ ...prev, email: true }));
                    setForgotErrors((prev) => ({
                      ...prev,
                      email: validateEmail(forgotEmail),
                    }));
                  }}
                  placeholder="Enter your existing email"
                  className={`w-full px-3.5 py-2.5 rounded-2xl border bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
                    showForgotEmailError
                      ? "border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                  }`}
                />
                {showForgotEmailError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{forgotErrors.email}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="forgot-new-password"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="forgot-new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    aria-invalid={showNewPassError}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewPassword(val);
                      if (forgotTouched.newPassword) {
                        setForgotErrors((prev) => ({
                          ...prev,
                          newPassword: validatePassword(val),
                        }));
                      }
                    }}
                    onBlur={() => {
                      setForgotTouched((prev) => ({
                        ...prev,
                        newPassword: true,
                      }));
                      setForgotErrors((prev) => ({
                        ...prev,
                        newPassword: validatePassword(newPassword),
                      }));
                    }}
                    placeholder="At least 8 characters"
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-2xl border bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
                      showNewPassError
                        ? "border-rose-500 focus:ring-rose-500"
                        : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {showNewPassError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{forgotErrors.newPassword}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="forgot-confirm-password"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <input
                  id="forgot-confirm-password"
                  type={showNewPassword ? "text" : "password"}
                  value={confirmNewPassword}
                  aria-invalid={showConfirmNewPassError}
                  onChange={(e) => {
                    const val = e.target.value;
                    setConfirmNewPassword(val);
                    if (forgotTouched.confirmNewPassword) {
                      let msg = "";
                      if (!val) msg = "Please confirm your new password.";
                      else if (newPassword !== val)
                        msg = "New passwords do not match.";
                      setForgotErrors((prev) => ({
                        ...prev,
                        confirmNewPassword: msg,
                      }));
                    }
                  }}
                  onBlur={() => {
                    setForgotTouched((prev) => ({
                      ...prev,
                      confirmNewPassword: true,
                    }));
                    let msg = "";
                    if (!confirmNewPassword)
                      msg = "Please confirm your new password.";
                    else if (newPassword !== confirmNewPassword)
                      msg = "New passwords do not match.";
                    setForgotErrors((prev) => ({
                      ...prev,
                      confirmNewPassword: msg,
                    }));
                  }}
                  placeholder="Re-enter new password"
                  className={`w-full px-3.5 py-2.5 rounded-2xl border bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
                    showConfirmNewPassError
                      ? "border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                  }`}
                />
                {showConfirmNewPassError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{forgotErrors.confirmNewPassword}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-3d w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {isSubmitting ? "Updating Password..." : "Reset Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Single Centered Popup Notification */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-popup-title"
          onClick={() => {
            const isLoginSuccess = popup.details?.action !== "Password Reset" && popup.type === "success";
            setPopup(null);
            if (isLoginSuccess) {
              navigateAfterCustomerSignIn();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${
              popup.type === "error"
                ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
                : popup.type === "info"
                ? "border-amber-400/60 dark:border-amber-500/50 shadow-amber-950/35"
                : "border-blue-400/50 dark:border-cyan-400/40 shadow-blue-950/40"
            }`}
          >
            <button
              type="button"
              aria-label="Close notification popup"
              onClick={() => {
                const isLoginSuccess =
                  popup.details?.action !== "Password Reset" && popup.type === "success";
                setPopup(null);
                if (isLoginSuccess) {
                  navigateAfterCustomerSignIn();
                }
              }}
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
                    id="login-popup-title"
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
            ) : popup.type === "info" ? (
              <>
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/35">
                    <AlertCircle className="w-7 h-7" />
                  </span>
                  <h2
                    id="login-popup-title"
                    className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {popup.title}
                  </h2>
                </div>

                <div className="rounded-2xl border border-amber-200/90 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-200">
                  {popup.message}
                </div>

                <button
                  type="button"
                  onClick={() => setPopup(null)}
                  className="btn-3d w-full py-3 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold cursor-pointer"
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
                      id="login-popup-title"
                      className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                    >
                      {popup.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {popup.message}
                    </p>
                  </div>
                </div>

                {popup.details && (
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
                    {popup.details.name && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Name:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {popup.details.name}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        Email:
                      </span>
                      <span className="font-bold text-blue-600 dark:text-cyan-300">
                        {popup.details.email}
                      </span>
                    </div>
                    {popup.details.rememberMe && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Remember Me:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {popup.details.rememberMe}
                        </span>
                      </div>
                    )}
                    {typeof popup.details.ordersCount === "number" && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Personal Orders:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {popup.details.ordersCount}
                        </span>
                      </div>
                    )}
                    {typeof popup.details.wishlistCount === "number" && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Saved Wishlist:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {popup.details.wishlistCount}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const isLoginSuccess =
                      popup.details?.action !== "Password Reset" && popup.type === "success";
                    setPopup(null);
                    if (isLoginSuccess) {
                      navigateAfterCustomerSignIn();
                    }
                  }}
                  className="btn-3d w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
                >
                  {popup.details?.action === "Password Reset"
                    ? "Done"
                    : "Continue"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}