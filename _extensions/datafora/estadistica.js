// Funciones estadísticas de la Datáfora interactiva.
// No dependen de la página: pruebas/datafora.R las compara con las de R.
(function (global) {
  "use strict";

  // Azar con semilla -------------------------------------------------------
  // La misma semilla produce la misma secuencia de números entre 0 y 1.
  function azar(semilla) {
    let a = semilla >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Función gamma y sus integrales ------------------------------------------
  const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7];

  function lnGamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
    z -= 1;
    let s = 0.99999999999980993;
    for (let i = 0; i < 8; i++) s += LANCZOS[i] / (z + i + 1);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(s);
  }

  // Gamma incompleta regularizada, P(a, x)
  function gammaP(a, x) {
    if (x <= 0) return 0;
    const inicio = Math.exp(-x + a * Math.log(x) - lnGamma(a));
    if (x < a + 1) {
      let suma = 1 / a, termino = suma;
      for (let n = 1; n < 1000; n++) {
        termino *= x / (a + n);
        suma += termino;
        if (termino < suma * 1e-15) break;
      }
      return suma * inicio;
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      const paso = d * c;
      h *= paso;
      if (Math.abs(paso - 1) < 1e-15) break;
    }
    return 1 - inicio * h;
  }

  // Beta incompleta regularizada, I_x(a, b)
  function betaI(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - betaI(1 - x, b, a);
    const inicio = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) +
      a * Math.log(x) + b * Math.log(1 - x));
    let c = 1, d = 1 - (a + b) * x / (a + 1);
    if (Math.abs(d) < 1e-300) d = 1e-300;
    d = 1 / d;
    let h = d;
    for (let m = 1; m < 1000; m++) {
      const m2 = 2 * m;
      let k = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
      d = 1 + k * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + k / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; h *= d * c;
      k = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
      d = 1 + k * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + k / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      const paso = d * c;
      h *= paso;
      if (Math.abs(paso - 1) < 1e-15) break;
    }
    return inicio * h / a;
  }

  // Normal ------------------------------------------------------------------
  const dnorm = (x, m = 0, s = 1) =>
    Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

  function pnorm(x, m = 0, s = 1) {
    const z = (x - m) / s;
    const mitad = gammaP(0.5, z * z / 2) / 2;
    return z < 0 ? 0.5 - mitad : 0.5 + mitad;
  }

  // Bisección sobre la función de distribución
  function inversa(p, f, desde, hasta) {
    for (let i = 0; i < 80; i++) {
      const medio = (desde + hasta) / 2;
      if (f(medio) < p) desde = medio; else hasta = medio;
    }
    return (desde + hasta) / 2;
  }
  // Una curva pide el mismo cuantil en cada punto y en cada cuadro: se guarda
  const cuantiles = new Map();
  function qnorm(p, m = 0, s = 1) {
    let z = cuantiles.get(p);
    if (z === undefined) {
      if (cuantiles.size > 500) cuantiles.clear();
      cuantiles.set(p, z = inversa(p, (v) => pnorm(v), -9, 9));
    }
    return m + s * z;
  }

  // Valor normal a partir de dos números uniformes (Box-Muller)
  const rnorm = (u) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

  // Otras continuas ----------------------------------------------------------
  const dunif = (x, a, b) => (x >= a && x <= b ? 1 / (b - a) : 0);
  const punif = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const dexp = (x, l) => (x < 0 ? 0 : l * Math.exp(-l * x));
  const pexp = (x, l) => (x < 0 ? 0 : 1 - Math.exp(-l * x));

  const dt = (x, v) => Math.exp(lnGamma((v + 1) / 2) - lnGamma(v / 2)) /
    Math.sqrt(v * Math.PI) * (1 + x * x / v) ** (-(v + 1) / 2);
  function pt(x, v) {
    const cola = betaI(v / (v + x * x), v / 2, 0.5) / 2;
    return x > 0 ? 1 - cola : cola;
  }

  function dchisq(x, k) {
    if (x < 0) return 0;
    if (x === 0) return k < 2 ? Infinity : k === 2 ? 0.5 : 0;
    return Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lnGamma(k / 2));
  }
  const pchisq = (x, k) => gammaP(k / 2, x / 2);

  function df(x, a, b) {
    if (x < 0) return 0;
    if (x === 0) return a < 2 ? Infinity : a === 2 ? 1 : 0;
    return Math.exp(lnGamma((a + b) / 2) - lnGamma(a / 2) - lnGamma(b / 2) +
      (a / 2) * Math.log(a / b) + (a / 2 - 1) * Math.log(x) -
      ((a + b) / 2) * Math.log(1 + a * x / b));
  }
  const pf = (x, a, b) => (x <= 0 ? 0 : betaI(a * x / (a * x + b), a / 2, b / 2));

  // Discretas ----------------------------------------------------------------
  function dbinom(k, n, p) {
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) +
      k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  const dpois = (k, l) => (k < 0 ? 0 : Math.exp(k * Math.log(l) - l - lnGamma(k + 1)));
  const dgeom = (k, p) => (k < 0 ? 0 : p * (1 - p) ** k);

  // Convierte números uniformes en valores binomiales. El mismo número uniforme
  // da valores que cambian poco a poco cuando cambian n o p.
  function binomialInversa(n, p) {
    const acumulada = new Float64Array(n + 1);
    let suma = 0;
    for (let k = 0; k <= n; k++) { suma += dbinom(k, n, p); acumulada[k] = suma; }
    return function (u) {
      let a = 0, b = n;
      while (a < b) {
        const m = (a + b) >> 1;
        if (acumulada[m] < u) a = m + 1; else b = m;
      }
      return a;
    };
  }

  // Lo mismo sin reemplazo: n casos de una población de N en la que K cumplen la condición
  function hipergeometricaInversa(N, K, n) {
    const lc = (a, b) => lnGamma(a + 1) - lnGamma(b + 1) - lnGamma(a - b + 1), total = lc(N, n);
    const desde = Math.max(0, n - (N - K)), hasta = Math.min(n, K), acumulada = [];
    let suma = 0;
    for (let k = desde; k <= hasta; k++) { suma += Math.exp(lc(K, k) + lc(N - K, n - k) - total); acumulada.push(suma); }
    return function (u) {
      let a = 0, b = acumulada.length - 1;
      while (a < b) {
        const m = (a + b) >> 1;
        if (acumulada[m] < u) a = m + 1; else b = m;
      }
      return desde + a;
    };
  }

  // Resúmenes ------------------------------------------------------------------
  const media = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  function desviacion(v) {
    if (v.length < 2) return NaN;
    const m = media(v);
    return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
  }

  // Recta de mínimos cuadrados, correlación y suma de cuadrados de los residuos
  function regresion(x, y) {
    const mx = media(x), my = media(y);
    let sxx = 0, syy = 0, sxy = 0;
    for (let i = 0; i < x.length; i++) {
      sxx += (x[i] - mx) ** 2;
      syy += (y[i] - my) ** 2;
      sxy += (x[i] - mx) * (y[i] - my);
    }
    const pendiente = sxy / sxx;
    return { pendiente, intercepto: my - pendiente * mx, r: sxy / Math.sqrt(sxx * syy),
      sce: syy - sxy * sxy / sxx };
  }

  // Plano de mínimos cuadrados: y = a + b1 x1 + b2 x2
  function plano(x1, x2, y) {
    const m1 = media(x1), m2 = media(x2), my = media(y);
    let s11 = 0, s22 = 0, s12 = 0, s1y = 0, s2y = 0, syy = 0;
    for (let i = 0; i < y.length; i++) {
      const u = x1[i] - m1, v = x2[i] - m2, w = y[i] - my;
      s11 += u * u; s22 += v * v; s12 += u * v; s1y += u * w; s2y += v * w; syy += w * w;
    }
    const det = s11 * s22 - s12 * s12, b1 = (s22 * s1y - s12 * s2y) / det, b2 = (s11 * s2y - s12 * s1y) / det;
    return { a: my - b1 * m1 - b2 * m2, b1, b2, r2: (b1 * s1y + b2 * s2y) / syy };
  }

  // Probabilidades de error de una prueba a la derecha para una proporción
  function erroresTipo(h0, h1, n, alfa) {
    const ee0 = Math.sqrt(h0 * (1 - h0) / n), ee1 = Math.sqrt(h1 * (1 - h1) / n);
    const critico = h0 + qnorm(1 - alfa) * ee0;
    const beta = pnorm(critico, h1, ee1);
    return { ee0, ee1, critico, alfa, beta, poder: 1 - beta };
  }

  // Cuantil como lo calcula quantile() de R (tipo 7)
  function cuantil(v, p) {
    const o = [...v].sort((a, b) => a - b), h = (o.length - 1) * p, i = Math.floor(h);
    return i + 1 < o.length ? o[i] + (h - i) * (o[i + 1] - o[i]) : o[i];
  }
  const qt = (p, v) => inversa(p, (x) => pt(x, v), -700, 700);

  // Prueba t de Welch para la diferencia a - b, como t.test() de R
  function pruebaT(a, b) {
    const va = desviacion(a) ** 2 / a.length, vb = desviacion(b) ** 2 / b.length;
    const diferencia = media(a) - media(b), ee = Math.sqrt(va + vb), t = diferencia / ee;
    const gl = (va + vb) ** 2 / (va * va / (a.length - 1) + vb * vb / (b.length - 1));
    const margen = qt(0.975, gl) * ee;
    return { diferencia, ee, t, gl, p: 2 * pt(-Math.abs(t), gl), desde: diferencia - margen, hasta: diferencia + margen };
  }

  // Prueba de Mann-Whitney sin empates, con su valor p exacto, como wilcox.test() de R
  const combinaciones = (n, k) => Math.round(Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1)));
  function mannWhitney(a, b) {
    const w = a.reduce((s, x) => s + b.filter((y) => y < x).length, 0), m = a.length, n = b.length;
    // formas[i][u]: repartos de los rangos con i elementos de "a" que suman u
    const formas = Array.from({ length: m + 1 }, () => new Array(m * n + 1).fill(0));
    formas[0][0] = 1;
    for (let k = 1; k <= m + n; k++) for (let i = Math.min(m, k); i >= 1; i--) for (let u = m * n; u >= k - i; u--) formas[i][u] += formas[i - 1][u - (k - i)];
    const cola = formas[m].slice(0, Math.min(w, m * n - w) + 1).reduce((s, x) => s + x, 0);
    return { w, p: Math.min(1, 2 * cola / combinaciones(m + n, m)) };
  }

  // Análisis de varianza de una vía. Cada grupo es una lista de valores.
  function anova(grupos) {
    const todos = grupos.flat(), general = media(todos), medias = grupos.map(media);
    let entre = 0, dentro = 0;
    grupos.forEach((g, i) => {
      entre += g.length * (medias[i] - general) ** 2;
      for (const x of g) dentro += (x - medias[i]) ** 2;
    });
    const gl1 = grupos.length - 1, gl2 = todos.length - grupos.length;
    const cmEntre = entre / gl1, cmDentro = dentro / gl2, f = cmEntre / cmDentro;
    return { general, medias, entre, dentro, gl1, gl2, cmEntre, cmDentro, f, p: 1 - pf(f, gl1, gl2) };
  }

  // Prueba de chi-cuadrado de independencia, sin corrección. Una fila por categoría.
  function chiCuadrado(tabla) {
    const filas = tabla.map((f) => f.reduce((s, x) => s + x, 0)), total = filas.reduce((s, x) => s + x, 0);
    const columnas = tabla[0].map((_, j) => tabla.reduce((s, f) => s + f[j], 0));
    const esperados = filas.map((f) => columnas.map((c) => f * c / total));
    const aportes = tabla.map((f, i) => f.map((o, j) => (o - esperados[i][j]) ** 2 / esperados[i][j]));
    const chi = aportes.flat().reduce((s, x) => s + x, 0), gl = (filas.length - 1) * (columnas.length - 1);
    return { filas, columnas, total, esperados, aportes, chi, gl, p: 1 - pchisq(chi, gl) };
  }

  // Prueba de Shapiro-Wilk con la aproximación de Royston (1995), la misma de shapiro.test(). Desde 6 casos
  function shapiro(v) {
    const n = v.length, x = [...v].sort((a, b) => a - b), mitad = Math.floor(n / 2), poli = (c, t) => c.reduceRight((s, k) => s * t + k, 0);
    const m = Array.from({ length: mitad }, (_, i) => qnorm((i + 1 - 0.375) / (n + 0.25))), suma = 2 * m.reduce((s, q) => s + q * q, 0), raiz = 1 / Math.sqrt(n);
    const a1 = poli([0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056], raiz) - m[0] / Math.sqrt(suma);
    const a2 = poli([0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633], raiz) - m[1] / Math.sqrt(suma);
    const factor = Math.sqrt((suma - 2 * m[0] ** 2 - 2 * m[1] ** 2) / (1 - 2 * a1 ** 2 - 2 * a2 ** 2)), promedio = media(x);
    const b = m.reduce((s, q, i) => s + (i === 0 ? a1 : i === 1 ? a2 : -q / factor) * (x[n - 1 - i] - x[i]), 0);
    const w = b * b / x.reduce((s, q) => s + (q - promedio) ** 2, 0);
    let y = Math.log(1 - w), centro, de;
    if (n <= 11) {
      const tope = -2.273 + 0.459 * n;
      if (y >= tope) return { w, p: 1e-99 };
      y = -Math.log(tope - y); centro = poli([0.544, -0.39978, 0.025054, -6.714e-4], n); de = Math.exp(poli([1.3822, -0.77857, 0.062767, -0.0020322], n));
    } else {
      const l = Math.log(n);
      centro = poli([-1.5861, -0.31082, -0.083751, 0.0038915], l); de = Math.exp(poli([-0.4803, -0.082676, 0.0030302], l));
    }
    return { w, p: pnorm(-(y - centro) / de) };
  }

  // Valores con media 0 y desviación estándar 1 exactas, como scale() de R
  function estandarizar(v) {
    const m = media(v), s = desviacion(v);
    return v.map((x) => (x - m) / s);
  }

  // Rango estudentizado: distribución de la mayor diferencia entre k medias, que usa la prueba de Tukey
  function ptukey(q, k, gl) {
    if (q <= 0) return 0;
    const paso = 0.1, z = [], fz = [], pz = [];
    for (let v = -8; v <= 8 + 1e-9; v += paso) { z.push(v); fz.push(dnorm(v)); pz.push(pnorm(v)); }
    const rango = (w) => { let s = 0; for (let i = 0; i < z.length; i++) s += fz[i] * (pz[i] - pnorm(z[i] - w)) ** (k - 1); return k * s * paso; };
    // Promedio sobre la desviación estándar estimada, con la regla de Simpson
    const de = 1 / Math.sqrt(2 * gl), a = Math.max(1e-6, 1 - 8 * de), b = 1 + 9 * de, n = 80, h = (b - a) / n;
    let total = 0;
    for (let i = 0; i <= n; i++) { const s = a + i * h; total += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * 2 * gl * s * dchisq(gl * s * s, gl) * rango(q * s); }
    return total * h / 3;
  }
  function qtukey(p, k, gl) {
    // Método de la secante
    let a = 3, b = 4, fa = ptukey(a, k, gl) - p, fb = ptukey(b, k, gl) - p;
    for (let i = 0; i < 12 && Math.abs(fb) > 1e-10 && fb !== fa; i++) { const c = Math.max(0.1, b - fb * (b - a) / (fb - fa)); a = b; fa = fb; b = c; fb = ptukey(b, k, gl) - p; }
    return b;
  }

  const api = { ptukey, qtukey, azar, lnGamma, dnorm, pnorm, qnorm, rnorm, dunif, punif, dexp, pexp, dt, pt,
    dchisq, pchisq, df, pf, dbinom, dpois, dgeom, binomialInversa, hipergeometricaInversa, media, desviacion,
    regresion, plano, erroresTipo, cuantil, qt, pruebaT, combinaciones, mannWhitney, anova, chiCuadrado, estandarizar, shapiro };
  global.DataforaEstadistica = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
