/* PawPal single-page front end. Talks to api.php with fetch(); no page reloads. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me = null, shelters = [];

async function api(action, data, qs = {}) {
  const url = 'api.php?' + new URLSearchParams({ action, ...qs });
  const r = await fetch(url, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {});
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
function toast(msg, ok = true) {
  const t = $('#toast'); t.textContent = msg; t.className = ok ? 'ok' : 'err'; t.style.display = 'block';
  clearTimeout(t.h); t.h = setTimeout(() => t.style.display = 'none', 3800);
}
async function run(fn) { try { return await fn(); } catch (e) { toast(e.message, false); } }
const badge = s => `<span class="badge ${s === 'Medical Hold' ? 'Medical' : s}">${esc(s)}</span>`;

/* ---------- generic form dialog ---------- */
function formDialog(title, fields, submitLabel, onSubmit, extra = '') {
  const d = $('#dlg');
  d.innerHTML = `<h2>${esc(title)}</h2>${extra}<form class="form" method="dialog">` + fields.map(f => {
    if (f.type === 'select') return `<label>${f.label}<select name="${f.name}">${f.options.map(o => `<option ${o == f.value ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    if (f.type === 'checkbox') return `<label class="chk"><input type="checkbox" name="${f.name}" ${f.value ? 'checked' : ''}> ${f.label}</label>`;
    if (f.type === 'textarea') return `<label>${f.label}<textarea name="${f.name}" rows="3">${esc(f.value || '')}</textarea></label>`;
    return `<label>${f.label}<input name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" ${f.req ? 'required' : ''} ${f.readonly ? 'readonly' : ''} ${f.min !== undefined ? 'min="' + f.min + '"' : ''}></label>`;
  }).join('') + `<div class="btns"><button type="button" class="sec" id="dx">Cancel</button><button>${submitLabel}</button></div></form>`;
  d.showModal();
  $('#dx').onclick = () => d.close();
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const data = {};
    new FormData(e.target).forEach((v, k) => data[k] = v);
    fields.filter(f => f.type === 'checkbox').forEach(f => data[f.name] = e.target[f.name].checked);
    const ok = await run(() => onSubmit(data));
    if (ok !== undefined) d.close();
  };
}

/* ---------- navigation ---------- */
function nav() {
  const l = (h, t) => `<a href="#${h}" class="${location.hash.slice(1) === h ? 'on' : ''}">${t}</a>`;
  let h = l('browse', 'Browse Animals');
  if (me?.role === 'adopter') h += l('myapps', 'My Applications');
  if (me?.role === 'staff') h += l('manage', 'Manage Animals') + l('apps', 'Applications') + l('reports', 'Reports') + l('team', 'Team');
  h += '<span class="sp"></span>';
  h += me ? `<span style="padding:6px 8px">${esc(me.name)} (${me.role}${me.shelter ? ' @ ' + esc(me.shelter) : ''})</span><a href="#" id="lo">Log out</a>` : l('login', 'Log in / Register');
  $('#nav').innerHTML = h;
  if (me) $('#lo').onclick = async e => { e.preventDefault(); await api('logout', {}); me = null; location.hash = 'browse'; route(); };
}
async function route() {
  nav();
  const r = location.hash.slice(1) || 'browse';
  const v = { browse, login, myapps, manage, apps, reports, team }[r] || browse;
  const needs = { myapps: 'adopter', manage: 'staff', apps: 'staff', reports: 'staff', team: 'staff' }[r];
  if (needs && me?.role !== needs) { $('#view').innerHTML = `<div class="empty">Please <a href="#login">log in</a> as ${needs} to view this page.</div>`; return; }
  await run(v);
}
window.addEventListener('hashchange', route);

