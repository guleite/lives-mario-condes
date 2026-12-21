/* =====================================================================
   CONFIGURAÇÃO DAS PÁGINAS DA LIVE (inscrição, obrigado e sala)
   Tudo o que muda de uma live para outra fica neste arquivo.
   Depois de editar, publique de novo (commit + push no GitHub Pages).
   ===================================================================== */
window.LIVES_CONFIG = {

  /* ---------- Calendário ----------
     As lives se repetem nos dias da semana abaixo, a partir de "inicio".
     A página mostra sempre a próxima live (a que ainda não terminou).
     Dias da semana: 0 domingo, 1 segunda, 2 terça, 3 quarta, 4 quinta, 5 sexta, 6 sábado. */
  inicio: '2027-01-05',
  dias: [2, 4],                 // terça e quinta
  hora: '20:00',                // horário de Brasília
  duracaoMin: 90,               // usado para saber quando a live acabou
  semLive: [],                  // datas sem live, por exemplo '2027-02-09' (Carnaval)

  /* Tema usado nas datas que não têm tema próprio na agenda.
     Use "|" no tema para quebrar a linha: a segunda parte fica em dourado. */
  temaPadrao: {
    tema: 'Como sair das dívidas | vivendo de contracheque',
    resumo: 'O caminho que o Coronel Mário Condes usou para zerar R$ 480 mil em dívidas, explicado ao vivo para quem é servidor público.',
    topicos: [
      ['Por que o salário garantido facilita o endividamento', 'O crédito fácil que vem com a estabilidade e como ele toma o contracheque aos poucos.'],
      ['Como descobrir quanto você deve de verdade', 'Somar consignado, cartão e cheque especial para enxergar o tamanho real do problema.'],
      ['Qual dívida atacar primeiro', 'A ordem que derruba os juros mais rápido e libera espaço no orçamento.'],
      ['O primeiro passo para esta semana', 'Uma ação simples para começar logo depois da live.']
    ]
  },

  /* Lives com tema próprio. Cada item pode trocar: tema, resumo, topicos, hora,
     video (ID ou link do YouTube daquela live) ou marcar cancelada: true.
     Uma data fora dos dias fixos também pode entrar aqui (live extra).
     Os tópicos abaixo foram propostos pela agência a partir do tema das artes:
     confirmar com o roteiro de cada live. */
  agenda: [
    {
      data: '2027-01-07',
      tema: 'O limite alto que | virou armadilha',
      resumo: 'Quem ganha bem recebe limite alto no cartão e no cheque especial, as compras parceladas se acumulam e o limite passa a funcionar como parte do salário.',
      topicos: [
        ['Por que o banco dá limite alto a quem tem salário garantido', 'O que está por trás do crédito fácil oferecido ao servidor.'],
        ['Como as parcelas se acumulam sem você perceber', 'O peso das compras parceladas somadas, mês a mês, na fatura.'],
        ['Os sinais de que o limite virou parte do salário', 'Como saber se você já está vivendo do cartão e do cheque especial.'],
        ['Como sair do rotativo e do cheque especial', 'Os primeiros passos para devolver o limite ao lugar dele.']
      ]
    },
    {
      data: '2027-01-14',
      tema: 'Quando a dívida | passou do limite',
      resumo: 'As parcelas já consomem quase todo o salário e o corte de gastos não fecha a conta.',
      topicos: [
        ['Como saber se cortar gastos ainda resolve', 'O ponto em que economizar no mercado já não fecha a conta.'],
        ['Como montar o mapa completo das dívidas', 'Somar tudo, ver quanto custa cada uma e decidir por onde começar.'],
        ['Como negociar com o banco', 'O que levar para a conversa e o que pedir para pagar menos juros.'],
        ['O que fazer nos próximos 30 dias', 'Um plano curto para parar de afundar enquanto a negociação anda.']
      ]
    }
  ],

  /* ---------- Links ---------- */
  links: {
    whatsappGrupo: '',          // grupo ou canal da live: https://chat.whatsapp.com/... ou https://whatsapp.com/channel/...
    youtube: 'https://www.youtube.com/@mariocondescoach7459', // canal do vídeo usado na LP do livro: confirmar se é o canal das lives
    instagram: 'https://www.instagram.com/coronelmariocondes/'
  },

  /* ---------- Sala da live ----------
     O vídeo da sala vem, nesta ordem: do painel (/painel/), do campo "video" da agenda,
     de videoPadrao ou, se nada disso existir, da transmissão ao vivo do canal (canalId). */
  youtube: {
    canalId: '',                // ID do canal (começa com UC...), para mostrar a live atual sem trocar o vídeo
    videoPadrao: ''
  },

  /* ---------- Chat da sala ----------
     Endereço da pasta onde o chat.php está instalado (pasta chat-servidor). Vazio = a sala usa o chat do YouTube, que não permite comentar pelo navegador do celular. */
  chatUrl: '',

  /* ---------- Integrações ----------
     planilhaUrl: URL do App da Web do Apps Script (termina em /exec). Recebe as inscrições,
     guarda na planilha e controla o botão de oferta da sala. Código em apps-script-lives.gs.
     crmWebhook: opcional, webhook do CRM que também recebe cada inscrição (formulário urlencoded). */
  planilhaUrl: '',
  crmWebhook: '',

  /* ---------- Ofertas ----------
     "livro" aparece na página de obrigado e na seção de venda da sala.
     O botão escondido da sala mostra a oferta escolhida no painel (a chave abaixo).
     Para vender outro produto na live, acrescente uma oferta com outra chave. */
  ofertas: {
    livro: {
      chamada: 'Oferta da live',
      titulo: 'Servidor Público Rumo à Liberdade Financeira',
      descricao: 'O e-book com o Método CONDES completo: o passo a passo do Coronel para sair das dívidas e começar a construir patrimônio.',
      parcelas: '12x de R$ 4,16',
      preco: 'R$ 49,90',
      imagem: 'livro-3d.webp',
      checkout: 'https://pay.hotmart.com/V108538792P?checkoutMode=10',
      botao: 'Quero o meu e-book'
    }
  },

  /* Opcional: a oferta aparece sozinha X minutos depois do início da live,
     mesmo sem ninguém acionar o painel. Deixe null para depender só do painel. */
  ofertaAutomatica: { chave: 'livro', minutos: null }
};
