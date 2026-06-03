/* ==========================================================================
   APPLICATION LOGIC - MAGIC GASTOS (PWA PRE-OPTIMIZED FOR iOS)
   ========================================================================== */

// ==========================================================================
// --- CONFIGURACIÓN DE SUPABASE (NUBE OPCIONAL) ---
// ==========================================================================
// Si deseas sincronizar tus datos en la nube entre diferentes dispositivos, 
// crea un proyecto en Supabase (https://supabase.com) y rellena estas variables.
// De lo contrario, déjalas vacías y la app operará 100% de forma local y segura.
const SUPABASE_URL = "https://wlcbuhrgdsxlinswutgg.supabase.co";       // Ejemplo: "https://xxxx.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndsY2J1aHJnZHN4bGluc3d1dGdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMjE4NTcsImV4cCI6MjA5NTg5Nzg1N30.9jdrecsWz68w93QBG7bw0svII-vWu14QT8NOkawayq4";  // Tu anon key de Supabase
// ==========================================================================

// --- GLOBAL STATE ---
const state = {
  currentUser: null,
  currentDate: new Date(), // Set to first day of currently viewed month
  transactions: [],
  selectedCategory: null,
  transactionType: 'gasto' // 'gasto' or 'ingreso'
};

// --- AUTH STATE & CONTROL ---
const authState = {
  isSignUp: false,       // false = Login, true = Register
  lockedUser: null       // Locked username if saved on device
};

// Helper to check if Supabase is active
const isSupabaseActive = () => SUPABASE_URL.trim() !== "" && SUPABASE_ANON_KEY.trim() !== "";

