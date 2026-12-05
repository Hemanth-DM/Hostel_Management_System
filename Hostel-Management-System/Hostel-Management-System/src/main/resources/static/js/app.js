const API = '/api/v1/hostel-students';
let TOTAL = 0, deleteId = null;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '₹' + Number(n).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const modal = id => bootstrap.Modal.getOrCreateInstance($(id));
const alertBox = (id, msg) => { $(id).innerHTML = msg ? `<div class="alert alert-danger py-2">${esc(msg)}</div>` : ''; };

function show(id) {
  ['home', 'addSec', 'viewSec', 'reportSec'].forEach(s => $(s).classList.add('d-none'));
  $(id).classList.remove('d-none');
  document.body.classList.toggle('home-mode', id === 'home');
  window.scrollTo(0, 0);
}

// fetch wrapper: handles 204 No Content and JSON error messages
async function api(url, opts) {
  const res = await fetch(url, Object.assign({cache: 'no-store'}, opts));
  if (!res.ok) {
    let m = 'Something went wrong';
    try { m = (await res.json()).message || m; } catch (e) {}
    throw new Error(m);
  }
  return res.status === 204 ? null : res.json();
}
const jsonOpts = (method, body) => ({method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

/* ---------- init ---------- */
async function init() {
  await fillRooms('r2_room', {allowFull: true});
  try { TOTAL = Number((await api(API + '/total-fees')).totalFees); } catch (e) {}
  ['a_paid', 'e_paid', 'r1_amt'].forEach(i => { $(i).max = maxFees(); });
}

/* ---------- ROOM DROPDOWNS: A-101 (1/3) ... D-404 (0/3) ----------
   The 16 rooms are built here, so the list is always visible.
   Occupancy is counted from the students already saved. */
const ROOM_CAPACITY = 3;
const ROOM_LIST = Array.from({length: 16}, (_, i) => 'ABCD'[Math.floor(i / 4)] + '-' + ((Math.floor(i / 4) + 1) * 100 + (i % 4) + 1));   // A-101..A-104, B-201..B-204, C-301..C-304, D-401..D-404

async function fillRooms(selectId, opts = {}) {
  const sel = $(selectId);
  const keep = opts.current !== undefined ? opts.current : sel.value;
  const counts = {};
  try { (await api(API)).forEach(st => { counts[st.roomNumber] = (counts[st.roomNumber] || 0) + 1; }); } catch (e) {}
  let h = '<option value="">Select room</option>';
  ['A', 'B', 'C', 'D'].forEach(block => {
    h += `<optgroup label="BLOCK ${block}">`;
    ROOM_LIST.filter(r => r.startsWith(block + '-')).forEach(r => {
      const occ = counts[r] || 0;
      const isFull = occ >= ROOM_CAPACITY;
      const mine = r === opts.current;                       // student's own room stays selectable
      const disabled = isFull && !mine && !opts.allowFull;
      h += `<option value="${r}"${disabled ? ' disabled' : ''}>${r} (${occ}/${ROOM_CAPACITY})${isFull ? ' - Full' : ''}</option>`;
    });
    h += '</optgroup>';
  });
  sel.innerHTML = h;
  sel.value = keep;
  if (sel.value !== keep) sel.value = '';
}


/* ---------- INPUT RULES (addEventListener) ----------
   1. Student name : only a-z / A-Z (single spaces between words). Anything else is blocked
                     while typing, on paste and on drop - it never even enters the box.
   2. Fees paid    : number from 0 up to the total fees, never above 50000, never negative.
   3. Admission date (Add form only): today or a future date. Past dates are blocked.
   Reports use rule 2 for the pending-fees amount. The report date range stays unrestricted. */
const MAX_FEES = 50000;
const maxFees = () => Math.min(TOTAL || MAX_FEES, MAX_FEES);
const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

/* keeps letters only; one space between words; no space at the start */
const cleanName = v => v.replace(/[^A-Za-z ]/g, '').replace(/^ +/, '').replace(/ {2,}/g, ' ');

function setHint(input, msg) {
  let h = input.parentElement.querySelector('.live-hint');
  if (!h) { h = document.createElement('div'); h.className = 'live-hint small text-warning mt-1'; input.parentElement.appendChild(h); }
  h.textContent = msg || '';
  clearTimeout(h._t);
  if (msg) h._t = setTimeout(() => { h.textContent = ''; }, 2500);
}

function nameGuard(input) {
  // typed characters: stop the wrong one before it is inserted
  input.addEventListener('beforeinput', e => {
    if (e.inputType && e.inputType.startsWith('delete')) return;
    if (e.data == null) return;                                   // paste/drop handled in "input"
    const start = input.selectionStart, end = input.selectionEnd;
    const next = input.value.slice(0, start) + e.data + input.value.slice(end);
    if (next !== cleanName(next)) {
      e.preventDefault(); setHint(input, 'Only letters (a-z, A-Z) are allowed.');
    }
  });
  // paste / drop / autofill / mobile keyboards: clean whatever got in
  input.addEventListener('input', () => {
    const c = cleanName(input.value);
    if (c !== input.value) { input.value = c; setHint(input, 'Only letters (a-z, A-Z) are allowed.'); }
  });
  input.addEventListener('blur', () => { input.value = cleanName(input.value).trim(); });
}

function feesGuard(input, after) {
  input.max = maxFees(); input.min = 0;
  input.addEventListener('keydown', e => {                       // no minus, plus or exponent
    if (['-', '+', 'e', 'E'].includes(e.key)) { e.preventDefault(); setHint(input, 'Negative or invalid values are not allowed.'); }
  });
  input.addEventListener('input', () => {
    let v = input.value;
    if (v === '') { if (after) after(); return; }
    if (/[^0-9.]/.test(v) || Number(v) < 0) { v = v.replace(/[^0-9.]/g, ''); input.value = v; }
    if (Number(v) > maxFees()) { input.value = maxFees(); setHint(input, 'Fees paid cannot be more than ' + money(maxFees()) + '.'); }
    if (after) after();
  });
  input.addEventListener('wheel', () => input.blur(), {passive: true});   // scroll wheel cannot push it below 0
}

function pastDateGuard(input) {
  input.min = todayStr();
  const check = () => {
    if (input.value && input.value < todayStr()) { input.value = todayStr(); setHint(input, 'Past dates are not allowed.'); }
  };
  input.addEventListener('change', check);
  input.addEventListener('blur', check);
}

nameGuard($('a_name'));  nameGuard($('e_name'));
feesGuard($('a_paid'), () => calc('a'));
feesGuard($('e_paid'), () => calc('e'));
feesGuard($('r1_amt'));                        // report 1: pending-fees amount
pastDateGuard($('a_date'));                    // Add form only (Edit + report dates are not restricted)

/* pending = total - paid (live preview; the server recalculates on save) */
function calc(p) {
  const paid = $(p + '_paid').value === '' ? 0 : Number($(p + '_paid').value);
  $(p + '_pend').value = money(Math.max(TOTAL - paid, 0));
}

/* ---------- table ---------- */
function table(list, actions) {
  if (!list.length) return '<div class="text-muted mt-3">No records found.</div>';
  let h = `<div class="table-responsive"><table class="table table-hover align-middle mb-0"><thead><tr>
    <th>ID</th><th>Name</th><th>Room</th><th>Admission</th><th>Total</th><th>Paid</th><th>Pending</th>${actions ? '<th>Actions</th>' : ''}</tr></thead><tbody>`;
  list.forEach(s => {
    const pend = Number(s.pendingFees);
    h += `<tr><td><span class="id-badge">#${s.studentId}</span></td>
      <td><div class="d-flex align-items-center gap-2"><span class="avatar">${esc((s.studentName.trim()[0] || '?').toUpperCase())}</span>${esc(s.studentName)}</div></td>
      <td><span class="room-chip"><i class="bi bi-door-open"></i> ${esc(s.roomNumber)}</span></td>
      <td>${s.admissionDate}</td><td>${money(s.totalFees)}</td><td>${money(s.feesPaid)}</td>
      <td><span class="badge rounded-pill ${pend > 0 ? 'text-bg-danger' : 'text-bg-success'}">${pend > 0 ? money(pend) : 'Cleared'}</span></td>`;
    if (actions) h += `<td class="text-nowrap"><button class="btn btn-sm btn-outline-primary" onclick="editStudent(${s.studentId})"><i class="bi bi-pencil-square"></i></button>
      <button class="btn btn-sm btn-outline-danger" onclick="confirmDelete(${s.studentId})"><i class="bi bi-trash"></i></button></td>`;
    h += '</tr>';
  });
  return h + '</tbody></table></div>';
}
const result = l => `<div class="count">${l.length} student(s) found</div>` + table(l, false);

/* ---------- ADD ---------- */
/* show the Student ID that the database will assign to the next record */
async function loadNextId() {
  try { $('a_id').value = '#' + (await api(API + '/next-id')).nextId; }
  catch (e) { $('a_id').value = 'Unable to fetch ID'; }
}
function openAdd() {
  loadNextId(); fillRooms('a_room');
  $('a_date').min = todayStr();
  if (!$('a_date').value || $('a_date').value < todayStr()) $('a_date').value = todayStr();
  $('a_total').value = money(TOTAL);
  $('a_paid').max = maxFees();
  calc('a'); alertBox('a_alert', '');
}
$('addForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  $('a_name').value = cleanName($('a_name').value).trim();
  if ($('a_date').value && $('a_date').value < todayStr()) $('a_date').setCustomValidity('Past dates are not allowed.');
  else $('a_date').setCustomValidity('');
  f.classList.add('was-validated');
  if (!f.checkValidity()) return;
  alertBox('a_alert', '');
  try {
    const saved = await api(API, jsonOpts('POST', {
      studentName: $('a_name').value, roomNumber: $('a_room').value,
      admissionDate: $('a_date').value, feesPaid: Number($('a_paid').value)}));
    // read the row back from hostel_db so the displayed ID is the real primary key stored in the table
    const fromDb = await api(API + '/' + saved.studentId);
    f.reset(); f.classList.remove('was-validated'); fillRooms('a_room');
    $('a_date').value = todayStr();
    loadNextId(); calc('a');
    $('saved_id').textContent = '#' + fromDb.studentId;
    $('saved_name').textContent = fromDb.studentName;
    $('saved_room').textContent = fromDb.roomNumber;
    $('saved_pend').textContent = money(fromDb.pendingFees);
    modal('savedModal').show();
  } catch (err) { alertBox('a_alert', err.message); }
});

/* ---------- VIEW ---------- */
async function loadAll() {
  try { $('v_table').innerHTML = table(await api(API), true); }
  catch (e) { $('v_table').innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; }
}

/* ---------- DELETE (confirmation popup) ---------- */
function confirmDelete(id) { deleteId = id; $('del_id').textContent = '#' + id; modal('deleteModal').show(); }
async function doDelete() {
  try { await api(API + '/' + deleteId, {method: 'DELETE'}); modal('deleteModal').hide(); loadAll(); }
  catch (e) { alert(e.message); }
}

/* ---------- EDIT (ID locked) ---------- */
async function editStudent(id) {
  try {
    const s = await api(API + '/' + id);
    $('editForm').classList.remove('was-validated'); alertBox('e_alert', '');
    $('e_id').value = '#' + s.studentId; $('editForm').dataset.id = s.studentId;
    await fillRooms('e_room', {current: s.roomNumber});
    $('e_name').value = s.studentName; $('e_date').value = s.admissionDate;
    $('e_total').value = money(TOTAL); $('e_paid').value = s.feesPaid; $('e_paid').max = maxFees();
    calc('e'); modal('editModal').show();
  } catch (e) { alert(e.message); }
}
$('editForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  $('e_name').value = cleanName($('e_name').value).trim();
  f.classList.add('was-validated');
  if (!f.checkValidity()) return;
  try {
    await api(API + '/' + f.dataset.id, jsonOpts('PUT', {
      studentName: $('e_name').value, roomNumber: $('e_room').value,
      admissionDate: $('e_date').value, feesPaid: Number($('e_paid').value)}));
    modal('editModal').hide(); loadAll();
  } catch (err) { alertBox('e_alert', err.message); }
});

