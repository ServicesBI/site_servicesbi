(function () {
    // Formulário de contato: monta a mensagem com os dados preenchidos e abre o WhatsApp.
    // Não depende de servidor/webhook. Para trocar por n8n ou Formspree no futuro,
    // basta substituir a função abrirWhatsApp por um fetch() ao endpoint escolhido.
    var WHATSAPP_NUMERO = "5561996802850";

    var form = document.getElementById("contato-form");
    if (!form) return;

    var submitBtn = document.getElementById("contato-submit");
    var erroEl = document.getElementById("contato-form-erro");
    var sucessoEl = document.getElementById("contato-estado-sucesso");
    var fallbackLink = document.getElementById("contato-wa-fallback");

    function valor(nome) {
        var el = form.querySelector('[name="' + nome + '"]');
        return el ? el.value.trim() : "";
    }

    function montarMensagem(d) {
        var linhas = [
            "Olá Leles, vim pelo site da ServicesBI e gostaria de solicitar um contato.",
            "",
            "*Nome:* " + d.nome,
            "*E-mail:* " + d.email
        ];
        if (d.whatsapp) linhas.push("*WhatsApp:* " + d.whatsapp);
        if (d.empresa) linhas.push("*Empresa:* " + d.empresa);
        linhas.push("*Assunto:* " + d.assunto);
        if (d.mensagem) {
            linhas.push("");
            linhas.push(d.mensagem);
        }
        return linhas.join("\n");
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        erroEl.hidden = true;

        // Honeypot anti-spam: se um robô preencheu, não faz nada.
        if (valor("website")) return;

        var dados = {
            nome: valor("nome"),
            email: valor("email"),
            whatsapp: valor("whatsapp"),
            empresa: valor("empresa"),
            assunto: valor("tipo_demanda"),
            mensagem: valor("mensagem")
        };

        // Confere na ordem da tela, avisa o primeiro problema e leva o cursor até ele.
        var digitos = dados.whatsapp.replace(/\D/g, "");
        var problemas = [
            ["nome", !dados.nome, "Escreva o seu nome."],
            ["email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email), "Confira o e-mail. Ele deve ser parecido com voce@empresa.com.br."],
            ["whatsapp", dados.whatsapp && digitos.length < 10, "Confira o WhatsApp: faltam números. Inclua o DDD ou deixe em branco."],
            ["tipo_demanda", !dados.assunto, "Escolha o assunto."],
            ["mensagem", !dados.mensagem, "Escreva a sua mensagem."]
        ];
        var primeiro = null;
        problemas.forEach(function (p) {
            var campo = form.querySelector('[name="' + p[0] + '"]');
            campo.removeAttribute("aria-invalid");
            campo.removeAttribute("aria-describedby");
            if (p[1] && !primeiro) primeiro = { campo: campo, texto: p[2] };
        });
        if (primeiro) {
            erroEl.textContent = primeiro.texto;
            erroEl.hidden = false;
            primeiro.campo.setAttribute("aria-invalid", "true");
            primeiro.campo.setAttribute("aria-describedby", "contato-form-erro");
            primeiro.campo.focus();
            return;
        }

        var url = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(montarMensagem(dados));

        if (fallbackLink) fallbackLink.href = url;
        var janela = window.open(url, "_blank");
        if (janela) janela.opener = null;
        else window.location.href = url; // pop-up bloqueado: abre na mesma aba

        form.hidden = true;
        sucessoEl.hidden = false;
        sucessoEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        submitBtn.blur();
    });
})();