// --- ICON DICTIONARY (High-Quality Inline SVGs) ---
const ICONS = {
  Comida: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6M18 8h1a4 4 0 0 1 0 8h-1"></path><circle cx="12" cy="12" r="10"></circle><path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0-1.8 1M9.2 15a2 2 0 0 0 1.8 1h2a2 2 0 0 0 1.8-1"></path></svg>`,
  Breaks: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
  Ocio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"></path></svg>`,
  Ropa: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.37 8.91l-8.17-5.67a1 1 0 0 0-1.13 0L2.9 8.91A1 1 0 0 0 2.5 9.8v9.7a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V9.8a1 1 0 0 0-.13-.89z"></path><path d="M12 3v17"></path></svg>`,
  Combustible: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12M4 22V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v18M14 9h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5M9 9H7M9 5H7M9 13H7"></path></svg>`,
  Libreria: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
  Otros: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
  Hijos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
  Ingreso: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>`
};

// --- CATEGORY CONFIGURATION ---
const CATEGORIES = [
  { name: 'Comida', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', icon: ICONS.Comida },
  { name: 'Breaks', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', icon: ICONS.Breaks },
  { name: 'Ocio', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)', icon: ICONS.Ocio },
  { name: 'Ropa', color: '#EC4899', bg: 'rgba(236, 72, 153, 0.15)', icon: ICONS.Ropa },
  { name: 'Combustible', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)', icon: ICONS.Combustible },
  { name: 'Libreria', color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.15)', icon: ICONS.Libreria },
  { name: 'Hijos', color: '#F472B6', bg: 'rgba(244, 114, 182, 0.15)', icon: ICONS.Hijos },
  { name: 'Otros', color: '#64748B', bg: 'rgba(100, 116, 139, 0.15)', icon: ICONS.Otros }
];

// --- DOM ELEMENTS ---
const DOM = {
  loginScreen: document.getElementById('login-screen'),
  appScreen: document.getElementById('app-screen'),
  authForm: document.getElementById('auth-form'),
  usernameGroup: document.getElementById('username-group'),
  usernameInput: document.getElementById('username-input'),
  passwordInput: document.getElementById('password-input'),
  authSubmitBtn: document.getElementById('auth-submit-btn'),
  toggleAuthMode: document.getElementById('toggle-auth-mode'),
  
  lockedUserCard: document.getElementById('locked-user-card'),
  lockedAvatar: document.getElementById('locked-avatar'),
  lockedUsername: document.getElementById('locked-username'),
  changeUserLink: document.getElementById('change-user-link'),
  
  headerUsername: document.getElementById('header-username'),
  headerAvatar: document.getElementById('header-avatar'),
  logoutBtn: document.getElementById('logout-btn'),
  
  prevMonthBtn: document.getElementById('prev-month-btn'),
  nextMonthBtn: document.getElementById('next-month-btn'),
  currentMonthDisplay: document.getElementById('current-month-display'),
  
  totalBalance: document.getElementById('total-balance'),
  totalIncome: document.getElementById('total-income'),
  totalExpenses: document.getElementById('total-expenses'),
  
  donutSvg: document.getElementById('donut-svg'),
  donutSegments: document.getElementById('donut-segments'),
  donutPercentDisplay: document.getElementById('donut-center-percent'),
  categoryLegendGrid: document.getElementById('category-legend-grid'),
  categoryBarsList: document.getElementById('category-bars-list'),
  
  feedCountTag: document.getElementById('feed-count-tag'),
  emptyFeedState: document.getElementById('empty-feed-state'),
  transactionsFeedList: document.getElementById('transactions-feed-list'),
  
  addTransactionBtn: document.getElementById('add-transaction-btn'),
  transactionModal: document.getElementById('transaction-modal'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  transactionForm: document.getElementById('transaction-form'),
  tabExpense: document.getElementById('tab-expense'),
  tabIncome: document.getElementById('tab-income'),
  amountInput: document.getElementById('amount-input'),
  modalCategoryGrid: document.getElementById('modal-category-grid'),
  selectedCategoryInput: document.getElementById('selected-category'),
  categoryGroup: document.getElementById('category-group'),
  dateInput: document.getElementById('date-input'),
  obsInput: document.getElementById('obs-input'),
  modalTitle: document.getElementById('modal-title'),
  splashScreen: document.getElementById('splash-screen')
};

// --- SECURITY: SHA-256 HASH WITH PURE-JS FALLBACK FOR HTTP LOCAL IP TESTING ---
// Pure-JS SHA-256 implementation
function sha256Fallback(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  
  var mathPow = Math.pow;
  var maxWord = mathPow(2, 32);
  var lengthProperty = 'length';
  var i, j;
  var result = '';

  var words = [];
  var asciiLength = ascii[lengthProperty] * 8;
  
  var hash = sha256Fallback.h = sha256Fallback.h || [];
  var k = sha256Fallback.k = sha256Fallback.k || [];
  var primeCounter = k[lengthProperty];

  var isPrime = {};
  for (var candidate = 2; primeCounter < 64; candidate++) {
    if (!isPrime[candidate]) {
      for (i = 0; i < 313; i += candidate) {
        isPrime[i] = 1;
      }
      hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1/3) * maxWord) | 0;
    }
  }
  
  ascii += '\x80';
  while (ascii[lengthProperty] % 64 - 56) ascii += '\x00';
  
  for (i = 0; i < ascii[lengthProperty]; i++) {
    var j = ascii.charCodeAt(i);
    if (j >> 8) return;
    words[i >> 2] |= j << (24 - (i % 4) * 8);
  }
  words[words[lengthProperty]] = ((asciiLength / maxWord) | 0);
  words[words[lengthProperty]] = (asciiLength);
  
  var h0 = hash[0], h1 = hash[1], h2 = hash[2], h3 = hash[3], h4 = hash[4], h5 = hash[5], h6 = hash[6], h7 = hash[7];
  
  for (i = 0; i < words[lengthProperty]; i += 16) {
    var w = [];
    for (j = 0; j < 16; j++) w[j] = words[i + j];
    for (j = 16; j < 64; j++) {
      var s0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      var s1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
    }
    
    var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (j = 0; j < 64; j++) {
      var S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      var ch = (e & f) ^ ((~e) & g);
      var temp1 = (h + S1 + ch + k[j] + w[j]) | 0;
      var S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var temp2 = (S0 + maj) | 0;
      
      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }
    
    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
    h5 = (h5 + f) | 0;
    h6 = (h6 + g) | 0;
    h7 = (h7 + h) | 0;
  }
  
  var hashWords = [h0, h1, h2, h3, h4, h5, h6, h7];
  for (i = 0; i < 8; i++) {
    var hex = (hashWords[i] >>> 0).toString(16);
    while (hex[lengthProperty] < 8) hex = '0' + hex;
    result += hex;
  }
  return result;
}

async function hashPassword(password) {
  // Use native Crypto if secure context (HTTPS / Localhost)
  if (window.crypto && window.crypto.subtle) {
    try {
      const msgUint8 = new TextEncoder().encode(password);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn("[Crypto Engine] Web Crypto failed, using fallback:", e);
    }
  }
  // Fallback for insecure context (HTTP local IP)
  return sha256Fallback(password);
}

// --- SUPABASE REST BASE FETCH ---
async function supabaseFetch(path, options = {}) {
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...options.headers
  };
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase Error: ${res.status} ${text}`);
  }
  return res;
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  checkActiveSession();
});

