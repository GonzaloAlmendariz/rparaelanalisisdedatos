// Valores de estadistica.js que datafora.R compara con los de R
const E = require("../estadistica.js");
const casos = [];
const probar = (r, js) => casos.push({ r, js });
for (const x of [-3.2, -1, 0, 0.4, 1.96, 4]) {
  probar(`dnorm(${x}, 1, 2)`, E.dnorm(x, 1, 2));
  probar(`pnorm(${x}, 1, 2)`, E.pnorm(x, 1, 2));
  for (const gl of [1, 4, 29, 60]) {
    probar(`dt(${x}, ${gl})`, E.dt(x, gl));
    probar(`pt(${x}, ${gl})`, E.pt(x, gl));
  }
}
for (const p of [0.005, 0.1, 0.5, 0.95, 0.995]) probar(`qnorm(${p})`, E.qnorm(p));
for (const x of [0.05, 0.8, 2.8, 5.9, 11, 38]) {
  for (const gl of [1, 2, 5, 20]) {
    probar(`dchisq(${x}, ${gl})`, E.dchisq(x, gl));
    probar(`pchisq(${x}, ${gl})`, E.pchisq(x, gl));
    for (const gl2 of [5, 40, 100]) {
      probar(`df(${x}, ${gl}, ${gl2})`, E.df(x, gl, gl2));
      probar(`pf(${x}, ${gl}, ${gl2})`, E.pf(x, gl, gl2));
    }
  }
  probar(`dexp(${x}, 0.5)`, E.dexp(x, 0.5));
  probar(`pexp(${x}, 0.5)`, E.pexp(x, 0.5));
  probar(`punif(${x}, 2, 8)`, E.punif(x, 2, 8));
}
for (const k of [0, 1, 4, 10, 25]) {
  probar(`dbinom(${k}, 50, 0.3)`, E.dbinom(k, 50, 0.3));
  probar(`dbinom(${k}, 10, 0.95)`, E.dbinom(k, 10, 0.95));
  probar(`dpois(${k}, 3.5)`, E.dpois(k, 3.5));
  probar(`dgeom(${k}, 0.3)`, E.dgeom(k, 0.3));
}
for (const u of [0.001, 0.2, 0.5, 0.975]) probar(`qbinom(${u}, 1500, 0.4)`, E.binomialInversa(1500, 0.4)(u));
const x = [1, 2, 4, 7, 9], y = [3, 2, 6, 5, 11], g = E.regresion(x, y);
const xy = `x = c(${x}); y = c(${y}); `;
probar(`${xy}unname(coef(lm(y ~ x))[1])`, g.intercepto);
probar(`${xy}unname(coef(lm(y ~ x))[2])`, g.pendiente);
probar(`${xy}cor(x, y)`, g.r);
probar(`${xy}sum(resid(lm(y ~ x))^2)`, g.sce);
probar(`${xy}sd(y)`, E.desviacion(y));
console.log(JSON.stringify(casos));
