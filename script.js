/* =========================================================
   AuroraAuth — Client-Side Validation & Demo Auth Logic
   IMPORTANT: Uses browser localStorage for demonstration only.
   Do NOT use localStorage authentication in production apps.
   ========================================================= */

// Storage keys used in localStorage
const STORAGE_KEYS = {
  USERS: "aurora_demo_users",
  REMEMBERED_EMAIL: "aurora_demo_remembered_email",
  ACTIVE_USER: "aurora_demo_active_user",
};

// DOM Elements — Views & Alert
const loginView = document.getElementById("loginView");
const signupView = document.getElementById("signupView");
const dashboardView = document.getElementById("dashboardView");
const formAlert = document.getElementById("formAlert");
const alertIcon = formAlert.querySelector(".alert-icon");
const alertText = formAlert.querySelector(".alert-text");

// DOM Elements — Forms & Navigation Buttons
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const goToSignupBtn = document.getElementById("goToSignup");
const goToLoginBtn = document.getElementById("goToLogin");
const forgotPasswordLink = document.getElementById("forgotPasswordLink");
const logoutBtn = document.getElementById("logoutBtn");

// DOM Elements — Login Inputs
const loginEmailInput = document.getElementById("loginEmail");
const loginPasswordInput = document.getElementById("loginPassword");
const rememberMeCheckbox = document.getElementById("rememberMe");

// DOM Elements — Signup Inputs
const signupNameInput = document.getElementById("signupName");
const signupEmailInput = document.getElementById("signupEmail");
const signupPasswordInput = document.getElementById("signupPassword");
const signupConfirmPasswordInput = document.getElementById("signupConfirmPassword");

// DOM Elements — Dashboard Demo View
const userAvatar = document.getElementById("userAvatar");
const welcomeUserName = document.getElementById("welcomeUserName");
const welcomeUserEmail = document.getElementById("welcomeUserEmail");

/* ---------------------------------------------------------
   Helper Functions: LocalStorage Data Access
   --------------------------------------------------------- */

/**
 * Retrieves the array of registered users from localStorage.
 * @returns {Array<{name: string, email: string, password: string}>}
 */
function getStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Failed to parse users from localStorage:", error);
    return [];
  }
}

/**
 * Saves the updated users array back to localStorage.
 * @param {Array} users
 */
function saveStoredUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

/* ---------------------------------------------------------
   Helper Functions: UI Alerts & Validation Feedback
   --------------------------------------------------------- */

/**
 * Displays a styled banner message above the active form.
 * @param {"success"|"error"|"info"} type
 * @param {string} message
 */
function showAlert(type, message) {
  const icons = {
    success: "✓",
    error: "!",
    info: "i",
  };

  formAlert.className = `alert-banner is-${type}`;
  alertIcon.textContent = icons[type] || "i";
  alertText.textContent = message;
  formAlert.hidden = false;
}

/**
 * Hides the global alert banner.
 */
function clearAlert() {
  formAlert.hidden = true;
  alertText.textContent = "";
}

/**
 * Shows an inline error message below a specific input field.
 * @param {HTMLInputElement} inputElement
 * @param {string} errorId
 * @param {string} message
 */
