(function () {
    const storageKey = "servicesbi-theme";
    const darkTheme = "dark";

    function applyTheme(theme) {
        const isDark = theme === darkTheme;

        document.documentElement.classList.toggle("theme-dark", isDark);

        if (document.body) {
            document.body.classList.toggle("theme-dark", isDark);
        }
    }

    // A escolha fica no cookie compartilhado com o SIGE e o Jarvis (ver theme-init.js).
    function getStoredTheme() {
        if (window.ServicesBITema) {
            return window.ServicesBITema.ler();
        }
        try {
            return localStorage.getItem(storageKey);
        } catch (error) {
            return null;
        }
    }

    function setStoredTheme(theme) {
        if (window.ServicesBITema) {
            window.ServicesBITema.gravar(theme);
            return;
        }
        try {
            localStorage.setItem(storageKey, theme);
        } catch (error) {
        }
    }

    function isDarkTheme() {
        return document.documentElement.classList.contains("theme-dark");
    }

    function updateButton(button) {
        if (!button) {
            return;
        }

        const isDark = isDarkTheme();
        button.textContent = isDark ? "☾" : "☀";
        button.setAttribute(
            "aria-label",
            isDark ? "Alternar para tema claro" : "Alternar para tema escuro"
        );
    }

    applyTheme(getStoredTheme() || darkTheme);

    document.addEventListener("DOMContentLoaded", function () {
        applyTheme(getStoredTheme() || darkTheme);

        // Menu hambúrguer do celular: abre/fecha a lista; fecha ao escolher um link ou tocar fora.
        const menuBtn = document.getElementById("siteMenuBtn");
        const header = menuBtn && menuBtn.closest(".site-header");
        if (menuBtn && header) {
            const setMenu = function (open) {
                header.classList.toggle("is-menu-open", open);
                menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
                menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
            };
            menuBtn.addEventListener("click", function () {
                setMenu(!header.classList.contains("is-menu-open"));
            });
            header.querySelectorAll(".site-nav a").forEach(function (link) {
                link.addEventListener("click", function () { setMenu(false); });
            });
            document.addEventListener("click", function (event) {
                if (!header.contains(event.target)) setMenu(false);
            });
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape") setMenu(false);
            });
        }

        const button = document.getElementById("themeToggle");

        updateButton(button);

        // Outra aba (ou o SIGE) trocou o tema: atualiza o ícone do botão.
        document.addEventListener("servicesbi:tema", function () {
            applyTheme(isDarkTheme() ? darkTheme : "light");
            updateButton(button);
        });

        if (!button) {
            return;
        }

        button.addEventListener("click", function () {
            const nextTheme = isDarkTheme() ? "light" : darkTheme;

            setStoredTheme(nextTheme);
            applyTheme(nextTheme);
            updateButton(button);
        });
    });
})();
