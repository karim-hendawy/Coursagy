// auth.js
// This module handles the client-side authentication flow for the sign in / sign up experience.
// It uses localStorage so the session survives page refreshes without any backend dependency.

const STORAGE_KEY = "coursagyUser";
const ACCOUNT_KEY = "coursagyAccount";

const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");
const modeButtons = document.querySelectorAll(".auth-toggle-btn");
const authSubmitButton = document.querySelector(".auth-submit");
const nameGroup = document.getElementById("nameGroup");
const confirmGroup = document.getElementById("confirmGroup");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const fieldFeedbacks = document.querySelectorAll(".field-feedback");

let currentMode = "sign-in";

function clearFieldState(input) {
  if (!input) return;

  const group = input.closest(".form-group");
  if (group) {
    group.classList.remove("error", "success");
  }

  const feedback = document.querySelector(`[data-error-for="${input.name}"]`);
  if (feedback) {
    feedback.textContent = "";
  }
}

function setFieldState(input, message, isValid) {
  if (!input) return;

  const group = input.closest(".form-group");
  const feedback = document.querySelector(`[data-error-for="${input.name}"]`);

  if (group) {
    group.classList.toggle("error", !isValid);
    group.classList.toggle("success", isValid);
  }

  if (feedback) {
    feedback.textContent = isValid ? "" : message;
  }
}

function validateName(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return { isValid: false, message: "Full name is required." };
  }

  if (trimmed.length < 2 || trimmed.length > 40) {
    return {
      isValid: false,
      message: "Name must be between 2 and 40 characters.",
    };
  }

  const validNamePattern = /^[\p{L}\s'’-]{2,40}$/u;
  if (!validNamePattern.test(trimmed)) {
    return {
      isValid: false,
      message: "Use letters, spaces, apostrophes, or hyphens only.",
    };
  }

  return { isValid: true, message: "" };
}

function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return { isValid: false, message: "Email is required." };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return { isValid: false, message: "Please enter a valid email address." };
  }

  return { isValid: true, message: "" };
}

function validatePassword(value) {
  if (!value) {
    return { isValid: false, message: "Password is required." };
  }

  if (value.length < 8) {
    return {
      isValid: false,
      message: "Password must be at least 8 characters long.",
    };
  }

  const hasUppercase = /[A-Z]/.test(value);
  const hasLowercase = /[a-z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasSymbol = /[^A-Za-z0-9]/.test(value);

  if (!hasUppercase || !hasLowercase || !hasNumber || !hasSymbol) {
    return {
      isValid: false,
      message: "Use upper, lower, number, and symbol characters.",
    };
  }

  return { isValid: true, message: "" };
}

function validateConfirmPassword(value) {
  if (!value) {
    return { isValid: false, message: "Please confirm your password." };
  }

  if (value !== passwordInput.value) {
    return { isValid: false, message: "Passwords do not match." };
  }

  return { isValid: true, message: "" };
}

function validateField(fieldName, value) {
  switch (fieldName) {
    case "name":
      return validateName(value);
    case "email":
      return validateEmail(value);
    case "password":
      return validatePassword(value);
    case "confirmPassword":
      return validateConfirmPassword(value);
    default:
      return { isValid: true, message: "" };
  }
}

function validateForm(mode) {
  const isSignUp = mode === "sign-up";
  const fieldsToValidate = [
    { input: emailInput, fieldName: "email" },
    { input: passwordInput, fieldName: "password" },
  ];

  if (isSignUp) {
    fieldsToValidate.push({ input: nameInput, fieldName: "name" });
    fieldsToValidate.push({
      input: confirmPasswordInput,
      fieldName: "confirmPassword",
    });
  }

  let isValid = true;

  fieldsToValidate.forEach(({ input, fieldName }) => {
    const result = validateField(fieldName, input.value);
    setFieldState(input, result.message, result.isValid);

    if (!result.isValid) {
      isValid = false;
    }
  });

  return isValid;
}

function attachRealTimeValidation() {
  [nameInput, emailInput, passwordInput, confirmPasswordInput].forEach(
    (input) => {
      if (!input) return;

      input.addEventListener("input", () => {
        if (input === confirmPasswordInput && currentMode !== "sign-up") {
          clearFieldState(input);
          return;
        }

        const fieldName = input.dataset.field;
        if (!fieldName) return;

        const result = validateField(fieldName, input.value);
        if (
          currentMode === "sign-up" ||
          fieldName === "email" ||
          fieldName === "password"
        ) {
          setFieldState(input, result.message, result.isValid);
        } else {
          clearFieldState(input);
        }
      });
    },
  );
}

function setMode(mode) {
  currentMode = mode;
  const isSignUp = mode === "sign-up";

  modeButtons.forEach((button) => {
    const isActive = button.dataset.authMode === mode;
    button.classList.toggle("active", isActive);
  });

  if (authForm) {
    authForm.classList.remove("is-switching");
    void authForm.offsetWidth;
    authForm.classList.add("is-switching");
    authForm.classList.toggle("is-signup", isSignUp);
  }

  const authPanel = document.querySelector(".auth-panel");
  if (authPanel) {
    authPanel.classList.toggle("is-signup", isSignUp);
  }

  if (authSubmitButton) {
    authSubmitButton.textContent = isSignUp ? "Create Account" : "Sign In";
  }

  if (!isSignUp) {
    nameInput.value = "";
    confirmPasswordInput.value = "";
  }

  if (authMessage) {
    authMessage.textContent = "";
  }

  fieldFeedbacks.forEach((feedback) => {
    feedback.textContent = "";
  });

  [nameInput, emailInput, passwordInput, confirmPasswordInput].forEach(
    (input) => {
      if (!input) return;
      const group = input.closest(".form-group");
      if (group) {
        group.classList.remove("error", "success");
      }
    },
  );

  setTimeout(() => {
    if (authForm) {
      authForm.classList.remove("is-switching");
    }
  }, 350);
}

function showMessage(message, type = "success") {
  if (!authMessage) return;

  authMessage.textContent = message;
  authMessage.className = `auth-message ${type}`;
}

function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Unable to read saved session:", error);
    return null;
  }
}

