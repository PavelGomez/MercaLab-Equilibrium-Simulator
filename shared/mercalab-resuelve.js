/*
 * MercaLab · modo «resuelve primero» (§7.1 del encargo de Introducción a la
 * Economía 2027-1).
 *
 * Un interruptor por pestaña. Activado, oculta los resultados numéricos, el
 * marcador de equilibrio y las áreas; pide al estudiante sus valores clave;
 * «Comprobar» marca cada uno con ✓ o ✗ sin mostrar el valor correcto, y desde
 * el segundo intento fallido ofrece «Mostrar resultados». Al revelar, la
 * pestaña se ve como en el modo normal, con una línea que resume los intentos.
 *
 * No calcula economía: cada pestaña le pasa, en `campos[i].valor()`, el mismo
 * número que ella misma muestra. No guarda nada fuera de la pestaña (ni
 * localStorage ni cookies). Lo que oculta lo decide la pestaña marcando
 * elementos con la clase `rp-oculta`; el módulo solo pone o quita la clase
 * `rp-oculto` en el contenedor.
 *
 * Licencia CC BY-NC-SA 4.0.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.MercaLabResuelve = fabrica();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // §7.1: 0,5 % relativo o 0,01 absoluto, lo que sea mayor.
  function tolerancia(correcto) {
    return Math.max(0.005 * Math.abs(correcto), 0.01);
  }

  function coincide(respuesta, correcto) {
    if (typeof respuesta !== 'number' || !isFinite(respuesta)) return false;
    if (typeof correcto !== 'number' || !isFinite(correcto)) return false;
    return Math.abs(respuesta - correcto) <= tolerancia(correcto) + 1e-12;
  }

  /**
   * Lee un número como lo escribe un estudiante en Chile: «1.200», «24,5»,
   * «1.200,75», «-3». También acepta el punto decimal («24.5») cuando no
   * puede ser separador de miles. Devuelve NaN si no es un número.
   *
   * Regla: si hay coma, la coma es el decimal y los puntos son miles. Sin
   * coma, un punto seguido de grupos de exactamente tres cifras es de miles
   * («1.200», «12.000.000»); cualquier otro punto es decimal («24.5»).
   */
  function leer(texto) {
    if (typeof texto !== 'string') return NaN;
    var s = texto.replace(/\s|\u00a0|\$/g, '').replace(/^\u2212/, '-');
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$/.test(s)) return NaN;
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    } else if (!/^-?\d+(\.\d+)?$/.test(s)) {
      return NaN;
    }
    return Number(s);
  }

  // Con sustantivo, «primer» y «tercer»; solos, «primero» y «tercero»: «al
  // primer intento; Q* al tercero».
  var ORDINALES = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'];
  function alIntento(n, conSustantivo) {
    var o = ORDINALES[n - 1];
    if (!o) return 'en el intento ' + n;
    return conSustantivo ? 'al ' + o.replace(/^(prim|terc)ero$/, '$1er') + ' intento' : 'al ' + o;
  }

  /**
   * La línea de §7.1: «Acertaste P* al primer intento; Q* al segundo.»
   * campos: [{etiqueta, intentos, acertado}].
   */
  function resumen(campos) {
    var acertados = campos.filter(function (c) { return c.acertado; });
    var otros = campos.filter(function (c) { return !c.acertado; });
    var partes = [];
    if (acertados.length) {
      partes.push('Acertaste ' + acertados.map(function (c, i) {
        return c.etiqueta + ' ' + alIntento(c.intentos, i === 0);
      }).join('; '));
    }
    var sinIntentar = otros.filter(function (c) { return !c.intentos; });
    var fallados = otros.filter(function (c) { return c.intentos; });
    if (fallados.length) {
      partes.push((acertados.length ? 'no acertaste ' : 'No acertaste ') + fallados.map(function (c) {
        return c.etiqueta + ' (' + c.intentos + (c.intentos === 1 ? ' intento' : ' intentos') + ')';
      }).join(', '));
    }
    if (sinIntentar.length) {
      partes.push((partes.length ? 'no comprobaste ' : 'No comprobaste ') +
        sinIntentar.map(function (c) { return c.etiqueta; }).join(', '));
    }
    return partes.join('; ') + '.';
  }

  // ── Interfaz ──────────────────────────────────────────────────────────
  var contador = 0;

  /**
   * Monta el interruptor y el panel en `opciones.lugar`.
   *
   * opciones:
   *   lugar    elemento donde se inserta el panel.
   *   ambito   contenedor que se oculta (la sección o el subpanel).
   *   nombre   cómo se llama la pestaña en los textos («el Comparador»).
   *   campos   [{clave, etiqueta, unidad, valor: () => número}].
   *   ocultar  ids de elementos con resultados numéricos.
   *   doc      documento (por defecto, el global).
   *
   * Devuelve {activar(bool), activo(), revelado(), reiniciar(), estado()}.
   */
  function montar(opciones) {
    var doc = opciones.doc || document;
    var ambito = opciones.ambito;
    var n = ++contador;
    var pre = 'rp' + n;

    (opciones.ocultar || []).forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) el.classList.add('rp-oculta');
    });

    var caja = doc.createElement('div');
    caja.className = 'rp';
    caja.innerHTML =
      '<div class="rp-cabeza">' +
        '<button type="button" class="rp-interruptor" aria-pressed="false" aria-controls="' + pre + '_cuerpo">' +
          'Resuelve primero</button>' +
        '<span class="rp-ayuda">Oculta los resultados para que los calcules antes de mirarlos.</span>' +
      '</div>' +
      '<div class="rp-cuerpo" id="' + pre + '_cuerpo" hidden>' +
        '<p class="rp-consigna">Los resultados están ocultos. Escribe tus valores y presiona «Comprobar».</p>' +
        '<div class="rp-campos"></div>' +
        '<div class="rp-acciones">' +
          '<button type="button" class="rp-comprobar">Comprobar</button>' +
          '<button type="button" class="rp-mostrar" hidden>Mostrar resultados</button>' +
        '</div>' +
        '<p class="rp-estado" role="status" aria-live="polite"></p>' +
      '</div>';
    opciones.lugar.appendChild(caja);

    var interruptor = caja.querySelector('.rp-interruptor');
    var cuerpo = caja.querySelector('.rp-cuerpo');
    var lista = caja.querySelector('.rp-campos');
    var botonComprobar = caja.querySelector('.rp-comprobar');
    var botonMostrar = caja.querySelector('.rp-mostrar');
    var estadoEl = caja.querySelector('.rp-estado');

    var campos = opciones.campos.map(function (c) {
      var id = pre + '_' + c.clave;
      var fila = doc.createElement('div');
      fila.className = 'rp-campo';
      fila.innerHTML =
        '<label for="' + id + '"></label>' +
        '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="' + id + '_marca">' +
        '<span class="rp-marca" id="' + id + '_marca"></span>';
      lista.appendChild(fila);
      return { def: c, etiqueta: fila.querySelector('label'), entrada: fila.querySelector('input'),
               marca: fila.querySelector('.rp-marca'), intentos: 0, acertado: false };
    });

    // La etiqueta puede depender del escenario (en L1, los nombres de los
    // bienes): se vuelve a escribir cada vez que empieza un ejercicio.
    function nombre(c) { return typeof c.def.etiqueta === 'function' ? c.def.etiqueta() : c.def.etiqueta; }
    function rotular() {
      campos.forEach(function (c) {
        c.etiqueta.textContent = nombre(c);
        var unidad = typeof c.def.unidad === 'function' ? c.def.unidad() : c.def.unidad;
        if (unidad) {
          var u = doc.createElement('span');
          u.className = 'rp-unidad';
          u.textContent = ' (' + unidad + ')';
          c.etiqueta.appendChild(u);
        }
      });
    }

    var activo = false, revelado = false, fallos = 0;

    // El título accesible de un gráfico puede traer la cifra («a lo más 40
    // empanadas»): mientras está oculto, el gráfico entero sale del árbol de
    // accesibilidad, y al revelar vuelve como estaba.
    function graficos(ocultos) {
      Array.prototype.forEach.call(ambito.querySelectorAll('svg'), function (svg) {
        if (caja.contains(svg)) return;
        if (ocultos) {
          if (!svg.hasAttribute('data-rp-aria')) svg.setAttribute('data-rp-aria', svg.getAttribute('aria-hidden') || '');
          svg.setAttribute('aria-hidden', 'true');
        } else if (svg.hasAttribute('data-rp-aria')) {
          var antes = svg.getAttribute('data-rp-aria');
          if (antes) svg.setAttribute('aria-hidden', antes); else svg.removeAttribute('aria-hidden');
          svg.removeAttribute('data-rp-aria');
        }
      });
    }

    function pintar() {
      interruptor.setAttribute('aria-pressed', String(activo));
      cuerpo.hidden = !activo;
      ambito.classList.toggle('rp-oculto', activo && !revelado);
      graficos(activo && !revelado);
      botonComprobar.disabled = revelado;
      botonMostrar.hidden = revelado || fallos < 2;
    }

    function reiniciar() {
      revelado = false; fallos = 0;
      campos.forEach(function (c) {
        c.intentos = 0; c.acertado = false;
        c.entrada.value = ''; c.entrada.readOnly = false;
        c.entrada.removeAttribute('aria-invalid');
        c.marca.textContent = ''; c.marca.className = 'rp-marca';
      });
      estadoEl.textContent = '';
      rotular();
      pintar();
    }

    function revelar() {
      revelado = true;
      estadoEl.textContent = resumen(campos.map(function (c) {
        return { etiqueta: nombre(c), intentos: c.intentos, acertado: c.acertado };
      })) + ' Los resultados ya están a la vista.';
      pintar();
    }

    function marcar(c, texto, clase) {
      c.marca.textContent = texto;
      c.marca.className = 'rp-marca' + (clase ? ' ' + clase : '');
    }

    function comprobar() {
      if (revelado) return;
      var correctos = campos.map(function (c) { return c.def.valor(); });
      if (correctos.some(function (v) { return typeof v !== 'number' || !isFinite(v); })) {
        estadoEl.textContent = 'Con estos valores no hay un resultado que comprobar. Revisa los parámetros de ' +
          opciones.nombre + '.';
        return;
      }
      var leidos = 0, malos = 0;
      campos.forEach(function (c, i) {
        if (c.acertado) return;
        var x = leer(c.entrada.value);
        if (!isFinite(x)) {
          if (c.entrada.value.trim()) marcar(c, 'Escribe un número, por ejemplo 1.200 o 24,5', 'rp-aviso');
          else marcar(c, '', '');
          return;
        }
        leidos++;
        c.intentos++;
        if (coincide(x, correctos[i])) {
          c.acertado = true;
          c.entrada.readOnly = true;
          c.entrada.removeAttribute('aria-invalid');
          marcar(c, '✓ Correcto', 'rp-bien');
        } else {
          malos++;
          c.entrada.setAttribute('aria-invalid', 'true');
          marcar(c, '✗ No coincide', 'rp-mal');
        }
      });
      if (!leidos) {
        estadoEl.textContent = 'Escribe al menos un valor antes de comprobar.';
        return;
      }
      if (campos.every(function (c) { return c.acertado; })) { revelar(); return; }
      if (malos) fallos++;
      var faltan = campos.filter(function (c) { return !c.acertado; }).map(nombre);
      estadoEl.textContent = (malos ? 'Revisa lo marcado con ✗. ' : '') + 'Te falta: ' + faltan.join(', ') + '.' +
        (fallos >= 2 ? ' Si quieres, puedes mostrar los resultados.' : '');
      pintar();
    }

    interruptor.addEventListener('click', function () { activar(!activo); });
    botonComprobar.addEventListener('click', comprobar);
    botonMostrar.addEventListener('click', revelar);
    campos.forEach(function (c) {
      c.entrada.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); }
      });
    });

    // Un escenario nuevo (otro parámetro, un ejemplo, Restablecer) es otro
    // ejercicio: con el modo activo, se vuelve a ocultar y se empieza de cero.
    function cambioFuera(ev) {
      if (!activo || caja.contains(ev.target)) return;
      if (ev.type === 'click') {
        var b = ev.target.closest && ev.target.closest('button');
        if (!b || b.classList.contains('ml-enlace') || b.classList.contains('subtab') || /^teachingMode/.test(b.id)) return;
        if (b.closest('details, summary')) return;
      }
      reiniciar();
    }
    ambito.addEventListener('input', cambioFuera);
    ambito.addEventListener('change', cambioFuera);
    ambito.addEventListener('click', cambioFuera);

    function activar(si) {
      activo = !!si;
      reiniciar();
    }

    rotular();
    pintar();
    return {
      activar: activar,
      activo: function () { return activo; },
      revelado: function () { return revelado; },
      reiniciar: reiniciar,
      estado: function () {
        return { activo: activo, revelado: revelado, fallos: fallos,
          campos: campos.map(function (c) { return { clave: c.def.clave, intentos: c.intentos, acertado: c.acertado }; }) };
      }
    };
  }

  return { tolerancia: tolerancia, coincide: coincide, leer: leer, resumen: resumen, montar: montar };
}));
