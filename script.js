'use strict';
const KEY = 'mural-convivencia-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MONTHS = ['Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'].map(f => ({ id: f.slice(0, 3).toUpperCase(), full: f }));
const TONE = { g: 'var(--green)', y: 'var(--yellow)', r: 'var(--red)' };
const LEVELS = {
  5: { t: 'g', short: 'Acolhedor', name: 'Clima acolhedor', d: 'Pertencimento, validação mútua e inclusão ativa.' },
  4: { t: 'g', short: 'Tranquilo', name: 'Clima tranquilo', d: 'Convivência respeitosa; divergências tratadas com diálogo.' },
  3: { t: 'y', short: 'Em alerta', name: 'Clima em alerta', d: 'Cansaço coletivo, risadas incômodas ou tensão silenciosa.' },
  2: { t: 'r', short: 'Tenso', name: 'Clima tenso', d: 'Provocações repetidas, rótulos ou isolamento de colegas.' },
  1: { t: 'r', short: 'Crítico', name: 'Clima crítico', d: 'Sofrimento explícito, hostilidade ou violação da Linha vermelha.' }
};
const EMOS = [['acolhido','Acolhido(a)','g'],['tranquilo','Tranquilo(a)','g'],['animado','Animado(a)','g'],['cansado','Cansado(a)','y'],['ansioso','Ansioso(a)','y'],['sobrecarregado','Sobrecarregado(a)','y'],['chateado','Chateado(a)','r'],['isolado','Isolado(a)','r']];
const RED = ['Rótulos e capacitismo: usar limitações ou características do colega em piadas e ofensas.','Exclusão deliberada: deixar colegas isolados em trabalhos em grupo ou momentos sociais.','Cumplicidade da plateia: rir ou calar diante de piadas preconceituosas, validando a agressão.','Invalidar a dor do outro com “é só brincadeira” ou “é mimimi”.'];
const GREEN = ['Validar o colega: “Entendo como isso te chateou. Estou aqui se precisar.”','Interromper a piada: “Isso não é engraçado, respeite o colega.”','Incluir ativamente: convidar quem está só para o grupo e respeitar ritmos diferentes.','Escuta ativa: ouvir com atenção genuína e construir respostas sem exposição punitiva.'];
const PRESETS = [
  ['Piada “de brincadeira”', 'uma provocação sobre alguém é tratada como “só uma brincadeira”', 'incomodado(a) e em alerta', 'de respeito à dignidade de cada estudante', 'interrompêssemos esse tipo de piada e cuidássemos de quem foi atingido'],
  ['Exclusão no grupo', 'alguém fica sozinho na hora de formar grupos', 'preocupado(a) com o clima da turma', 'de pertencimento e segurança emocional para todos', 'convidássemos ativamente quem está isolado'],
  ['Riso da plateia', 'a dor de um colega é chamada de “mimimi” ou vira motivo de riso', 'triste e sem confiança para dialogar', 'de escuta ativa e validação', 'ouvíssemos o que o outro sentiu sem ridicularizar']
];
const GOALS = [7, 15, 30, 60, 100, 200];

const fresh = () => ({
  month: 'ALL', entry: 'DEZ',
  cipa: { cur: 0, rec: 0, last: '', incs: 0 },
  logs: [], meds: [],
  red: RED.map((text, i) => ({ id: 'r' + i, text, base: true, focus: false })),
  green: GREEN.map((text, i) => ({ id: 'g' + i, text, base: true, n: 0 }))
});
let S = fresh(), level = 5, draft = {};

