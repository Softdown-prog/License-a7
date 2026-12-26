# Contrato esperado da API NestJS — v1

> Fase atual: apenas apresentação de catálogo. As rotas de pagamento são especificações reservadas para decisão futura; não estão expostas na interface pública nem devem ser habilitadas agora. O contato comercial é softloady@gmail.com.

O Angular usa o prefixo /api/v1 configurável. Todas as datas são ISO 8601 UTC. Valores monetários são centavos inteiros BRL. Os nomes dos campos são exatamente os de src/app/core/models.ts. As respostas JSON devem ser diretas, sem envelope {data: ...}, salvo alteração explícita na fachada PortalApi. O servidor é a autoridade sobre contas, preços, licenças, instalações, prazos, pagamentos e direitos de download.

## Endpoints

| Método | Rota | Entrada | Saída / status |
|---|---|---|---|
| GET | /catalog | — | Catalog, 200 |
| POST | /auth/register | {name,email,password} | Session, 201 + cookie |
| POST | /auth/login | {email,password} | Session, 200 + cookie |
| GET | /auth/session | cookie | Session, 200; 401 sem sessão |
| POST | /auth/logout | {} | 204; invalida cookie e sessão |
| POST | /payments/checkout | {productId,planId,projectName?} | CheckoutResponse, 201 |
| GET | /payments/orders/:orderId | cookie | Order, 200 |
| GET | /me/licenses | cookie | License[], 200 |
| POST | /me/licenses/:licenseId/download-link | {} | SignedDownload, 200 |
| GET | /me/downloads | cookie | DownloadRecord[], 200 |
| GET | /evaluation/terms | — | EvaluationTerms, 200 |
| POST | /evaluation/request | {productId,projectName,acceptedTerms:true,termsVersion} | TrialResponse, 201 |

Erro padronizado sugerido: { "statusCode": 403, "message": "Licença indisponível", "code": "LICENSE_INACTIVE" }. 400 campos inválidos, 401 sem autenticação, 403 falta de autorização, 404 recurso não encontrado (inclusive de outra conta quando apropriado), 409 duplicidade/conflito, 429 limitação de chamadas. O front usa mensagens genéricas em português e não exibe detalhes internos.

## Objetos essenciais (exemplos fictícios)

Catalog:
```json
{
  "productId": "a7-suite",
  "name": "A7 — Plataforma integrada de desenvolvimento de jogos",
  "description": "Plataforma integrada de desenvolvimento de jogos",
  "tools": [{"id":"asset-forge","name":"Asset Forge 2D","category":"Arte procedural","description":"Descrição aprovada"}],
  "plans": [{"id":"personal","name":"Pessoal","description":"Descrição aprovada","priceCents":null,"currency":"BRL","billing":"once","installations":null,"durationLabel":"Sob consulta","features":["Condições a combinar"]}]
}
```
O `productId` identifica uma única plataforma. A lista `tools` descreve grupos de capacidades, não produtos comercializados separadamente. No modo `presentationOnly`, o front-end serve o catálogo local sem consultar a API. PlanId: personal | commercial | subscription. billing: once | month. Preço e quantidade de instalações são nulos enquanto não definidos. As condições serão negociadas; a API deve rejeitar criação de pedido quando não houver preço aprovado.

Session:
```json
{"customer":{"id":"customer-id","name":"Cliente","email":"cliente@example.invalid"},"csrfToken":"token-csrf-de-sessao"}
```
O token CSRF é retornado ao cliente e mantido em memória; não é um token de acesso. O back-end emite e verifica cookie de sessão HttpOnly, Secure em produção, SameSite e Path adequados. Invalide a sessão no logout; proteja requisições autenticadas de mutação com X-CSRF-Token. Verifique Origin/Referer nas rotas de autenticação também; limite tentativas de login e não armazene senha em claro.

CheckoutResponse:
```json
{"orderId":"order-id","checkoutUrl":"https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=EXEMPLO"}
```
O servidor cria o pedido com identificador único, calcula preço do catálogo e associa a conta autenticada. Para comercial, exija projeto identificado. Não aceite valor do cliente. A assinatura foi modelada como recorrente; a implementação do NestJS deve selecionar a modalidade suportada pelo Mercado Pago (preferência de pagamento ou assinatura autorizada) e configurar de acordo com o contrato comercial.

