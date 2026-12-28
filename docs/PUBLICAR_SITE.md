# Como publicar o site ServicesBI

## Jeito rápido (script único: `scripts/publicar_online.ps1`)

É o mesmo script do botão **Subir site** da Central de comando. Pode rodar com o `runserver` **ligado** (ele não troca de branch). Três jeitos de chamar:

- botão **Subir site** na Central (clique no logo com o site rodando no PC);
- duplo clique em `scripts\PUBLICAR_SITE.cmd`;
- no terminal, na pasta `D:\python\site_servicesbi`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\publicar_online.ps1
```

Mensagem do commit (opcional): escreva o texto em `scripts\logs\mensagem_commit.txt` antes de rodar. Sem ela, o commit sai como "Publicacao dd/mm/aaaa hh:mm".

O script confere os pré-requisitos, exporta o site (`cloudflare_dist`), faz commit no `servicesbi-2.0`, envia o branch e a `main` ao GitHub, faz `git pull` no servidor e testa o site no ar. Se algo der errado, ele para e diz onde parou. O andamento fica em `scripts\logs\` (`status.json` e `publicar_*.log`).

O antigo `publicar_site.ps1` foi apagado em 04/12/2026: havia dois scripts fazendo a mesma coisa.

Se o PowerShell bloquear o script ("execução de scripts desabilitada"), rode uma vez:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Como o site funciona no ar

- Servidor: Oracle Cloud (OCI), Ubuntu, máquina `servicesbi-a1`, IP `163.176.159.183`.
- Acesso: `ssh -i ~/.ssh/servicesbi_oci ubuntu@163.176.159.183`.
- Nginx: `/etc/nginx/sites-enabled/servicesbi`.
  - `/` e `/static/` → arquivos prontos em `/home/ubuntu/site_servicesbi/cloudflare_dist`.
  - `/sige/` e `/sige-demo/` → Django do SIGE (outro projeto, em `/home/ubuntu/SIGE_ServicesBI`).
  - `/admin/` → Django do site (gunicorn.sock).
- DNS na Cloudflare, sem proxy: o domínio aponta direto para o servidor.
- O GitHub **não** publica sozinho. O site só muda quando o servidor faz `git pull`.

## Passo a passo manual (se o script não puder ser usado)

1. Exportar: `python manage.py export_static_site`
2. Commit e push do branch:
   ```
   git add -A
   git commit -m "mensagem"
   git push origin servicesbi-2.0
   ```
3. Atualizar a main:
   ```
   git checkout main
   git merge --ff-only servicesbi-2.0
   git push origin main
   git checkout servicesbi-2.0
   ```
4. Servidor:
   ```
   ssh -i ~/.ssh/servicesbi_oci ubuntu@163.176.159.183
   cd /home/ubuntu/site_servicesbi
   git pull --ff-only origin main
   ```
   Não precisa reiniciar o Nginx.
5. Conferir: `curl.exe -sI https://servicesbi.com.br`. O `Last-Modified` deve ser de hoje.

## Quando reiniciar o gunicorn

Só quando mudar código Python que o `/admin/` usa (settings, views, models) e você quiser que o `/admin/` pegue a mudança. O site público não precisa disso. No servidor: `sudo systemctl restart gunicorn`. Confira antes o nome do serviço com `systemctl list-units | grep gunicorn`.