function load(raw) {
  const d = fresh(), s = raw && typeof raw === 'object' ? raw : {};
  S = { ...d, ...s, cipa: { ...d.cipa, ...(s.cipa || {}) } };
  ['logs', 'meds'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
  ['red', 'green'].forEach(k => { if (!Array.isArray(S[k]) || !S[k].length) S[k] = d[k]; });
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toLocaleDateString('pt-BR');
const plural = n => n + (n === 1 ? ' dia' : ' dias');
const curMonth = () => S.month === 'ALL' ? S.entry : S.month;

function say(el, msg, err) {
  if (!el) { el = document.createElement('p'); el.className = 'toast flash'; document.body.append(el); setTimeout(() => el.remove(), 3500); }
  el.textContent = msg; el.classList.toggle('err', !!err); el.hidden = false;
  if (!el.classList.contains('flash')) { clearTimeout(el._t); el._t = setTimeout(() => el.hidden = true, 4500); }
}
const flash = (m, e) => say(null, m, e);

/* ---------- placa da CIPA ---------- */
function renderCipa() {
  const c = S.cipa;
  $('#digits').innerHTML = String(c.cur).padStart(3, '0').split('').map(d => `<span>${d}</span>`).join('');
  $('#digits').setAttribute('aria-label', plural(c.cur) + ' sem acidentes');
  $('#plaque').classList.toggle('zero', c.cur === 0);
  $('#record').textContent = c.rec; $('#incs').textContent = c.incs;
  $('#last').textContent = c.last ? 'Atualizado em ' + c.last : 'Ainda não iniciado';
  const goal = GOALS.find(g => c.cur < g) || 200, pct = Math.min(100, Math.round(c.cur / goal * 100));
  $('#goal').textContent = `Próxima meta: ${goal} dias (${pct}%)`;
  $('#bar-fill').style.width = pct + '%'; $('#bar').setAttribute('aria-valuenow', pct);
  const st = $('#cipa-status');
  const [txt, cls] = c.cur === 0 ? (c.last ? ['Alerta pós-incidente', 'bad'] : ['Aguardando início', 'warn']) : c.cur >= 15 ? ['Meta quinzenal atingida', ''] : ['Ambiente protegido', ''];
  st.textContent = txt; st.className = 'pill ' + cls;
}
function addDay() {
  const c = S.cipa; c.cur++; c.last = today();
  const rec = c.cur > c.rec; if (rec) c.rec = c.cur;
  all(); flash(rec && c.cur > 1 ? `Novo recorde da turma: ${plural(c.rec)}!` : `Contagem em ${plural(c.cur)}.`);
}

/* ---------- meses ---------- */
const avg = a => a.reduce((s, l) => s + l.level, 0) / a.length;
function renderMonths() {
  const btn = (id, label, cls, sub) => `<button class="m ${cls}" data-month="${id}" aria-pressed="${S.month === id}" title="${sub}">${label}</button>`;
  $('#months').innerHTML = btn('ALL', 'Todos', '', 'Ano letivo completo') + MONTHS.map(m => {
    const l = S.logs.filter(x => x.month === m.id);
    const cls = !l.length ? '' : avg(l) >= 3.5 ? 'g' : avg(l) >= 2.5 ? 'y' : 'r';
    return btn(m.id, m.id.charAt(0) + m.id.slice(1).toLowerCase(), cls, m.full + (l.length ? ` · ${l.length} registro(s)` : ''));
  }).join('');
  const n = S.logs.length; $('#ruler-sum').textContent = `${n} ${n === 1 ? 'medição registrada' : 'medições registradas'}`;
  const sel = $('#t-month'), v = sel.value || S.entry;
  sel.innerHTML = MONTHS.map(m => `<option value="${m.id}" ${m.id === v ? 'selected' : ''}>${m.full}</option>`).join('');
}

/* ---------- termômetro ---------- */
const logsView = () => S.month === 'ALL' ? S.logs : S.logs.filter(l => l.month === S.month);
function renderLevels() {
  $('#levels').innerHTML = [5, 4, 3, 2, 1].map(n => { const L = LEVELS[n];
    return `<label class="lv ${L.t}"><input type="radio" name="lvl" value="${n}" ${n === level ? 'checked' : ''}><span><b>${n}</b><span><b>${L.name}</b><em>${L.d}</em></span></span></label>`; }).join('');
}
function renderEmos() {
  $('#emos').innerHTML = EMOS.map(([id, lb, t]) => { const v = draft[id] || 0;
    return `<div class="emo ${t} ${v ? 'on' : ''}"><span>${lb}</span><div><button type="button" data-emo="${id}" data-d="-1" aria-label="Diminuir ${lb}">−</button><b>${v}</b><button type="button" data-emo="${id}" data-d="1" aria-label="Aumentar ${lb}">+</button></div></div>`; }).join('');
}
function renderThermo() {
  const L = logsView(), merc = $('#merc'), bulb = $('#bulb');
  const paint = (h, col) => { merc.setAttribute('height', h); merc.setAttribute('y', 160 - h); merc.style.fill = bulb.style.fill = col; };
  if (!L.length) { paint(20, '#b9c3ce'); $('#t-last').textContent = 'Sem medições'; $('#t-note').textContent = 'Registre o clima de hoje abaixo.'; $('#t-avg').textContent = '—'; }
  else { const m = LEVELS[L[0].level]; paint(20 + (L[0].level - 1) * 30, TONE[m.t]);
    $('#t-last').textContent = `${m.name} (${L[0].date})`; $('#t-note').textContent = L[0].note || `Registro de ${L[0].month}.`;
    $('#t-avg').textContent = avg(L).toFixed(1).replace('.', ',') + ' de 5'; }
  const tot = {}; L.forEach(l => Object.entries(l.emotions || {}).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v));
  const rank = EMOS.map(([id, lb, t]) => ({ lb, t, v: tot[id] || 0 })).filter(e => e.v).sort((a, b) => b.v - a.v);
  $('#t-top').textContent = rank.length ? rank.slice(0, 3).map(r => `${r.lb} (${r.v})`).join(', ') : 'Nenhum voto neste período.';
  const max = rank[0] ? rank[0].v : 1;
  $('#chart').innerHTML = rank.length ? rank.map(r => `<div class="bar-r" style="--c:${TONE[r.t]}"><span>${r.lb}</span><i style="width:${Math.round(r.v / max * 100)}%"></i><b>${r.v}</b></div>`).join('')
    : '<div class="empty">Quando a turma registrar emoções, as barras aparecem aqui e mostram que cansaço e ansiedade são sentimentos compartilhados.</div>';
  $('#log-n').textContent = `(${L.length})`;
  const mn = MONTHS.find(m => m.id === S.month); $('#log-hint').textContent = mn ? '· ' + mn.full : '· todos os meses';
  $('#log').innerHTML = L.length ? L.map(l => { const m = LEVELS[l.level];
    const em = Object.entries(l.emotions || {}).map(([k, v]) => `${(EMOS.find(e => e[0] === k) || [0, k])[1]}: ${v}`).join(', ');
    return `<div class="it" style="--c:${TONE[m.t]}"><header><span class="tag">${m.short} (${l.level}/5)</span><span>${l.month} · ${l.date}</span></header>${l.note ? `<div>${esc(l.note)}</div>` : ''}${em ? `<small>${esc(em)}</small>` : ''}<div class="row"><button class="btn ghost sm" data-act="del-log" data-id="${l.id}">Remover</button></div></div>`; }).join('')
    : '<div class="empty">Nenhuma medição neste período. Escolha o clima e clique em “Registrar no termômetro”.</div>';
}

/* ---------- combinados ---------- */
function renderAgree() {
  $('#red-list').innerHTML = S.red.map(a => `<li class="${a.focus ? 'focus' : ''}"><div>${esc(a.text)}${a.focus ? '<br><small>Em foco nesta semana</small>' : ''}</div><div class="row"><button class="btn ghost sm" data-act="focus" data-id="${a.id}" aria-pressed="${a.focus}">${a.focus ? 'Desmarcar' : 'Focar'}</button>${a.base ? '' : `<button class="btn ghost sm" data-act="rm-red" data-id="${a.id}" aria-label="Remover limite">×</button>`}</div></li>`).join('');
  $('#green-list').innerHTML = S.green.map(a => `<li><div>${esc(a.text)}<br><small>Praticado ${a.n || 0}×</small></div><div class="row"><button class="btn primary sm" data-act="plus" data-id="${a.id}">+1</button>${a.base ? '' : `<button class="btn ghost sm" data-act="rm-green" data-id="${a.id}" aria-label="Remover compromisso">×</button>`}</div></li>`).join('');
}

/* ---------- mediação ---------- */
const msg = () => { const v = id => $('#' + id).value.trim() || '…'; return `“Quando ocorre ${v('m-when')}, eu me sinto ${v('m-feel')}, porque necessito ${v('m-need')} e gostaria que ${v('m-wish')}.”`; };
function renderMeds() {
  const L = S.month === 'ALL' ? S.meds : S.meds.filter(m => m.month === S.month);
  $('#med-n').textContent = `(${L.length})`;
  $('#med').innerHTML = L.length ? L.map(m => { const inc = m.kind === 'Acidente';
    return `<div class="it" style="--c:${m.done ? TONE.g : inc ? TONE.r : TONE.y}"><header><span class="tag">${m.done ? 'Resolvido' : inc ? 'Acidente em acompanhamento' : 'Diálogo pactuado'}</span><span>${m.month} · ${m.date}</span></header><b>${esc(m.title)}</b><div>${esc(m.detail)}</div><div class="row"><button class="btn ghost sm" data-act="done" data-id="${m.id}">${m.done ? 'Reabrir' : 'Marcar como resolvido'}</button><button class="btn ghost sm" data-act="del-med" data-id="${m.id}">Remover</button></div></div>`; }).join('')
    : '<div class="empty">Aqui ficam os acidentes registrados na placa e as Mensagens-Eu salvas, para a checagem quinzenal.</div>';
}

function all() { renderMonths(); renderCipa(); renderEmos(); renderThermo(); renderAgree(); renderMeds(); $('#m-prev').textContent = msg(); save(); }

/* ---------- exportar / restaurar ---------- */
function download(name, content, type) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
function csv() {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, rows = [['Tipo', 'Data', 'Mês', 'Categoria', 'Descrição', 'Detalhe']];
  rows.push(['CIPA', S.cipa.last || '-', '-', 'Contagem atual', plural(S.cipa.cur), 'Recorde: ' + plural(S.cipa.rec)]);
  S.logs.forEach(l => rows.push(['Termômetro', l.date, l.month, `${LEVELS[l.level].short} (${l.level}/5)`, l.note, Object.entries(l.emotions || {}).map(([k, v]) => k + ':' + v).join(' ')]));
  S.meds.forEach(m => rows.push([m.kind, m.date, m.month, m.title, m.detail, m.done ? 'Resolvido' : 'Em acompanhamento']));
  download('mural-convivencia.csv', '\ufeff' + rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv;charset=utf-8');
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.month) { S.month = t.dataset.month; if (S.month !== 'ALL') { S.entry = S.month; $('#t-month').value = S.month; } return all(); }
  if (t.dataset.open) { const d = $('#' + t.dataset.open); if (d.id === 'dlg-days') $('#days-in').value = S.cipa.cur; return d.showModal(); }
  if (t.dataset.emo) { draft[t.dataset.emo] = Math.max(0, Math.min(60, (draft[t.dataset.emo] || 0) + +t.dataset.d)); return renderEmos(); }
  if (t.dataset.preset) { const p = PRESETS[t.dataset.preset]; ['when', 'feel', 'need', 'wish'].forEach((k, i) => $('#m-' + k).value = p[i + 1]); return $('#m-prev').textContent = msg(); }
  const { act, id } = t.dataset; if (!act) return;
  const find = (arr) => S[arr].find(x => x.id === id);
  if (act === 'del-log') S.logs = S.logs.filter(l => l.id !== id);
  if (act === 'del-med') S.meds = S.meds.filter(m => m.id !== id);
  if (act === 'done') { const m = find('meds'); m.done = !m.done; }
  if (act === 'focus') { const a = find('red'); a.focus = !a.focus; }
  if (act === 'plus') { const a = find('green'); a.n = (a.n || 0) + 1; }
  if (act === 'rm-red') S.red = S.red.filter(a => a.id !== id);
  if (act === 'rm-green') S.green = S.green.filter(a => a.id !== id);
  all();
});
document.addEventListener('change', e => { if (e.target.name === 'lvl') level = +e.target.value; });
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('m-')) $('#m-prev').textContent = msg(); });

