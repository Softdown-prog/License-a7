import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';

type Section = {heading: string; text: string};
type InstitutionalPage = {eyebrow:string; title:string; introduction:string; sections:Section[]};
const pages:Record<string,InstitutionalPage>={
  sobre:{
    eyebrow:'INSTITUCIONAL',title:'Sobre a Softdown',introduction:'A Softdown desenvolve o A7, uma plataforma integrada de tecnologias para a criação e produção de jogos.',
    sections:[
      {heading:'Nossa atuação',text:'O A7 reúne geração procedural de assets, personagens, construção de mundos, preparação de dados, automação, renderização, motor de jogos em C++20 sobre SDL3 e produção audiovisual em um único ecossistema. O objetivo é apoiar a produção de jogos 2D e 3D, respeitando a autonomia de cada projeto.'},
      {heading:'Motor nativo em C++20',text:'O ecossistema inclui o motor de jogos desenvolvido pela Softdown sobre a biblioteca SDL3, com base reutilizável para projetos em C++20. O histórico de desenvolvimento inclui City Horizon e a fase nativa do Terranium; versões e recursos de entrega são confirmados na proposta.'},
      {heading:'Integrações 3D em tempo real',text:'O fluxo integrado contempla CH Blender e a conexão em evolução do CH Unity e CH Unreal para produção em engines 3D. As versões e demonstrações disponíveis são confirmadas junto à Softdown.'},
      {heading:'Pesquisa e desenvolvimento',text:'O trabalho da Softdown é orientado à experimentação, documentação técnica e evolução contínua das ferramentas. A disponibilidade de cada recurso, versão e formato de entrega é informada na conversa de licenciamento.'},
      {heading:'Licenciamento',text:'Trabalhamos com modalidades que podem atender usos pessoais, projetos comerciais ou necessidades recorrentes. Cada proposta é analisada conforme o escopo e a finalidade apresentados pelo interessado.'}
    ]},
  licenciamento:{
    eyebrow:'LICENCIAMENTO',title:'Como funciona o licenciamento',introduction:'As condições de uso são definidas em diálogo direto com a Softdown, de acordo com o projeto e o escopo de uso da plataforma A7.',
    sections:[
      {heading:'1. Apresente sua necessidade',text:'Entre em contato informando o tipo de projeto, as capacidades de interesse, a finalidade do uso e o ambiente em que pretende utilizá-las.'},
      {heading:'2. Definição do escopo',text:'A proposta poderá estabelecer a modalidade de licença, os componentes abrangidos, limites de instalação, finalidade, prazo, condições de atualização e remuneração. Esses itens ainda não têm valores predefinidos neste catálogo.'},
      {heading:'3. Formalização',text:'As permissões de uso, distribuição e exploração comercial serão descritas no instrumento acordado pelas partes. O catálogo é informativo e, por si só, não concede uma licença de uso das ferramentas.'},
      {heading:'4. Entrega e acesso',text:'A forma de disponibilização das versões, identificação da licença e acesso aos arquivos será combinada na contratação. Este portal não realiza pagamentos nem libera downloads públicos nesta fase.'}
    ]},
  privacidade:{
    eyebrow:'INFORMAÇÕES DO PORTAL',title:'Privacidade e uso do site',introduction:'Informações sobre a fase de apresentação deste portal de licenciamento.',
    sections:[
      {heading:'Contato comercial',text:'O catálogo apresenta as ferramentas e direciona consultas ao e-mail de contato. Nesta fase, não há cadastro público, processamento de pagamentos nem formulário que peça dados de cartão no portal.'},
      {heading:'Comunicações por e-mail',text:'Ao entrar em contato, envie apenas os dados necessários para explicar sua necessidade de licenciamento. Evite enviar senhas, credenciais ou informações confidenciais de terceiros.'},
      {heading:'Cookies e armazenamento local',text:'O código do catálogo não inclui ferramentas de publicidade ou análise de navegação nesta versão. O aviso de privacidade pode salvar apenas uma preferência no armazenamento local para lembrar que foi fechado. Você pode removê-la ao limpar os dados do site no navegador. Esse aviso não é um aceite de cookies opcionais.'},
      {heading:'Serviços técnicos',text:'A hospedagem e o serviço de e-mail podem tratar dados técnicos ou de comunicação segundo suas respectivas políticas. Os procedimentos detalhados de tratamento de dados, retenção e exercício de direitos serão definidos antes da disponibilização de contas e serviços comerciais no portal.'},
      {heading:'Dúvidas',text:'Questões sobre a apresentação do catálogo e o tratamento das informações enviadas à Softdown podem ser encaminhadas ao contato comercial indicado abaixo.'}
    ]}
};
const faqs:Section[]=[
  {heading:'O A7 é uma plataforma ou vários produtos?',text:'O A7 é uma plataforma integrada. O catálogo apresenta suas capacidades: geração procedural, personagens, mundos, dados, automação, produção audiovisual e integração 3D. A composição, disponibilidade e versões são confirmadas na proposta.'},
  {heading:'O A7 tem motor de jogos próprio?',text:'Sim. O pacote contempla o motor nativo desenvolvido pela Softdown em C++20 sobre SDL3, além das integrações em evolução com engines externas. A composição e os requisitos são confirmados na proposta de licenciamento.'},
  {heading:'O A7 contempla Unity e Unreal?',text:'Sim, CH Unity e CH Unreal fazem parte do trabalho de integração 3D em tempo real. A disponibilidade e compatibilidade das integrações serão confirmadas na demonstração ou proposta.'},
  {heading:'Quanto custa uma licença?',text:'Os valores ainda não estão definidos publicamente. A Softdown recebe consultas para entender a modalidade, a finalidade e o escopo de cada projeto.'},
  {heading:'Posso comprar pelo site?',text:'Não nesta fase. O portal é de apresentação e contato; contratação e pagamento são combinados diretamente.'},
  {heading:'Uma licença permite uso comercial?',text:'As permissões comerciais dependem da modalidade e das condições estabelecidas no instrumento de licenciamento. A simples visita ao catálogo não autoriza exploração comercial.'},
  {heading:'Como posso solicitar uma avaliação?',text:'Entre em contato descrevendo o projeto e a finalidade da avaliação. A disponibilidade e as condições do teste serão informadas pela Softdown.'},
  {heading:'Como são fornecidos os arquivos?',text:'A entrega das versões licenciadas será definida na contratação. Não há links públicos permanentes para os pacotes nesta fase.'}
];
@Component({standalone:true,imports:[RouterLink],template:`
  <div class="page-intro institutional-intro"><p class="eyebrow">{{page.eyebrow}}</p><h1>{{page.title}}</h1><p>{{page.introduction}}</p></div>
  @if(key==='faq'){
    <section class="institutional-body" aria-label="Perguntas frequentes">
      @for(item of faqs;track item.heading){<details class="panel faq-item"><summary>{{item.heading}}</summary><p>{{item.text}}</p></details>}
    </section>
  }@else if(key==='contato'){
    <section class="panel contact-panel institutional-body"><p class="eyebrow">CONTATO COMERCIAL</p><h2>Fale com a Softdown</h2><p>Para informações sobre a plataforma A7, modalidades ou avaliação, envie uma mensagem descrevendo seu projeto e as ferramentas de interesse.</p><p><a class="contact-mail" [href]="mail">{{email}}</a></p><a class="btn primary" [href]="mail">Abrir e-mail de contato →</a><p class="fine">Não envie senhas, tokens ou informações de pagamento por esta página.</p></section>
  }@else{
    <section class="institutional-body institutional-sections">
      @for(item of page.sections;track item.heading){<article class="panel"><h2>{{item.heading}}</h2><p>{{item.text}}</p></article>}
    </section>
  }
  @if(key!=='contato'){<section class="panel contact-panel institutional-body"><h2>Converse com a Softdown</h2><p>Solicite informações sobre escopo, disponibilidade ou condições do licenciamento.</p><div class="actions"><a class="btn primary" routerLink="/contato">Contato comercial →</a><a class="btn secondary" routerLink="/">Voltar ao catálogo</a></div></section>}
`})
export class InstitutionalComponent{
  private route=inject(ActivatedRoute);
  readonly key=String(this.route.snapshot.data['page']??'sobre');
  readonly email=environment.contactEmail;
  readonly mail='mailto:'+this.email+'?subject='+encodeURIComponent('Informações de licenciamento A7');
  readonly faqs=faqs;
  readonly page:InstitutionalPage=this.key==='faq'?{eyebrow:'DÚVIDAS',title:'Perguntas frequentes',introduction:'Esclareça as principais dúvidas sobre apresentação e licenciamento da suíte A7.',sections:[]}:this.key==='contato'?{eyebrow:'INFORMAÇÕES COMERCIAIS',title:'Contato',introduction:'Estamos à disposição para conhecer sua necessidade de licenciamento.',sections:[]}:pages[this.key]??pages['sobre']!;
}