/* ---------- browse (public) ---------- */
async function browse() {
  if (!shelters.length) shelters = await api('shelters');
  $('#view').innerHTML = `<h1>Find your new best friend</h1>
  <form class="bar" id="f">
    <label>Species<select name="species"><option value="">Any</option><option>Dog</option><option>Cat</option><option>Rabbit</option></select></label>
    <label>Breed<input name="breed" placeholder="e.g. retriever"></label>
    <label>Max age (years)<input name="max_age" type="number" min="0" style="width:110px"></label>
    <label>Shelter<select name="shelter_id"><option value="">Any</option>${shelters.map(s => `<option value="${s.shelter_id}">${esc(s.name)}</option>`).join('')}</select></label>
    <button>Search</button><button type="reset" class="sec" id="rs">Clear</button></form>
  <div id="res"></div>`;
  const load = async () => {
    const qs = Object.fromEntries([...new FormData($('#f'))].filter(([, v]) => v !== ''));
    const list = await api('animals', null, qs);
    $('#res').innerHTML = list.length ? `<div class="grid">${list.map(a => `<div class="card"><h3>${esc(a.name)}</h3>
      <div>${esc(a.species)} &middot; ${esc(a.breed || 'Unknown breed')}</div><div class="muted">${a.age} yr &middot; ${esc(a.sex)} &middot; ${esc(a.shelter)}</div>
      <div class="row"><button class="sm" data-id="${a.animal_id}">View profile</button></div></div>`).join('')}</div>`
      : '<div class="empty">No available animals match your search.</div>';
    document.querySelectorAll('[data-id]').forEach(b => b.onclick = () => profile(b.dataset.id));
  };
  $('#f').onsubmit = e => { e.preventDefault(); run(load); };
  $('#rs').onclick = () => setTimeout(() => run(load));
  await load();
}
async function profile(id) {
  const a = await api('animal', null, { id });
  const d = $('#dlg');
  let action = '<span class="muted">Log in as an adopter to apply.</span>';
  if (me?.role === 'adopter') {
    if (a.my_application) action = `You applied: ${badge(a.my_application)}` + (a.my_application === 'Pending' ? ' <button class="sm bad" id="wd">Withdraw</button>' : '');
    else if (a.status === 'Available') action = '<button id="ap">Apply to adopt</button>';
    else action = '<span class="muted">Not accepting applications.</span>';
  } else if (me?.role === 'staff') action = '<span class="muted">Staff accounts cannot apply.</span>';
  d.innerHTML = `<h2>${esc(a.name)} ${badge(a.status)}</h2>
    <p>${esc(a.species)} &middot; ${esc(a.breed || 'Unknown breed')} &middot; ${a.age} yr &middot; ${esc(a.sex)}<br><span class="muted">At the shelter since ${esc(a.intake_date)}</span></p>
    <p><b>${esc(a.shelter)}</b><br>${esc(a.address)}<br>${esc(a.shelter_phone || '')}</p>
    <div class="btns" style="display:flex;gap:8px;align-items:center;justify-content:space-between">${action}<button class="sec" id="cl">Close</button></div>`;
  d.showModal(); $('#cl').onclick = () => d.close();
  if ($('#ap')) $('#ap').onclick = () => run(async () => { await api('apply', { animal_id: id }); toast('Application submitted'); d.close(); });
  if ($('#wd')) $('#wd').onclick = () => run(async () => { await api('withdraw', { animal_id: id }); toast('Application withdrawn'); d.close(); });
}

