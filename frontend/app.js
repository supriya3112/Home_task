import { validateCredentials, mapNominatimResults, buildSearchParams } from './lib.js';

/* ===== Configuration ===== */
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

/* ===== Session helpers ===== */
function isLoggedIn() { return sessionStorage.getItem('nzac_auth') === 'true'; }
function setLoggedIn(v) { sessionStorage.setItem('nzac_auth', v ? 'true' : 'false'); }

/* ===== Page navigation ===== */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* ===== DOM refs ===== */
const loginForm      = document.getElementById('login-form');
const loginBtn       = document.getElementById('login-btn');
const loginError     = document.getElementById('login-error');
const usernameInput  = document.getElementById('username');
const passwordInput  = document.getElementById('password');
const usernameError  = document.getElementById('username-error');
const passwordError  = document.getElementById('password-error');
const logoutBtn      = document.getElementById('logout-btn');
const addressInput   = document.getElementById('address-input');
const addressError   = document.getElementById('address-error');
const resultsContainer = document.getElementById('results-container');
const resultsList    = document.getElementById('results-list');
const apiError       = document.getElementById('api-error');
const noResults      = document.getElementById('no-results');
const selectedAddress = document.getElementById('selected-address');
const selectedDetail  = document.getElementById('selected-detail');

/* ===== Init ===== */
if (isLoggedIn()) { showPage('checker-page'); } else { showPage('login-page'); }

/* ===== LOGIN ===== */
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  // Clear previous errors
  loginError.classList.add('hidden');
  usernameError.textContent = '';
  passwordError.textContent = '';
  usernameInput.classList.remove('invalid');
  passwordInput.classList.remove('invalid');

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  let valid = true;
  if (!username) {
    usernameError.textContent = 'Username is required.';
    usernameInput.classList.add('invalid');
    valid = false;
  }
  if (!password) {
    passwordError.textContent = 'Password is required.';
    passwordInput.classList.add('invalid');
    valid = false;
  }
  if (!valid) return;

  // Simulate async auth (makes it easy to swap in a real API call)
  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in…';

  setTimeout(() => {
    if (validateCredentials(username, password)) {
      setLoggedIn(true);
      showPage('checker-page');
      addressInput.focus();
    } else {
      loginError.textContent = 'Invalid username or password. Please try again.';
      loginError.classList.remove('hidden');
      passwordInput.value = '';
      usernameInput.focus();
    }
    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign In';
  }, 400);
});

/* ===== LOGOUT ===== */
logoutBtn.addEventListener('click', () => {
  setLoggedIn(false);
  addressInput.value = '';
  hideResults();
  showPage('login-page');
  usernameInput.value = '';
  passwordInput.value = '';
});

/* ===== ADDRESS CHECKER ===== */
let debounceTimer = null;
const DEBOUNCE_MS = 350;
const MIN_CHARS   = 3;

addressInput.addEventListener('input', () => {
  const query = addressInput.value.trim();
  addressError.classList.add('hidden');
  addressInput.classList.remove('invalid');

  clearTimeout(debounceTimer);
  if (!query) { hideResults(); return; }

  if (query.length < MIN_CHARS) { hideResults(); return; }

  debounceTimer = setTimeout(() => searchAddress(query), DEBOUNCE_MS);
});

addressInput.addEventListener('blur', () => {
  const query = addressInput.value.trim();
  if (!query) {
    addressError.classList.remove('hidden');
    addressInput.classList.add('invalid');
  }
});

async function searchAddress(query) {
  hideResults();
  apiError.classList.add('hidden');
  noResults.classList.add('hidden');

  try {
    const params = buildSearchParams(query);

    const resp = await fetch(`${NOMINATIM_URL}?${params}`, {
      signal : AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });

    if (!resp.ok) throw new Error(`Nominatim error (${resp.status})`);

    const addresses = mapNominatimResults(await resp.json());

    if (addresses.length === 0) {
      noResults.classList.remove('hidden');
      return;
    }

    renderResults(addresses);
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      showApiError('The address service timed out. Please try again.');
    } else if (!navigator.onLine) {
      showApiError('You appear to be offline. Please check your connection.');
    } else {
      showApiError('Unable to reach the address service. Please try again later.');
    }
  }
}

function renderResults(addresses) {
  resultsList.innerHTML = '';
  addresses.forEach(addr => {
    const li = document.createElement('li');
    li.textContent = addr.fullAddress || addr.label || addr;
    li.dataset.dpid = addr.dpid || '';
    li.addEventListener('click', () => selectAddress(addr));
    resultsList.appendChild(li);
  });
  resultsContainer.classList.remove('hidden');
}

function selectAddress(addr) {
  hideResults();
  noResults.classList.add('hidden');
  addressInput.value = addr.fullAddress || addr.label || addr;
  const lines = [
    addr.fullAddress,
    addr.suburb    ? `Suburb: ${addr.suburb}`   : null,
    addr.city      ? `City: ${addr.city}`        : null,
    addr.postcode  ? `Postcode: ${addr.postcode}`: null,
    addr.dpid      ? `DPID: ${addr.dpid}`        : null,
  ].filter(Boolean);
  selectedDetail.innerHTML = lines.map(l => `<div>${escapeHtml(l)}</div>`).join('');
  selectedAddress.classList.remove('hidden');
}

function hideResults() {
  resultsContainer.classList.add('hidden');
  resultsList.innerHTML = '';
  selectedAddress.classList.add('hidden');
}

function showApiError(msg) {
  apiError.textContent = msg;
  apiError.classList.remove('hidden');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])
  );
}
