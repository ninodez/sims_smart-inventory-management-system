// ========== API CLIENT (talks to the Node/Express + MongoDB backend) ==========
const API = "/api";

function getToken() {
  return localStorage.getItem("sims_token");
}

// Core fetch wrapper: attaches the login token and parses JSON / errors.
async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // A 401 means the session is gone — bounce to login.
  if (res.status === 401 && !path.startsWith("/auth/")) {
    localStorage.removeItem("sims_token");
    location.href = "index.html";
    return;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

// ========== AUTH ==========
async function signup() {
  const userEl = document.getElementById("signupUser");
  const passEl = document.getElementById("signupPass");
  if (!userEl || !passEl) return;

  const username = userEl.value.trim();
  const password = passEl.value;

  if (!username || !password) {
    alert("❌ Please fill in both username and password.");
    return;
  }

  try {
    const data = await api("/auth/signup", { method: "POST", body: { username, password } });
    localStorage.setItem("sims_token", data.token);
    localStorage.setItem("loggedInUser", data.username);
    alert("✅ Registration successful! Directing to dashboard.");
    location.href = "dashboard.html";
  } catch (err) {
    alert("❌ " + err.message);
  }
}

async function login() {
  const userEl = document.getElementById("loginUser");
  const passEl = document.getElementById("loginPass");
  if (!userEl || !passEl) return;

  const username = userEl.value.trim();
  const password = passEl.value;

  try {
    const data = await api("/auth/login", { method: "POST", body: { username, password } });
    localStorage.setItem("sims_token", data.token);
    localStorage.setItem("loggedInUser", data.username);
    location.href = "dashboard.html";
  } catch (err) {
    alert("❌ " + err.message);
  }
}

function checkAuth() {
  if (!getToken()) {
    location.href = "index.html";
    return;
  }
  const userDisplay = document.getElementById("userDisplay");
  if (userDisplay) {
    userDisplay.innerText = localStorage.getItem("loggedInUser") || "Store Owner";
  }
}

function logout() {
  localStorage.removeItem("sims_token");
  localStorage.removeItem("loggedInUser");
  location.href = "index.html";
}

function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.classList.toggle("collapsed");
}

// ========== DATA HELPERS (now backed by the API) ==========
async function getInventory() {
  return await api("/inventory");
}

async function getRecentMovements(limit = 5) {
  return await api(`/movements/recent?limit=${limit}`);
}

async function getMovementStats() {
  return await api("/movements/stats");
}

// Shared status calculation used by several pages.
function getProductStatus(product) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(product.expiryDate);
  const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  if (isNaN(diffDays)) return { text: "Invalid", class: "status-expired", days: 0 };
  if (diffDays < 0) return { text: "Expired", class: "status-expired", days: diffDays };
  if (diffDays <= 7) return { text: "Expiring Soon", class: "status-expiring", days: diffDays };
  if (product.quantity <= 5) return { text: "Low stock", class: "status-low", days: diffDays };
  return { text: "Good", class: "status-good", days: diffDays };
}
