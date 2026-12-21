# Lives do Coronel Mário Condes

Páginas das lives gratuitas de terça e quinta, às 20h, para servidores públicos que querem sair das dívidas.

| Página | Link |
|---|---|
| Inscrição | https://guleite.github.io/lives-mario-condes/ |
| Obrigado | https://guleite.github.io/lives-mario-condes/obrigado/ |
| Sala da live | https://guleite.github.io/lives-mario-condes/sala/ |
| Painel da equipe | https://guleite.github.io/lives-mario-condes/painel/ |

- `assets/config.js`: tudo o que muda de uma live para outra (calendário, temas, tópicos, links, ofertas e a URL da planilha).
- `assets/lives.css` e `assets/lives.js`: visual e funcionamento comuns às quatro páginas.
- `assets/chat.js`: chat da sala e moderação no painel. Fica desligado enquanto `chatUrl`, no `config.js`, estiver vazio; até lá, o quadro mostra a mensagem de ativação.
- `assets/img/`: fotos, livro, logos oficiais e `og.jpg` (prévia do link no WhatsApp e nas redes).

Obrigado, sala e painel não aparecem no Google (`noindex`). Toda compra é finalizada no checkout da Hotmart.

A fonte fica fora deste repositório, em `LPs Lives/site/`, com o guia completo em `LPs Lives/LEIA-ME.md` e o código da planilha em `LPs Lives/apps-script-lives.gs`. A parte do chat que vai para a hospedagem também fica fora daqui, com o passo a passo em `LPs Lives/Guia do chat ao vivo.md`.

Para atualizar:
1. Edite os arquivos em `LPs Lives/site/`.
2. Copie o conteúdo da pasta para cá.
3. Faça o commit e o push. O site atualiza em cerca de um minuto.