function setFieldError(inputElement, errorId, message) {
  const group = inputElement.closest(".input-group");
  const errorEl = document.getElementById(errorId);

  if (group) group.classList.add("has-error");
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clears the inline error state for a specific input field.
 * @param {HTMLInputElement} inputElement
 * @param {string} errorId
 */
function clearFieldError(inputElement, errorId) {
  const group = inputElement.closest(".input-group");
  const errorEl = document.getElementById(errorId);

  if (group) group.classList.remove("has-error");
  if (errorEl) errorEl.textContent = "";
}

/**
 * Clears all inline validation errors inside a form.
 * @param {HTMLFormElement} formElement
 */
function clearFormErrors(formElement) {
  formElement.querySelectorAll(".input-group").forEach((group) => {
    group.classList.remove("has-error");
  });
  formElement.querySelectorAll(".error-message").forEach((msg) => {
    msg.textContent = "";
  });
}

/**
 * Validates whether an email string matches a standard email format.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Resets all password inputs inside a form back to masked state.
 * @param {HTMLFormElement} formElement
 */
function resetPasswordVisibility(formElement) {
  formElement.querySelectorAll(".toggle-password").forEach((toggleBtn) => {
    const targetInputId = toggleBtn.getAttribute("data-target");
    const targetInput = document.getElementById(targetInputId);
    const eyeOpen = toggleBtn.querySelector(".eye-open");
    const eyeClosed = toggleBtn.querySelector(".eye-closed");

    if (targetInput) targetInput.type = "password";
    if (eyeOpen) eyeOpen.hidden = false;
    if (eyeClosed) eyeClosed.hidden = true;
    toggleBtn.setAttribute("aria-label", "Show password");
    toggleBtn.setAttribute("aria-pressed", "false");
  });
}

/* ---------------------------------------------------------
   View Switching (Without Page Reload)
   --------------------------------------------------------- */

/**
 * Switches between Login, Signup, and Logged-In views smoothly.
 * @param {"login"|"signup"|"dashboard"} targetView
 * @param {boolean} keepAlert - Keep existing alert banner visible if true
 */
function switchView(targetView, keepAlert = false) {
  if (!keepAlert) {
    clearAlert();
  }

  loginView.hidden = targetView !== "login";
  signupView.hidden = targetView !== "signup";
  dashboardView.hidden = targetView !== "dashboard";

  // Reset inline error states and password visibility when switching forms
  clearFormErrors(loginForm);
  clearFormErrors(signupForm);
  resetPasswordVisibility(loginForm);
  resetPasswordVisibility(signupForm);
}

goToSignupBtn.addEventListener("click", () => {
  switchView("signup");
  signupNameInput.focus();
});

goToLoginBtn.addEventListener("click", () => {
  switchView("login");
  loginEmailInput.focus();
});

/* ---------------------------------------------------------
   Show / Hide Password Toggle
   --------------------------------------------------------- */

document.querySelectorAll(".toggle-password").forEach((toggleBtn) => {
  toggleBtn.addEventListener("click", () => {
    const targetInputId = toggleBtn.getAttribute("data-target");
    const targetInput = document.getElementById(targetInputId);
    const eyeOpen = toggleBtn.querySelector(".eye-open");
    const eyeClosed = toggleBtn.querySelector(".eye-closed");

    if (!targetInput) return;

    const isCurrentlyPassword = targetInput.type === "password";
    targetInput.type = isCurrentlyPassword ? "text" : "password";

    // Update icon visibility and accessibility attributes
    eyeOpen.hidden = isCurrentlyPassword;
    eyeClosed.hidden = !isCurrentlyPassword;
    toggleBtn.setAttribute(
      "aria-label",
      isCurrentlyPassword ? "Hide password" : "Show password"
    );
    toggleBtn.setAttribute("aria-pressed", String(isCurrentlyPassword));
  });
});

/* ---------------------------------------------------------
   Forgot Password Link (Demo Behavior)
   --------------------------------------------------------- */

forgotPasswordLink.addEventListener("click", (event) => {
  event.preventDefault();
  showAlert(
    "info",
    "Password reset emails are disabled in this local demo. You can create a new account or log in with a registered email."
  );
});

/* ---------------------------------------------------------
   Signup Form Validation & Registration
   --------------------------------------------------------- */

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert();
  clearFormErrors(signupForm);

  const fullName = signupNameInput.value.trim();
  const email = signupEmailInput.value.trim().toLowerCase();
  const password = signupPasswordInput.value;
  const confirmPassword = signupConfirmPasswordInput.value;

  let isValid = true;

  // Validate Full Name
  if (fullName.length < 2) {
    setFieldError(
      signupNameInput,
      "signupNameError",
      "Please enter your full name (at least 2 characters)."
    );
    isValid = false;
  }

  // Validate Email Address
  if (!email) {
    setFieldError(signupEmailInput, "signupEmailError", "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(
      signupEmailInput,
      "signupEmailError",
      "Please enter a valid email address."
    );
    isValid = false;
  }

  // Validate Password
  if (!password) {
    setFieldError(signupPasswordInput, "signupPasswordError", "Password is required.");
    isValid = false;
  } else if (password.length < 6) {
    setFieldError(
      signupPasswordInput,
      "signupPasswordError",
      "Password must be at least 6 characters long."
    );
    isValid = false;
  }

  // Validate Confirm Password & Match Check
  if (!confirmPassword) {
    setFieldError(
      signupConfirmPasswordInput,
      "signupConfirmPasswordError",
      "Please confirm your password."
    );
    isValid = false;
  } else if (password !== confirmPassword) {
    setFieldError(
      signupConfirmPasswordInput,
      "signupConfirmPasswordError",
      "Passwords do not match."
    );
    isValid = false;
  }

  if (!isValid) {
    showAlert("error", "Please fix the highlighted errors before creating your account.");
    return;
  }

  // Check if an account with this email already exists
  const users = getStoredUsers();
  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    setFieldError(
      signupEmailInput,
      "signupEmailError",
      "An account with this email already exists."
    );
    showAlert("error", "This email is already registered. Try logging in instead.");
    return;
  }

  // Save the new user to localStorage (demo only)
  users.push({
    name: fullName,
    email,
    password,
  });
  saveStoredUsers(users);

  // Clear signup form, pre-fill login email, and switch to Login view
  signupForm.reset();
  loginEmailInput.value = email;
  loginPasswordInput.value = "";
  switchView("login", true);
  showAlert("success", "Account created successfully! You can now log in.");
});

