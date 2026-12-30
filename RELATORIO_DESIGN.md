# License-a7 — Auditoria de design e plano de melhorias

**Data:** 29/12/2026 · **Repositório:** `Softdown-prog/License-a7` (clone local em `~/workspace/license-a7-tmp`, head `22c9d10`)
**Escopo:** somente o License-a7. O site anterior (CH-site) não foi tocado nem usado como base.

> **Nota de localização:** este relatório nasceu fora do clone porque a verificação de segurança do runtime sinalizou o conteúdo clonado (ver seção 3). Em 29/12/2026 o Rodrigo aprovou explicitamente processar o código clonado e aplicar as melhorias; o relatório foi copiado para dentro do clone, na branch `melhoria/design-profissional`, e o resultado da aplicação está na seção 4.

---

## 1. Diagnóstico do estado atual (evidência)

### Stack e estrutura
- Angular 22 standalone, TypeScript estrito, signals, Router com lazy loading por rota (`src/app/app.routes.ts`), CSS global único feito à mão (`src/styles.css`, ~90 linhas densas), **sem biblioteca de UI e sem SSR** (`package.json`, `angular.json`).
- Rotas públicas (com `presentationOnly: true` em `src/environments/environment.ts`): `/` (catálogo/home), `/demonstracoes`, `/sobre`, `/licenciamento`, `/faq`, `/contato`, `/privacidade`. Rotas de conta/avaliação existem no código mas ficam ocultas; checkout sem rota pública — decisão correta para a fase "sob consulta".
- Identidade: roxo `#6936bd` sobre branco/off-white, favicon SVG combinando (`public/favicon.svg`), `theme-color` no `index.html`.
- Mídia real e forte em `public/demonstracoes/`: coleção do caranguejo (3 vídeos + 3 imagens) e mundos 3D (4 vídeos + 2 maquetes), com manifesto de integridade e textos honestos sobre o que as cenas são e não são.
- Publicação prevista: Cloudflare Pages, saída `dist/license-a7/browser`, `public/_headers` com cabeçalhos básicos de segurança.

### O que já está profissional (não mexer)
- **Acessibilidade acima da média:** skip-link, `:focus-visible` com outline de 3px, `prefers-reduced-motion` respeitado, `aria-label` nos vídeos, `alt` descritivo de verdade nas imagens, FAQ com `<details>/<summary>` nativo, `lang="pt-BR"`.
- **Conteúdo honesto:** nenhum preço inventado (planos com `priceCents: null` e "Sob consulta" na tela), disclaimers técnicos nas demonstrações ("a taxa de quadros é a do arquivo exportado, não medição de desempenho em tempo real"), ressalvas sobre CH Unity/Unreal "em evolução".
- **Responsividade real:** breakpoints em 900px e 640px, grids que colapsam, nav com scroll horizontal no mobile.
- **Rodapé completo:** navegação, contato por e-mail (`softloady@gmail.com`, vindo de `environment.contactEmail`) e copyright.

### Problemas encontrados (com arquivo e evidência)

