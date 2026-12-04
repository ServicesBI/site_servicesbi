/*
  Tema da ServicesBI: uma escolha só para o site, o SIGE (real e demo) e o Jarvis.

  - Sem escolha, tudo abre no Dark.
  - A escolha (Dark ou Light) fica no cookie "servicesbi_tema", que vale para
    servicesbi.com.br, www.servicesbi.com.br e os subdomínios (jarvis.). Assim uma
    aba nova, o SIGE e a demo abrem no mesmo tema que a pessoa está usando.
  - O cookie dura 30 minutos e é renovado enquanto houver uma página aberta.
    Depois de 30 minutos sem nenhuma página aberta, a próxima visita volta ao Dark.
  - O SIGE usa a mesma regra (mesmo nome de cookie). Mudou aqui, mude lá também.
*/
(function () {
    var COOKIE = "servicesbi_tema";
    var STORAGE_KEY = "servicesbi-theme"; // cópia para scripts antigos que leem o localStorage
    var DURACAO = 30 * 60; // segundos

    function ler() {
        var m = document.cookie.match(/(?:^|;\s*)servicesbi_tema=(light|dark)(?:;|$)/);
        return m ? m[1] : null;
    }

    function gravar(tema) {
        tema = tema === "light" ? "light" : "dark";
        var host = location.hostname;
        var dominio = /(^|\.)servicesbi\.com\.br$/.test(host) ? "; Domain=servicesbi.com.br" : "";
        var seguro = location.protocol === "https:" ? "; Secure" : "";
        document.cookie = COOKIE + "=" + tema + "; Path=/; Max-Age=" + DURACAO + "; SameSite=Lax" + dominio + seguro;
        try { localStorage.setItem(STORAGE_KEY, tema); } catch (erro) { /* sem storage */ }
        return tema;
    }

    function aplicar(tema) {
        var escuro = tema !== "light";
        document.documentElement.classList.toggle("theme-dark", escuro);
        if (document.body) document.body.classList.toggle("theme-dark", escuro);
    }

    function atual() {
        return document.documentElement.classList.contains("theme-dark") ? "dark" : "light";
    }

    var tema = gravar(ler() || "dark");
    aplicar(tema);

    // Enquanto a página está aberta, renova a escolha. Se outra aba trocou o tema, segue a troca.
    function sincronizar() {
        var salvo = ler();
        var novo = gravar(salvo || atual());
        if (novo !== atual()) {
            aplicar(novo);
            document.dispatchEvent(new CustomEvent("servicesbi:tema", { detail: novo }));
        }
    }
    setInterval(function () { if (!document.hidden) sincronizar(); }, 60 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) sincronizar(); });
    window.addEventListener("pageshow", sincronizar);

    window.ServicesBITema = { ler: ler, gravar: gravar, aplicar: aplicar, atual: atual };
})();