// --- SESSION & VIEW STATE MANAGEMENT ---
function checkActiveSession() {
  const activeUser = localStorage.getItem('magic_active_user');
  
  if (activeUser) {
    // Session is fully active, go directly to Dashboard
    initUserSession(activeUser);
  } else {
    // Check if the device has a locked user (saved credentials lock)
    const lockedUser = localStorage.getItem('magic_locked_user');
    if (lockedUser) {
      setDeviceLock(lockedUser);
    } else {
      clearDeviceLock();
    }
    showLoginScreen();
  }
}

function showLoginScreen() {
  DOM.appScreen.classList.remove('active');
  DOM.loginScreen.classList.add('active');
  DOM.passwordInput.value = '';
  setTimeout(hideSplashScreen, 600);
}

function setDeviceLock(username) {
  authState.lockedUser = username;
  authState.isSignUp = false;
  
  DOM.lockedUserCard.classList.remove('hidden');
  DOM.lockedUsername.textContent = username;
  DOM.lockedAvatar.textContent = username.charAt(0).toUpperCase();
  
  DOM.usernameGroup.classList.add('hidden');
  DOM.usernameInput.required = false;
  DOM.usernameInput.value = username;
  
  DOM.changeUserLink.classList.remove('hidden');
  DOM.toggleAuthMode.classList.add('hidden');
  DOM.authSubmitBtn.textContent = "Desbloquear";
}

function clearDeviceLock() {
  authState.lockedUser = null;
  
  DOM.lockedUserCard.classList.add('hidden');
  DOM.usernameGroup.classList.remove('hidden');
  DOM.usernameInput.required = true;
  DOM.usernameInput.value = '';
  
  DOM.changeUserLink.classList.add('hidden');
  DOM.toggleAuthMode.classList.remove('hidden');
  
  setAuthMode(false); // Reset to Login mode
}

function hideSplashScreen() {
  if (DOM.splashScreen) {
    DOM.splashScreen.style.opacity = '0';
    DOM.splashScreen.style.transition = 'opacity 0.4s ease';
    setTimeout(() => {
      DOM.splashScreen.classList.remove('active');
    }, 400);
  }
}

function setAuthMode(isSignUp) {
  authState.isSignUp = isSignUp;
  if (isSignUp) {
    DOM.authSubmitBtn.textContent = "Registrarse";
    DOM.toggleAuthMode.textContent = "¿Ya tienes cuenta? Inicia sesión";
    DOM.loginScreen.querySelector('.login-subtitle').textContent = "Crea tu cuenta para comenzar";
  } else {
    DOM.authSubmitBtn.textContent = "Ingresar";
    DOM.toggleAuthMode.textContent = "¿No tienes cuenta? Regístrate";
    DOM.loginScreen.querySelector('.login-subtitle').textContent = "Gestión mágica de finanzas personales";
  }
}

function toggleAuthModeHandler(e) {
  e.preventDefault();
  setAuthMode(!authState.isSignUp);
}