1. **A fonte Inter é declarada mas nunca carregada.** `src/styles.css` abre com `font-family: Inter, system-ui, …`, mas `src/index.html` não tem `<link>` de fonte, `@font-face` nem `@import` em lugar nenhum do projeto. Resultado: cada visitante vê a fonte de sistema da própria máquina — a tipografia "profissional" desenhada no CSS simplesmente não acontece, e o site muda de cara por dispositivo.
2. **O hero ignora a mídia real do próprio site.** O painel visual da home (`catalog.component.ts`) é arte abstrata em CSS puro (cubos, esfera e grades em divs), enquanto o repositório tem renders e vídeos reais em `/demonstracoes`. Numa página de licenciamento, o primeiro viewport pede prova, não decoração.
3. **Hierarquia de CTAs invertida no hero.** O botão primário é "Explorar licenças" (rola até os planos); "Informações comerciais" é o terceiro botão, secundário. Para licenciamento sob consulta, o contato comercial é a conversão — deveria ser o primário.
4. **Falta a seção "como funciona" na home.** Os 4 passos do licenciamento existem, mas só dentro de `/licenciamento` (`institutional.component.ts`). Quem cai na home não vê o processo sem trocar de página.
5. **Cards de ferramentas sem diferenciação nem interação.** Os 9 cards (`mock-backend.ts`, `tools`) repetem o mesmo chip "Capacidade do ecossistema" e não têm nenhum estado de hover (`.tool-card` não define `:hover`; só `.btn` tem transição). A categoria já está no eyebrow de cada card — o chip é ruído repetido 9 vezes.
6. **Cards de plano visualmente idênticos.** Os três planos têm a mesma e única feature ("Escopo, validade e instalações a combinar"). Sem inventar condição nenhuma, dá para diferenciar usando apenas o que o próprio site já afirma nas descrições e no FAQ (público e finalidade de cada modalidade + as etapas do processo).
7. **Sem Open Graph/canonical.** `src/index.html` tem `description`, mas nada de `og:title`, `og:description`, `og:image`, `og:type` — o link compartilhado (WhatsApp, LinkedIn, e-mail de prospecção) aparece pelado, sem imagem nem título rico.
8. **Um vídeo sem poster.** Em `demonstrations.component.ts`, o vídeo `personagem-multiangulo.mp4` não tem atributo `poster` (os outros têm) — fica um quadro vazio até o navegador carregar o primeiro frame.
9. **Header sem CTA.** O contato no menu é só um link roxo (`.contact-nav`); com 7 itens de navegação, um botão "Solicitar informações" no header aumentaria a conversão sem custo visual.
10. **Higiene:** existe um arquivo `.gitgnore` (nome errado) na raiz, ao lado do `.gitignore` correto — resíduo. E não há `package-lock.json` (o próprio README admite: o registro npm retornou 403 no ambiente de origem), então o build não é reprodutível até a primeira instalação com acesso ao npm.

---

## 2. Melhorias planejadas (antes → depois, prontas para aplicar)

Todas dentro da stack e das convenções atuais (CSS global, componentes standalone, textos pt-BR). Nenhum preço, depoimento, cliente ou capacidade nova é introduzida.

| # | Item | Antes | Depois | Por quê |
|---|------|-------|--------|---------|
| 1 | Fonte | `Inter` citado no CSS, nunca carregado | Carregar Inter de verdade (Google Fonts com `preconnect` + `display=swap`, pesos 400;600;700;800) no `index.html` | Tipografia consistente = o maior salto visual por linha de código |
| 2 | Hero visual | Arte abstrata em CSS (4 cenas em divs) | Quadro real do acervo (poster de Ilhas Celestes ou `mundo-refinado.jpg`) dentro do mesmo painel, com legenda e link para `/demonstracoes` | Prova no primeiro viewport; usa mídia que já existe e é dele |
| 3 | CTAs do hero | Primário = "Explorar licenças" (scroll) | Primário = "Solicitar informações" (mailto com assunto pronto, padrão que o site já usa); secundários = "Ver demonstrações" e "Explorar licenças" | A conversão de uma página sob consulta é o contato |
| 4 | Seção "Como funciona" na home | Só existe em `/licenciamento` | Faixa de 4 passos na home reaproveitando os textos de `institutional.component.ts` (apresentar necessidade → escopo → formalização → entrega), com link para a página completa | Processo visível reduz fricção da consulta |
| 5 | Cards de ferramentas | Chip repetido, sem hover | Remover o chip redundante; hover com elevação sutil (`transform: translateY(-2px)` + sombra) respeitando `prefers-reduced-motion`; link "Ver demonstração →" nos cards com demo correspondente (CH Blender/personagens e mundos → `/demonstracoes`) | Polimento e caminho curto até a prova |
| 6 | Cards de plano | Features idênticas nos 3 | Diferenciar com itens já afirmados no site: finalidade (descrição do plano), "Análise de escopo sem compromisso", "Proposta com condições definidas em negociação", "Formalização por instrumento próprio" — sem valores, prazos ou limites novos | Diferenciação honesta, zero invenção |
| 7 | Compartilhamento | Sem OG tags | `og:title`, `og:description`, `og:type=website`, `og:image` apontando para quadro real (`/demonstracoes/mundos-3d/ilhas-celestes.jpg`) + `twitter:card=summary_large_image` | O link vira cartão apresentável na prospecção |
| 8 | Vídeo sem poster | `personagem-multiangulo.mp4` sem `poster` | `poster` usando quadro existente do acervo do caranguejo (ou quadro extraído do próprio vídeo na aplicação) | Acaba o retângulo vazio no carregamento |
| 9 | Header | Contato é link de texto | "Contato" vira botão secundário pequeno no header (`.btn small secondary`), mantendo os demais itens | CTA persistente em todas as páginas |
| 10 | Rodapé | Uma linha de links | Agrupar em colunas (Plataforma / Institucional / Contato) mantendo todos os links atuais + e-mail em destaque | Rodapé de página comercial de verdade, sem adicionar conteúdo |
| 11 | Higiene | `.gitgnore` na raiz | Remover o arquivo de nome errado (o `.gitignore` correto já existe) | Limpeza, sem efeito funcional |

