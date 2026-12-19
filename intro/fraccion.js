/*
 * MercaLab · Trayectoria — fracciones exactas.
 *
 * Las respuestas esperadas de los ciclos se calculan con aritmética exacta,
 * como en tools/consolidador/ciclos_referencia.py (fractions.Fraction). Una
 * respuesta no entera se guarda como {num, den} además de su decimal (§8.4).
 *
 * Números de JavaScript, no BigInt: los valores del curso son pequeños. Si una
 * operación saliera del rango de enteros exactos (2^53), se lanza un error en
 * vez de devolver un resultado aproximado sin avisar.
 *
 * UMD: window.MercaLabFraccion en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.MercaLabFraccion = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function mcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  function exacto(n, que) {
    if (!Number.isSafeInteger(n)) {
      throw new RangeError('Fracción fuera del rango exacto (' + que + ' = ' + n + ')');
    }
    return n;
  }

  /** Fracción irreducible con denominador positivo. Inmutable. */
  function Fraccion(num, den) {
    exacto(num, 'numerador'); exacto(den, 'denominador');
    if (den === 0) throw new RangeError('Denominador cero');
    if (den < 0) { num = -num; den = -den; }
    var g = mcd(num, den) || 1;
    this.num = num / g + 0;   // «+ 0» evita el −0
    this.den = den / g;
    Object.freeze(this);
  }

  /**
   * Convierte a fracción: otra fracción, un entero o un decimal finito
   * (2.5 → 5/2, leído desde su escritura decimal para no arrastrar el error
   * binario de coma flotante).
   */
  function F(x, den) {
    if (den !== undefined) return de(x).entre(de(den));
    return de(x);
  }

  function de(x) {
    if (x instanceof Fraccion) return x;
    if (typeof x !== 'number' || !Number.isFinite(x)) {
      throw new TypeError('No es un número: ' + x);
    }
    if (Number.isInteger(x)) return new Fraccion(x, 1);
    var m = String(x).match(/^(-?)(\d+)\.(\d+)$/);
    if (!m) throw new RangeError('Decimal no representable exactamente: ' + x);
    var escala = Math.pow(10, m[3].length);
    var num = Number(m[2]) * escala + Number(m[3]);
    return new Fraccion(m[1] ? -num : num, escala);
  }

  Fraccion.prototype.mas = function (o) {
    o = de(o);
    return new Fraccion(exacto(this.num * o.den + o.num * this.den, 'suma'),
                        exacto(this.den * o.den, 'suma'));
  };
  Fraccion.prototype.menos = function (o) { return this.mas(de(o).neg()); };
  Fraccion.prototype.por = function (o) {
    o = de(o);
    return new Fraccion(exacto(this.num * o.num, 'producto'), exacto(this.den * o.den, 'producto'));
  };
  Fraccion.prototype.entre = function (o) {
    o = de(o);
    if (o.num === 0) throw new RangeError('División por cero');
    return new Fraccion(exacto(this.num * o.den, 'cociente'), exacto(this.den * o.num, 'cociente'));
  };
  Fraccion.prototype.neg = function () { return new Fraccion(-this.num, this.den); };
  Fraccion.prototype.abs = function () { return new Fraccion(Math.abs(this.num), this.den); };
  /** −1, 0 o 1. */
  Fraccion.prototype.cmp = function (o) {
    var d = this.menos(o).num;
    return d < 0 ? -1 : d > 0 ? 1 : 0;
  };
  Fraccion.prototype.esEntero = function () { return this.den === 1; };
  Fraccion.prototype.valor = function () { return this.num / this.den; };
  Fraccion.prototype.toString = function () {
    return this.den === 1 ? String(this.num) : this.num + '/' + this.den;
  };

  /**
   * Forma de guardado (vectores del Anexo B, YAML de la bitácora): el entero
   * si es entero; si no, {num, den, aprox} con el decimal a seis cifras.
   */
  Fraccion.prototype.aGuardado = function () {
    if (this.den === 1) return this.num;
    return { num: this.num, den: this.den, aprox: Number(this.valor().toFixed(6)) };
  };

  /** Aplica aGuardado a cada valor de un objeto; los textos quedan igual. */
  function guardar(obj) {
    var fuera = {};
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      fuera[k] = v instanceof Fraccion ? v.aGuardado() : v;
    });
    return fuera;
  }

  return { Fraccion: Fraccion, F: F, guardar: guardar };
});
