// ==========================
// ATM UI Logic (TypeScript)
// ==========================

// Core state
let balance: number = 1000.0;

const CorrectUser: string = "Zaid naeem";
const CorrectPass: string = "1234";

// ==========================
// DOM Elements (Typed Safely)
// ==========================
const loginForm = document.getElementById("loginForm") as HTMLFormElement | null;
const loginBtn = document.getElementById("loginBtn") as HTMLButtonElement | null;
const loginCard = document.getElementById("loginCard") as HTMLElement | null;
const dashboard = document.getElementById("dashboard") as HTMLElement | null;
const welcomeEl = document.getElementById("welcome") as HTMLElement | null;
const balanceEl = document.getElementById("balance") as HTMLElement | null;

const depositAmt = document.getElementById("depositAmt") as HTMLInputElement | null;
const withdrawAmt = document.getElementById("withdrawAmt") as HTMLInputElement | null;

const depositBtn = document.getElementById("depositBtn") as HTMLButtonElement | null;
const withdrawBtn = document.getElementById("withdrawBtn") as HTMLButtonElement | null;

const txList = document.getElementById("txList") as HTMLUListElement | null;
const toasts = document.getElementById("toasts") as HTMLElement | null;

const logoutBtn = document.getElementById("logoutBtn") as HTMLButtonElement | null;
const checkBtn = document.getElementById("checkBtn") as HTMLButtonElement | null;

const toggleThemeBtns = document.querySelectorAll(".theme-toggle") as NodeListOf<HTMLButtonElement>;

const showSignupBtn = document.getElementById("showSignupBtn") as HTMLButtonElement | null;
const signupForm = document.getElementById("signupForm") as HTMLFormElement | null;
const signupBtn = document.getElementById("signupBtn") as HTMLButtonElement | null;
const cancelSignupBtn = document.getElementById("cancelSignupBtn") as HTMLButtonElement | null;

const su_username = document.getElementById("su_username") as HTMLInputElement | null;
const su_password = document.getElementById("su_password") as HTMLInputElement | null;
const su_password2 = document.getElementById("su_password2") as HTMLInputElement | null;

