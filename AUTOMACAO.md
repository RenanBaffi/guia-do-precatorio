# Rotina semanal de posts do Guia do Precatório

Este arquivo orienta a tarefa agendada que pesquisa notícias e escreve posts novos. Siga-o à risca.

## O que fazer em cada execução

1. Leia os posts existentes em `posts/` (título, `cat`, `date`) para não repetir assunto.
2. Pesquise notícias dos últimos 7 a 10 dias sobre precatórios no Brasil. Fontes boas: STF, STJ, CNJ, CJF, TRFs, TJs, Tesouro Nacional, Agência Senado, Agência Câmara, Valor, Folha, Estadão, G1, JOTA, Conjur, Migalhas. Temas típicos: calendário de pagamento federal, liberação de lotes, regime especial de estados e municípios, julgamentos sobre a EC 136/2025, golpes, orçamento, RPV, mudanças de índice.
3. Escolha **1 ou 2** pautas com interesse real para quem tem precatório a receber. Se não houver notícia relevante, escreva um guia útil e atemporal que ainda não exista (ex.: precatório de herdeiros, precatório alimentar, como consultar no TRF da sua região, precatório de um estado específico).
4. Escreva cada post como `posts/<slug>.md`, com o formato abaixo.
5. Rode `npm install && npm run build` e confira que termina com `ok:` sem erro.
6. Crie um branch `post/AAAA-MM-DD`, faça commit e abra um **pull request** para `main` com título "Posts da semana AAAA-MM-DD". Na descrição do PR, liste cada post, as fontes consultadas (links) e qualquer dado que mereça conferência humana.
7. Não faça merge. O Renan revisa a prévia da Vercel e aprova.

## Formato do post

```
---
title: Título claro, com a palavra precatório (até 70 caracteres)
description: Resumo de 1 frase (até 160 caracteres) com o que a pessoa vai aprender
seo: Título para o Google (até 60 caracteres)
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
- 500 a 900 palavras. Abra respondendo a pergunta principal em 2 ou 3 frases.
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
