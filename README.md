# Mural de Convivência · Saúde Mental e Respeito

Mural interativo para registrar o clima emocional da turma, acompanhar a placa de **dias sem acidentes de convivência** e mediar conflitos com base em combinados éticos. Foi pensado para o **2º ano do Ensino Médio** do Colégio Estadual Pioneiros (SEED-PR), mas funciona com qualquer turma.

É um site estático: HTML, CSS e JavaScript puros, sem dependências, sem build e sem servidor.

## Funcionalidades

- **Placa da CIPA escolar**: contador de dias sem acidentes de convivência, recorde da turma, metas (7, 15, 30, 60, 100 e 200 dias), ajuste manual e registro de acidente (zera o contador e mantém o recorde).
- **Termômetro da sala**: clima em 5 níveis (acolhedor a crítico), votos anônimos de emoções, observação opcional, média do período, gráfico de frequência e histórico.
- **Régua de meses**: filtra todo o mural por mês, de fevereiro a dezembro. A cor de cada mês indica a média do clima registrado.
- **Combinados éticos**: Linha vermelha (o que não toleramos) e Linha verde (compromissos de apoio), com opção de focar um limite na semana, contar práticas e adicionar ou remover acordos da turma.
- **Mediação contínua**: protocolo em 4 etapas, construtor de Mensagem-Eu com cenários prontos e diário de mediações e acidentes, com status resolvido ou em acompanhamento.
- **Modo projeção**: exibe só a placa em tela cheia para a sala. A tecla `Esc` sai.
- **Exportar CSV**: abre no Excel e no Google Planilhas com acentos corretos.
- **Backup e restauração**: salva e carrega todos os dados em um arquivo JSON.

## Estrutura

```
.
├── index.html   # estrutura e conteúdo da página
├── style.css    # visual, tokens de cor e tipografia, responsividade
├── script.js    # estado, renderização, eventos e persistência
└── README.md
```

## Como usar

**Localmente:** baixe a pasta e abra o `index.html` no navegador. Não há nada para instalar.

**Online com GitHub Pages:**

1. Envie os arquivos para a raiz do repositório.
2. Em *Settings → Pages*, escolha a branch principal e a pasta `/ (root)`.
3. Acesse o endereço gerado pelo GitHub.

## Dados e privacidade

- Tudo fica salvo **apenas no navegador** de quem usa (`localStorage`, chave `mural-convivencia-v1`). Nenhum dado é enviado a servidor algum.
- Os dados não passam de um computador ou navegador para outro. Use **Backup** para levar o mural e **Restaurar** para carregá-lo.
- Limpar os dados do navegador apaga o mural. Faça backup periodicamente.
- Por orientação pedagógica, **não registre nomes de estudantes** nas observações, nos acidentes ou nas Mensagens-Eu. O mural nomeia o fato, não a pessoa.

## Personalização

Quase todo o conteúdo fica em constantes no início do `script.js`:

| Constante | O que controla |
|---|---|
| `MONTHS` | meses do ano letivo exibidos na régua |
| `LEVELS` | os 5 níveis do termômetro, com nome, descrição e cor |
| `EMOS` | emoções disponíveis na contagem anônima |
| `RED` e `GREEN` | combinados iniciais da Linha vermelha e da Linha verde |
| `PRESETS` | cenários prontos do construtor de Mensagem-Eu |
| `GOALS` | metas de dias da barra de progresso |
| `KEY` | chave de armazenamento (mude para separar murais de turmas diferentes no mesmo navegador) |

As cores e as fontes ficam nas variáveis `:root` no início do `style.css`. As cores seguem a lógica da sinalização de segurança: verde é seguro, amarelo é atenção, vermelho é proibido e azul é ação obrigatória.

## Acessibilidade

- Seletor de clima com botões de rádio nativos e navegação por setas.
- Foco visível em todos os controles e rótulos em todos os campos.
- Contraste de cores pensado para projeção em sala.
- Respeita a preferência de movimento reduzido do sistema.
- Layout responsivo, de celular a projetor.

## Compatibilidade

Navegadores atuais (Chrome, Edge, Firefox e Safari). O mural usa o elemento `<dialog>`, `localStorage` e a Fullscreen API. As fontes (Barlow Condensed e Atkinson Hyperlegible) vêm do Google Fonts. Sem internet, a página usa fontes do sistema e continua funcionando.

## Fontes e referências pedagógicas

Elaborado a partir das práticas "Saúde Mental e Convivência Escolar: Construindo Ambientes de Respeito" e do Portfólio do Grupo de Estudos em Saúde Mental (Prof.ª Micaelli Teodoro Ferreira, Colégio Estadual Pioneiros, SEED-PR), em diálogo com a caixa de ferramentas "Prevenção e Transformação do Discurso de Ódio, Bullying e Cyberbullying".

## Licença

Defina aqui a licença do repositório (por exemplo, MIT para o código e CC BY 4.0 para o conteúdo pedagógico).