function getStoredAccount() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Unable to read saved account:", error);
    return null;
  }
}

function getStoredUser() {
  return getStoredSession() || getStoredAccount();
}

function saveUser(user) {
  const accountData = {
    name: user.name,
    email: user.email,
    password: user.password,
  };

  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accountData));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

function redirectToDashboard() {
  window.location.href = "dashboard.html";
}

function handleSignUp(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!validateForm("sign-up")) {
    showMessage(
      "Please fix the highlighted fields before continuing.",
      "error",
    );
    return;
  }

  const existingUser = getStoredAccount();
  if (existingUser && existingUser.email === email) {
    showMessage("An account with this email already exists.", "error");
    return;
  }

  const user = {
    isLoggedIn: true,
    name,
    email,
    password,
  };

  saveUser(user);
  showMessage("Account created successfully. Redirecting...", "success");
  setTimeout(redirectToDashboard, 600);
}

function handleSignIn(event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!validateForm("sign-in")) {
    showMessage("Please enter a valid email and password.", "error");
    return;
  }

  const storedUser = getStoredAccount();

  if (!storedUser) {
    showMessage("No account found. Please create one first.", "error");
    return;
  }

  if (storedUser.email !== email || storedUser.password !== password) {
    showMessage("Email or password is incorrect.", "error");
    return;
  }

  const activeSession = {
    ...storedUser,
    isLoggedIn: true,
  };

  saveUser(activeSession);
  showMessage("Login successful. Redirecting...", "success");
  setTimeout(redirectToDashboard, 600);
}

function initAuth() {
  if (!authForm) return;

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setMode(button.dataset.authMode);
    });
  });

  authForm.addEventListener("submit", (event) => {
    if (currentMode === "sign-up") {
      handleSignUp(event);
    } else {
      handleSignIn(event);
    }
  });

  const existingUser = getStoredSession();
  if (existingUser && existingUser.isLoggedIn) {
    redirectToDashboard();
  }

  attachRealTimeValidation();
  setMode(currentMode);
}

initAuth();
