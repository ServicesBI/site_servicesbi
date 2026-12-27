import hashlib
from pathlib import Path
from urllib.parse import quote

from django.conf import settings

from .central import central_ativa

WHATSAPP_NUMERO = "5561996802850"


def _versao_estaticos():
    """Impressão digital dos CSS/JS: muda quando algum arquivo muda.

    O Nginx manda os estáticos com cache de 30 dias (immutable). Com `?v=<isto>` no endereço,
    cada publicação que mexe no estilo obriga celular e PC a baixar o arquivo novo.
    """
    pasta = Path(settings.BASE_DIR) / "static"
    h = hashlib.md5()
    for arq in sorted(pasta.rglob("*")):
        if arq.suffix in (".css", ".js") and arq.is_file():
            h.update(arq.read_bytes())
    return h.hexdigest()[:10]


STATIC_V = _versao_estaticos()


def _wa(mensagem):
    return f"https://wa.me/{WHATSAPP_NUMERO}?text={quote(mensagem, safe='')}"


def site(request):
    """Variáveis globais usadas em todas as páginas."""
    return {
        "STATIC_V": _versao_estaticos() if settings.DEBUG else STATIC_V,  # no PC, recalcula a cada abertura
        "SITE_URL":getattr(settings, "SITE_URL", "https://www.servicesbi.com.br"),
        "CLARITY_ID": getattr(settings, "CLARITY_ID", ""),
        "WHATSAPP_NUMERO": WHATSAPP_NUMERO,
        "WA_GERAL": _wa("Olá Leles, vi o site da ServicesBI e gostaria de saber mais sobre a consultoria financeira."),
        "WA_DIAGNOSTICO": _wa("Olá Leles, vi o site da ServicesBI e gostaria de agendar o diagnóstico financeiro gratuito."),
        "WA_PLANILHA": _wa("Olá Leles, vi o site da ServicesBI e gostaria de receber a planilha gratuita de fluxo de caixa projetado."),
        "WA_JARVIS": _wa("Olá Leles, vi o site da ServicesBI e quero entrar na lista de espera do Jarvis."),
        "JARVIS_APP_URL": "https://jarvis.servicesbi.com.br/",  # Jarvis online (login no próprio Jarvis)
        "EMAIL_CONTATO": "servicesbi.ltda@gmail.com",
        "LINKEDIN_URL": "https://www.linkedin.com/in/lelesjunior/",
        # Central de comando (clique no logo): só no PC, nunca no site publicado.
        "CENTRAL_LOCAL": central_ativa(request),
    }
