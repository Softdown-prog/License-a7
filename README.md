# Softdown | License A7

Portal de licenciamento do A7, plataforma integrada da Softdown para desenvolvimento de jogos 2D e 3D. Front-end SPA Angular 22 (standalone, TypeScript estrito, signals, Router, HttpClient), sem SSR e sem back-end embutido. Interface em português brasileiro, responsiva e sem dependências externas de UI.

## Fase atual — apresentação comercial

A interface pública apresenta uma plataforma única e usa o catálogo local mesmo no build de produção enquanto `presentationOnly: true`, sem depender da futura API. É um catálogo roxo e branco, sem preço fixo, checkout ou pagamento online. Todas as modalidades são negociadas diretamente; o contato oficial é softloady@gmail.com. A configuração `presentationOnly: true` oculta as rotas de conta e avaliação até definição do back-end; as páginas já implementadas permanecem disponíveis no código para ativação futura. Não há rota pública de pagamento mesmo ao habilitar a área de cliente. Os modelos, testes do mock e o contrato de pagamentos anteriores são apenas referências para uma fase futura, não uma oferta ativa.

## Páginas institucionais

Rotas públicas: `/demonstracoes`, `/sobre`, `/licenciamento`, `/faq`, `/contato` e `/privacidade`. Textos institucionais informativos, sem promessa de termos ou preços definidos. O aviso de privacidade e cookies é informativo e não modal, com link à página de privacidade. Fechá-lo salva apenas uma preferência local, sem consentimento fictício para rastreamento. O texto de privacidade descreve apenas a fase de apresentação; contratos e política definitiva devem ser revisados antes da abertura comercial.

## O que está incluído no código

- Catálogo de um único produto (`a7-suite`), organizado por capacidades: criação procedural e assets, personagens e pipeline 3D, construção de mundos, conexões CH Unity e CH Unreal em evolução, datasets, automação, produção audiovisual, motor nativo SDL3/C++20 e infraestrutura. Três modalidades comerciais, com valores e limites indefinidos até negociação. O catálogo descreve capacidades; não distribui o código das ferramentas. O motor SDL3/C++20 é uma implementação própria sobre a biblioteca SDL3; City Horizon e a fase nativa de Terranium são referências históricas de uso, não jogos completos licenciados neste catálogo.
- Cadastro e login; área protegida por guard de autenticação.
- Checkout (código reservado para futura decisão, sem rota pública): criação de pedido na API e redirecionamento para um domínio Mercado Pago autorizado; tela de retorno consulta o estado do pedido no servidor.
- Área do cliente: licenças, chave, instalações usadas/permitidas, status, datas e histórico de solicitações de download.
- Download: botão que pede à API um link assinado, valida o domínio e a validade e encaminha ao navegador. Nenhum link de arquivos reais fica no catálogo, configuração ou armazenamento local.
- Avaliação de 30 dias: termos versionados, aceite explícito, identificação do projeto e criação pela API.
- Modo demonstração: simula telas de conta, licença, avaliação e download; novos pedidos estão bloqueados enquanto não houver preço. O download de teste é apenas um arquivo de texto fictício. Nada é cobrado e os produtos reais não são distribuídos.

**Ainda não há valores, limites de instalações ou termos comerciais definidos.** Esses dados devem ser definidos e aprovados antes de operar comercialmente. A simples publicação deste front-end não concede licença sobre as ferramentas do pacote.

## Requisitos