$('#btn-plus').onclick = addDay;
$('#emo-clear').onclick = () => { draft = {}; renderEmos(); };
$('#f-clima').onsubmit = e => {
  e.preventDefault();
  const emotions = Object.fromEntries(Object.entries(draft).filter(([, v]) => v > 0)), votes = Object.values(emotions).reduce((a, b) => a + b, 0);
  S.entry = $('#t-month').value;
  S.logs.unshift({ id: 'l' + Date.now(), date: today(), month: S.entry, level, note: $('#t-obs').value.trim(), emotions });
  $('#t-obs').value = ''; draft = {}; all();
  say($('#toast-clima'), `Clima registrado: ${LEVELS[level].short}${votes ? `, com ${votes} votos emocionais` : ''}.`);
};
$$('.add').forEach(f => f.onsubmit = e => {
  e.preventDefault(); const inp = f.querySelector('input'), text = inp.value.trim(), side = f.dataset.side, out = f.parentElement.querySelector('.toast');
  if (text.length < 6) return say(out, 'Escreva um combinado com pelo menos 6 caracteres para ficar claro à turma.', true);
  S[side].push(side === 'red' ? { id: 'r' + Date.now(), text, base: false, focus: false } : { id: 'g' + Date.now(), text, base: false, n: 0 });
  inp.value = ''; all(); say(out, side === 'red' ? 'Limite adicionado à Linha vermelha.' : 'Compromisso adicionado à Linha verde.');
});
$('#presets').innerHTML = PRESETS.map((p, i) => `<button type="button" class="btn sm" data-preset="${i}">${p[0]}</button>`).join('');
$('#m-save').onclick = () => {
  if (!$('#m-when').value.trim() || !$('#m-feel').value.trim()) return say($('#toast-m'), 'Preencha ao menos “Quando ocorre…” e “Eu me sinto…” antes de salvar.', true);
  S.meds.unshift({ id: 'm' + Date.now(), kind: 'Mensagem-Eu', date: today(), month: curMonth(), title: 'Mediação com Mensagem-Eu', detail: msg(), done: false });
  all(); say($('#toast-m'), 'Mediação salva no diário para a checagem quinzenal.');
};
$('#m-copy').onclick = async () => {
  try { await navigator.clipboard.writeText(msg()); say($('#toast-m'), 'Frase copiada.'); } catch (e) { say($('#toast-m'), 'Não foi possível copiar. A frase está pronta para ler em voz alta na roda.', true); }
};