/* ---------- login / register ---------- */
function login() {
  $('#view').innerHTML = `<div class="narrow"><div class="tabs"><button id="t1" class="on">Log in</button><button id="t2">Register as adopter</button></div>
  <div class="card"><form class="form" id="lf">
    <label>Email<input name="email" type="email" required></label><label>Password<input name="password" type="password" required></label>
    <label>Log in as<select name="role"><option value="adopter">Adopter</option><option value="staff">Staff member</option></select></label>
    <button>Log in</button></form>
  <form class="form" id="rf" style="display:none">
    <label>Full name<input name="name" required></label><label>Email<input name="email" type="email" required></label>
    <label>Phone<input name="phone"></label><label>Password (min 8 characters)<input name="password" type="password" minlength="8" required></label>
    <label>Housing<select name="housing_type"><option>House</option><option>Apartment</option><option>Other</option></select></label>
    <label class="chk"><input type="checkbox" name="has_other_pets"> I have other pets at home</label><button>Create account</button></form></div></div>`;
  const sw = a => { $('#lf').style.display = a ? '' : 'none'; $('#rf').style.display = a ? 'none' : ''; $('#t1').className = a ? 'on' : ''; $('#t2').className = a ? '' : 'on'; };
  $('#t1').onclick = () => sw(true); $('#t2').onclick = () => sw(false);
  const submit = (action, form) => form.onsubmit = e => { e.preventDefault(); run(async () => {
    const d = Object.fromEntries(new FormData(form)); if (action === 'register') d.has_other_pets = form.has_other_pets.checked;
    me = (await api(action, d)).user; toast('Welcome, ' + me.name); location.hash = me.role === 'staff' ? 'manage' : 'browse'; route(); }); };
  submit('login', $('#lf')); submit('register', $('#rf'));
}

/* ---------- adopter: my applications ---------- */
async function myapps() {
  const l = await api('my_applications');
  $('#view').innerHTML = `<h1>My applications</h1>` + (l.length ? `<table><tr><th>Animal</th><th>Shelter</th><th>Applied</th><th>Status</th><th>Outcome</th><th></th></tr>${l.map(a => `<tr>
    <td><b>${esc(a.animal)}</b><br><span class="muted">${esc(a.species)} &middot; ${esc(a.breed || '')}</span></td><td>${esc(a.shelter)}</td><td>${esc(a.application_date)}</td><td>${badge(a.app_status)}</td>
    <td>${a.adopted_by_me ? `Adopted on ${esc(a.adoption_date)} (fee $${esc(a.fee)})` : badge(a.animal_status)}</td>
    <td>${a.app_status === 'Pending' ? `<button class="sm bad" data-w="${a.animal_id}">Withdraw</button>` : ''}</td></tr>`).join('')}</table>` : '<div class="empty">You have not applied for any animals yet.</div>');
  document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => run(async () => { await api('withdraw', { animal_id: b.dataset.w }); toast('Application withdrawn'); myapps(); }));
}

/* ---------- staff: manage animals ---------- */
const animalFields = a => [
  { name: 'name', label: 'Name', value: a?.name, req: true }, { name: 'species', label: 'Species', value: a?.species, req: true },
  { name: 'breed', label: 'Breed', value: a?.breed }, { name: 'age', label: 'Age (years)', type: 'number', value: a?.age ?? 1, req: true },
  { name: 'sex', label: 'Sex', type: 'select', options: ['Male', 'Female', 'Unknown'], value: a?.sex },
  ...(['Available', 'Medical Hold'].includes(a?.status ?? 'Available') ? [{ name: 'status', label: 'Status', type: 'select', options: ['Available', 'Medical Hold'], value: a?.status }] : [])];
