// same form handler for mobile if form exists
async function handleQuoteSubmit(e){
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const original = btn ? btn.textContent : '';
  if(btn){ btn.disabled=true; btn.textContent='Sending...'; }
  const data = new FormData(form);
  data.set('_captcha','false');
  data.set('_template','table');
  try{
    const res = await fetch('https://formsubmit.co/ajax/Info@inmerca.net', { method:'POST', body:data, headers:{'Accept':'application/json'}});
    if(res.ok){
      const dict = (typeof TRANSLATIONS!=="undefined" && typeof getLang==="function") ? (TRANSLATIONS[getLang()]||TRANSLATIONS.en) : null;
      const title = dict ? (dict['mobile.form.sentTitle']||'REQUEST SENT ✓') : 'REQUEST SENT ✓';
      const p = dict ? (dict['mobile.form.sentP']||'Thanks for contacting INMERCA.') : 'Thanks for contacting INMERCA.';
      form.innerHTML = `<div style="padding:40px 0;text-align:center"><div style="font-family:var(--font-display);font-weight:700;font-size:18px;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent)">${title}</div><p style="margin-top:8px;font-size:13px;color:var(--muted)">${p}</p></div>`;
      return;
    }
    throw new Error();
  }catch(err){
    const get=(k)=>data.get(k)||'';
    const subject=encodeURIComponent('Cotización INMERCA — '+get('service'));
    const body=encodeURIComponent(`Nombre: ${get('name')}\nEmpresa: ${get('company')}\nEmail: ${get('email')}\nTel: ${get('phone')}\nServicio: ${get('service')}\nUnidades: ${get('units')}\n\nMensaje:\n${get('message')}`);
    window.location.href=`mailto:Info@inmerca.net?subject=${subject}&body=${body}`;
    if(btn){ btn.disabled=false; btn.textContent=original; }
  }
}