$('#dlg-days').onclose = e => {
  if (e.target.returnValue !== 'ok') return; const n = parseInt($('#days-in').value, 10);
  if (isNaN(n) || n < 0 || n > 365) return flash('Informe um número entre 0 e 365.', true);
  S.cipa.cur = n; S.cipa.rec = Math.max(S.cipa.rec, n); S.cipa.last = today(); all(); flash(`Contagem ajustada para ${plural(n)}.`);
};
$('#dlg-inc').onclose = e => {
  if (e.target.returnValue !== 'ok') return; const prev = S.cipa.cur, fix = $('#inc-fix').value;
  S.cipa.cur = 0; S.cipa.incs++; S.cipa.last = today();
  S.meds.unshift({ id: 'm' + Date.now(), kind: 'Acidente', date: today(), month: curMonth(), title: $('#inc-type').value, detail: $('#inc-note').value.trim() || `Sequência de ${plural(prev)} encerrada. Ação pactuada: ${fix}.`, done: false });
  $('#inc-note').value = ''; all(); flash(`Acidente registrado. O recorde de ${plural(S.cipa.rec)} foi mantido.`, true);
};
$('#btn-reset').onclick = () => $('#dlg-reset').showModal();
$('#dlg-reset').onclose = e => { if (e.target.returnValue === 'ok') { S = fresh(); draft = {}; all(); flash('Mural reiniciado com os combinados base.'); } };
$('#btn-csv').onclick = csv;
$('#btn-json').onclick = () => download('mural-convivencia-backup.json', JSON.stringify(S, null, 2), 'application/json');
$('#file-json').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { load(JSON.parse(await f.text())); all(); flash('Backup restaurado.'); } catch (err) { flash('Arquivo inválido. Use um backup gerado por este mural.', true); }
  e.target.value = '';
};

/* modo projeção: placa em tela cheia */
const exitBtn = Object.assign(document.createElement('button'), { className: 'btn light exit', textContent: 'Sair da projeção' });
document.body.append(exitBtn);
const proj = on => { document.body.classList.toggle('proj', on); if (on) document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); };
$('#btn-proj').onclick = () => proj(true); exitBtn.onclick = () => proj(false);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('proj'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('proj'); });

try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { load(null); }
renderLevels(); $('#presets'); all();