// --- AUTHENTICATION FLOWS (LOCAL & CLOUD) ---
async function handleAuthSubmit(e) {
  e.preventDefault();
  
  const username = DOM.usernameInput.value.trim();
  const password = DOM.passwordInput.value;
  
  if (!username || !password) {
    alert("Por favor completa todos los campos.");
    return;
  }
  
  // Clean / Format username properly
  const formattedUsername = username
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
    
  DOM.authSubmitBtn.disabled = true;
  const originalText = DOM.authSubmitBtn.textContent;
  DOM.authSubmitBtn.textContent = authState.isSignUp ? "Registrando..." : "Validando...";
  
  try {
    const passwordHash = await hashPassword(password);
    
    if (authState.isSignUp) {
      // --- SIGN UP FLOW ---
      let success = false;
      
      if (isSupabaseActive()) {
        // Query cloud if user exists
        const res = await supabaseFetch(`magic_users?username=eq.${encodeURIComponent(formattedUsername)}`);
        const data = await res.json();
        if (data.length > 0) {
          alert("El nombre de usuario ya está registrado.");
        } else {
          // Create in Supabase
          await supabaseFetch('magic_users', {
            method: 'POST',
            body: JSON.stringify({ username: formattedUsername, password_hash: passwordHash })
          });
          success = true;
        }
      } else {
        // Local Registration
        let usersMap = JSON.parse(localStorage.getItem('magic_registered_users')) || {};
        if (usersMap[formattedUsername.toLowerCase()]) {
          alert("El nombre de usuario ya está registrado.");
        } else {
          usersMap[formattedUsername.toLowerCase()] = {
            username: formattedUsername,
            passwordHash: passwordHash
          };
          localStorage.setItem('magic_registered_users', JSON.stringify(usersMap));
          success = true;
        }
      }
      
      if (success) {
        alert("Cuenta creada con éxito. Iniciando sesión...");
        initUserSession(formattedUsername);
      }
      
    } else {
      // --- LOGIN FLOW ---
      let match = false;
      
      if (isSupabaseActive()) {
        // Query Supabase for matching user/hash
        const res = await supabaseFetch(`magic_users?username=eq.${encodeURIComponent(formattedUsername)}&password_hash=eq.${passwordHash}`);
        const data = await res.json();
        if (data.length > 0) {
          match = true;
        }
      } else {
        // Local Login validation
        const usersMap = JSON.parse(localStorage.getItem('magic_registered_users')) || {};
        const localUser = usersMap[formattedUsername.toLowerCase()];
        if (localUser && localUser.passwordHash === passwordHash) {
          match = true;
        }
      }
      
      if (match) {
        initUserSession(formattedUsername);
      } else {
        alert("Usuario o contraseña incorrectos.");
        DOM.passwordInput.value = '';
      }
    }
  } catch (err) {
    console.error("Authentication error:", err);
    alert(`Ocurrió un error en la conexión: ${err.message}. Trabajando en modo local.`);
    // Emergency offline login fallback if already registered in localStorage
    if (!authState.isSignUp) {
      const usersMap = JSON.parse(localStorage.getItem('magic_registered_users')) || {};
      const localUser = usersMap[formattedUsername.toLowerCase()];
      const passwordHash = await hashPassword(password);
      if (localUser && localUser.passwordHash === passwordHash) {
        initUserSession(formattedUsername);
      } else {
        alert("Error de conexión y sin credenciales guardadas locales.");
      }
    }
  } finally {
    DOM.authSubmitBtn.disabled = false;
    DOM.authSubmitBtn.textContent = originalText;
  }
}

async function initUserSession(username) {
  state.currentUser = username;
  
  // Set sessions persistence & device locking
  localStorage.setItem('magic_active_user', username);
  localStorage.setItem('magic_locked_user', username);
  
  // Bind Greetings
  DOM.headerUsername.textContent = username;
  DOM.headerAvatar.textContent = username.charAt(0).toUpperCase();
  
  // Switch Screens
  DOM.loginScreen.classList.remove('active');
  DOM.appScreen.classList.add('active');
  
  // Set default month
  state.currentDate = new Date();
  state.currentDate.setDate(1);
  
  // Load and Render Dashboard
  await syncAndLoadTransactions();
  renderDashboard();
  setTimeout(hideSplashScreen, 600);
}

function logoutUser() {
  localStorage.removeItem('magic_active_user');
  state.currentUser = null;
  state.transactions = [];
  
  // On logout, keep the username locked on this device!
  checkActiveSession();
}

function changeUserHandler(e) {
  e.preventDefault();
  // Clear the locked state to log in as someone else
  localStorage.removeItem('magic_locked_user');
  clearDeviceLock();
}

