export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(msg, kind = '') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

// Modal de confirmação (substitui confirm() nativo). Resolve true/false.
export function confirmModal({ title, body, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false }) {
  const dlg = document.getElementById('modal');
  dlg.innerHTML = `<h3>${esc(title)}</h3><div>${body}</div>
    <div class="row" style="margin-top:1.2rem;justify-content:flex-end">
      <button class="btn secondary" value="no">${esc(cancelLabel)}</button>
      <button class="btn ${danger ? 'danger' : ''}" value="yes">${esc(confirmLabel)}</button></div>`;
  return new Promise(resolve => {
    const done = v => { dlg.close(); dlg.onclose = null; resolve(v); };
    dlg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => done(b.value === 'yes')));
    dlg.onclose = () => resolve(false);
    dlg.showModal();
  });
}

export const progressBar = pct => `<div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;

export const STATE_BADGE = {
  locked: ['⊘ Bloqueado', ''], in_progress: ['◐ Em andamento', 'gold'], completed: ['● Concluído', 'ok'],
  pending: ['! Avaliação pendente', 'warn'], soon: ['Em breve', ''], available: ['◌ Disponível', 'gold'],
};
export const badge = key => { const [t, c] = STATE_BADGE[key]; return `<span class="badge ${c}">${t}</span>`; };
export const fmtDate = ts => new Date(ts).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