- Node.js 24.15+ (recomendado 24.24.0, definido em .nvmrc).
- npm 11 ou compatível.
- Angular CLI 22 e TypeScript 6.0 instalados localmente pelas dependências de package.json. As faixas resolvem a versão estável disponível da linha Angular 22. A página oficial de [compatibilidade de versões](https://angular.dev/reference/versions) descreve os requisitos.

## Rodar localmente (mock)

```bash
npm install
npm start
```

Acesse http://localhost:4200. O aviso de apresentação institucional permanece visível; o modo de conta demonstrativo é indicado quando suas rotas são habilitadas. Para testar as telas de conta e avaliação apenas em desenvolvimento, configure `presentationOnly: false`. A senha não é armazenada nem validada no mock; jamais use credenciais reais. Dados demonstrativos ficam no navegador, separados por conta. Se o armazenamento estiver indisponível, a demonstração opera em memória. Para reiniciar o mock, limpe os dados locais do site.

Fluxo público atual: catálogo → modalidade sob consulta → contato por e-mail. A área do cliente e avaliação estão preparadas para desenvolvimento futuro, mas não são expostas com `presentationOnly: true`. Não há checkout público.

## Configuração da API

- src/environments/environment.ts: ambiente de desenvolvimento e de demonstração, mock: true.
- src/environments/environment.production.ts: ambiente real, mock: false. Configure apiBaseUrl, paymentHosts e downloadHosts antes de habilitar serviços reais. O catálogo institucional funciona sem API.
- src/environments/environment.model.ts: caminhos configuráveis dos endpoints e tipos de configuração.
- src/app/core/models.ts: DTOs compartilhados.
- src/app/core/portal-api.service.ts: única fachada de dados (HTTP real ou MockBackend).
- src/app/core/auth.service.ts: sessão, login, cadastro e logout, com identidade e CSRF em memória no modo real.

**O build real vem com domínios example.invalid deliberadamente não operacionais.** Antes de ativar as rotas de conta, troque pelo endereço HTTPS da API NestJS e pelo host exato que assina os objetos R2. Não coloque credenciais de R2, segredos de assinatura, tokens do Mercado Pago ou senhas no Angular. Os valores do environment fazem parte do bundle público.

O front-end usa cookies de sessão HttpOnly emitidos pela API, solicita credenciais via withCredentials e envia X-CSRF-Token em mutações autenticadas. Prefira domínios da mesma organização/site (por exemplo licencas.seudominio.com.br e api-licencas.seudominio.com.br) para evitar limitações de cookies de terceiros. Consulte API.md para o contrato e responsabilidades do servidor.

## Compilar e publicar na Cloudflare Pages

```bash
# Antes da API estar disponível:
npm run build:demo

# Depois de configurar e validar a API:
npm run build
```

O diretório de saída do builder Angular é **dist/license-a7/browser**. Para Pages, importe o repositório Softdown-prog/License-a7 pelo painel Workers & Pages, opção Pages / integração Git.

| Configuração | Valor |
|---|---|
| Branch de produção | main |
| Framework preset | None (configuração manual) |
| Root directory | raiz do repositório |
| Build command, demonstração | npm run build:demo |
| Build command, API real | npm run build |
| Build output directory | dist/license-a7/browser |
| Environment variable NODE_VERSION | 24.24.0 |

Na publicação manual, envie apenas os arquivos resultantes da pasta browser, nunca o diretório src ou node_modules. O Pages fornece fallback SPA para index.html se nenhum arquivo 404.html de nível superior estiver presente; por isso não foi colocado um redirecionamento curinga que possa interceptar arquivos JS/CSS. O arquivo public/_headers é copiado para a saída com cabeçalhos básicos de segurança. Confirme no preview os acessos diretos às páginas públicas e a ausência de rotas de conta e checkout nesta fase.

Referências oficiais: [build do Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/), [roteamento SPA do Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/), [Angular no Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-angular-site/).

## Testes e validação

```bash
npm test
npm run check
```

Os testes incluídos utilizam o runner nativo do Node 24 e exercitam o backend mock e validação de URLs, sem instalação adicional. npm run check executa testes e dois builds. Após uma instalação bem-sucedida, confirme package-lock.json e faça commit dele para builds reprodutíveis; a versão inicial não possui lockfile porque o registro npm retornou HTTP 403 no ambiente em que foi gerada. Os testes passaram, incluindo o bloqueio de pedidos sem preço e a configuração de apresentação sem checkout. O build Angular e a validação visual pelo navegador ainda precisam ser executados em ambiente com acesso ao npm. Nenhuma API NestJS, cobrança Mercado Pago ou download de R2 real foi acionado; nenhum deploy foi feito.

## Organização

```
src/app/core/    modelos, autenticação, regras de acesso, API e mock
src/app/pages/   componentes standalone das telas
src/environments/ configurações da API e modo de execução
public/          favicon e cabeçalhos Cloudflare
tests/           testes do contrato mock e destinos
API.md           contrato da futura API REST NestJS
```

## Acervo de demonstrações

A pasta [`demonstracoes/`](demonstracoes/) organiza vídeos, pranchas e exemplos técnicos de capacidades da suíte. O acervo de documentação é separado dos arquivos públicos do build. A primeira coleção aprovada (caranguejo estilizado) está em `public/demonstracoes/caranguejo/` e aparece na rota `/demonstracoes`, com três vídeos e três imagens (incluindo o estudo em aproximação de 26/12/2026); hashes e informações técnicas em [demonstracoes/caranguejo.md](demonstracoes/caranguejo.md). Somente mídia de apresentação é publicada, não os pacotes licenciados.

Coleção de mundos 3D: três vídeos próprios (30 s, 30 s e 13 s), três quadros de prévia e duas maquetes, em `public/demonstracoes/mundos-3d/`. Veja [registro técnico](demonstracoes/mundos-3d.md) e [manifesto de integridade](demonstracoes/mundos-3d.json).
