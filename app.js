const API = 'http://localhost:5000/api';

let state = {
  events: [
    {
      id: 1,
      title: "Tech Conference 2024",
      description: "Annual technology conference bringing together industry leaders and innovators.",
      date: "2024-12-15",
      location: "Convention Center",
      capacity: 500,
      registeredCount: 150,
      status: "upcoming",
      category: "Conference"
    },
    {
      id: 2,
      title: "AI Workshop",
      description: "Hands-on workshop exploring modern AI tools and techniques.",
      date: "2024-11-20",
      location: "Innovation Hub",
      capacity: 100,
      registeredCount: 75,
      status: "upcoming",
      category: "Workshop"
    }
  ],
  users: [],
  nextEventId: 3,
  nextUserId: 1,
  currentUser: null,
  editingEventId: null
};

function switchAuth(mode) {
  document.getElementById('login-form').classList.remove('active');
  document.getElementById('register-form').classList.remove('active');
  document.getElementById(mode + '-form').classList.add('active');
  clearErrors();
}

function clearErrors() {
  document.getElementById('login-error').textContent = '';
  document.getElementById('register-error').textContent = '';
}

function handleRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-password').value.trim();
  const errEl = document.getElementById('register-error');
  if (!name || !email || !pass) { errEl.textContent = 'All fields are required.'; return; }
  if (state.users.find(u => u.email === email)) { errEl.textContent = 'User already exists.'; return; }
  const user = { id: state.nextUserId++, name, email, password: pass };
  state.users.push(user);
  showToast('Account created! Please sign in.', 'success');
  switchAuth('login');
  document.getElementById('login-email').value = email;
}

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value.trim();
  const errEl = document.getElementById('login-error');
  const user  = state.users.find(u => u.email === email && u.password === pass);
  if (!user) { errEl.textContent = 'Invalid email or password.'; return; }
  loginUser(user);
}

function loginUser(user) {
  state.currentUser = user;
  document.getElementById('auth-overlay').classList.remove('active');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('user-name-display').textContent = user.name;
  document.getElementById('user-email-display').textContent = user.email;
  document.getElementById('user-avatar').textContent = user.name.charAt(0).toUpperCase();
  renderDashboard();
  showView('dashboard', document.querySelector('.nav-item'));
  showToast(`Welcome back, ${user.name}!`, 'success');
}

function handleLogout() {
  state.currentUser = null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-overlay').classList.add('active');
  switchAuth('login');
  clearErrors();
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
}

function showView(viewName, navEl) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('view-' + viewName).classList.add('active');
  if (navEl) navEl.classList.add('active');
  if (viewName === 'dashboard') renderDashboard();
  if (viewName === 'events')    renderEventsList();
  if (viewName === 'create') {
    state.editingEventId = null;
    resetForm();
    document.getElementById('form-title').textContent = 'New Event';
    document.getElementById('form-subtitle').textContent = 'Fill in the details below';
    document.getElementById('form-submit-btn').textContent = 'Create Event';
  }
}