// --- TRANSACTION DATA MANAGEMENT & CLOUD SYNC ---
async function syncAndLoadTransactions() {
  const storeKey = `magic_transactions_${state.currentUser.toLowerCase().replace(/\s+/g, '_')}`;
  
  if (isSupabaseActive()) {
    try {
      // Pull transactions from Supabase
      const res = await supabaseFetch(`magic_transactions?username=eq.${encodeURIComponent(state.currentUser)}`);
      const cloudData = await res.json();
      
      // Standardize schema fields (Supabase snake_case back to JS camelCase if needed)
      state.transactions = cloudData.map(item => ({
        id: item.id,
        type: item.type,
        amount: parseFloat(item.amount),
        category: item.category,
        date: item.date,
        observation: item.observation
      }));
      
      // Keep local storage updated as a cache fallback
      localStorage.setItem(storeKey, JSON.stringify(state.transactions));
      console.log(`[Sync Engine] Sincronización exitosa con la nube: ${state.transactions.length} registros cargados.`);
    } catch (err) {
      console.warn("[Sync Engine] Cloud sync failed, using localStorage fallback:", err);
      // Offline fallback: load cached localStorage
      const cached = localStorage.getItem(storeKey);
      state.transactions = cached ? JSON.parse(cached) : [];
    }
  } else {
    // Standard local storage load
    const localData = localStorage.getItem(storeKey);
    state.transactions = localData ? JSON.parse(localData) : [];
  }
}

async function saveTransactionLocallyAndCloud(transaction, action = 'insert') {
  const storeKey = `magic_transactions_${state.currentUser.toLowerCase().replace(/\s+/g, '_')}`;
  
  if (action === 'insert') {
    state.transactions.push(transaction);
  } else if (action === 'delete') {
    state.transactions = state.transactions.filter(t => t.id !== transaction.id);
  }
  
  // Write local cache
  localStorage.setItem(storeKey, JSON.stringify(state.transactions));
  
  // Cloud Sync if active
  if (isSupabaseActive()) {
    try {
      if (action === 'insert') {
        await supabaseFetch('magic_transactions', {
          method: 'POST',
          body: JSON.stringify({
            id: transaction.id,
            username: state.currentUser,
            type: transaction.type,
            amount: transaction.amount,
            category: transaction.category,
            date: transaction.date,
            observation: transaction.observation
          })
        });
        console.log("[Sync Engine] Registro subido a la nube.");
      } else if (action === 'delete') {
        await supabaseFetch(`magic_transactions?id=eq.${transaction.id}`, {
          method: 'DELETE'
        });
        console.log("[Sync Engine] Registro eliminado de la nube.");
      }
    } catch (err) {
      console.warn("[Sync Engine] Cloud sync write failed, transaction queued locally:", err);
      // We keep it in local storage, PWA will operate perfectly local.
    }
  }
}

// --- CALCULATION & MONTH LOGIC ---
function changeMonth(offset) {
  state.currentDate.setMonth(state.currentDate.getMonth() + offset);
  renderDashboard();
}

function getFilteredTransactions() {
  const year = state.currentDate.getFullYear();
  const month = state.currentDate.getMonth(); // 0-11
  
  return state.transactions.filter(t => {
    const tDate = new Date(t.date + 'T00:00:00'); // Prevent timezone shift issues
    return tDate.getFullYear() === year && tDate.getMonth() === month;
  });
}

// Helper to format currency values beautifully
function formatCurrency(num) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2
  }).format(num).replace('ARS', '$').trim();
}

// Helper to format dates elegantly
function formatFriendlyDate(dateStr) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  
  const todayISO = today.toISOString().split('T')[0];
  const yesterdayISO = yesterday.toISOString().split('T')[0];
  
  if (dateStr === todayISO) return 'Hoy';
  if (dateStr === yesterdayISO) return 'Ayer';
  
  // Format as: "Lunes, 12 de Mayo"
  const date = new Date(dateStr + 'T00:00:00');
  const rawFormatted = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  // Capitalize first letter
  return rawFormatted.charAt(0).toUpperCase() + rawFormatted.slice(1);
}

// --- RENDER FUNCTIONS ---
function renderDashboard() {
  // 1. Render Active Month Label
  const monthString = state.currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  DOM.currentMonthDisplay.textContent = monthString.charAt(0).toUpperCase() + monthString.slice(1);
  
  // 2. Fetch and Sort Transactions
  const monthlyTrans = getFilteredTransactions();
  
  // Sort descending by date
  monthlyTrans.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  // 3. Compute Financial Totals
  let incomeTotal = 0;
  let expenseTotal = 0;
  
  monthlyTrans.forEach(t => {
    if (t.type === 'ingreso') {
      incomeTotal += t.amount;
    } else {
      expenseTotal += t.amount;
    }
  });
  
  const netBalance = incomeTotal - expenseTotal;
  
  DOM.totalBalance.textContent = formatCurrency(netBalance);
  DOM.totalIncome.textContent = formatCurrency(incomeTotal);
  DOM.totalExpenses.textContent = formatCurrency(expenseTotal);
  
  // Color code Net Balance
  if (netBalance >= 0) {
    DOM.totalBalance.style.color = 'var(--color-white)';
  } else {
    DOM.totalBalance.style.color = 'var(--color-expense)';
  }
  
  // 4. Render Visual Graphs & Breakdown
  renderCharts(monthlyTrans, expenseTotal, incomeTotal);
  
  // 5. Render History Timeline Feed
  renderFeedList(monthlyTrans);
}