/* ---------- REPORTS: Show opens a result popup AND its own URL ---------- */
const REPORTS = {
  '/reports/pending-fees': {
    title: 'Students with pending fees',
    valid: q => q.get('amount') !== null && q.get('amount') !== '' && !isNaN(q.get('amount')),
    sub:   q => 'Pending fees greater than ' + money(q.get('amount')),
    api:   q => API + '/reports/pending-fees?' + new URLSearchParams({amount: q.get('amount')}),
    fill:  q => { $('r1_amt').value = q.get('amount'); }
  },
  '/reports/room': {
    title: 'Students in a particular room',
    valid: q => (q.get('roomNo') || '').trim() !== '',
    sub:   q => 'Room number: ' + q.get('roomNo').trim(),
    api:   q => API + '/reports/room?' + new URLSearchParams({roomNo: q.get('roomNo').trim()}),
    fill:  q => { $('r2_room').value = q.get('roomNo'); }
  },
  '/reports/admissions': {
    title: 'Students admitted in a period',
    valid: q => !!q.get('start') && !!q.get('end'),
    sub:   q => 'From ' + q.get('start') + ' to ' + q.get('end'),
    api:   q => API + '/reports/admissions?' + new URLSearchParams({start: q.get('start'), end: q.get('end')}),
    fill:  q => { $('r3_s').value = q.get('start'); $('r3_e').value = q.get('end'); }
  }
};
const openReportUrl = (path, params) =>
  go(path + '?' + new URLSearchParams(params), {state: {fromReports: true}});

