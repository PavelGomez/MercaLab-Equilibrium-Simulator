/*
 * MercaLab · Trayectoria — generador de parámetros personales (§8.4, Anexo B).
 *
 *   semilla  = SHA-256( f"{codigo}|C{ciclo:02d}|{sesion}" )   UTF-8; código y sesión normalizados
 *   u(i)     = entero de 32 bits de los caracteres hex [8i, 8i+8) de la semilla, i = 0..7
 *   elegir(lista, i) = lista[ u(i) mod len(lista) ]
 *
 * Idéntico a tools/consolidador/ciclos_referencia.py. Las pruebas reproducen
 * sus vectores exactamente (intro/test/fixtures/vectores_referencia_C01-C06.json).
 *
 * SHA-256: el encargo pide crypto.subtle.digest. semillaAsync() lo usa cuando
 * existe; semilla() usa una implementación propia y síncrona, porque
 * crypto.subtle solo existe en contextos seguros y la app también se abre
 * desde file://. Las pruebas comprueban que las dos dan lo mismo.
 *
 * UMD: window.MercaLabGenerador en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.MercaLabGenerador = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Crockford base 32 en mayúsculas, sin I, L, O ni U (§8.2). */
  var ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var SIN_SESION = 'SIN-SESION';

  // Los mismos caracteres que \s de Python en un patrón de texto (re, str).
  // El \s de JavaScript difiere: no incluye U+001C–U+001F ni U+0085, e
  // incluye U+FEFF. Se escribe la clase a mano para que la normalización sea
  // idéntica a norm_sesion del Anexo B.
  var ESPACIO_PY = /[\t\n\x0B\f\r\x1C-\x20\x85\xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g;

  /**
   * norm_codigo del Anexo B: quita todo lo que no sea letra o dígito ASCII, pasa
   * a mayúsculas y reinserta los guiones. «ie27 7kqm 4rtd» → «IE27-7KQM-4RTD».
   * Un código inválido se devuelve sin guiones, para que quien llama lo rechace.
   */
  function normCodigo(s) {
    var x = String(s).replace(/[^0-9A-Za-z]/g, '').toUpperCase();
    if (/^IE27[0-9A-Z]{8}$/.test(x)) return x.slice(0, 4) + '-' + x.slice(4, 8) + '-' + x.slice(8);
    return x;
  }

  /**
   * norm_sesion del Anexo B: quita espacios y pasa a mayúsculas; cualquier
   * variante de «sin sesión» queda como SIN-SESION. (Las mayúsculas de unas
   * pocas letras raras difieren entre versiones de Unicode; no afecta a un
   * código de sesión válido, que solo usa ALFABETO.)
   */
  function normSesion(s) {
    var x = String(s).replace(ESPACIO_PY, '').toUpperCase();
    if (x.split('-').join('').split('Ó').join('O') === 'SINSESION') return SIN_SESION;
    return x;
  }

  function dosCifras(n) {
    n = Number(n);
    if (!Number.isInteger(n) || n < 0) throw new RangeError('Ciclo inválido: ' + n);
    return n < 10 ? '0' + n : String(n);
  }

  /** «IE27-7KQM-4RTD|C04|K7P2» */
  function textoSemilla(codigo, ciclo, sesion) {
    return normCodigo(codigo) + '|C' + dosCifras(ciclo) + '|' + normSesion(sesion);
  }

  // ── SHA-256 (FIPS 180-4) ──────────────────────────────────────────────
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  function utf8(texto) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(texto);
    var s = unescape(encodeURIComponent(texto)), b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }

  function hex(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return s;
  }

  /** SHA-256 en hexadecimal (64 caracteres en minúsculas) de un texto en UTF-8. */
  function sha256Hex(texto) {
    var m = utf8(texto), largo = m.length;
    var total = ((largo + 9 + 63) >> 6) << 6;
    var b = new Uint8Array(total);
    b.set(m);
    b[largo] = 0x80;
    var bits = largo * 8;
    for (var i = 0; i < 8; i++) b[total - 1 - i] = Math.floor(bits / Math.pow(2, 8 * i)) & 0xff;

    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    for (var off = 0; off < total; off += 64) {
      for (var t = 0; t < 16; t++) {
        var j = off + 4 * t;
        w[t] = ((b[j] << 24) | (b[j + 1] << 16) | (b[j + 2] << 8) | b[j + 3]) | 0;
      }
      for (t = 16; t < 64; t++) {
        var x = w[t - 15], y = w[t - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], c1 = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & c1) ^ (a & c) ^ (c1 & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = c1; c1 = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + c1) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = new Uint8Array(32);
    for (i = 0; i < 8; i++) {
      out[4 * i] = H[i] >>> 24; out[4 * i + 1] = (H[i] >>> 16) & 0xff;
      out[4 * i + 2] = (H[i] >>> 8) & 0xff; out[4 * i + 3] = H[i] & 0xff;
    }
    return hex(out);
  }

  /** Semilla del Anexo B, síncrona. */
  function semilla(codigo, ciclo, sesion) {
    return sha256Hex(textoSemilla(codigo, ciclo, sesion));
  }

  /** Semilla con crypto.subtle cuando existe; si no, la implementación propia. */
  function semillaAsync(codigo, ciclo, sesion) {
    var texto = textoSemilla(codigo, ciclo, sesion);
    var c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && c.subtle && typeof c.subtle.digest === 'function') {
      return c.subtle.digest('SHA-256', utf8(texto))
        .then(function (buf) { return hex(new Uint8Array(buf)); })
        .catch(function () { return sha256Hex(texto); });
    }
    return Promise.resolve(sha256Hex(texto));
  }

  /** u(i): entero de 32 bits de los hex [8i, 8i+8). */
  function u(h, i) {
    if (!/^[0-9a-f]{64}$/.test(h)) throw new TypeError('Semilla inválida');
    if (!(i >= 0 && i < 8)) throw new RangeError('u(i) solo para i = 0..7');
    return parseInt(h.slice(8 * i, 8 * i + 8), 16);
  }

  function elegir(h, lista, i) {
    return lista[u(h, i) % lista.length];
  }

  /**
   * Elige un valor de cada lista en el orden declarado por la ruta:
   * parametros = { listas: {Ps: [...], ...}, orden: ['Ps', ...] }.
   */
  function elegirParametros(h, parametros) {
    var fuera = {};
    parametros.orden.forEach(function (k, i) { fuera[k] = elegir(h, parametros.listas[k], i); });
    return fuera;
  }

  return {
    ALFABETO: ALFABETO, SIN_SESION: SIN_SESION,
    normCodigo: normCodigo, normSesion: normSesion, textoSemilla: textoSemilla,
    sha256Hex: sha256Hex, semilla: semilla, semillaAsync: semillaAsync,
    u: u, elegir: elegir, elegirParametros: elegirParametros,
  };
});
