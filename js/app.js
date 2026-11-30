// --- Form -> Info@inmerca.net via FormSubmit (AJAX) ---
async function handleQuoteSubmit(e){
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const original = btn ? btn.textContent : '';
  if(btn){ btn.disabled=true; btn.textContent='Sending...'; }
  const data = new FormData(form);
  // ensure hidden fields
  if(!data.get('_subject')) data.set('_subject','Nueva cotización — INMERCA Web');
  data.set('_captcha','false');
  data.set('_template','table');
  try{
    const res = await fetch('https://formsubmit.co/ajax/Info@inmerca.net', {
      method:'POST',
      body: data,
      headers: { 'Accept':'application/json' }
    });
    const json = await res.json().catch(()=>({}));
    if(res.ok){
      const dict = (typeof TRANSLATIONS!=="undefined" && typeof getLang==="function") ? (TRANSLATIONS[getLang()]||TRANSLATIONS.en) : null;
      const title = dict ? (dict['mobile.form.sentTitle']||'REQUEST SENT ✓') : 'REQUEST SENT ✓';
      const p = dict ? (dict['mobile.form.sentP']||'Thanks for contacting INMERCA. We will reply within 24h.') : 'Thanks for contacting INMERCA.';
      form.innerHTML = `<div style="padding:40px 0;text-align:center"><div style="font-family:var(--font-display);font-weight:700;font-size:18px;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent)">${title}</div><p style="margin-top:8px;font-size:13px;color:var(--muted)">${p}</p><p style="margin-top:12px;font-family:var(--font-label);font-size:10px;letter-spacing:0.12em;color:var(--muted2)">Enviado a Info@inmerca.net • Te llamamos al 0414 6320009 si hace falta.</p></div>`;
      return;
    }
    throw new Error('formsubmit not ok');
  }catch(err){
    // fallback: mailto
    const get = (k)=> data.get(k)||'';
    const subject = encodeURIComponent('Cotización INMERCA — ' + get('service'));
    const body = encodeURIComponent(`Nombre: ${get('name')}\nEmpresa: ${get('company')}\nEmail: ${get('email')}\nTel: ${get('phone')}\nServicio: ${get('service')}\nUnidades: ${get('units')}\n\nMensaje:\n${get('message')}`);
    window.location.href = `mailto:Info@inmerca.net?subject=${subject}&body=${body}`;
    if(btn){ btn.disabled=false; btn.textContent=original; }
  }
}
