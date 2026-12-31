// Each pass tears along its own perforation: pull the stub, or press the button
export function passes({ still }) {
  const say = document.querySelector('#torn'), all = [...document.querySelectorAll('.pass')];
  for (const e of all) { const stub = e.querySelector('.stub'), b = e.querySelector('button'); let x0 = null, y0, dx = 0, dy = 0;
    const set = v => { e.classList.toggle('torn', v); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Put the stub back' : b.dataset.t; e.style.setProperty('--dx', 0); e.style.setProperty('--dy', 0); if (v) all.forEach(o => o != e && o.classList.contains('torn') && o.put()); const t = all.find(o => o.classList.contains('torn')); say.textContent = t ? t.dataset.say : '' };
    e.put = () => set(false); b.onclick = () => set(!e.classList.contains('torn'));
    stub.addEventListener('pointerdown', v => { if (v.button) return; x0 = v.clientX; y0 = v.clientY; stub.setPointerCapture(v.pointerId); e.classList.add('held') });
    stub.addEventListener('pointermove', v => { if (x0 == null) return; dx = v.clientX - x0; dy = v.clientY - y0; const pull = Math.hypot(dx, dy), free = pull > 46 || e.classList.contains('torn'); e.style.setProperty('--dx', free ? dx : dx * .16); e.style.setProperty('--dy', free ? dy : dy * .16) });
    const up = () => { if (x0 == null) return; x0 = null; e.classList.remove('held'); const far = Math.hypot(dx, dy) > 46, t = e.classList.contains('torn'); set(far ? !(t && dx > 0) : t); dx = dy = 0 }; stub.addEventListener('pointerup', up); stub.addEventListener('pointercancel', up);
    if (!still) e.addEventListener('pointerleave', () => { e.style.setProperty('--rx', 0); e.style.setProperty('--ry', 0) }); if (!still) e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(); if (v.pointerType != 'touch' && x0 == null) { e.style.setProperty('--rx', (((v.clientX - r.left) / r.width - .5) * 16).toFixed(1)); e.style.setProperty('--ry', (((v.clientY - r.top) / r.height - .5) * -14).toFixed(1)) } e.style.setProperty('--h', ((v.clientX - r.left) / r.width * 200 + (v.clientY - r.top) / r.height * 160).toFixed(0)) }) }
}
