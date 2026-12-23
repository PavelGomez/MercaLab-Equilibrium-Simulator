/*!
 * MercaLab · shared/mercalab-nav.js
 * Navegación común de todas las vistas: la barra superior con «Inicio
 * MercaLab», «Trayectoria 2027» y las migas de pan, y la regla de los
 * enlaces que sacan del flujo (se abren en otra pestaña y lo anuncian).
 *
 * Cada página trae la barra escrita en su HTML, con los dos enlaces, para que
 * funcione sin JavaScript:
 *
 *     <nav class="ml-barra" aria-label="Navegación general" data-ml-barra
 *          data-ml-aqui="trayectoria">
 *       <a class="ml-barra__inicio" href="../">Inicio MercaLab</a>
 *       <a class="ml-barra__trayectoria" href="../intro/">Trayectoria 2027</a>
 *     </nav>
 *
 * Al lado de «Trayectoria 2027» agrega «Videos de ayuda» (intro/videos.html),
 * que desde otra página se abre en otra pestaña.
 *
 * Este archivo, cargado justo después de la barra, le da estilo, marca la
 * página actual y agrega las migas. La página puede además:
 *
 *     MercaLabNav.configurar({ inicio: fn, trayectoria: fn })
 *         fn(evento) devuelve true si resolvió el clic dentro de la página
 *         (por ejemplo, activateTab('inicio')) y no hay que navegar.
 *     MercaLabNav.migas([{ texto, alHacer? }, …])
 *         La última es la pantalla actual (aria-current="page").
 *     MercaLabNav.alSalir(fn)
 *         fn() devuelve un mensaje si salir de la página pierde algo; en ese
 *         caso el clic pide confirmación en la misma barra.
 *     MercaLabNav.marcarSalidas(raiz)
 *         Todo enlace a otra página fuera de la barra queda con
 *         target="_blank", rel="noopener" y el aviso «se abre en otra
 *         pestaña». Excepción: data-ml-flujo="principal" (Inicio ↔
 *         Trayectoria), que es el camino del alumno y va en la misma pestaña.
 *
 * Sin dependencias. No toca el modelo económico.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.MercaLabNav = api;
    if (root.document) api.montar(root.document);
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ESTILO = [
    '.ml-barra{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;background:#0f1b2e;color:#fff;',
    'font:700 13px/1.5 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:8px 16px;margin:0;',
    'position:static;border:0;backdrop-filter:none;border-radius:0}',
    'nav.ml-barra a{color:#fff;text-decoration:underline;text-underline-offset:3px;background:none;padding:0;border-radius:2px}',
    'nav.ml-barra a[aria-current]{text-decoration:none}',
    'nav.ml-barra a:focus-visible,nav.ml-barra button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}',
    '.ml-barra__sep{opacity:.7}',
    '.ml-barra__migas{display:contents}',
    '.ml-barra__migas li{display:inline}',
    '.ml-barra__migas button{background:none;border:0;color:#fff;font:inherit;letter-spacing:inherit;text-transform:inherit;',
    'text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0}',
    '.ml-barra__confirmar{flex-basis:100%;background:#fff7e6;color:#1f2a37;border:1px solid #f5d29a;border-radius:10px;',
    'padding:8px 12px;margin:6px 0 2px;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px}',
    '.ml-barra__confirmar p{margin:0 0 6px}',
    '.ml-barra__confirmar button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #183153;cursor:pointer;margin-right:6px}',
    '.ml-barra__confirmar .ml-si{background:#183153;color:#fff}',
    '.ml-barra__confirmar .ml-no{background:#fff;color:#183153}',
    '.ml-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  ].join('');

  var TEXTO_SALIDA = '(se abre en otra pestaña)';

  var estado = { doc: null, barra: null, manejadores: {}, alSalir: null, confirmada: false };

  function q(sel, raiz) { return (raiz || estado.doc).querySelector(sel); }

  /** ¿Este enlace lleva a otra página? Pura: recibe el href y la URL actual. */
  function esSalida(href, actual) {
    if (!href) return false;
    var h = String(href).trim();
    if (!h || h.charAt(0) === '#') return false;
    if (/^(javascript|mailto|tel):/i.test(h)) return false;
    try {
      var u = new URL(h, actual), a = new URL(actual);
      return !(u.origin === a.origin && u.pathname === a.pathname && u.search === a.search);
    } catch (e) { return true; }
  }

  function marcarSalidas(raiz) {
    var doc = estado.doc || (raiz && raiz.ownerDocument) || raiz;
    raiz = raiz || doc;
    var actual = doc.location ? doc.location.href : 'http://x/';
    var enlaces = raiz.querySelectorAll('a[href]');
    for (var i = 0; i < enlaces.length; i++) {
      var a = enlaces[i];
      if (a.closest('[data-ml-barra]') || a.hasAttribute('download')) continue;
      if (a.getAttribute('data-ml-flujo') === 'principal') continue;
      if (!esSalida(a.getAttribute('href'), actual)) continue;
      a.setAttribute('target', '_blank');
      var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
      if (rel.indexOf('noopener') < 0) rel.push('noopener');
      a.setAttribute('rel', rel.join(' '));
      if (!a.querySelector('.ml-sr')) {
        var flecha = doc.createElement('span');
        flecha.setAttribute('aria-hidden', 'true');
        flecha.className = 'ml-flecha';
        flecha.textContent = '\u00a0↗';
        var sr = doc.createElement('span');
        sr.className = 'ml-sr';
        sr.textContent = ' ' + TEXTO_SALIDA;
        // Si el enlace solo envuelve una imagen, el aviso va en su aria-label.
        if (a.querySelector('img') && !a.textContent.trim()) {
          var et = a.getAttribute('aria-label');
          if (et && et.indexOf(TEXTO_SALIDA) < 0) a.setAttribute('aria-label', et + ' ' + TEXTO_SALIDA);
        } else {
          a.appendChild(flecha);
          a.appendChild(sr);
        }
      }
    }
  }

  function pedirConfirmacion(mensaje, seguir, origen) {
    var doc = estado.doc, barra = estado.barra;
    var caja = q('.ml-barra__confirmar', barra);
    if (!caja) {
      caja = doc.createElement('div');
      caja.className = 'ml-barra__confirmar';
      caja.setAttribute('role', 'alertdialog');
      caja.setAttribute('aria-live', 'assertive');
      caja.innerHTML = '<p></p><button type="button" class="ml-si">Salir igual</button>' +
        '<button type="button" class="ml-no">Quedarme aquí</button>';
      barra.appendChild(caja);
    }
    caja.querySelector('p').textContent = mensaje;
    caja.hidden = false;
    var si = caja.querySelector('.ml-si'), no = caja.querySelector('.ml-no');
    si.onclick = function () { caja.hidden = true; seguir(); };
    no.onclick = function () { caja.hidden = true; if (origen) origen.focus(); };
    si.focus();
  }

  function alClic(cual) {
    return function (e) {
      var a = e.currentTarget;
      var propio = estado.manejadores[cual];
      if (propio && propio(e) === true) { e.preventDefault(); return; }
      var msg = estado.alSalir && !estado.confirmada ? estado.alSalir() : null;
      if (!msg) return;
      e.preventDefault();
      pedirConfirmacion(msg, function () {
        estado.confirmada = true;         // el alumno ya decidió
        var w = estado.doc.defaultView;
        if (w) w.location.href = a.href;
      }, a);
    };
  }

  function montar(doc) {
    if (!doc || !doc.querySelector) return null;
    var barra = doc.querySelector('[data-ml-barra]');
    if (!barra) return null;
    estado.doc = doc;
    estado.barra = barra;
    if (!doc.getElementById('ml-nav-estilo')) {
      var s = doc.createElement('style');
      s.id = 'ml-nav-estilo';
      s.textContent = ESTILO;
      (doc.head || doc.documentElement).appendChild(s);
    }
    if (barra.getAttribute('data-ml-montada')) return barra;
    barra.setAttribute('data-ml-montada', '1');
    var aqui = barra.getAttribute('data-ml-aqui');
    var inicio = q('.ml-barra__inicio', barra), tray = q('.ml-barra__trayectoria', barra);
    if (inicio) inicio.addEventListener('click', alClic('inicio'));
    if (tray) tray.addEventListener('click', alClic('trayectoria'));
    if (aqui === 'inicio' && inicio) inicio.setAttribute('aria-current', 'page');
    if (aqui === 'trayectoria' && tray) tray.setAttribute('aria-current', 'page');
    // «Videos de ayuda» (intro/videos.html), junto a la Trayectoria. Desde otra
    // página se abre en otra pestaña: así nunca se pierde lo que estaba escrito.
    if (tray && !q('.ml-barra__videos', barra)) {
      var vid = doc.createElement('a');
      vid.className = 'ml-barra__videos';
      vid.textContent = 'Videos de ayuda';
      try { vid.href = new URL('videos.html', tray.href).href; } catch (e) { vid.setAttribute('href', 'videos.html'); }
      if (aqui === 'videos') vid.setAttribute('aria-current', 'page');
      else {
        vid.target = '_blank';
        vid.rel = 'noopener';
        var sr = doc.createElement('span');
        sr.className = 'ml-sr';
        sr.textContent = ' ' + TEXTO_SALIDA;
        vid.appendChild(sr);
      }
      tray.parentNode.insertBefore(vid, tray.nextSibling);
    }
    var ol = doc.createElement('ol');
    ol.className = 'ml-barra__migas';
    barra.appendChild(ol);
    var fijas = barra.getAttribute('data-ml-migas');
    if (fijas) migas([{ texto: fijas }]);
    // Marca las salidas cuando el documento esté completo.
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { marcarSalidas(doc); });
    else marcarSalidas(doc);
    return barra;
  }

  function migas(lista) {
    var barra = estado.barra;
    if (!barra) return;
    var doc = estado.doc, ol = q('.ml-barra__migas', barra);
    ol.textContent = '';
    var tray = q('.ml-barra__trayectoria', barra);
    // Con migas propias, «Trayectoria 2027» deja de ser la página actual.
    if (tray && barra.getAttribute('data-ml-aqui') === 'trayectoria') {
      if (lista && lista.length) tray.removeAttribute('aria-current');
      else tray.setAttribute('aria-current', 'page');
    }
    (lista || []).forEach(function (m, i) {
      var li = doc.createElement('li');
      var sep = doc.createElement('span');
      sep.className = 'ml-barra__sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '› ';
      li.appendChild(sep);
      var ultima = i === lista.length - 1;
      var n;
      if (!ultima && m.alHacer) {
        n = doc.createElement('button');
        n.type = 'button';
        n.addEventListener('click', m.alHacer);
      } else {
        n = doc.createElement('span');
        if (ultima) n.setAttribute('aria-current', 'page');
      }
      n.textContent = m.texto;
      li.appendChild(n);
      ol.appendChild(li);
    });
  }

  function configurar(m) {
    for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) estado.manejadores[k] = m[k];
  }

  return {
    montar: montar,
    migas: migas,
    configurar: configurar,
    alSalir: function (fn) { estado.alSalir = fn; },
    confirmada: function () { return estado.confirmada; },
    marcarSalidas: marcarSalidas,
    esSalida: esSalida,
    TEXTO_SALIDA: TEXTO_SALIDA
  };
}));