$('r1_form').addEventListener('submit', e => { e.preventDefault(); if ($('r1_amt').value === '' || Number($('r1_amt').value) < 0 || Number($('r1_amt').value) > maxFees()) { $('r1_amt').reportValidity(); return; } openReportUrl('/reports/pending-fees', {amount: $('r1_amt').value}); });
$('r2_form').addEventListener('submit', e => { e.preventDefault(); openReportUrl('/reports/room', {roomNo: $('r2_room').value.trim()}); });
$('r3_form').addEventListener('submit', e => { e.preventDefault(); openReportUrl('/reports/admissions', {start: $('r3_s').value, end: $('r3_e').value}); });

/* closing the result popup (Back to Reports / Esc / click outside) returns the URL to /reports */
$('reportModal').addEventListener('hidden.bs.modal', () => {
  if (!location.pathname.startsWith('/reports/')) return;
  if (history.state && history.state.fromReports) history.back();
  else go('/reports', {replace: true});
});

/* ---------- ROUTER: every page has its own URL ----------
   /dashboard            Dashboard
   /add-student          Add Student
   /view-students        View Students
   /reports              Reports
   /reports/pending-fees?amount=1000
   /reports/room?roomNo=101
   /reports/admissions?start=2026-01-01&end=2026-12-31
------------------------------------------------------------ */
const BASE_TITLE = 'Hostel Management System';
const PAGES = {
  '/dashboard':     {sec: 'home',      title: 'Dashboard'},
  '/add-student':   {sec: 'addSec',    title: 'Add Student'},
  '/view-students': {sec: 'viewSec',   title: 'View Students'},
  '/reports':       {sec: 'reportSec', title: 'Reports'}
};

