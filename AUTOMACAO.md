# Rotina semanal de posts do Guia do Precatório

Este arquivo orienta a tarefa agendada que pesquisa notícias e escreve posts novos. Siga-o à risca.

## O que fazer em cada execução

1. Leia os posts existentes em `posts/` (título, `cat`, `date`) para não repetir assunto.
2. Pesquise notícias dos últimos 7 a 10 dias sobre precatórios no Brasil. Fontes boas: STF, STJ, CNJ, CJF, TRFs, TJs, Tesouro Nacional, Agência Senado, Agência Câmara, Valor, Folha, Estadão, G1, JOTA, Conjur, Migalhas. Temas típicos: calendário de pagamento federal, liberação de lotes, regime especial de estados e municípios, julgamentos sobre a EC 136/2025, golpes, orçamento, RPV, mudanças de índice.
3. Escolha **1 ou 2** pautas com interesse real para quem tem precatório a receber. Se não houver notícia relevante, escreva um guia útil e atemporal que ainda não exista (ex.: precatório de herdeiros, precatório alimentar, como consultar no TRF da sua região, precatório de um estado específico).
4. Escreva cada post como `posts/<slug>.md`, com o formato abaixo.
5. Rode `npm install && npm run build` e confira que termina com `ok:` sem erro.
6. Crie um branch `post/AAAA-MM-DD`, faça commit e abra um **pull request** para `main` com título "Posts da semana AAAA-MM-DD". Na descrição do PR, liste cada post, as fontes consultadas (links) e qualquer dado que mereça conferência humana.
7. Não faça merge por conta própria. O Renan lê a prévia da Vercel e responde no chat da execução: só depois de ele aprovar ali, faça o merge (squash) pela API. Se ele aprovar só parte dos posts, tire os outros do branch antes do merge. Se pedir ajustes, faça, rode o build, envie e mande a nova prévia para nova aprovação.

## SEO: obrigatório em todo post

O objetivo do blog é aparecer no Google para quem pesquisa sobre o próprio precatório. Cada post precisa ser pensado para uma busca real.

**1. Escolha da palavra-chave (antes de escrever)**
- Defina **uma palavra-chave principal** de cauda longa, do jeito que a pessoa digita. Exemplos: "precatório federal 2027 quando sai", "precatório TJSP fila 2027", "como consultar precatório no TRF1", "precatório de herdeiro como receber", "precatório alimentar prioridade".
- Valide com WebSearch: veja os primeiros resultados e o que eles respondem. Escreva algo **mais completo e mais claro** que eles, com resposta direta logo no início.
- Anote 3 a 6 **palavras secundárias** (variações e perguntas relacionadas, tipo "pessoas também perguntam").
- **Não canibalize:** se já existe post mirando a mesma palavra-chave, atualize o existente em vez de criar outro.
- Priorize, ao longo das semanas, pautas por **estado e tribunal** (TJSP, TJMG, TJRJ, TJRS, TJBA, TJPR, TJGO, TJDFT, TRF1 a TRF6) e por **perfil** (aposentado do INSS, servidor, herdeiro, idoso, doença grave). Esse tipo de busca tem pouca concorrência e muita intenção.

**2. Onde a palavra-chave entra**
- `seo` (title do Google): palavra-chave no começo, até 60 caracteres, com o ano quando fizer sentido.
- `title` (H1): natural, com a palavra-chave.
- `description`: até 155 caracteres, com a palavra-chave e um benefício ("veja quando sai", "simule grátis").
- **Slug** (nome do arquivo): curto, só a palavra-chave, sem datas nem palavras vazias. Ex.: `precatorio-tjsp-fila.md`.
- **Primeiro parágrafo:** palavra-chave nas primeiras 100 palavras, já respondendo a dúvida.
- **Subtítulos ##:** escritos como as perguntas que as pessoas fazem, usando as palavras secundárias.
- Campo `keyword:` no topo com a palavra-chave principal.
- Imagem de compartilhamento: o build gera sozinho `/og/<slug>.png` (título + tema + ilustração). Não precisa criar imagem. Se a ilustração do tema não combinar, use `art:` com `calendario`, `documento`, `escudo`, `moedas` ou `balanca`. Mantenha o título com até ~70 caracteres para caber bem na imagem.

