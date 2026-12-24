/*!
 * MercaLab · shared/mercalab-videos.js
 * Botones «Ver cómo se hace» y reproductor de los videos de ayuda.
 *
 * Lee la lista de shared/mercalab-videos-datos.js (cargado antes) y pone un
 * botón en cada pantalla que nombra un video publicado. Reglas:
 *  · no interrumpe: el video se abre en la misma página, en un <dialog>; al
 *    cerrarlo, el foco vuelve al botón y lo escrito no se toca;
 *  · no pesa: preload="none" y nada se reproduce solo; la duración y el peso
 *    se ven antes de abrir;
 *  · no depende: si el video no carga, MercaLab sigue igual y se ofrecen el
 *    enlace directo y la transcripción;
 *  · no registra: sin analítica, cookies ni terceros; el enlace es fijo y no
 *    lleva código, sesión ni respuestas;
 *  · accesible: nombre accesible, teclado (Esc y «Cerrar»), subtítulos .vtt
 *    activables y transcripción en texto.
 * Sin videos publicados no aparece ningún botón.
 *
 * Sin dependencias. No toca el modelo económico ni el borrador.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.MercaLabVideos = api;
    if (root.document) api.iniciar(root.document, root.MercaLabVideosDatos);
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ESTILO = [
    '.ml-video-boton{font:inherit;font-weight:700;font-size:.95rem;border-radius:10px;border:1px solid #bcd0ee;background:#eaf2ff;',
    'color:#183153;padding:8px 14px;min-height:44px;cursor:pointer;margin:4px 0 8px;display:inline-flex;gap:8px;align-items:center;',
    'text-transform:none;letter-spacing:0;width:auto}',
    '.ml-video-boton .ml-dur{font-weight:400;color:#4b5867}',
    '.ml-video-boton:focus-visible,dialog.ml-video :focus-visible{outline:3px solid #b45309;outline-offset:2px}',
    'dialog.ml-video{border:1px solid #d7deea;border-radius:14px;padding:0;width:min(880px,calc(100vw - 16px));',
    'max-height:calc(100vh - 16px);overflow:auto;color:#1f2a37;background:#fff}',
    'dialog.ml-video::backdrop{background:rgba(24,49,83,.55)}',
    '.ml-video__cab{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;background:#183153;color:#fff}',
    '.ml-video__cab h2{color:#fff;font-size:1.05rem;margin:0}',
    '.ml-video__cerrar{font:inherit;font-weight:700;background:#fff;color:#183153;border:0;border-radius:10px;min-height:44px;padding:8px 14px;cursor:pointer}',
    '.ml-video__cuerpo{padding:10px 14px 14px}',
    '.ml-video__cuerpo video{width:100%;aspect-ratio:16/9;background:#0b1a2e;border-radius:8px;display:block}',
    '.ml-video__nota{color:#4b5867;font-size:.95rem;margin:.4em 0}',
    '.ml-video__falla{border-left:4px solid #8a5300;background:#fff7e6;padding:8px 12px;border-radius:6px;margin:8px 0}',
    '.ml-video__directo{display:inline-block;margin:10px 0 4px;color:#183153;font-weight:700}',
    '.ml-video__cuerpo details{margin-top:8px}',
    '.ml-video__cuerpo summary{cursor:pointer;font-weight:700;color:#183153;min-height:32px}'
  ].join('');

  // Dónde va el botón de cada pantalla: el elemento tras el que se inserta.
  var LUGARES = {
    portada: '#tPasos',
    registro: '#tRegistro',
    ciclos: '#tCiclos',
    'ciclos:equipo': '#tEquipo',
    exportar: '#t-exportar',
    despues: '#t-despues'
  };

  var estado = { doc: null, datos: null, dialogo: null, origen: null, observador: null };

  /** Un video está publicado cuando tiene fecha, duración y peso. */
  function publicado(v) { return !!(v && v.publicado && v.segundos && v.bytes); }
  function publicados(datos) { return ((datos && datos.videos) || []).filter(publicado); }
  /** Enlace fijo: base + archivo + extensión. Sin parámetros. */
  function url(datos, v, ext) { return String(datos.base || '') + v.archivo + '.' + ext; }
  function duracion(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function durLarga(s) { s = Math.round(s || 0); var m = Math.floor(s / 60), r = s % 60; return (m ? m + ' min' : '') + (m && r ? ' ' : '') + (r || !m ? r + ' s' : ''); }
  function peso(b) { return (Math.round(b / 104857.6) / 10).toFixed(1).replace('.', ',') + ' MB'; }
  /** El video publicado de una pantalla (el primero de la lista que la nombra). */
  function dePantalla(datos, pantalla) {
    var l = publicados(datos);
    for (var i = 0; i < l.length; i++) if (l[i].pantallas.indexOf(pantalla) >= 0) return l[i];
    return null;
  }
  function selector(p) {
    if (LUGARES[p]) return LUGARES[p];
    if (p.indexOf('paso:') === 0) return '#t-' + p.slice(5);
    // Cadenas y Marco teórico no tienen .card: su título está en un <header>.
    if (p.indexOf('lab:') === 0) return '#' + p.slice(4) + ' .card h2, #' + p.slice(4) + ' header > h2';
    return null;
  }

  function el(tag, attrs, hijos) {
    var e = estado.doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] == null) return;
      if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    (hijos || []).forEach(function (h) { if (h) e.appendChild(typeof h === 'string' ? estado.doc.createTextNode(h) : h); });
    return e;
  }

  function cerrar() {
    var d = estado.dialogo;
    if (!d) return;
    if (typeof d.close === 'function' && d.open !== undefined) { if (d.open) d.close(); }
    else { d.removeAttribute('open'); d.dispatchEvent(new estado.doc.defaultView.Event('close')); }
  }

  function abrir(v, boton) {
    var doc = estado.doc, datos = estado.datos;
    estado.origen = boton || doc.activeElement;
    if (estado.dialogo) estado.dialogo.remove();
    var mp4 = url(datos, v, 'mp4');
    var video = el('video', { controls: '', preload: 'none', playsinline: '', poster: url(datos, v, 'jpg'), 'aria-label': v.titulo }, [
      el('source', { src: mp4, type: 'video/mp4' }),
      el('track', { kind: 'subtitles', srclang: 'es', label: 'Español', src: url(datos, v, 'vtt') })]);
    var falla = el('p', { class: 'ml-video__falla', role: 'status', hidden: '' }, [
      'No se pudo cargar el video. MercaLab funciona igual: abre el enlace directo o lee la transcripción.']);
    function fallo() { falla.hidden = false; }
    video.addEventListener('error', fallo, true);
    var btnCerrar = el('button', { type: 'button', class: 'ml-video__cerrar', 'aria-label': 'Cerrar el video', text: 'Cerrar ✕' });
    var nota = [durLarga(v.segundos), peso(v.bytes)];
    if (v.version_mostrada) nota.push('pantallas de MercaLab ' + v.version_mostrada);
    var transcripcion = v.transcripcion
      ? el('details', { class: 'ml-video__transcripcion' }, [el('summary', { text: 'Transcripción' }), el('p', { text: v.transcripcion })])
      : el('p', { class: 'ml-video__nota' }, [el('a', { href: url(datos, v, 'txt'), target: '_blank', rel: 'noopener', text: 'Transcripción en texto (se abre en otra pestaña)' })]);
    var d = el('dialog', { class: 'ml-video', 'aria-labelledby': 'mlVideoTitulo', 'data-video': v.id }, [
      el('div', { class: 'ml-video__cab' }, [el('h2', { id: 'mlVideoTitulo', text: v.titulo }), btnCerrar]),
      el('div', { class: 'ml-video__cuerpo' }, [
        el('p', { class: 'ml-video__nota', id: 'mlVideoNota', text: nota.join(' · ').replace(/^./, function (c) { return c.toUpperCase(); }) +
          '. Cerrar el video no toca lo que escribiste.' }),
        video, falla,
        el('a', { class: 'ml-video__directo', href: mp4, target: '_blank', rel: 'noopener', text: 'Abrir el video en otra pestaña' }),
        transcripcion])]);
    estado.dialogo = d;
    btnCerrar.addEventListener('click', cerrar);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } });
    d.addEventListener('close', function () {
      if (video.paused === false) video.pause();
      var o = estado.origen;
      if (o && o.focus && o.isConnected !== false) o.focus();
    });
    doc.body.appendChild(d);
    if (typeof d.showModal === 'function') { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
    else d.setAttribute('open', '');
    btnCerrar.focus();
    return d;
  }

  function boton(v) {
    var b = el('button', { type: 'button', class: 'ml-video-boton', 'data-video': v.id,
      'aria-label': 'Ver cómo se hace: ' + v.titulo + ', ' + durLarga(v.segundos) + ', ' + peso(v.bytes) },
    ['▶ Ver cómo se hace', el('span', { class: 'ml-dur', 'aria-hidden': 'true', text: duracion(v.segundos) })]);
    b.addEventListener('click', function () { abrir(v, b); });
    return b;
  }

  /** Pone los botones que falten. Se puede llamar muchas veces. */
  function decorar() {
    var doc = estado.doc;
    publicados(estado.datos).forEach(function (v) {
      v.pantallas.forEach(function (p) {
        var s = selector(p), h = s && doc.querySelector(s);
        if (!h || dePantalla(estado.datos, p) !== v) return;
        var cont = (h.closest && h.closest('.cabeza')) || h;
        var hermano = cont.nextElementSibling;
        if (hermano && hermano.classList.contains('ml-video-boton')) return;
        cont.parentNode.insertBefore(boton(v), cont.nextSibling);
      });
    });
  }

  function iniciar(doc, datos) {
    if (!doc || !doc.body && doc.readyState === 'loading') {
      if (doc) doc.addEventListener('DOMContentLoaded', function () { iniciar(doc, datos); });
      return;
    }
    estado.doc = doc;
    estado.datos = datos || { base: '', videos: [] };
    if (!publicados(estado.datos).length) return;   // nada publicado: la página queda igual
    if (!doc.getElementById('ml-videos-estilo')) {
      var s = doc.createElement('style');
      s.id = 'ml-videos-estilo';
      s.textContent = ESTILO;
      (doc.head || doc.documentElement).appendChild(s);
    }
    decorar();
    var MO = doc.defaultView && doc.defaultView.MutationObserver;
    if (MO && !estado.observador) {
      estado.observador = new MO(decorar);
      estado.observador.observe(doc.body, { childList: true, subtree: true });
    }
  }

  return {
    iniciar: iniciar,
    selector: selector,
    decorar: decorar,
    abrir: abrir,
    boton: boton,
    cerrar: cerrar,
    publicado: publicado,
    publicados: publicados,
    dePantalla: dePantalla,
    url: url,
    duracion: duracion,
    durLarga: durLarga,
    peso: peso,
    datos: function () { return estado.datos; }
  };
}));