function renderDashboard() {
  const events = state.events;
  document.getElementById('stat-total').textContent      = events.length;
  document.getElementById('stat-upcoming').textContent   = events.filter(e => e.status === 'upcoming').length;
  document.getElementById('stat-registered').textContent = events.reduce((s, e) => s + e.registeredCount, 0);
  document.getElementById('stat-categories').textContent = new Set(events.map(e => e.category)).size;
  const container = document.getElementById('dashboard-events');
  const recent = [...events].reverse().slice(0, 4);
  container.innerHTML = '';
  if (recent.length === 0) { container.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">No events yet.</p>'; return; }
  recent.forEach(e => container.appendChild(createEventCard(e)));
}

function renderEventsList() {
  const search   = document.getElementById('search-input').value.toLowerCase();
  const category = document.getElementById('filter-category').value;
  let events = state.events.filter(e => {
    const matchSearch = !search || e.title.toLowerCase().includes(search) || e.description.toLowerCase().includes(search) || e.location.toLowerCase().includes(search);
    const matchCat = !category || e.category === category;
    return matchSearch && matchCat;
  });
  const container = document.getElementById('events-list');
  const empty     = document.getElementById('events-empty');
  container.innerHTML = '';
  if (events.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  events.forEach(e => container.appendChild(createEventCard(e, true)));
}

function filterEvents() { renderEventsList(); }

function createEventCard(ev, showActions = false) {
  const pct = ev.capacity ? Math.round((ev.registeredCount / ev.capacity) * 100) : 0;
  const fillClass = pct >= 90 ? 'full' : pct >= 70 ? 'warn' : '';
  const statusClass = {upcoming:'upcoming',ongoing:'ongoing',completed:'completed',cancelled:'cancelled'}[ev.status] || 'upcoming';
  const barColor = {Conference:'',Workshop:'green',Seminar:'amber',Networking:'green',Other:''}[ev.category] || '';
  const card = document.createElement('div');
  card.className = 'event-card';
  card.innerHTML = `
    <div class="card-color-bar ${barColor}"></div>
    <div class="card-body">
      <div class="card-meta">
        <span class="badge badge-${statusClass}">${ev.status}</span>
        <span class="badge-cat">${ev.category}</span>
      </div>
      <div class="card-title">${escHtml(ev.title)}</div>
      <div class="card-desc">${escHtml(ev.description)}</div>
      <div class="card-details">
        <div class="card-detail">
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>
          ${formatDate(ev.date)}
        </div>
        <div class="card-detail">
          <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          ${escHtml(ev.location)}
        </div>
      </div>
      <div class="capacity-bar">
        <div class="capacity-label"><span>${ev.registeredCount} registered</span><span>${pct}% full</span></div>
        <div class="capacity-track"><div class="capacity-fill ${fillClass}" style="width:${pct}%"></div></div>
      </div>
    </div>
    ${showActions ? `
    <div class="card-footer">
      <button class="btn-icon" title="View" onclick="openModal(${ev.id}); event.stopPropagation();">
        <svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
      </button>
      <button class="btn-icon" title="Edit" onclick="editEvent(${ev.id}); event.stopPropagation();">
        <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button class="btn-icon danger" title="Delete" onclick="deleteEvent(${ev.id}); event.stopPropagation();">
        <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>
    </div>` : `
    <div class="card-footer">
      <button class="btn-icon" title="View" onclick="openModal(${ev.id}); event.stopPropagation();">
        <svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
      </button>
    </div>`}
  `;
  card.addEventListener('click', () => openModal(ev.id));
  return card;
}

function openModal(id) {
  const ev = state.events.find(e => e.id === id);
  if (!ev) return;
  const pct = ev.capacity ? Math.round((ev.registeredCount / ev.capacity) * 100) : 0;
  document.getElementById('modal-content').innerHTML = `
    <div class="card-meta" style="margin-bottom:4px;">
      <span class="badge badge-${ev.status}">${ev.status}</span>
      <span class="badge-cat">${ev.category}</span>
    </div>
    <div class="modal-event-title">${escHtml(ev.title)}</div>
    <p class="modal-desc">${escHtml(ev.description)}</p>
    <div class="modal-info-grid">
      <div class="modal-info-item"><label>Date</label><span>${formatDate(ev.date)}</span></div>
      <div class="modal-info-item"><label>Location</label><span>${escHtml(ev.location)}</span></div>
      <div class="modal-info-item"><label>Capacity</label><span>${ev.capacity} seats</span></div>
      <div class="modal-info-item"><label>Registered</label><span>${ev.registeredCount} (${pct}%)</span></div>
    </div>
    <div class="capacity-bar">
      <div class="capacity-label"><span>Registration progress</span><span>${pct}%</span></div>
      <div class="capacity-track"><div class="capacity-fill ${pct >= 90 ? 'full' : pct >= 70 ? 'warn' : ''}" style="width:${pct}%"></div></div>
    </div>
  `;
  document.getElementById('event-modal').classList.remove('hidden');
}

function closeModal() { document.getElementById('event-modal').classList.add('hidden'); }
document.getElementById('event-modal').addEventListener('click', function(e) { if (e.target === this) closeModal(); });

function resetForm() {
  ['ev-title','ev-desc','ev-date','ev-location','ev-capacity'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('ev-category').value = 'Conference';
  document.getElementById('ev-status').value = 'upcoming';
  document.getElementById('edit-id').value = '';
  document.getElementById('form-error').textContent = '';
}

function handleSubmitEvent() {
  const title    = document.getElementById('ev-title').value.trim();
  const desc     = document.getElementById('ev-desc').value.trim();
  const date     = document.getElementById('ev-date').value;
  const location = document.getElementById('ev-location').value.trim();
  const capacity = parseInt(document.getElementById('ev-capacity').value) || 100;
  const category = document.getElementById('ev-category').value;
  const status   = document.getElementById('ev-status').value;
  const errEl    = document.getElementById('form-error');
  if (!title || !desc || !date || !location) { errEl.textContent = 'Please fill in all required fields.'; return; }
  if (state.editingEventId) {
    const idx = state.events.findIndex(e => e.id === state.editingEventId);
    if (idx !== -1) { state.events[idx] = { ...state.events[idx], title, description: desc, date, location, capacity, category, status }; }
    showToast('Event updated successfully.', 'success');
    state.editingEventId = null;
  } else {
    state.events.push({ id: state.nextEventId++, title, description: desc, date, location, capacity, registeredCount: 0, status, category, createdAt: new Date().toISOString() });
    showToast('Event created successfully!', 'success');
  }
  resetForm();
  showView('events', document.querySelectorAll('.nav-item')[1]);
}

function cancelForm() {
  state.editingEventId = null;
  resetForm();
  showView('events', document.querySelectorAll('.nav-item')[1]);
}

function editEvent(id) {
  const ev = state.events.find(e => e.id === id);
  if (!ev) return;
  state.editingEventId = id;
  document.getElementById('ev-title').value    = ev.title;
  document.getElementById('ev-desc').value     = ev.description;
  document.getElementById('ev-date').value     = ev.date;
  document.getElementById('ev-location').value = ev.location;
  document.getElementById('ev-capacity').value = ev.capacity;
  document.getElementById('ev-category').value = ev.category;
  document.getElementById('ev-status').value   = ev.status;
  document.getElementById('form-title').textContent    = 'Edit Event';
  document.getElementById('form-subtitle').textContent = `Editing: ${ev.title}`;
  document.getElementById('form-submit-btn').textContent = 'Save Changes';
  const navEl = document.querySelectorAll('.nav-item')[2];
  showView('create', navEl);
  navEl.classList.remove('active');
}

function deleteEvent(id) {
  const ev = state.events.find(e => e.id === id);
  if (!ev) return;
  if (!confirm(`Delete "${ev.title}"? This cannot be undone.`)) return;
  state.events = state.events.filter(e => e.id !== id);
  showToast('Event deleted.', 'error');
  renderEventsList();
  renderDashboard();
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str || ''));
  return d.innerHTML;
}

let toastTimer;
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

(function boot() {
  const demoUser = { id: 0, name: 'Demo User', email: 'demo@eventos.io', password: 'demo123' };
  state.users.push(demoUser);
  document.getElementById('login-email').value    = demoUser.email;
  document.getElementById('login-password').value = demoUser.password;
})();