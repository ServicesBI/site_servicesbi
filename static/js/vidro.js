/* Chave de tema do dashboard (os pontinhos da lua se espalham e formam o sol) */
document.addEventListener("DOMContentLoaded", function () {
    var antigo = document.getElementById("themeToggle"); if (!antigo) return;
    var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, b = document.createElement("button");
    b.type = "button"; b.className = "vd-sw"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", "Tema escuro");
    b.innerHTML = '<span class="vd-kb"><canvas width="96" height="96"></canvas></span>'; antigo.after(b);
    var PT = (function () { var L = [], O = [], c = 12; for (var y = 0; y < 25; y++) for (var x = 0; x < 25; x++) {
        var r = Math.hypot(x - c, y - c - 1), r2 = Math.hypot(x - c - 4.5, y - c + 3); if (r < 8.3 && r2 > 7) L.push([x, y]);
        var q = Math.hypot(x - c, y - c), a = Math.atan2(y - c, x - c) / (Math.PI / 4); if (q < 4.6 || q > 7 && q < 10.6 && Math.abs(a - Math.round(a)) * q * .785 < .75) O.push([x, y]); }
        L.push([17, 5], [20, 8], [21, 3]); var al = function (i) { var z = Math.sin(i * 127.1) * 43758.5; return z - Math.floor(z); };
        return Array.from({ length: Math.max(L.length, O.length) + 10 }, function (_, i) { return { a: L[(i * 37) % L.length], b: O[(i * 53) % O.length], ang: al(i) * 6.283, d: 5 + al(i + 500) * 7, t: al(i + 900) * .18 }; }); })();
    var g = b.querySelector("canvas").getContext("2d"), pos, id = 0;
    function pontos(p) { var u = 96 / 25, z = Math.round(232 - 194 * p); g.clearRect(0, 0, 96, 96); g.fillStyle = "rgb(" + z + "," + (z + 4) + "," + (z + 12) + ")";
        PT.forEach(function (o) { var q = Math.max(0, Math.min(1, p * 1.18 - o.t)), f = q < .5 ? 2 * q * q : 1 - Math.pow(2 - 2 * q, 2) / 2, s = Math.sin(q * Math.PI), w = u * (1.02 - .42 * s);
            g.fillRect((o.a[0] + (o.b[0] - o.a[0]) * f + Math.cos(o.ang) * o.d * s) * u, (o.a[1] + (o.b[1] - o.a[1]) * f + Math.sin(o.ang) * o.d * s) * u, w, w); }); pos = p; }
    function escuro() { return document.documentElement.classList.contains("theme-dark"); }
    function marca(e) { b.classList.toggle("is-escuro", e); b.setAttribute("aria-checked", e); }
    marca(escuro()); pontos(escuro() ? 0 : 1);
    document.addEventListener("servicesbi:tema", function () { marca(escuro()); pontos(escuro() ? 0 : 1); });
    var alvo = escuro();
    b.addEventListener("click", function () { alvo = !alvo; marca(alvo); var fim = alvo ? 0 : 1, de = pos, t0 = performance.now(), eu = ++id;
        function troca() { if (escuro() !== alvo) antigo.click(); }
        if (quieto) { pontos(fim); return troca(); }
        (function q(t) { if (eu !== id) return; var p = Math.min(Math.max(t - t0, 0) / 950, 1); pontos(de + (fim - de) * p); if (p < 1) requestAnimationFrame(q); })(t0);
        setTimeout(function () { if (eu !== id) return; if (document.startViewTransition && !document.hidden) document.startViewTransition(troca).finished.catch(function () {}); else troca(); }, 300); });
});