function go(path, opts = {}) {
  history[opts.replace ? 'replaceState' : 'pushState'](opts.state || null, '', path);
  return route();
}

let routeToken = 0;
async function route() {
  const token = ++routeToken;
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const q = new URLSearchParams(location.search);

  const rep = REPORTS[path];
  if (rep) {                                   // report result URL
    if (!rep.valid(q)) return go('/reports', {replace: true});
    show('reportSec'); rep.fill(q); fillRooms('r2_room', {allowFull: true});
    document.title = rep.title + ' | ' + BASE_TITLE;
    $('rep_title').textContent = rep.title;
    $('rep_sub').textContent = rep.sub(q);
    $('rep_body').innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
    modal('reportModal').show();
    try { const data = await api(rep.api(q)); if (token === routeToken) $('rep_body').innerHTML = result(data); }
    catch (err) { if (token === routeToken) $('rep_body').innerHTML = `<div class="alert alert-danger py-2 mb-0">${esc(err.message)}</div>`; }
    return;
  }

  const page = PAGES[path];
  if (!page) return go('/dashboard', {replace: true});   // "/" or unknown -> dashboard
  const rm = bootstrap.Modal.getInstance($('reportModal')); if (rm) rm.hide();
  show(page.sec);
  document.title = page.title + ' | ' + BASE_TITLE;
  if (page.sec === 'addSec') openAdd();
  if (page.sec === 'viewSec') loadAll();
  if (page.sec === 'reportSec') fillRooms('r2_room', {allowFull: true});   // refresh room counts every time Reports opens
}
window.addEventListener('popstate', route);

init().then(route);
