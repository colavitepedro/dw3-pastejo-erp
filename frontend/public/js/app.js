const API = (window.APP_CONFIG && window.APP_CONFIG.apiBaseUrl || 'http://localhost:40000').replace(/\/$/, '');
const RESOURCES = {
  Pasto: { plural: 'Pastos', icon: '⌂', description: 'Áreas de pastejo e sua área total.', id: 'pastoid', all: 'getAllPasto', byId: 'getPastoByID', insert: 'insertPasto', update: 'updatePasto', remove: 'deletePasto', fields: [
    { key: 'descricao', label: 'Descrição', type: 'text', required: true, full: true },
    { key: 'areatotal', label: 'Área total (hectares)', type: 'number', required: true, min: '0.01', step: '0.01' }
  ], columns: [['pastoid','ID'],['descricao','Descrição'],['areatotal','Área (ha)']] },
  Piquete: { plural: 'Piquetes', icon: '▦', description: 'Divisões dos pastos e suas coordenadas.', id: 'piqueteid', all: 'getAllPiquete', byId: 'getPiqueteByID', insert: 'insertPiquete', update: 'updatePiquete', remove: 'deletePiquete', fields: [
    { key: 'descricao', label: 'Descrição', type: 'text', required: true, full: true },
    { key: 'latitude', label: 'Latitude', type: 'number', step: '0.000001', nullable: true },
    { key: 'longitude', label: 'Longitude', type: 'number', step: '0.000001', nullable: true },
    { key: 'pastoidfk', label: 'Pasto', type: 'reference', resource: 'Pasto', required: true }
  ], columns: [['piqueteid','ID'],['descricao','Descrição'],['pastoidfk','Pasto'],['latitude','Latitude'],['longitude','Longitude']] },
  Animal: { plural: 'Animais', icon: '✳', description: 'Identificação e data de nascimento do rebanho.', id: 'animalid', all: 'getAllAnimal', byId: 'getAnimalByID', insert: 'insertAnimal', update: 'updateAnimal', remove: 'deleteAnimal', fields: [
    { key: 'nome', label: 'Nome ou identificação', type: 'text', required: true, full: true },
    { key: 'datanasc', label: 'Data de nascimento', type: 'date', required: true, full: true }
  ], columns: [['animalid','ID'],['nome','Nome'],['datanasc','Nascimento']] },
  Alocado: { plural: 'Alocações', icon: '↗', description: 'Períodos de permanência dos animais nos piquetes.', id: 'alocadoid', all: 'getAllAlocado', byId: 'getAlocadoByID', insert: 'insertAlocado', update: 'updateAlocado', remove: 'deleteAlocado', fields: [
    { key: 'animalidifk', label: 'Animal', type: 'reference', resource: 'Animal', required: true },
    { key: 'piqueteidfk', label: 'Piquete', type: 'reference', resource: 'Piquete', required: true },
    { key: 'datainicio', label: 'Data de início', type: 'date', required: true },
    { key: 'datafinal', label: 'Data final (opcional)', type: 'date', nullable: true }
  ], columns: [['alocadoid','ID'],['animalidifk','Animal'],['piqueteidfk','Piquete'],['datainicio','Início'],['datafinal','Término']] }
};
const state = { resource: null, rows: [], token: sessionStorage.getItem('pastejo_token'), username: sessionStorage.getItem('pastejo_user'), toastTimer: null };
const $ = (selector) => document.querySelector(selector);
const loginView = $('#loginView');
const appView = $('#appView');

function showLogin(message = '') {
  state.token = null;
  sessionStorage.removeItem('pastejo_token');
  sessionStorage.removeItem('pastejo_user');
  loginView.hidden = false;
  appView.hidden = true;
  $('#loginMessage').textContent = message;
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}
async function request(path, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}), ...(options.headers || {}) };
  let response;
  try { response = await fetch(`${API}/${path}`, { ...options, headers }); }
  catch { throw new Error('Não foi possível conectar à API. Confira se o backend está disponível.'); }
  let data = {};
  try { data = await response.json(); } catch { /* erro será traduzido abaixo */ }
  if (response.status === 401 && path !== 'Login') { showLogin('Sua sessão expirou. Entre novamente.'); throw new Error('Sessão expirada.'); }
  if (!response.ok) throw new Error(data.message || 'A API não conseguiu concluir a solicitação.');
  return data;
}

