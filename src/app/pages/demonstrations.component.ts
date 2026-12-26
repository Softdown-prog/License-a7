import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';

@Component({standalone:true,imports:[RouterLink],template:`
<section class="page-intro demo-intro">
  <p class="eyebrow">SOFTDOWN / DEMONSTRAÇÕES A7</p>
  <h1>Da geometria <em>ao jogo.</em></h1>
  <p>Exemplos visuais do fluxo de criação procedural e produção 2D/3D. Veja como um mesmo personagem pode ser apresentado em um cenário tridimensional e em recursos para jogos 2D.</p>
  <div class="actions"><a class="btn primary" [href]="contactHref">Solicitar demonstração comercial →</a><a class="btn secondary" routerLink="/">Conhecer a plataforma</a></div>
</section>
<section class="section" aria-labelledby="crab-title">
  <div class="section-head"><div><p class="eyebrow">01 / PERSONAGEM PROCEDURAL</p><h2 id="crab-title">Caranguejo estilizado</h2><p>Cena 3D, visualização multiângulo e prancha de sprites fornecidas pela Softdown.</p></div><span class="chip">Demonstração visual</span></div>
  <div class="demo-media-grid">
    <article class="panel demo-media-card"><div class="demo-frame wide"><video controls playsinline preload="metadata" poster="/demonstracoes/caranguejo/cena-3d-caranguejo.png" aria-label="Vídeo do caranguejo em um cenário 3D"><source src="/demonstracoes/caranguejo/cena-3d-caranguejo.mp4" type="video/mp4">Seu navegador não suporta vídeo HTML5.</video></div><div class="demo-media-copy"><p class="eyebrow">CENA 3D · 3 SEGUNDOS</p><h3>Contexto de jogo</h3><p>Personagem em paisagem estilizada, com vegetação, terreno, iluminação e sombras, visto de diferentes posições da câmera.</p></div></article>
    <article class="panel demo-media-card"><div class="demo-frame square"><video controls playsinline preload="metadata" aria-label="Vídeo do caranguejo isolado em vários ângulos"><source src="/demonstracoes/caranguejo/personagem-multiangulo.mp4" type="video/mp4">Seu navegador não suporta vídeo HTML5.</video></div><div class="demo-media-copy"><p class="eyebrow">PERSONAGEM · 6 SEGUNDOS</p><h3>Visualização multiângulo</h3><p>O mesmo personagem isolado, em diferentes posições e orientações para revisar sua forma e movimento.</p></div></article>
    <article class="panel demo-media-card"><div class="demo-frame wide"><img src="/demonstracoes/caranguejo/cena-3d-caranguejo.png" alt="Caranguejo marrom estilizado com espinhos verdes em cenário de grama" width="640" height="360" loading="lazy"></div><div class="demo-media-copy"><p class="eyebrow">RENDER · 640 × 360</p><h3>Composição e iluminação</h3><p>Imagem da cena 3D para revisar aparência, material, volume e composição.</p></div></article>
    <article class="panel demo-media-card"><div class="demo-frame sheet"><img src="/demonstracoes/caranguejo/prancha-caranguejo.png" alt="Prancha transparente com seis imagens do caranguejo em duas linhas e três colunas" width="960" height="640" loading="lazy"></div><div class="demo-media-copy"><p class="eyebrow">SPRITES · 960 × 640</p><h3>Prancha para jogos 2D</h3><p>Seis quadros em grade 3 × 2 com fundo transparente, demonstrando a apresentação do personagem em uma saída de sprites.</p></div></article>
  </div>
  <p class="fine">Os materiais apresentados são exemplos visuais de desenvolvimento. A taxa de quadros dos vídeos é a taxa do arquivo exportado, não uma medição de desempenho de renderização em tempo real. Versões, engines e requisitos de execução são confirmados em demonstração técnica.</p>
</section>
<section class="panel contact-panel"><h2>Quer avaliar o A7 no seu fluxo?</h2><p>Converse com a Softdown sobre criação procedural, assets 2D e integração com engines 3D. Licenciamento sob consulta.</p><a class="btn primary" [href]="contactHref">Contato comercial →</a></section>
`})
export class DemonstrationsComponent {
  readonly contactHref='mailto:'+environment.contactEmail+'?subject='+encodeURIComponent('Demonstração técnica A7');
}
