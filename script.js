// ATM UI logic integrated from the provided TypeScript logic
// Core state
let balance = 1000.0;
const CorrectUser = "Zaid naeem";
const CorrectPass = "1234";

// DOM
const loginForm = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");
const loginCard = document.getElementById("loginCard");
const dashboard = document.getElementById("dashboard");
const welcomeEl = document.getElementById("welcome");
const balanceEl = document.getElementById("balance");
const depositAmt = document.getElementById("depositAmt");
const withdrawAmt = document.getElementById("withdrawAmt");
const depositBtn = document.getElementById("depositBtn");
const withdrawBtn = document.getElementById("withdrawBtn");
const txList = document.getElementById("txList");
const toasts = document.getElementById("toasts");
const logoutBtn = document.getElementById("logoutBtn");
const checkBtn = document.getElementById("checkBtn");
const toggleThemeBtns = document.querySelectorAll('.theme-toggle');
const showSignupBtn = document.getElementById('showSignupBtn');
const signupForm = document.getElementById('signupForm');
const signupBtn = document.getElementById('signupBtn');
const cancelSignupBtn = document.getElementById('cancelSignupBtn');
const su_username = document.getElementById('su_username');
const su_password = document.getElementById('su_password');
const su_password2 = document.getElementById('su_password2');

// Utilities: toast notifications
function showToast(message, type = "success", timeout = 3200) {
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

// Animate balance count-up
function animateBalance(from, to) {
  const start = performance.now();
  const duration = 700;
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const value = from + (to - from) * easeOutCubic(t);
    balanceEl.textContent = `$${value.toFixed(2)}`;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Transactions list
function addTransaction(text, kind = "info") {
  const li = document.createElement("li");
  li.innerHTML = `<span>${text}</span><strong>${kind === "withdraw" ? "-" : kind === "deposit" ? "+" : ""}</strong>`;
  txList.prepend(li);
}

// Core ATM functions (replacing console logs with UI updates)
function login(username, password) {
  // prefer stored credentials if available
  const stored = getStoredCredentials();
  if (stored) {
    return username === stored.user && password === stored.pass;
  }
  // fallback to default hard-coded creds
  return username === CorrectUser && password === CorrectPass;
}

// localStorage helpers for signup
function getStoredCredentials() {
  try {
    const raw = localStorage.getItem('atm_user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}

function saveCredentials(user, pass) {
  localStorage.setItem('atm_user', JSON.stringify({ user, pass }));
}

function checkBalanceUI() {
  animateBalance(balance, balance);
  showToast(`Balance: $${balance.toFixed(2)}`, "success", 1800);
}

function deposit(amount) {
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

function withdraw(amount) {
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

// Form handlers and UI wiring
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();

  // loading state
  loginBtn.classList.add("loading");
  loginBtn.disabled = true;
  setTimeout(() => {
    loginBtn.classList.remove("loading");
    loginBtn.disabled = false;
    const ok = login(user, pass);
    if (ok) {
      showToast("Login Successful!", "success");
      // transition UI
      loginCard.classList.add("hidden");
      setTimeout(() => {
        loginCard.style.display = "none";
        dashboard.classList.remove("hidden");
        // greet with normalized name
        const displayName = user
          .split(" ")
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
          .join(" ");
        welcomeEl.textContent = `Welcome, ${displayName}`;
        animateBalance(0, balance);
      }, 260);
    } else {
      showToast("Invalid Username or Password!", "error");
    }
  }, 700);
});

// Signup flow: show/hide forms and persist credentials
if (showSignupBtn) showSignupBtn.addEventListener('click', () => {
  loginForm.classList.add('hidden'); loginForm.setAttribute('aria-hidden','true');
  signupForm.classList.remove('hidden'); signupForm.setAttribute('aria-hidden','false');
});
if (cancelSignupBtn) cancelSignupBtn.addEventListener('click', () => {
  signupForm.classList.add('hidden'); signupForm.setAttribute('aria-hidden','true');
  loginForm.classList.remove('hidden'); loginForm.setAttribute('aria-hidden','false');
});

if (signupForm) signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = su_username.value.trim();
  const p1 = su_password.value.trim();
  const p2 = su_password2.value.trim();
  if (!user || !p1) { showToast('Please provide username and password', 'error'); return; }
  if (p1 !== p2) { showToast('Passwords do not match', 'error'); return; }
  saveCredentials(user, p1);
  showToast('Account created — logging you in', 'success');
  // auto-fill and submit login
  document.getElementById('username').value = user;
  document.getElementById('password').value = p1;
  // simulate submit
  loginForm.dispatchEvent(new Event('submit', { cancelable: true }));
});

// Enable/disable buttons based on input validity
function validateInputs() {
  depositBtn.disabled = !(depositAmt.value && Number(depositAmt.value) > 0);
  withdrawBtn.disabled = !(withdrawAmt.value && Number(withdrawAmt.value) > 0);
}
depositAmt.addEventListener("input", validateInputs);
withdrawAmt.addEventListener("input", validateInputs);

depositBtn.addEventListener("click", () => {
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

withdrawBtn.addEventListener("click", () => {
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

checkBtn.addEventListener("click", () => checkBalanceUI());

logoutBtn.addEventListener("click", () => {
  // simple logout — reverse the transition
  dashboard.classList.add("hidden");
  setTimeout(() => {
    dashboard.style.display = "none";
    loginCard.style.display = "";
    setTimeout(() => loginCard.classList.remove("hidden"), 20);
    showToast("Logged out", "success");
  }, 260);
});

// Theme toggle + persistence
function applyStoredTheme() {
  const theme = localStorage.getItem('atm_theme') || 'light';
  if (theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
  updateThemeIcon();
}

function toggleTheme() {
  document.documentElement.classList.toggle('dark');
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('atm_theme', isDark ? 'dark' : 'light');
  updateThemeIcon();
}

function updateThemeIcon(){
  const icons = document.querySelectorAll('.theme-toggle i');
  icons.forEach(i => {
    if (document.documentElement.classList.contains('dark')) {
      i.className = 'fa-solid fa-sun';
    } else {
      i.className = 'fa-solid fa-moon';
    }
  });
}

if (toggleThemeBtns && toggleThemeBtns.length) toggleThemeBtns.forEach(b => b.addEventListener('click', toggleTheme));
// apply on load
applyStoredTheme();

// small helper: run some sample transactions (kept commented)
// runATM();

// Expose functions for debugging (optional)
window._atm = { deposit, withdraw, checkBalanceUI };
