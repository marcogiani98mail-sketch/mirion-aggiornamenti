// La demo (telefono/crea-demo.mjs): un tasto piccolo per tornare alla pagina d'ingresso con le tre app. Serve soprattutto sul tablet,
// dove la demo aggiunta alla Home si apre a tutto schermo, senza le frecce del browser.
addEventListener('DOMContentLoaded', () => {
  // il bollino arancione dell'anteprima non serve: la demo lo dice già (nella pagina d'ingresso e nella striscia di Fit)
  const via = document.createElement('style'); via.textContent = '.anteprima-bollino{display:none!important}'; document.head.append(via)
  if (window.top !== window) return // dentro «Le prove» di Mirion (un telefono finto) il tasto «Demo» non serve
  const a = document.createElement('a')
  a.className = 'demo-torna'; a.href = new URL('../', location.href).href; a.setAttribute('aria-label', 'Torna alle app della demo')
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>Demo</span>'
  const s = document.createElement('style')
  s.textContent = `.demo-torna{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483001;display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;font:700 13px/1 Nunito,system-ui,sans-serif;color:#f5eefb;text-decoration:none;background:rgb(42 24 56 / .72);border:1px solid rgb(255 255 255 / .14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 8px 22px rgb(0 0 0 / .3)}
.demo-torna svg{width:16px;height:16px}
@media (max-width:900px){.demo-torna{bottom:calc(84px + env(safe-area-inset-bottom))}}`
  document.head.append(s); document.body.append(a)
})