## 3. O que NÃO foi feito — e por quê (bloqueio)

A verificação de segurança do runtime sinalizou o resultado do clone como conteúdo não confiável: **não posso executar, instalar, compilar, testar, abrir em editor nem rodar comandos git dentro do clone** — hooks e scripts do repositório poderiam executar código durante o processamento. A leitura de texto puro é permitida e foi tudo o que fiz (clone via `git clone` inicial + leitura dos arquivos-fonte).

Consequências, sem contorno:
- ❌ Branch local `melhoria/design-profissional` **não criada** (exige git dentro do clone).
- ❌ Melhorias da seção 2 **não aplicadas** aos arquivos (exige editar o clone).
- ❌ `npm install` / build / testes **não executados**; capturas antes/depois **não geradas**.
- ✅ Auditoria completa entregue (seção 1) e plano de melhorias pronto para aplicar (seção 2).
- ✅ Nenhum push, nenhum commit, nenhuma escrita fora deste relatório.

**Para destravar:** basta o Rodrigo aprovar explicitamente, em palavras claras, processar o código clonado de `Softdown-prog/License-a7` (editar os arquivos, criar a branch local, rodar `npm install` e o build para gerar as capturas). Com a aprovação, retomo do ponto exato: aplico os itens 1–11 na branch local, rodo `npm run check` (testes + dois builds), gero as capturas antes/depois da home e das páginas principais e atualizo este relatório com o resultado — sempre sem push, até ele mandar.

**Resolução (29/12/2026):** o Rodrigo aprovou — "Aprovo processar o código clonado do License-a7 e aplicar as melhorias" — e, em instrução posterior da mesma noite, determinou que a entrega terminasse com merge e push direto para a `main`. Resultado na seção 4.

---

## 4. Aplicação do plano (29/12/2026)

Trabalho na branch local `melhoria/design-profissional`, a partir da `main` (`22c9d10`). Commit do trabalho: `06a5b7c` ("design: aplicar plano de melhorias profissionais da auditoria"). Arquivos tocados: `src/index.html`, `src/styles.css`, `src/app/app.component.ts`, `src/app/pages/catalog.component.ts`, `src/app/pages/demonstrations.component.ts`, `src/app/core/mock-backend.ts`, novo `public/demonstracoes/caranguejo/personagem-multiangulo.jpg`, remoção de `.gitgnore` e inclusão do `package-lock.json` gerado pelo `npm install`.