async function login(username, password) {
  const result = await request('Login', { method: 'POST', body: JSON.stringify({ username, password }) });
  state.token = result.token;
  state.username = result.usuario.username;
  sessionStorage.setItem('pastejo_token', result.token);
  sessionStorage.setItem('pastejo_user', state.username);
  loginView.hidden = true;
  appView.hidden = false;
  $('#currentUser').textContent = state.username;
  buildNavigation();
  await showOverview();
}
$('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  $('#loginMessage').textContent = '';
  try { await login($('#username').value.trim(), $('#password').value); }
  catch (error) { $('#loginMessage').textContent = error.message; }
  finally { button.disabled = false; }
});
$('#logoutButton').addEventListener('click', () => showLogin());

function buildNavigation() {
  $('#mainNav').innerHTML = `<a class="nav-link active" href="#inicio" data-home><span class="nav-icon">⌂</span>Visão geral</a>` +
    Object.entries(RESOURCES).map(([key, resource]) => `<a class="nav-link" href="#${key.toLowerCase()}" data-resource="${key}"><span class="nav-icon">${resource.icon}</span>${resource.plural}</a>`).join('');
  $('#mainNav').querySelectorAll('[data-home]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); showOverview(); }));
  $('#mainNav').querySelectorAll('[data-resource]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); loadResource(link.dataset.resource); }));
}
function markNavigation(active) {
  $('#mainNav').querySelectorAll('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.resource === active || (!active && link.hasAttribute('data-home'))));
}
async function GetAll(resourceName) { return (await request(RESOURCES[resourceName].all)).registro; }
async function GetByID(resourceName, id) { return (await request(`${RESOURCES[resourceName].byId}/${encodeURIComponent(id)}`)).registro; }
async function Insert(resourceName, payload) { return request(RESOURCES[resourceName].insert, { method: 'POST', body: JSON.stringify(payload) }); }
async function Update(resourceName, id, payload) { return request(`${RESOURCES[resourceName].update}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }); }
async function Delete(resourceName, id) { return request(`${RESOURCES[resourceName].remove}/${encodeURIComponent(id)}`, { method: 'DELETE' }); }

async function showOverview() {
  state.resource = null;
  markNavigation(null);
  $('#overview').hidden = false;
  $('#recordsSection').hidden = true;
  $('#newRecordButton').hidden = true;
  $('#pageEyebrow').textContent = 'VISÃO GERAL';
  $('#pageTitle').textContent = 'Painel do campo';
  $('#pageDescription').textContent = 'Resumo da operação e acesso rápido aos cadastros.';
  try {
    const summaries = await Promise.all(Object.keys(RESOURCES).map(async (key) => [key, await GetAll(key)]));
    const counts = Object.fromEntries(summaries.map(([key, rows]) => [key, rows.length]));
    $('#statGrid').innerHTML = Object.entries(RESOURCES).map(([key, resource]) => `<article class="stat-card"><div class="stat-top"><span>${escapeHTML(resource.plural)}</span><span class="stat-symbol">${resource.icon}</span></div><div class="stat-value">${counts[key]}</div><div class="stat-note">registros ativos</div></article>`).join('');
    $('#moduleCards').innerHTML = Object.entries(RESOURCES).map(([key, resource]) => `<button class="module-card" type="button" data-open-module="${key}"><span class="stat-symbol">${resource.icon}</span><strong>${escapeHTML(resource.plural)}</strong><p>${escapeHTML(resource.description)}</p><span class="module-count">${counts[key]} registros ativos →</span></button>`).join('');
    $('#moduleCards').querySelectorAll('[data-open-module]').forEach((button) => button.addEventListener('click', () => loadResource(button.dataset.openModule)));
  } catch (error) { toast(error.message, true); }
}

async function loadResource(resourceName) {
  state.resource = resourceName;
  markNavigation(resourceName);
  const resource = RESOURCES[resourceName];
  $('#overview').hidden = true;
  $('#recordsSection').hidden = false;
  $('#newRecordButton').hidden = false;
  $('#pageEyebrow').textContent = 'CADASTROS DO CAMPO';
  $('#pageTitle').textContent = resource.plural;
  $('#pageDescription').textContent = resource.description;
  $('#tableTitle').textContent = resource.plural;
  $('#recordsMessage').textContent = '';
  try {
    state.rows = await GetAll(resourceName);
    renderTable();
  } catch (error) { $('#recordsMessage').textContent = error.message; }
}
function valueForDisplay(field, row) {
  const value = row[field];
  if (value === null || value === undefined || value === '') return '—';
  if (field === 'pastoidfk') return state.pastos?.find((item) => item.pastoid === value)?.descricao || `Pasto ${value}`;
  if (field === 'animalidifk') return state.animais?.find((item) => item.animalid === value)?.nome || `Animal ${value}`;
  if (field === 'piqueteidfk') return state.piquetes?.find((item) => item.piqueteid === value)?.descricao || `Piquete ${value}`;
  return escapeHTML(value);
}
async function prepareReferenceData() {
  const [pastos, piquetes, animais] = await Promise.all([GetAll('Pasto'), GetAll('Piquete'), GetAll('Animal')]);
  state.pastos = pastos; state.piquetes = piquetes; state.animais = animais;
}
function renderTable() {
  const resource = RESOURCES[state.resource];
  $('#recordCount').textContent = String(state.rows.length);
  $('#tableHead').innerHTML = `<tr>${resource.columns.map(([, label]) => `<th>${escapeHTML(label.toUpperCase())}</th>`).join('')}<th>AÇÕES</th></tr>`;
  renderFilteredRows();
}
function renderFilteredRows() {
  const resource = RESOURCES[state.resource];
  const query = $('#searchInput').value.trim().toLocaleLowerCase('pt-BR');
  const rows = state.rows.filter((row) => resource.columns.some(([key]) => valueForDisplay(key, row).toLocaleLowerCase('pt-BR').includes(query)));
  $('#tableBody').innerHTML = rows.map((row) => `<tr>${resource.columns.map(([key]) => `<td class="${key === resource.id ? 'id-cell' : ''}">${valueForDisplay(key, row)}</td>`).join('')}<td><div class="row-actions"><button class="table-action" data-action="view" data-id="${row[resource.id]}">Ver</button><button class="table-action" data-action="edit" data-id="${row[resource.id]}">Editar</button><button class="table-action delete" data-action="delete" data-id="${row[resource.id]}">Remover</button></div></td></tr>`).join('');
  const isEmpty = rows.length === 0;
  $('#emptyState').hidden = !isEmpty;
  $('#tableBody').closest('table').hidden = isEmpty;
  $('#emptyNewButton').onclick = () => openForm('create');
  $('#tableBody').querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => handleRowAction(button.dataset.action, button.dataset.id)));
}
$('#searchInput').addEventListener('input', renderFilteredRows);
$('#newRecordButton').addEventListener('click', () => openForm('create'));

async function handleRowAction(action, id) {
  if (action === 'delete') {
    if (!window.confirm('Confirma a remoção deste registro? Ele será marcado como removido, sem exclusão física.')) return;
    try { await Delete(state.resource, id); toast('Registro removido com soft delete.'); await loadResource(state.resource); }
    catch (error) { toast(error.message, true); }
    return;
  }
  try { const record = await GetByID(state.resource, id); await openForm(action, record); }
  catch (error) { toast(error.message, true); }
}

async function openForm(mode, record = null) {
  const resource = RESOURCES[state.resource];
  if (!resource) return;
  if (resource.fields.some((field) => field.type === 'reference')) {
    try { await prepareReferenceData(); } catch (error) { toast(error.message, true); return; }
  }
  $('#dialogEyebrow').textContent = mode === 'create' ? 'NOVO CADASTRO' : mode === 'edit' ? 'ATUALIZAÇÃO' : 'DETALHES DO REGISTRO';
  $('#dialogTitle').textContent = mode === 'create' ? `Novo ${resource.plural.toLowerCase().replace(/s$/, '')}` : mode === 'edit' ? `Editar registro ${record[resource.id]}` : `Registro ${record[resource.id]}`;
  $('#saveRecordButton').hidden = mode === 'view';
  $('#formMessage').textContent = '';
  $('#formFields').innerHTML = resource.fields.map((field) => {
    const required = field.required ? 'required' : '';
    const disabled = mode === 'view' ? 'disabled' : '';
    let input;
    if (field.type === 'reference') {
      const key = ({ Pasto: 'pastos', Piquete: 'piquetes', Animal: 'animais' })[field.resource];
      const options = (state[key] || []).map((item) => `<option value="${item[RESOURCES[field.resource].id]}">${escapeHTML(item.descricao || item.nome)}</option>`).join('');
      input = `<select id="field-${field.key}" name="${field.key}" ${required} ${disabled}><option value="">Selecione…</option>${options}</select>`;
    } else {
      input = `<input id="field-${field.key}" name="${field.key}" type="${field.type}" ${field.min ? `min="${field.min}"` : ''} ${field.step ? `step="${field.step}"` : ''} ${required} ${disabled}>`;
    }
    return `<div class="${field.full ? 'field-full' : ''}"><label for="field-${field.key}">${escapeHTML(field.label)}${field.required ? ' *' : ''}</label>${input}</div>`;
  }).join('');
  resource.fields.forEach((field) => {
    const input = $(`#field-${field.key}`);
    if (!input) return;
    const value = record?.[field.key];
    input.value = value === null || value === undefined ? '' : String(value).slice(0, 10);
  });
  $('#recordDialog').showModal();
  if (mode !== 'view') $(`#formFields input:not(:disabled), #formFields select:not(:disabled)`)?.focus();
  $('#recordForm').dataset.mode = mode;
  $('#recordForm').dataset.id = record?.[resource.id] || '';
}
$('#closeDialog').addEventListener('click', () => $('#recordDialog').close());
$('#cancelDialog').addEventListener('click', () => $('#recordDialog').close());
$('#recordForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const mode = form.dataset.mode;
  const resourceName = state.resource;
  const resource = RESOURCES[resourceName];
  const payload = {};
  for (const field of resource.fields) {
    const value = $(`#field-${field.key}`).value;
    payload[field.key] = value === '' && field.nullable ? null : value;
    if (['areatotal','latitude','longitude','pastoidfk','animalidifk','piqueteidfk'].includes(field.key) && payload[field.key] !== null) payload[field.key] = Number(payload[field.key]);
  }
  const button = $('#saveRecordButton');
  button.disabled = true;
  $('#formMessage').textContent = '';
  try {
    if (mode === 'create') await Insert(resourceName, payload);
    else await Update(resourceName, form.dataset.id, payload);
    $('#recordDialog').close();
    toast(mode === 'create' ? 'Cadastro criado com sucesso.' : 'Cadastro atualizado com sucesso.');
    await loadResource(resourceName);
  } catch (error) { $('#formMessage').textContent = error.message; }
  finally { button.disabled = false; }
});
function toast(message, isError = false) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.toggle('error', isError);
  element.classList.add('visible');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => element.classList.remove('visible'), 3200);
}

async function start() {
  if (!state.token) { showLogin(); return; }
  loginView.hidden = true;
  appView.hidden = false;
  $('#currentUser').textContent = state.username || '';
  buildNavigation();
  try { await request('getAllPasto'); await showOverview(); }
  catch { showLogin('Sessão inválida. Faça login novamente.'); }
}
start();