async function manage() {
  const st = $('#view').dataset.st || 'all';
  const l = await api('animals', null, { mine: 1, status: st });
  $('#view').innerHTML = `<h1>Animals at ${esc(me.shelter)}</h1><div class="bar"><label>Status<select id="st">${['all', 'Available', 'Reserved', 'Adopted', 'Medical Hold'].map(s => `<option ${s === st ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
  <button id="add">+ Add animal</button></div>
  <table><tr><th>ID</th><th>Name</th><th>Species / breed</th><th>Age</th><th>Status</th><th>Adoption</th><th>Actions</th></tr>${l.map(a => `<tr><td>${a.animal_id}</td><td><b>${esc(a.name)}</b></td>
  <td>${esc(a.species)} / ${esc(a.breed || '-')}</td><td>${a.age}</td><td>${badge(a.status)}</td><td>${a.adopter ? esc(a.adopter) + '<br><span class="muted">' + esc(a.adoption_date) + ' &middot; $' + esc(a.fee) + '</span>' : ''}</td>
  <td class="act"><button class="sm sec" data-e="${a.animal_id}">Edit</button> <button class="sm sec" data-m="${a.animal_id}">Medical</button>
  ${a.status === 'Reserved' ? `<button class="sm ok" data-r="${a.animal_id}">Record adoption</button> ` : ''}${a.status !== 'Adopted' ? `<button class="sm bad" data-d="${a.animal_id}">Delete</button>` : ''}</td></tr>`).join('')}</table>`;
  const byId = id => l.find(a => a.animal_id == id);
  $('#st').onchange = e => { $('#view').dataset.st = e.target.value; run(manage); };
  $('#add').onclick = () => formDialog('Add animal', animalFields(null), 'Save', async d => { await api('animal_add', d); toast('Animal added'); manage(); });
  document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const a = byId(b.dataset.e);
    formDialog('Edit ' + a.name, animalFields(a), 'Update', async d => { await api('animal_update', { ...d, animal_id: a.animal_id }); toast('Animal updated'); manage(); }); });
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const a = byId(b.dataset.d);
    if (confirm(`Delete ${a.name}? Its medical records and applications will be deleted too.`)) run(async () => { await api('animal_delete', { animal_id: a.animal_id }); toast(a.name + ' deleted'); manage(); }); });
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => run(() => medical(b.dataset.m)));
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const a = byId(b.dataset.r);
    formDialog('Record adoption: ' + a.name, [{ name: 'fee', label: 'Adoption fee ($)', type: 'number', min: 0, req: true }, { name: 'adoption_date', label: 'Adoption date', type: 'date', value: new Date().toISOString().slice(0, 10) }], 'Record adoption',
      async d => { await api('record_adoption', { ...d, animal_id: a.animal_id }); toast(a.name + ' adopted!'); manage(); }); });
}
async function medical(id) {
  const m = await api('medical_list', null, { animal_id: id });
  const d = $('#dlg');
  d.style.width = 'min(760px,94vw)';
  d.innerHTML = `<h2>Medical records: ${esc(m.animal)}</h2>${m.records.length ? `<table><tr><th>Date</th><th>Vet</th><th>Treatment</th><th>Notes</th><th></th></tr>${m.records.map(r => `<tr><td>${esc(r.record_date)}</td><td>${esc(r.vet_name)}</td><td>${esc(r.treatment)}</td><td>${esc(r.notes || '')}</td>
    <td class="act"><button class="sm sec" data-ed="${esc(r.record_date)}">Edit</button> <button class="sm bad" data-del="${esc(r.record_date)}">Del</button></td></tr>`).join('')}</table>` : '<p class="muted">No records yet.</p>'}
    <div class="btns" style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="addm">+ Add record</button><button class="sec" id="cl">Close</button></div>`;
  d.showModal(); $('#cl').onclick = () => { d.close(); d.style.width = ''; };
  const rf = (r) => [{ name: 'record_date', label: 'Record date', type: 'date', value: r?.record_date || new Date().toISOString().slice(0, 10), req: true, readonly: !!r },
    { name: 'vet_name', label: 'Veterinarian', value: r?.vet_name || 'Dr. ' + me.name, req: true }, { name: 'treatment', label: 'Treatment', value: r?.treatment, req: true }, { name: 'notes', label: 'Notes', type: 'textarea', value: r?.notes }];
  $('#addm').onclick = () => formDialog('Add medical record', rf(), 'Save', async x => { await api('medical_add', { ...x, animal_id: id }); toast('Record added'); medical(id); });
  document.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const r = m.records.find(x => x.record_date === b.dataset.ed);
    formDialog('Edit record', rf(r), 'Update', async x => { await api('medical_update', { ...x, animal_id: id }); toast('Record updated'); medical(id); }); });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => confirm('Delete this record?') && run(async () => { await api('medical_delete', { animal_id: id, record_date: b.dataset.del }); toast('Record deleted'); medical(id); }));
}

/* ---------- staff: applications ---------- */
async function apps() {
  const st = $('#view').dataset.ast ?? 'Pending';
  const l = await api('staff_applications', null, st ? { status: st } : {});
  $('#view').innerHTML = `<h1>Applications for ${esc(me.shelter)}</h1><div class="bar"><label>Status<select id="st">${['', 'Pending', 'Approved', 'Rejected', 'Withdrawn'].map(s => `<option value="${s}" ${s === st ? 'selected' : ''}>${s || 'All'}</option>`).join('')}</select></label></div>
  ${l.length ? `<table><tr><th>Animal</th><th>Applicant</th><th>Housing</th><th>Other pets</th><th>Applied</th><th>Status</th><th></th></tr>${l.map(a => `<tr><td><b>${esc(a.animal)}</b><br>${badge(a.animal_status)}</td>
  <td>${esc(a.applicant)}<br><span class="muted">${esc(a.email)}</span></td><td>${esc(a.housing_type)}</td><td>${a.has_other_pets ? 'Yes' : 'No'}</td><td>${esc(a.application_date)}</td><td>${badge(a.app_status)}</td>
  <td class="act">${a.app_status === 'Pending' ? `<button class="sm ok" data-a="${a.adopter_id},${a.animal_id},approve">Approve</button> <button class="sm bad" data-a="${a.adopter_id},${a.animal_id},reject">Reject</button>` : ''}</td></tr>`).join('')}</table>` : '<div class="empty">No applications.</div>'}`;
  $('#st').onchange = e => { $('#view').dataset.ast = e.target.value; run(apps); };
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => run(async () => { const [adopter_id, animal_id, decision] = b.dataset.a.split(',');
    await api('decide', { adopter_id, animal_id, decision }); toast(decision === 'approve' ? 'Approved: animal Reserved, competing applications rejected' : 'Application rejected'); apps(); }));
}

/* ---------- staff: reports ---------- */
async function reports() {
  const r = await api('reports');
  const tbl = (title, rows) => `<h2>${title}</h2><table><tr>${Object.keys(rows[0] || {}).map(k => `<th>${esc(k.replace(/_/g, ' '))}</th>`).join('')}</tr>${rows.map(x => `<tr>${Object.values(x).map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  $('#view').innerHTML = `<h1>Reports</h1>${tbl('Animals per shelter by status', r.per_shelter)}${tbl('Adoptions by month', r.by_month)}${tbl('Average days from intake to adoption', r.avg_days)}${tbl('Pending applications per animal', r.pending)}`;
}

/* ---------- staff: team (manager creates staff accounts) ---------- */
async function team() {
  const l = await api('staff_list');
  $('#view').innerHTML = `<h1>Team at ${esc(me.shelter)}</h1>${me.job_title === 'Manager' ? '<div class="bar"><button id="ns">+ Create staff account</button></div>' : '<p class="muted">Only managers can create staff accounts.</p>'}
  <table><tr><th>Name</th><th>Email</th><th>Job title</th><th>Hired</th></tr>${l.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.email)}</td><td>${esc(s.job_title)}</td><td>${esc(s.hire_date)}</td></tr>`).join('')}</table>`;
  if ($('#ns')) $('#ns').onclick = () => formDialog('Create staff account', [{ name: 'name', label: 'Full name', req: true }, { name: 'email', label: 'Email', type: 'email', req: true }, { name: 'phone', label: 'Phone' },
    { name: 'password', label: 'Temporary password (min 8)', type: 'password', req: true }, { name: 'job_title', label: 'Job title', type: 'select', options: ['Veterinarian', 'Coordinator', 'Manager'] },
    { name: 'hire_date', label: 'Hire date', type: 'date', value: new Date().toISOString().slice(0, 10) }], 'Create', async d => { await api('staff_create', d); toast('Staff account created'); team(); });
}

(async () => { me = (await api('me')).user; route(); })();