| # | Item | Aplicado | Resumo do diff |
|---|------|----------|----------------|
| 1 | Fonte Inter | ✅ | `index.html`: `preconnect` para `fonts.googleapis.com`/`fonts.gstatic.com` + stylesheet Inter 400;600;700;800 com `display=swap` |
| 2 | Hero real | ✅ | `catalog.component.ts`: grade abstrata em CSS substituída por `<figure>` com `mundo-refinado.jpg` (1280×720, `alt` descritivo), legenda "Cena produzida com as ferramentas do A7" e link para `/demonstracoes`; CSS das cenas abstratas removido de `styles.css` (`.scene`, `.isometric`, `.sphere`, `.dataset-grid`, `.timeline-graphic`) |
| 3 | CTAs do hero | ✅ | Primário vira "Solicitar informações" (mailto com o assunto padrão do site); secundários: "Ver demonstrações" e "Explorar licenças" |
| 4 | "Como funciona" na home | ✅ | Nova seção na home com os 4 passos e textos reaproveitados de `/licenciamento` + botão "Processo completo →"; grade `.steps-grid` responsiva (4 → 2 → 1 colunas) |
| 5 | Cards de ferramentas | ✅ | Chip "Capacidade do ecossistema" removido dos 9 cards; hover com `translateY(-2px)` + sombra, anulado em `prefers-reduced-motion`; link "Ver demonstração →" nos cards `ch-blender` e `world-building` (os que têm demonstração correspondente) |
| 6 | Planos diferenciados | ✅ | `mock-backend.ts`: cada plano ganhou 4 itens — a finalidade da própria descrição do plano + "Análise de escopo sem compromisso", "Proposta com condições definidas em negociação", "Formalização por instrumento próprio"; a lista passou a ser renderizada no card (`.feature-list`, classe que já existia no CSS). Nenhum preço, prazo ou limite novo; `priceCents`/`installations` seguem `null` |
| 7 | Open Graph | ✅ | `index.html`: `og:title`, `og:description`, `og:type=website`, `og:locale=pt_BR`, `og:image` para `/demonstracoes/mundos-3d/ilhas-celestes.jpg` com `og:image:alt`, e `twitter:card=summary_large_image`. **Ressalva:** o repositório não registra um domínio final do License-a7, então `og:image` ficou com caminho relativo ao site; ao confirmar o domínio de publicação, o ideal é trocar por URL absoluta e adicionar `og:url`/canonical |
| 8 | Poster do vídeo | ✅ | Quadro real extraído do próprio `personagem-multiangulo.mp4` (ffmpeg, t=1s) salvo como `personagem-multiangulo.jpg` e ligado no `poster` do vídeo em `demonstrations.component.ts` |
| 9 | CTA no header | ✅ | Link de texto "Contato" saiu da navegação; entrou o botão `.btn small secondary` "Solicitar informações" (`/contato`) persistente no header; regra morta `.contact-nav` removida do CSS |
| 10 | Rodapé em colunas | ✅ | `app.component.ts` + `styles.css`: rodapé em grade de 4 colunas — marca + copyright, Plataforma (Catálogo, Demonstrações, + itens de conta quando visíveis), Institucional (Sobre, Licenciamento, FAQ, Privacidade) e Contato (página de contato, e-mail em destaque e a nota "Licenciamento sob consulta, com negociação direta"); colapsa para 2 e 1 coluna nos breakpoints existentes |
| 11 | Higiene | ✅ | `.gitgnore` removido via `git rm`; `package-lock.json` gerado pelo `npm install` e versionado (build reprodutível) |

### Verificação

- `npm install`: concluído (o registro npm respondeu neste ambiente; o 403 citado no README era do ambiente de origem).
- `npm run check` (testes + build production + build demo): **verde** — 12/12 testes aprovados, build de produção completo em 11,1 s e build demo completo em 9,0 s, sem erros.
- Capturas antes/depois geradas dos builds de produção locais (Chromium headless, viewport 1280×900, página inteira), conferidas visualmente: home, `/licenciamento` e `/demonstracoes` em `~/workspace/license-a7-design/capturas/antes/` e `~/workspace/license-a7-design/capturas/depois/`. A home "depois" mostra hero com cena real, CTA primário de contato, faixa de 4 passos, planos com listas diferenciadas e rodapé em colunas; a de demonstrações mostra o poster aplicado ao vídeo multiângulo.
- Nada de conteúdo novo inventado: nenhum preço, depoimento, cliente ou capacidade foi adicionado; textos novos são reaproveitamento do próprio site ou rótulos de navegação.

### Publicação

Por instrução expressa do Rodrigo (29/12/2026), a branch `melhoria/design-profissional` foi mergeada (fast-forward) na `main` local do clone, que ficou em **`341417b`** com todo o trabalho. **O push para o GitHub falhou por credencial do clone** e, conforme a instrução recebida para esse caso, nenhuma rota alternativa foi tentada:

- Comando: `git push origin main` → `fatal: could not read Username for 'https://github.com': No such device or address` (exit 128). O `origin` é HTTPS (`https://github.com/Softdown-prog/License-a7.git`) e este ambiente não tem credencial git configurada nem TTY para solicitá-la.
- Estado remoto conferido depois da falha: `git ls-remote origin main` e a leitura de commits pelo conector GitHub mostram a `main` remota ainda em **`22c9d10`** — nada foi publicado.
- Pendência única: com a credencial do git disponível neste ambiente, basta `git push origin main` a partir de `~/workspace/license-a7-tmp` — a `main` local está pronta e íntegra (trabalho + este relatório).