/* ---------------------------------------------------------
   Login Form Validation & Authentication
   --------------------------------------------------------- */

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert();
  clearFormErrors(loginForm);

  const email = loginEmailInput.value.trim().toLowerCase();
  const password = loginPasswordInput.value;

  let isValid = true;

  // Validate Email Address
  if (!email) {
    setFieldError(loginEmailInput, "loginEmailError", "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(
      loginEmailInput,
      "loginEmailError",
      "Please enter a valid email address."
    );
    isValid = false;
  }

  // Validate Password
  if (!password) {
    setFieldError(loginPasswordInput, "loginPasswordError", "Password is required.");
    isValid = false;
  }

  if (!isValid) {
    showAlert("error", "Please enter valid login details.");
    return;
  }

  // Verify credentials against stored localStorage users
  const users = getStoredUsers();
  const matchedUser = users.find(
    (user) => user.email === email && user.password === password
  );

  if (!matchedUser) {
    showAlert("error", "Invalid email or password. Please check your credentials or sign up.");
    return;
  }

  // Handle "Remember Me" preference
  if (rememberMeCheckbox.checked) {
    localStorage.setItem(STORAGE_KEYS.REMEMBERED_EMAIL, email);
  } else {
    localStorage.removeItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  }

  // Store active demo session and show success state
  localStorage.setItem(
    STORAGE_KEYS.ACTIVE_USER,
    JSON.stringify({ name: matchedUser.name, email: matchedUser.email })
  );

  showDashboard(matchedUser);
  showAlert("success", `Login successful! Welcome back, ${matchedUser.name}.`);
});

/* ---------------------------------------------------------
   Live Error Clearing on Input
   --------------------------------------------------------- */

const fieldErrorMap = [
  [loginEmailInput, "loginEmailError"],
  [loginPasswordInput, "loginPasswordError"],
  [signupNameInput, "signupNameError"],
  [signupEmailInput, "signupEmailError"],
  [signupPasswordInput, "signupPasswordError"],
  [signupConfirmPasswordInput, "signupConfirmPasswordError"],
];

fieldErrorMap.forEach(([inputEl, errorId]) => {
  inputEl.addEventListener("input", () => {
    clearFieldError(inputEl, errorId);
  });
});

/* ---------------------------------------------------------
   Logged-In Demo View & Logout
   --------------------------------------------------------- */

/**
 * Displays the authenticated demo view for the signed-in user.
 * @param {{name: string, email: string}} user
 */
function showDashboard(user) {
  userAvatar.textContent = user.name.charAt(0).toUpperCase();
  welcomeUserName.textContent = `Welcome, ${user.name}!`;
  welcomeUserEmail.textContent = user.email;
  switchView("dashboard", true);
}

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
  const rememberedEmail = localStorage.getItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  loginEmailInput.value = rememberedEmail || "";
  rememberMeCheckbox.checked = Boolean(rememberedEmail);
  loginPasswordInput.value = "";
  switchView("login");
  showAlert("info", "You have been logged out.");
});

/* ---------------------------------------------------------
   Initialize Page State on Load
   --------------------------------------------------------- */

function initApp() {
  // Restore remembered email if previously checked
  const rememberedEmail = localStorage.getItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  if (rememberedEmail) {
    loginEmailInput.value = rememberedEmail;
    rememberMeCheckbox.checked = true;
  }

  // Restore active demo session if present
  try {
    const activeRaw = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER);
    if (activeRaw) {
      const activeUser = JSON.parse(activeRaw);
      if (activeUser && activeUser.name && activeUser.email) {
        showDashboard(activeUser);
        return;
      }
    }
  } catch (error) {
    console.error("Failed to restore active session:", error);
  }

  switchView("login");
}

initApp();