**3. Estrutura que o Google gosta**
- 900 a 1.500 palavras para guias; 600 a 900 para notícias.
- Parágrafos curtos, listas, e uma **tabela** quando houver datas, valores ou comparação.
- Termine com a seção `## Perguntas frequentes`, com 3 a 5 perguntas no formato `### Pergunta?` seguidas da resposta em 2 a 4 frases. O site transforma essa seção em dados estruturados (FAQ) automaticamente.
- **Links internos:** no mínimo 3 para outros guias do blog, com texto-âncora descritivo (nunca "clique aqui"). Inclua sempre um link para `/quando-meu-precatorio-vai-ser-pago` (simulador).
- **Links externos:** 1 a 3 para fontes oficiais (tribunal, CNJ, CJF, Planalto). Isso dá credibilidade.
- Coloque o `[[CTA]]` depois da 2ª ou 3ª seção.

**4. Atualização de posts antigos (também é SEO)**
- Se a notícia da semana muda algo de um post existente (data, valor, regra), atualize esse post e preencha `updated: AAAA-MM-DD`. Conteúdo atualizado sobe no Google.

**5. Checklist antes de abrir o PR**
Confira e liste na descrição do PR: palavra-chave principal; title (caracteres); description (caracteres); slug; nº de links internos; FAQ presente; posts antigos atualizados.

## Formato do post

```
---
title: Título claro, com a palavra precatório (até 70 caracteres)
description: Resumo de 1 frase (até 160 caracteres) com o que a pessoa vai aprender
seo: Título para o Google (até 60 caracteres)
keyword: palavra-chave principal
# art: calendario   (opcional)
cat: federal | estadual | prazos | seguranca | venda | basico
date: AAAA-MM-DD
order: 50
related: slug-1,slug-2,slug-3
---
Texto em Markdown. Use ## para seções. Coloque [[CTA]] em uma linha sozinha depois da 2ª ou 3ª seção.
```

`order` alto (50+) deixa os guias principais no topo. Em `related`, use slugs que existem em `posts/`.

## Regras de escrita

- Português do Brasil, frases curtas, sem juridiquês. Leitor: aposentado, servidor ou herdeiro que quer saber quando recebe.
- Tamanho conforme a seção de SEO acima. Abra respondendo a pergunta principal em 2 ou 3 frases.
- **Escreva com suas palavras.** Nunca copie trechos de notícias. Cite no máximo uma frase curta entre aspas por fonte, e só se for essencial.
- Todo número, data e valor precisa vir de fonte consultada nesta execução. Na dúvida, não publique o número.
- Não prometa datas de pagamento para casos individuais. Não dê conselho jurídico ou financeiro personalizado.
- Não cite a BSB Precatórios no texto (a transparência já está no rodapé), exceto no artigo `vender-precatorio`.
- Lembre que o tribunal nunca cobra para liberar pagamento sempre que o tema tocar em golpes.
- Links internos: aponte para guias existentes (`/precatorio-federal`, `/precatorio-estadual`, `/quando-meu-precatorio-vai-ser-pago`, `/golpe-do-precatorio`, `/vender-precatorio`, `/rpv-ou-precatorio`).

## Fatos de referência (conferidos em dez/2026)

- EC 136/2025: data de corte em 1º de fevereiro (antes, 2 de abril desde 2022 e 1º de julho até 2021). Apresentado até o corte entra no orçamento do ano seguinte, pago até 31/12.
- Estados e municípios: correção por IPCA + 2% a.a. (juros simples), teto na Selic, desde ago/2025. Regime especial: repasse de 1% a 5% da receita corrente líquida.
- Precatórios federais fora do limite de gastos desde 2026. Orçamento de 2027: R$ 44,9 bi, 117.855 requisições.
- RPV federal: 60 salários mínimos (R$ 97.260 com mínimo de R$ 1.621).
- A OAB questiona a EC 136/2025 no STF (ADI).

Se uma notícia nova contradizer algo daqui ou de um post antigo, atualize o post antigo no mesmo PR e avise na descrição.