// ==========================
// Toast Notifications
// ==========================
function showToast(message: string, type: string = "success", timeout: number = 3200): void {
  if (!toasts) return;

  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<div class="toast-body">${message}</div>`;
  toasts.appendChild(t);

  setTimeout(() => {
    t.style.opacity = "0";
    t.style.transform = "translateX(12px)";
  }, timeout - 300);

  setTimeout(() => t.remove(), timeout);
}

// ==========================
// Balance Animation
// ==========================
function animateBalance(from: number, to: number): void {
  if (!balanceEl) return;

  const start = performance.now();
  const duration = 700;

  function step(now: number) {
    const t = Math.min(1, (now - start) / duration);
    const value = from + (to - from) * easeOutCubic(t);
    balanceEl.textContent = `$${value.toFixed(2)}`;
    if (t < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

// ==========================
// Transactions
// ==========================
function addTransaction(text: string, kind: string = "info"): void {
  if (!txList) return;

  const li = document.createElement("li");
  li.innerHTML = `<span>${text}</span><strong>${
    kind === "withdraw" ? "-" : kind === "deposit" ? "+" : ""
  }</strong>`;

  txList.prepend(li);
}

// ==========================
// Core ATM Logic
// ==========================
function login(username: string, password: string): boolean {
  const stored = getStoredCredentials();

  if (stored) {
    return username === stored.user && password === stored.pass;
  }

  return username === CorrectUser && password === CorrectPass;
}

// ==========================
// LocalStorage Helpers
// ==========================
function getStoredCredentials(): { user: string; pass: string } | null {
  try {
    const raw = localStorage.getItem("atm_user");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveCredentials(user: string, pass: string): void {
  localStorage.setItem("atm_user", JSON.stringify({ user, pass }));
}

// ==========================
// Operations
// ==========================
function checkBalanceUI(): void {
  animateBalance(balance, balance);
  showToast(`Balance: $${balance.toFixed(2)}`, "success", 1800);
}

function deposit(amount: number): boolean {
  if (amount <= 0) {
    showToast("Invalid deposit amount!", "error");
    return false;
  }

  const prev = balance;
  balance += amount;

  animateBalance(prev, balance);
  addTransaction(`Deposited $${amount.toFixed(2)}`, "deposit");
  showToast(`Deposited $${amount.toFixed(2)}`, "success");

  return true;
}

function withdraw(amount: number): boolean {
  if (amount <= 0) {
    showToast("Invalid withdrawal amount!", "error");
    return false;
  }

  if (amount > balance) {
    showToast("Insufficient balance!", "error");
    return false;
  }

  const prev = balance;
  balance -= amount;

  animateBalance(prev, balance);
  addTransaction(`Withdrew $${amount.toFixed(2)}`, "withdraw");
  showToast(`Withdrew $${amount.toFixed(2)}`, "success");

  return true;
}

// ==========================
// Event Handling
// ==========================
loginForm?.addEventListener("submit", (e: Event) => {
  e.preventDefault();

  const user = (document.getElementById("username") as HTMLInputElement)?.value.trim();
  const pass = (document.getElementById("password") as HTMLInputElement)?.value.trim();

  if (!loginBtn) return;

  loginBtn.classList.add("loading");
  loginBtn.disabled = true;

  setTimeout(() => {
    loginBtn.classList.remove("loading");
    loginBtn.disabled = false;

    const ok = login(user, pass);

    if (ok) {
      showToast("Login Successful!", "success");

      loginCard?.classList.add("hidden");

      setTimeout(() => {
        if (loginCard) loginCard.style.display = "none";
        dashboard?.classList.remove("hidden");

        if (welcomeEl) {
          const displayName = user
            .split(" ")
            .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
            .join(" ");
          welcomeEl.textContent = `Welcome, ${displayName}`;
        }

        animateBalance(0, balance);
      }, 260);
    } else {
      showToast("Invalid Username or Password!", "error");
    }
  }, 700);
});

// ==========================
// Input Validation
// ==========================
function validateInputs(): void {
  if (depositBtn && depositAmt) {
    depositBtn.disabled = !(depositAmt.value && Number(depositAmt.value) > 0);
  }

  if (withdrawBtn && withdrawAmt) {
    withdrawBtn.disabled = !(withdrawAmt.value && Number(withdrawAmt.value) > 0);
  }
}

depositAmt?.addEventListener("input", validateInputs);
withdrawAmt?.addEventListener("input", validateInputs);

// ==========================
// Button Actions
// ==========================
depositBtn?.addEventListener("click", () => {
  if (!depositAmt || !depositBtn) return;

  const amount = Number(depositAmt.value);

  if (!Number.isFinite(amount) || amount <= 0) return;

  depositBtn.disabled = true;

  setTimeout(() => {
    deposit(amount);
    depositAmt.value = "";
    validateInputs();
    depositBtn.disabled = false;
  }, 300);
});

withdrawBtn?.addEventListener("click", () => {
  if (!withdrawAmt || !withdrawBtn) return;

  const amount = Number(withdrawAmt.value);

  if (!Number.isFinite(amount) || amount <= 0) return;

  withdrawBtn.disabled = true;

  setTimeout(() => {
    withdraw(amount);
    withdrawAmt.value = "";
    validateInputs();
    withdrawBtn.disabled = false;
  }, 300);
});

checkBtn?.addEventListener("click", () => checkBalanceUI());

logoutBtn?.addEventListener("click", () => {
  dashboard?.classList.add("hidden");

  setTimeout(() => {
    if (dashboard) dashboard.style.display = "none";
    if (loginCard) loginCard.style.display = "";

    setTimeout(() => loginCard?.classList.remove("hidden"), 20);

    showToast("Logged out", "success");
  }, 260);
});

// ==========================
// Theme System
// ==========================
function applyStoredTheme(): void {
  const theme = localStorage.getItem("atm_theme") || "light";

  if (theme === "dark") document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");

  updateThemeIcon();
}

function toggleTheme(): void {
  document.documentElement.classList.toggle("dark");

  const isDark = document.documentElement.classList.contains("dark");

  localStorage.setItem("atm_theme", isDark ? "dark" : "light");

  updateThemeIcon();
}

function updateThemeIcon(): void {
  const icons = document.querySelectorAll(".theme-toggle i");

  icons.forEach((i) => {
    if (document.documentElement.classList.contains("dark")) {
      i.className = "fa-solid fa-sun";
    } else {
      i.className = "fa-solid fa-moon";
    }
  });
}

toggleThemeBtns?.forEach((b) => b.addEventListener("click", toggleTheme));

applyStoredTheme();

// ==========================
// Debug (Optional)
// ==========================
(window as any)._atm = {
  deposit,
  withdraw,
  checkBalanceUI,
};