Configure o retorno do Mercado Pago para o front em /checkout/retorno?orderId=ID. O front consulta GET /payments/orders/:orderId, não confia em status do query string e não libera licença por ter recebido uma URL. O NestJS precisa confirmar pagamento via notificação/webhook autenticado e consulta ao provedor, processar reentregas de forma idempotente e emitir/renovar/revogar licença apenas após confirmação. O endpoint de webhook é do back-end e não é consumido pelo Angular.

Order:
```json
{"id":"order-id","planId":"personal","status":"pending"}
```
status: pending | approved | cancelled | failed.

License:
```json
{
  "id":"license-id","productId":"a7-suite","productName":"Suíte A7","tier":"personal","tierName":"Pessoal",
  "key":"EXEMPLO-NAO-VALIDO","usedInstallations":0,"allowedInstallations":1,
  "startsAt":"2026-12-25T21:00:00Z","expiresAt":null,"status":"active"
}
```
tier: personal | commercial | subscription | trial. status: active | expired | revoked | pending. expiresAt nulo indica ausência de vencimento na licença específica conforme regras do servidor. Nunca calcule o limite final no navegador; autorize e contabilize ativações no servidor.

SignedDownload:
```json
{"url":"https://downloads.example.invalid/object?assinatura=EXEMPLO","expiresAt":"2026-12-25T21:02:00Z","filename":"a7-suite.zip"}
```
Exemplo propositalmente não resolvível. O servidor deve verificar sessão, titularidade da licença, status, validade, escopo do produto e política de download antes de gerar uma URL pré-assinada GET de curta duração (por exemplo 60–120 segundos) sobre objeto privado do R2. O host exato de retorno precisa ser configurado em downloadHosts. Para R2, use o endpoint compatível com S3 que realmente suporta a assinatura; se escolher um domínio intermediário/Worker, implemente autenticação e expiração nele, nunca publique o bucket. Retorne Content-Disposition: attachment nos downloads. Não devolva credenciais ou URLs permanentes. Não registre query strings de assinatura em logs. O front valida HTTPS, host exato e prazo e usa a URL imediatamente; nunca a persiste.

DownloadRecord:
```json
{"id":"history-id","licenseId":"license-id","filename":"a7-suite.zip","requestedAt":"2026-12-25T21:00:00Z"}
```
Histórico registra emissão do link, não equivale a prova de download concluído. Não inclua URL assinada no histórico.

EvaluationTerms:
```json
{"version":"2026-12-v1","title":"Termos de avaliação","clauses":["Texto revisado e versionado no servidor"]}
```
TrialResponse: { "license": { ...License } }. Verifique acceptedTerms literalmente true e a versão atual, elegibilidade, titularidade e uso prévio. Crie licença de avaliação com prazo de 30 dias baseado no relógio do servidor e registre o aceite em auditoria. Se exigir aprovação manual, use status pending e o prazo efetivo quando ativar. Defina condições finais no contrato real.

## Segurança operacional

- HTTPS, CORS com origem exata do front (não * quando usar credenciais), métodos GET/POST, cabeçalho Content-Type e X-CSRF-Token, requisições OPTIONS e allow-credentials.
- Preferir API e portal no mesmo site; para domains realmente cross-site, cookies SameSite=None; Secure e proteção CSRF são indispensáveis, e alguns navegadores bloqueiam cookies de terceiros.
- Cada consulta de ordem, lista, chave e emissão de link deve aplicar autorização por conta no servidor; o guard Angular é UX, não controle de segurança.
- Armazene segredos, chaves R2 e tokens Mercado Pago somente no servidor. Proíba endpoints mock e valores simulados no ambiente de cobrança real. Na API, respostas privadas e URLs assinadas precisam Cache-Control: no-store.
- Catálogo, preços, termos reais e limites de instalação precisam aprovação antes da abertura comercial. O front não implementa gestão de cobrança recorrente/desativação de instalações ou contrato jurídico; são responsabilidades posteriores do servidor e do produto.