function renderCharts(monthlyTrans, totalExpense, totalIncome) {
  // Aggregate expenses per category
  const categoryTotals = {};
  CATEGORIES.forEach(c => { categoryTotals[c.name] = 0; });
  
  let totalAggExpense = 0;
  monthlyTrans.forEach(t => {
    if (t.type === 'gasto') {
      const cat = t.category || 'Otros';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
      totalAggExpense += t.amount;
    }
  });
  
  // Clean up existing rendering
  DOM.categoryBarsList.innerHTML = '';
  DOM.categoryLegendGrid.innerHTML = '';
  DOM.donutSegments.innerHTML = '';
  
  // 1. Calculate overall spend percentage of Income (budget ratio)
  let overallPercent = 0;
  if (totalIncome > 0) {
    overallPercent = Math.min(Math.round((totalExpense / totalIncome) * 100), 999);
  } else if (totalExpense > 0) {
    overallPercent = 100; // Spent everything without income
  }
  DOM.donutPercentDisplay.textContent = `${overallPercent}%`;
  
  // If zero expenditures, draw static base circle and skip rendering segments
  if (totalAggExpense === 0) {
    DOM.donutPercentDisplay.textContent = '0%';
    DOM.emptyFeedState.classList.remove('hidden');
    DOM.categoryBarsList.innerHTML = `<p style="text-align: center; color: var(--color-muted); font-size: 0.85rem; padding: 10px 0;">No hay gastos registrados en este período.</p>`;
    return;
  }
  
  // 2. Generate categories visual lists ordered by highest expense
  const sortedCategories = CATEGORIES.map(cat => ({
    ...cat,
    amount: categoryTotals[cat.name] || 0,
    percent: totalAggExpense > 0 ? Math.round(((categoryTotals[cat.name] || 0) / totalAggExpense) * 100) : 0
  })).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);
  
  // Render bars list & legends grid
  sortedCategories.forEach((cat, index) => {
    // Generate Legend item
    const legendNode = document.createElement('div');
    legendNode.className = 'legend-item';
    legendNode.innerHTML = `
      <span class="legend-color-dot" style="background-color: ${cat.color}"></span>
      <span class="legend-name">${cat.name}</span>
      <span class="legend-value">${cat.percent}%</span>
    `;
    DOM.categoryLegendGrid.appendChild(legendNode);
    
    // Generate Horizontal Bar Progress row
    const barRow = document.createElement('div');
    barRow.className = 'breakdown-row';
    barRow.innerHTML = `
      <div class="breakdown-row-info">
        <div class="breakdown-row-label">
          <span class="row-icon-svg" style="color: ${cat.color}">${cat.icon}</span>
          <span>${cat.name}</span>
        </div>
        <span class="breakdown-row-val">${formatCurrency(cat.amount)} <span>(${cat.percent}%)</span></span>
      </div>
      <div class="breakdown-bar-container">
        <div class="breakdown-bar-fill" style="width: 0%; background-color: ${cat.color}"></div>
      </div>
    `;
    DOM.categoryBarsList.appendChild(barRow);
    
    // Trigger smooth transition after insertion
    setTimeout(() => {
      const fill = barRow.querySelector('.breakdown-bar-fill');
      if (fill) fill.style.width = `${cat.percent}%`;
    }, 50);
  });
  
  // 3. Render Circular Donut Segment Arcs dynamically
  const CIRCUMFERENCE = 440;
  let cumulativeOffset = 0;
  
  sortedCategories.forEach(cat => {
    const percentFraction = cat.amount / totalAggExpense;
    const strokeDash = percentFraction * CIRCUMFERENCE;
    const strokeOffset = CIRCUMFERENCE - strokeDash + cumulativeOffset;
    
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('class', 'donut-segment');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', '70');
    circle.setAttribute('stroke', cat.color);
    circle.setAttribute('stroke-dasharray', `${CIRCUMFERENCE}`);
    circle.setAttribute('stroke-dashoffset', `${CIRCUMFERENCE}`);
    
    DOM.donutSegments.appendChild(circle);
    
    setTimeout(() => {
      circle.setAttribute('stroke-dashoffset', `${strokeOffset}`);
    }, 50);
    
    cumulativeOffset -= strokeDash;
  });
}

