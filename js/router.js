/* INMERCA — Router automático Desktop ↔ Mobile
   Se incluye en <head> de ambas páginas, sin defer, antes de pintar.
   - index.html  → si pantalla ≤720px (o UA móvil) → mobile.html
   - mobile.html → si pantalla >720px y no es UA móvil → index.html
   Respeta ?view=desktop|mobile y localStorage.inmerca_view
   Usa sessionStorage para evitar bucles en la misma sesión.
*/
(function () {
  try {
    var params = new URLSearchParams(location.search);
    var viewParam = params.get('view');
    if (viewParam) {
      localStorage.setItem('inmerca_view', viewParam.toLowerCase());
    }
    var pref = (localStorage.getItem('inmerca_view') || '').toLowerCase();
    var path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var isMobilePage = path === 'mobile.html';
    var isNarrow = window.matchMedia('(max-width: 720px)').matches;
    var isWide = !isNarrow;
    var isMobileUA = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile/i.test(navigator.userAgent);

    // Si el usuario forzó una vista, respetarla
    if (isMobilePage) {
      if (pref === 'mobile' || pref === 'mobile_forced') return;
      // Estamos en mobile.html pero el dispositivo es desktop ancho → volver a desktop
      if (isWide && !isMobileUA) {
        // evita loop: solo si no venimos ya de un redirect
        location.replace('index.html' + (pref === 'desktop' ? '?view=desktop' : ''));
      }
      return;
    } else {
      // Estamos en index.html / /
      if (pref === 'desktop') return; // forzó desktop, no redirigir
      // FIX: antes pedía isMobileUA && isNarrow, ahora basta con ancho estrecho
      // Así al poner DevTools en 375px o abrir en celular, salta automático
      if (isNarrow || isMobileUA) {
        if (!sessionStorage.getItem('inmerca_redirected')) {
          sessionStorage.setItem('inmerca_redirected', '1');
          var target = 'mobile.html';
          // preserva ?view si venía
          if (viewParam) target += '?view=' + encodeURIComponent(viewParam);
          location.replace(target);
        }
      }
    }
  } catch (e) {}
})();