function renderFeedList(monthlyTrans) {
  DOM.transactionsFeedList.innerHTML = '';
  
  if (monthlyTrans.length === 0) {
    DOM.feedCountTag.textContent = '0 Registros';
    DOM.emptyFeedState.classList.remove('hidden');
    return;
  }
  
  DOM.feedCountTag.textContent = `${monthlyTrans.length} ${monthlyTrans.length === 1 ? 'Registro' : 'Registros'}`;
  DOM.emptyFeedState.classList.add('hidden');
  
  // Group by date string
  const grouped = {};
  monthlyTrans.forEach(t => {
    if (!grouped[t.date]) {
      grouped[t.date] = [];
    }
    grouped[t.date].push(t);
  });
  
  // Group key items ordered descending by date
  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b) - new Date(a));
  
  sortedDates.forEach(dateStr => {
    const dayGroup = document.createElement('div');
    dayGroup.className = 'day-group';
    
    const dayHeader = document.createElement('div');
    dayHeader.className = 'day-header';
    dayHeader.textContent = formatFriendlyDate(dateStr);
    dayGroup.appendChild(dayHeader);
    
    grouped[dateStr].forEach(t => {
      const card = document.createElement('div');
      card.className = 'transaction-card';
      
      const isExpense = t.type === 'gasto';
      const catConfig = CATEGORIES.find(c => c.name === t.category) || { color: '#64748B', bg: 'rgba(100, 116, 139, 0.15)', icon: ICONS.Otros };
      
      const iconMarkup = isExpense ? catConfig.icon : ICONS.Ingreso;
      const iconColor = isExpense ? catConfig.color : 'var(--color-income)';
      const iconBg = isExpense ? catConfig.bg : 'rgba(16, 185, 129, 0.15)';
      const displayTitle = isExpense ? catConfig.name : 'Ingreso';
      const displayMeta = t.observation ? t.observation : (isExpense ? 'Gasto registrado' : 'Ingreso registrado');
      const amountPrefix = isExpense ? '-' : '+';
      const amountClass = isExpense ? 'val-expense' : 'val-income';
      
      card.innerHTML = `
        <div class="card-left">
          <div class="card-icon-bg" style="background-color: ${iconBg}; color: ${iconColor}">
            ${iconMarkup}
          </div>
          <div class="card-info">
            <span class="card-title">${displayTitle}</span>
            <span class="card-meta">${displayMeta}</span>
          </div>
        </div>
        <div class="card-right">
          <span class="card-value ${amountClass}">${amountPrefix}${formatCurrency(t.amount)}</span>
          <button class="delete-action-btn" aria-label="Eliminar" onclick="deleteTransaction('${t.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;
      dayGroup.appendChild(card);
    });
    
    DOM.transactionsFeedList.appendChild(dayGroup);
  });
}

// --- TRANSACTION ACTIONS ---
async function deleteTransaction(id) {
  if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
    const targetTrans = state.transactions.find(t => t.id === id);
    if (targetTrans) {
      await saveTransactionLocallyAndCloud(targetTrans, 'delete');
      renderDashboard();
    }
  }
}

// Bind globally for onclick triggers
window.deleteTransaction = deleteTransaction;

function openTransactionModal() {
  DOM.amountInput.value = '';
  DOM.obsInput.value = '';
  
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  DOM.dateInput.value = `${year}-${month}-${day}`;
  
  setModalType('gasto');
  renderModalCategories();
  
  DOM.transactionModal.classList.add('active');
  setTimeout(() => {
    DOM.amountInput.focus();
  }, 350);
}

function closeTransactionModal() {
  DOM.transactionModal.classList.remove('active');
  document.activeElement.blur();
}

function setModalType(type) {
  state.transactionType = type;
  const submitBtn = DOM.transactionForm.querySelector('.submit-form-btn');
  
  if (type === 'gasto') {
    DOM.tabExpense.classList.add('active');
    DOM.tabIncome.classList.remove('active');
    DOM.categoryGroup.classList.remove('hidden');
    DOM.selectedCategoryInput.required = true;
    DOM.modalTitle.textContent = 'Registrar Gasto';
    submitBtn.classList.remove('income-mode');
    submitBtn.textContent = 'Guardar Gasto';
  } else {
    DOM.tabExpense.classList.remove('active');
    DOM.tabIncome.classList.add('active');
    DOM.categoryGroup.classList.add('hidden');
    DOM.selectedCategoryInput.required = false;
    DOM.selectedCategoryInput.value = '';
    DOM.modalTitle.textContent = 'Registrar Ingreso';
    submitBtn.classList.add('income-mode');
    submitBtn.textContent = 'Guardar Ingreso';
  }
}

function renderModalCategories() {
  state.selectedCategory = null;
  DOM.selectedCategoryInput.value = '';
  
  DOM.modalCategoryGrid.innerHTML = CATEGORIES.map(cat => `
    <div class="category-select-card" id="cat-card-${cat.name}" onclick="selectCategory('${cat.name}')">
      <div class="select-card-icon" style="background-color: ${cat.bg}; color: ${cat.color}">
        ${cat.icon}
      </div>
      <div class="select-card-name">${cat.name}</div>
    </div>
  `).join('');
}

function selectCategory(catName) {
  const prevCard = DOM.modalCategoryGrid.querySelector('.category-select-card.selected');
  if (prevCard) {
    prevCard.classList.remove('selected');
  }
  
  const targetCard = document.getElementById(`cat-card-${catName}`);
  if (targetCard) {
    targetCard.classList.add('selected');
    state.selectedCategory = catName;
    DOM.selectedCategoryInput.value = catName;
  }
}

window.selectCategory = selectCategory;

async function handleFormSubmit(e) {
  e.preventDefault();
  
  const amount = parseFloat(DOM.amountInput.value);
  const date = DOM.dateInput.value;
  const observation = DOM.obsInput.value.trim();
  
  if (isNaN(amount) || amount <= 0) {
    alert('Por favor ingresa un monto válido.');
    return;
  }
  
  if (state.transactionType === 'gasto' && !state.selectedCategory) {
    alert('Por favor selecciona una categoría para el gasto.');
    return;
  }
  
  const newTransaction = {
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
    type: state.transactionType,
    amount: amount,
    category: state.transactionType === 'gasto' ? state.selectedCategory : null,
    date: date,
    observation: observation
  };
  
  // Save & Sync (local cache + Supabase cloud async)
  await saveTransactionLocallyAndCloud(newTransaction, 'insert');
  
  // Auto switch month view to added month
  const addedDate = new Date(date + 'T00:00:00');
  state.currentDate = new Date(addedDate.getFullYear(), addedDate.getMonth(), 1);
  
  renderDashboard();
  closeTransactionModal();
}

// --- SETUP EVENT LISTENERS ---
function setupEventListeners() {
  // Login / Auth Form Submission
  DOM.authForm.addEventListener('submit', handleAuthSubmit);
  
  // Switch Auth mode link
  DOM.toggleAuthMode.addEventListener('click', toggleAuthModeHandler);
  
  // Change locked user account
  DOM.changeUserLink.addEventListener('click', changeUserHandler);
  
  // Logout Trigger
  DOM.logoutBtn.addEventListener('click', logoutUser);
  
  // Month Navigator
  DOM.prevMonthBtn.addEventListener('click', () => changeMonth(-1));
  DOM.nextMonthBtn.addEventListener('click', () => changeMonth(1));
  
  // Floating Action Bottom Trigger
  DOM.addTransactionBtn.addEventListener('click', openTransactionModal);
  
  // Close Modal
  DOM.closeModalBtn.addEventListener('click', closeTransactionModal);
  
  // Tap overlay to dismiss modal
  DOM.transactionModal.addEventListener('click', (e) => {
    if (e.target === DOM.transactionModal) {
      closeTransactionModal();
    }
  });
  
  // Modal Type Tabs toggling
  DOM.tabExpense.addEventListener('click', () => setModalType('gasto'));
  DOM.tabIncome.addEventListener('click', () => setModalType('ingreso'));
  
  // Add Transaction Form submit
  DOM.transactionForm.addEventListener('submit', handleFormSubmit);
}
