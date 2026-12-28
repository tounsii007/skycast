// FACTOS DAS LOCALIDADES PORTUGUESAS — a base da camada portuguesa, e só dela.
//
// Gémeo de de-city-facts.ts, fr-city-facts.ts e us-city-facts.ts: uma tabela de factos
// ESTÁVEIS, nunca de valores. Distrito, tipo de clima, enquadramento geográfico, vento com
// nome próprio, água à beira. Nada aqui muda entre duas passagens do robô, e é por isso que
// pode ser escrito uma vez e lido em todas as vistas.
//
// ── O QUE A PESQUISA PORTUGUESA PEDE, MEDIDO A 06.10.2026 ─────────────────────────────────
//
// Google Trends Portugal, média de doze meses, e as SERP de google.pt (hl=pt-PT, gl=PT) para
// «tempo lisboa», «clima do porto», «que clima tem lisboa» e «temperatura da água do mar
// cascais».
//
//   A FORMA DA PERGUNTA   «tempo lisboa» 59 · «meteorologia lisboa» 36,7 · «tempo em lisboa»
//                         10,3 · «ipma lisboa» 14,1 · «previsão do tempo lisboa» 3,4 ·
//                         «meteo lisboa» 4,0. O português pergunta pelo TEMPO, não pela
//                         previsão do tempo, e «meteorologia» é o segundo termo real.
//   AMANHÃ                «tempo amanhã» 77,2 contra «tempo 14 dias» 1,4, «tempo 15 dias»
//                         0,5, «tempo hora a hora» 0, «tempo fim de semana» 0. Um único
//                         advérbio vale mais do que todas as fórmulas de horizonte juntas.
//   CATORZE DIAS          O horizonte longo que o mercado escreve é 14, não 16: tempo.pt
//                         («Tempo em Lisboa. Previsão para 14 dias»), otempo.pt («O Tempo em
//                         Lisboa, Distrito de Lisboa - 14 dias») e Ventusky («Previsão de 14
//                         dias») titulam todos assim; o IPMA titula a 10. «16 dias» não
//                         aparece em lado nenhum da SERP portuguesa — é o hábito alemão.
//   O DISTRITO            tempo.pt e otempo.pt levam-no no fio de Ariadne e no título:
//                         «Distrito de Lisboa», «Distrito do Porto». É a entidade por que o
//                         mercado português arruma os seus lugares, como o département em
//                         França e o Bundesland na Alemanha. Não constava do texto de
//                         nenhuma vista deste sítio.
//   O IPMA                «ipma» 40,6 de média anual, e «Tempo lisboa IPMA» está nas
//                         pesquisas relacionadas. O instituto é a autoridade por onde passa
//                         o vocabulário do risco — aviso amarelo, laranja e vermelho.
//   A ÁGUA DO MAR         «temperatura do mar» 4,3. A SERP de «temperatura da água do mar
//                         cascais» é inteira de sítios dedicados ao assunto, e a resposta
//                         portuguesa tem um mecanismo próprio que mais nenhum país tem assim
//                         — ver `agua` e `vento` em baixo.
//
// ── O AFLORAMENTO COSTEIRO, E PORQUE É O FACTO MAIS PORTUGUÊS DESTA TABELA ────────────────
//
// Glossário do IPMA, verbete «Afloramento Costeiro»: fenómeno típico da costa continental de
// Portugal, conhecido em inglês por upwelling, provocado pelo REGIME DE NORTADA. O vento de
// norte empurra a água à superfície para o largo e obriga a água fria do fundo a subir junto
// à costa. É por isso que, em agosto, o mar da costa oeste anda vários graus abaixo do mar
// do Algarve, e é por isso que uma semana de nortada arrefece a água de praias inteiras.
//
// Este é um facto estável, verificável e invisível num valor do dia — exactamente o que esta
// camada pode dizer e uma grelha de números não diz. Entra pelo cruzamento de `vento: "a
// nortada"` com `agua: "mar"`.
import { slugify } from "@/lib/slug";

/** Os códigos de país que esta camada serve. Portugal é um só: os Açores e a Madeira não
 *  têm código próprio no GeoNames (ao contrário dos DROM franceses), por isso PT chega. */
export const PT_CC: ReadonlySet<string> = new Set(["PT"]);

/** A tipologia climática de Portugal, pelos nomes com que o país a descreve. Um TIPO, não uma
 *  temperatura: é verdadeiro em todas as passagens do robô.
 *
 *  As letras de Köppen só aparecem onde são firmes — Csa e Csb no continente. Nas ilhas não
 *  são citadas: a Madeira tem classificações diferentes consoante a vertente e a cota, e os
 *  Açores aparecem ora como Csb ora como Cfb conforme a fonte. Dizer a letra errada custaria
 *  mais do que não a dizer. */
export type Clima =
  | "atlantico-norte"         // Minho e Douro Litoral: Csb franco
  | "transmontano"            // Trás-os-Montes e Alto Douro: o continental português
  | "montanha"                // Beira Alta e Serra da Estrela
  | "atlantico-centro"        // Beira Litoral e Estremadura a norte do Tejo
  | "mediterranico-litoral"   // Lisboa, Setúbal: Csa temperado pelo oceano
  | "mediterranico-interior"  // Ribatejo, Alentejo, Beira Baixa
  | "algarvio"
  | "insular-acores"
  | "insular-madeira";

export interface PtCidadeFactos {
  /** O distrito, escrito como a SERP portuguesa o escreve. Nas ilhas, o nome da região
   *  autónoma — «Madeira», «Açores» —, porque lá o distrito não existe desde 1976. */
  distrito: string;
  clima: Clima;
  /** O grupo PREPOSICIONAL que situa a localidade, pronto a pousar a seguir a uma vírgula:
   *  «na margem direita do Douro, a dois passos da foz». Nunca uma oração, nunca um verbo
   *  conjugado — entra em frases cujo sujeito está noutro sítio.
   *
   *  É OBRIGATÓRIO em todos os gabaritos, e pela razão medida do lado francês: distrito,
   *  clima e vento são iguais para dezoito freguesias do Porto, e só o enquadramento as
   *  distingue. Sem ele, metade dos parágrafos sairiam palavra por palavra iguais. */
  enq: string;
  /** O artigo que o nome da localidade leva, para a contracção com a preposição. O português
   *  não o deixa adivinhar pela escrita: «em Lisboa» mas «no Porto», «em Faro» mas «na
   *  Guarda», «em Sintra» mas «nos Olivais». Ausente = o nome não leva artigo.
   *
   *  Isto não é uma minúcia de estilo. «Tempo em Porto» é o que uma vista traduzida à letra
   *  escreve, é o que tempo.pt escreve, e é a primeira coisa por que um leitor português vê
   *  que o texto não foi escrito para ele. */
  art?: "o" | "a" | "os" | "as";
  /** A localidade está À BEIRA de água, e de qual — mar aberto ou ria?
   *
   *  A ria é uma categoria à parte e não um pormenor: a ria de Aveiro e a ria Formosa são
   *  lagunas rasas e abrigadas que aquecem muito acima do mar aberto à mesma latitude, e o
   *  afloramento costeiro não lhes chega. Dizer «mar» em Olhão seria dizer uma coisa falsa
   *  sobre a água que lá está.
   *
   *  Preenchido À MÃO e nunca deduzido do enquadramento — a armadilha medida do lado francês:
   *  uma expressão regular sobre «costa» apanha a encosta de vinha, «porto» apanha o porto
   *  fluvial, e «Atlântico» aparece no enquadramento de Évora como no de Cascais. Só entram
   *  as localidades À BEIRA da água, não as que estão a dez quilómetros dela. */
  agua?: "mar" | "ria";
  /** A oração curta que nomeia o distrito, quando a forma por omissão não serve.
   *
   *  Por omissão sai «fica no distrito de Leiria». Para as dezoito capitais de distrito isso
   *  seria uma frase que nenhum português escreve — Leiria não fica no distrito de Leiria,
   *  dá-lhe o nome. As ilhas também não têm distrito desde 1976, por isso o Funchal e Ponta
   *  Delgada trazem a sua própria oração.
   *
   *  Continua a NOMEAR o distrito, que é o ponto de toda a campanha: «dá o nome ao distrito do
   *  Porto» leva a palavra que a SERP portuguesa usa, sem a redundância. */
  posicao?: string;
  /** O vento regional com nome próprio, com o seu artigo: «a nortada», «o levante». Ausente
   *  onde não há nenhum — a regra corrige, não inventa.
   *
   *  Três apenas, e todos documentados: a NORTADA do litoral oeste (verbete do glossário do
   *  IPMA), o LEVANTE do sotavento algarvio, e a SUÃO, o vento quente de leste do Alentejo.
   *  Nenhum é posto onde não há prova de que sopre. */
  vento?: string;
}

/** Chaves `pt/<slug>` em minúsculas, exactamente como em city-desc-overrides: o slug é o que
 *  slugify() produz sobre o nome que o armazém de lugares guarda — que nem sempre é o nome
 *  português. Lisboa está lá como «Lisbon», e a chave tem de ser `pt/lisbon`. */
export const PT_CIDADES: Readonly<Record<string, PtCidadeFactos>> = {
  // ── Distrito de Lisboa ───────────────────────────────────────────────────────────────────
  "pt/lisbon": { distrito: "Lisboa", clima: "mediterranico-litoral", vento: "a nortada",
    posicao: "dá o nome ao distrito de Lisboa",
    enq: "nas colinas que descem para o estuário do Tejo" },
  "pt/amadora": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no planalto que fecha Lisboa a noroeste, já fora da bacia do Tejo" },
  "pt/queluz": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no vale do Jamor, a meio caminho entre Lisboa e a serra de Sintra" },
  "pt/cacem": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "no corredor que liga Lisboa a Sintra, ao abrigo da serra" },
  "pt/algueirao": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na encosta oriental da serra de Sintra" },
  "pt/loures": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na bacia agrícola que se abre a norte de Lisboa" },
  "pt/rio-de-mouro": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no sopé nordeste da serra de Sintra" },
  "pt/odivelas": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na linha de festo entre o vale de Loures e a bacia de Lisboa" },
  "pt/lumiar": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "no alto do planalto norte de Lisboa" },
  "pt/olival": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "junto à Póvoa de Santo Adrião, no limite norte de Odivelas" },
  "pt/sao-domingos-de-rana": { distrito: "Lisboa", clima: "mediterranico-litoral", vento: "a nortada",
    enq: "no planalto interior do concelho de Cascais" },
  "pt/damaia": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "na encosta que desce da Amadora para o vale de Alcântara" },
  "pt/cidade-universitaria": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no planalto onde Lisboa reuniu os seus campus e o hospital de Santa Maria" },
  "pt/benfica": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "a poente do parque florestal de Monsanto" },
  "pt/cascais": { distrito: "Lisboa", clima: "mediterranico-litoral", agua: "mar", vento: "a nortada",
    enq: "na ponta da Linha, onde a costa de Lisboa vira para norte" },
  "pt/oeiras": { distrito: "Lisboa", clima: "mediterranico-litoral", agua: "mar",
    enq: "a meio da Linha, sobre a margem norte do estuário do Tejo" },
  "pt/marvila": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na frente ribeirinha oriental de Lisboa, virada ao Tejo" },
  "pt/alvalade": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "entre o Campo Grande e o Areeiro, no Lisboa desenhado dos anos quarenta" },
  "pt/olivais": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "os",
    enq: "entre o aeroporto e a frente ribeirinha do Parque das Nações" },
  "pt/alcabideche": { distrito: "Lisboa", clima: "mediterranico-litoral", vento: "a nortada",
    enq: "no planalto a norte de Cascais, ao abrigo da serra de Sintra" },
  "pt/carnaxide": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no planalto entre Oeiras e a Amadora" },
  "pt/estoril": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o", agua: "mar", vento: "a nortada",
    enq: "na baía aberta a poente da Linha de Cascais" },
  "pt/monte-estoril": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o", agua: "mar",
    enq: "na encosta que desce do Monte ao areal do Estoril" },
  "pt/paco-de-arcos": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na foz da ribeira da Laje, sobre o estuário do Tejo" },
  "pt/sintra": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no sopé norte da serra, onde a neblina fica presa quase todo o ano" },
  "pt/massama": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no planalto a sul de Queluz" },
  "pt/alfornelos": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "entre a Damaia e a Pontinha, no planalto da Amadora" },
  "pt/pontinha": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no alto que separa a bacia de Lisboa do vale de Odivelas" },
  "pt/povoa-de-santa-iria": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "na margem norte do estuário do Tejo, junto às antigas salinas" },
  "pt/moscavide-e-portela": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "entre o aeroporto de Lisboa e a frente do Tejo" },
  "pt/parque-das-nacoes": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "na antiga frente industrial oriental de Lisboa, aberta ao Mar da Palha" },
  "pt/sete-rios": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no vale que separa Campolide do Jardim Zoológico" },
  "pt/sao-jorge-de-arroios": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no centro de Lisboa, entre a Almirante Reis e a avenida da República" },
  "pt/campo-de-ourique": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no planalto entre o vale de Alcântara e a Estrela" },
  "pt/torres-vedras": { distrito: "Lisboa", clima: "atlantico-centro", vento: "a nortada",
    enq: "no vale do Sizandro, a poucos quilómetros da costa oeste" },

  // ── Distrito de Setúbal ──────────────────────────────────────────────────────────────────
  "pt/almada": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "na arriba fóssil que olha Lisboa do outro lado do Tejo" },
  "pt/barreiro": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "o",
    enq: "na ponta da península que avança para o Mar da Palha" },
  "pt/amora": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "sobre a baía do Seixal, na margem sul do Tejo" },
  "pt/corroios": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "entre a baía do Seixal e a costa da Caparica" },
  "pt/arrentela": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "na cabeceira da baía do Seixal" },
  "pt/cruz-de-pau": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a",
    enq: "no planalto da Amora, a sul da baía do Seixal" },
  "pt/charneca-de-caparica": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a", vento: "a nortada",
    enq: "no planalto entre a arriba fóssil e o mar da Caparica" },
  "pt/montijo": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "o",
    enq: "na margem oriental do estuário do Tejo, em frente a Lisboa" },
  "pt/setubal": { distrito: "Setúbal", clima: "mediterranico-litoral", agua: "mar",
    posicao: "dá o nome ao distrito de Setúbal",
    enq: "ao abrigo da serra da Arrábida, sobre o estuário do Sado" },
  "pt/sesimbra": { distrito: "Setúbal", clima: "mediterranico-litoral", agua: "mar",
    enq: "numa enseada virada a sul, encostada à Arrábida" },
  "pt/pinhal-novo": { distrito: "Setúbal", clima: "mediterranico-interior", art: "o",
    enq: "na planície arenosa a norte de Palmela" },
  "pt/quinta-do-conde": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a",
    enq: "no pinhal entre Sesimbra e Setúbal" },
  "pt/lavradio": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "o",
    enq: "na frente ribeirinha do Barreiro, sobre o Mar da Palha" },

  // ── Distrito do Porto ────────────────────────────────────────────────────────────────────
  "pt/porto": { distrito: "Porto", clima: "atlantico-norte", art: "o", agua: "mar", vento: "a nortada",
    posicao: "dá o nome ao distrito do Porto",
    enq: "na margem direita do Douro, a dois passos da foz" },
  "pt/vila-nova-de-gaia": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "na margem esquerda do Douro, da serra do Pilar até à foz" },
  "pt/matosinhos": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "a norte da foz do Leça, à volta do maior porto de pesca do Norte" },
  "pt/maia": { distrito: "Porto", clima: "atlantico-norte", art: "a",
    enq: "no planalto entre o Leça e o aeroporto Francisco Sá Carneiro" },
  "pt/gondomar": { distrito: "Porto", clima: "atlantico-norte",
    enq: "na margem direita do Douro, a montante do Porto" },
  "pt/rio-tinto": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no vale da ribeira que desce de Gondomar para o Douro" },
  "pt/ermesinde": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no cruzamento de caminhos-de-ferro que abre o vale do Leça" },
  "pt/senhora-da-hora": { distrito: "Porto", clima: "atlantico-norte", art: "a",
    enq: "entre Matosinhos e o Porto, na primeira coroa urbana" },
  "pt/sao-mamede-de-infesta": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no alto que separa o vale do Leça do Porto" },
  "pt/aguas-santas": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto da Maia, junto à auto-estrada do Norte" },
  "pt/paranhos": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no alto norte do Porto, à volta do pólo universitário da Asprela" },
  "pt/campanha": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no vale oriental do Porto, onde a linha do Norte encontra o Douro" },
  "pt/cedofeita": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no coração do Porto, entre a Boavista e os Clérigos" },
  "pt/bonfim": { distrito: "Porto", clima: "atlantico-norte", art: "o",
    enq: "a nascente do centro do Porto, na encosta que desce para o Douro" },
  "pt/aldoar": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "a poente do Porto, entre o parque da cidade e o mar" },
  "pt/lordelo-do-ouro": { distrito: "Porto", clima: "atlantico-norte", agua: "mar",
    enq: "na frente do Douro, entre a Boavista e a Foz" },
  "pt/santa-marinha": { distrito: "Porto", clima: "atlantico-norte",
    enq: "na encosta de Gaia que olha o Porto por cima das caves do vinho" },
  "pt/santo-ovidio": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no alto de Gaia, acima da curva do Douro" },
  "pt/oliveira-do-douro": { distrito: "Porto", clima: "atlantico-norte",
    enq: "na margem esquerda do Douro, a montante da ponte do Freixo" },
  "pt/canidelo": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "entre a foz do Douro e a praia da Madalena" },
  "pt/valadares": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "na frente marítima sul de Gaia" },
  "pt/afurada-de-baixo": { distrito: "Porto", clima: "atlantico-norte", art: "a", agua: "mar",
    enq: "na foz do Douro, do lado de Gaia, junto à lota" },
  "pt/fanzeres": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto de Gondomar, acima do vale do Sousa" },
  "pt/espinho": { distrito: "Aveiro", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "na faixa de areia entre o mar e a lagoa de Esmoriz" },
  "pt/povoa-de-varzim": { distrito: "Porto", clima: "atlantico-norte", art: "a", agua: "mar", vento: "a nortada",
    enq: "na costa aberta a norte da foz do Ave" },
  "pt/vila-do-conde": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "na foz do Ave, com a frente marítima virada a poente" },
  "pt/felgueiras": { distrito: "Porto", clima: "atlantico-norte",
    enq: "nos montes do vale do Sousa, a nascente do Porto" },
  "pt/valongo": { distrito: "Porto", clima: "atlantico-norte",
    enq: "entre a serra de Santa Justa e o vale do Leça" },

  // ── Distrito de Braga ────────────────────────────────────────────────────────────────────
  "pt/braga": { distrito: "Braga", clima: "atlantico-norte",
    posicao: "dá o nome ao distrito de Braga",
    enq: "na bacia entre o Cávado e o Este, sob o monte do Sameiro" },
  "pt/guimaraes": { distrito: "Braga", clima: "atlantico-norte",
    enq: "ao fundo da serra da Penha, na cabeceira do vale do Ave" },
  "pt/esposende": { distrito: "Braga", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "na foz do Cávado, na costa aberta do Minho" },
  "pt/bairro-novo": { distrito: "Braga", clima: "atlantico-norte", art: "o",
    enq: "na primeira coroa de Braga, a sul do centro histórico" },
  "pt/sao-vitor": { distrito: "Braga", clima: "atlantico-norte",
    enq: "a nascente do centro de Braga, na encosta para o rio Este" },
  "pt/barcelos": { distrito: "Braga", clima: "atlantico-norte",
    enq: "nas duas margens do Cávado, a meio caminho entre Braga e o mar" },

  // ── Distrito de Viana do Castelo ─────────────────────────────────────────────────────────
  "pt/viana-do-castelo": { distrito: "Viana do Castelo", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    posicao: "dá o nome ao distrito de Viana do Castelo",
    enq: "na foz do Lima, ao pé do monte de Santa Luzia" },
  "pt/arcos-de-valdevez": { distrito: "Viana do Castelo", clima: "atlantico-norte",
    enq: "no vale do Vez, à entrada da serra da Peneda" },
  "pt/ponte-de-lima": { distrito: "Viana do Castelo", clima: "atlantico-norte",
    enq: "na margem do Lima, na planície mais antiga do Minho" },

  // ── Distrito de Aveiro ───────────────────────────────────────────────────────────────────
  "pt/aveiro": { distrito: "Aveiro", clima: "atlantico-centro", agua: "ria", vento: "a nortada",
    posicao: "dá o nome ao distrito de Aveiro",
    enq: "entre os canais da ria e o cordão de dunas da costa" },
  "pt/sao-joao-da-madeira": { distrito: "Aveiro", clima: "atlantico-norte",
    enq: "no planalto entre o vale do Caima e a serra da Freita" },
  "pt/ovar": { distrito: "Aveiro", clima: "atlantico-centro", agua: "ria",
    enq: "entre o braço norte da ria de Aveiro e as dunas de Esmoriz" },

  // ── Distrito de Coimbra ──────────────────────────────────────────────────────────────────
  "pt/coimbra": { distrito: "Coimbra", clima: "atlantico-centro",
    posicao: "dá o nome ao distrito de Coimbra",
    enq: "nas encostas que o Mondego abre a meio caminho do mar" },
  "pt/santo-antonio-dos-olivais": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "no alto de Coimbra, acima da cidade velha" },
  "pt/figueira-da-foz": { distrito: "Coimbra", clima: "atlantico-centro", art: "a", agua: "mar", vento: "a nortada",
    enq: "na foz do Mondego, com um dos areais mais largos da costa portuguesa" },

  // ── Distrito de Leiria ───────────────────────────────────────────────────────────────────
  "pt/leiria": { distrito: "Leiria", clima: "atlantico-centro",
    posicao: "dá o nome ao distrito de Leiria",
    enq: "no vale do Lis, entre o pinhal e a serra de Aire" },
  "pt/marinha-grande": { distrito: "Leiria", clima: "atlantico-centro", art: "a",
    enq: "no coração do pinhal de Leiria, a poucos quilómetros da costa" },
  "pt/caldas-da-rainha": { distrito: "Leiria", clima: "atlantico-centro", art: "as",
    enq: "na bacia da lagoa de Óbidos, a meia dúzia de quilómetros do mar" },
  "pt/pombal": { distrito: "Leiria", clima: "atlantico-centro",
    enq: "na bacia do Arunca, entre o pinhal e a serra" },
  "pt/peniche": { distrito: "Leiria", clima: "atlantico-centro", agua: "mar", vento: "a nortada",
    enq: "na península que avança para o Atlântico em frente às Berlengas" },

  // ── Distrito de Santarém ─────────────────────────────────────────────────────────────────
  "pt/santarem": { distrito: "Santarém", clima: "mediterranico-interior",
    posicao: "dá o nome ao distrito de Santarém",
    enq: "no alto da escarpa que domina a lezíria do Tejo" },
  "pt/tomar": { distrito: "Santarém", clima: "mediterranico-interior",
    enq: "no vale do Nabão, ao pé da mata dos Sete Montes" },
  "pt/entroncamento": { distrito: "Santarém", clima: "mediterranico-interior", art: "o",
    enq: "na planície onde se cruzam as linhas do Norte e da Beira Baixa" },
  "pt/abrantes": { distrito: "Santarém", clima: "mediterranico-interior",
    enq: "no cabeço que domina o Tejo à entrada do Alentejo" },

  // ── Distrito de Castelo Branco ───────────────────────────────────────────────────────────
  "pt/castelo-branco": { distrito: "Castelo Branco", clima: "mediterranico-interior",
    posicao: "dá o nome ao distrito de Castelo Branco",
    enq: "na charneca entre a Gardunha e o Tejo" },
  "pt/covilha": { distrito: "Castelo Branco", clima: "montanha", art: "a",
    enq: "na encosta da Serra da Estrela, a setecentos metros de altitude" },

  // ── Distrito da Guarda ───────────────────────────────────────────────────────────────────
  "pt/guarda": { distrito: "Guarda", clima: "montanha", art: "a",
    posicao: "dá o nome ao distrito da Guarda",
    enq: "no ponto mais alto a que uma cidade portuguesa chega" },
  "pt/sequeira": { distrito: "Guarda", clima: "montanha",
    enq: "no planalto a poente da Guarda, acima do vale do Mondego" },

  // ── Distrito de Viseu ────────────────────────────────────────────────────────────────────
  "pt/viseu": { distrito: "Viseu", clima: "mediterranico-interior",
    posicao: "dá o nome ao distrito de Viseu",
    enq: "no planalto beirão, entre o Dão e a serra do Caramulo" },

  // ── Distrito de Vila Real ────────────────────────────────────────────────────────────────
  "pt/vila-real": { distrito: "Vila Real", clima: "transmontano",
    posicao: "dá o nome ao distrito de Vila Real",
    enq: "no alto do Corgo, entre o Marão e o Alvão" },
  "pt/chaves": { distrito: "Vila Real", clima: "transmontano",
    enq: "no vale do Tâmega, a um passo da fronteira" },

  // ── Distrito de Bragança ─────────────────────────────────────────────────────────────────
  "pt/braganca": { distrito: "Bragança", clima: "transmontano",
    posicao: "dá o nome ao distrito de Bragança",
    enq: "no planalto nordestino, sob a serra de Nogueira" },

  // ── Distrito de Portalegre ───────────────────────────────────────────────────────────────
  "pt/portalegre": { distrito: "Portalegre", clima: "mediterranico-interior",
    posicao: "dá o nome ao distrito de Portalegre",
    enq: "na vertente sul da serra de São Mamede" },

  // ── Distrito de Évora ────────────────────────────────────────────────────────────────────
  "pt/evora": { distrito: "Évora", clima: "mediterranico-interior", vento: "a suão",
    posicao: "dá o nome ao distrito de Évora",
    enq: "num cabeço que se levanta acima da planície alentejana" },

  // ── Distrito de Beja ─────────────────────────────────────────────────────────────────────
  "pt/beja": { distrito: "Beja", clima: "mediterranico-interior", vento: "a suão",
    posicao: "dá o nome ao distrito de Beja",
    enq: "no alto da planície do Baixo Alentejo" },

  // ── Distrito de Faro ─────────────────────────────────────────────────────────────────────
  "pt/faro": { distrito: "Faro", clima: "algarvio", agua: "ria", vento: "o levante",
    posicao: "dá o nome ao distrito de Faro",
    enq: "na margem da ria Formosa, de frente para as ilhas-barreira" },
  "pt/olhao": { distrito: "Faro", clima: "algarvio", agua: "ria", vento: "o levante",
    enq: "na ria Formosa, à volta da maior frota de pesca do Algarve" },
  "pt/portimao": { distrito: "Faro", clima: "algarvio", agua: "mar",
    enq: "na foz do Arade, a poente da baía de Lagos" },
  "pt/lagos": { distrito: "Faro", clima: "algarvio", agua: "mar",
    enq: "na baía abrigada entre a Ponta da Piedade e Alvor" },
  "pt/quarteira": { distrito: "Faro", clima: "algarvio", agua: "mar", vento: "o levante",
    enq: "na faixa de areia entre Vilamoura e Vale do Lobo" },
  "pt/albufeira": { distrito: "Faro", clima: "algarvio", agua: "mar",
    enq: "nas arribas douradas do Algarve central" },
  "pt/tavira": { distrito: "Faro", clima: "algarvio", agua: "ria", vento: "o levante",
    enq: "nas duas margens do Gilão, à entrada da ria Formosa" },
  "pt/loule": { distrito: "Faro", clima: "algarvio",
    enq: "no sopé da serra do Caldeirão, a dez quilómetros do mar" },

  // ── Região Autónoma da Madeira ───────────────────────────────────────────────────────────
  "pt/funchal": { distrito: "Madeira", clima: "insular-madeira", art: "o", agua: "mar",
    posicao: "é a capital da Madeira",
    enq: "no anfiteatro que sobe do mar até aos mil metros" },
  "pt/camara-de-lobos": { distrito: "Madeira", clima: "insular-madeira", agua: "mar",
    enq: "numa enseada de pescadores a poente do Funchal" },
  "pt/canico": { distrito: "Madeira", clima: "insular-madeira", art: "o", agua: "mar",
    enq: "na vertente sul da ilha, a nascente do Funchal" },
  "pt/santo-antonio": { distrito: "Madeira", clima: "insular-madeira",
    enq: "no alto do vale de São João, acima do Funchal" },
  "pt/sao-martinho": { distrito: "Madeira", clima: "insular-madeira", agua: "mar",
    enq: "na encosta a poente do Funchal, sobre a praia Formosa" },

  // ── Região Autónoma dos Açores ───────────────────────────────────────────────────────────
  "pt/ponta-delgada": { distrito: "Açores", clima: "insular-acores", agua: "mar",
    posicao: "é a maior cidade dos Açores",
    enq: "na costa sul de São Miguel, ao abrigo da caldeira das Sete Cidades" },

  // ── SEGUNDA LEVA (06.10.2026): o resto do que o armazém de lugares realmente serve ──────
  //
  // A primeira leva cobriu as 111 localidades que a sitemap lista. Esta cobre as restantes da
  // lista de lugares do repositório acima dos treze mil habitantes — na sua maioria freguesias
  // e subúrbios de Lisboa e do Porto, que têm página própria e, por terem distrito, clima e
  // vento IGUAIS aos do vizinho, dependem inteiramente do seu enquadramento para não dizerem
  // todas a mesma coisa.
  //
  // Ficam de fora, e com nome: `vilar`, `custoias`, `laranjeiro`, `areosa`, `azevedo` e
  // `pedroso`. Ou o nome serve dois sítios diferentes do país, ou as coordenadas do armazém
  // apontam para outro distrito que não o da localidade com esse nome — Pedroso é uma
  // freguesia de Gaia e está registado a 41,41 N / 8,75 W, que é a costa de Vila do Conde.
  // Mesma regra de monsanto e porto-de-mós: antes nenhum parágrafo do que um parágrafo falso.

  // ── Distrito de Lisboa — a cidade e a primeira coroa ────────────────────────────────────
  "pt/areeiro": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "no centro-norte de Lisboa, à volta da praça com o mesmo nome" },
  "pt/alcantara": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no fundo do vale que desce da Estrela para a doca" },
  "pt/belem": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na frente ribeirinha ocidental, onde o Tejo se abre para a barra" },
  "pt/ajuda": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no alto da encosta que domina Belém" },
  "pt/graca": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "numa das colinas altas do Lisboa antigo, acima de Alfama" },
  "pt/campolide": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na cabeceira do vale de Alcântara, debaixo do aqueduto" },
  "pt/campo-grande": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "o",
    enq: "no eixo norte de Lisboa, entre Alvalade e o Lumiar" },
  "pt/carnide": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no extremo noroeste de Lisboa, à beira da segunda circular" },

  // ── Distrito de Lisboa — a Linha e o concelho de Oeiras ─────────────────────────────────
  "pt/linda-a-velha": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na encosta de Oeiras que desce para o vale do Jamor" },
  "pt/alges": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na foz do Jamor, onde Lisboa passa a Oeiras" },
  "pt/carcavelos": { distrito: "Lisboa", clima: "mediterranico-litoral", agua: "mar", vento: "a nortada",
    enq: "a meio da Linha, sobre um dos areais mais largos da costa do Estoril" },
  "pt/parede": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a", agua: "mar",
    enq: "entre Carcavelos e Cascais, sobre as piscinas naturais abertas na rocha" },
  "pt/porto-salvo": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no planalto do parque de ciência, acima do vale do Jamor" },

  // ── Distrito de Lisboa — Sintra, Amadora e Odivelas ─────────────────────────────────────
  "pt/belas": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no sopé nordeste da serra de Sintra, à cabeceira do Jamor" },
  "pt/ramada": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no planalto de Odivelas, a norte da Pontinha" },
  "pt/povoa-de-santo-adriao": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "entre Odivelas e a encosta que cai para o vale de Loures" },
  "pt/alfragide": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no planalto que liga a Amadora a Oeiras" },
  "pt/buraca": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "na encosta da Amadora que desce para Benfica" },
  "pt/falagueira": { distrito: "Lisboa", clima: "mediterranico-litoral", art: "a",
    enq: "no centro da Amadora, junto à Venda Nova" },

  // ── Distrito de Lisboa — o arco norte do estuário ───────────────────────────────────────
  "pt/camarate": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na planície logo a norte do aeroporto" },
  "pt/sacavem": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na foz do Trancão, onde o estuário do Tejo se alarga" },
  "pt/sao-joao-da-talha": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na margem norte do Tejo, a jusante de Sacavém" },
  "pt/santa-iria-da-azoia": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na encosta que desce de Loures para a margem do Tejo" },
  "pt/vialonga": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "no vale interior que sobe de Vila Franca para Loures" },
  "pt/vila-franca-de-xira": { distrito: "Lisboa", clima: "mediterranico-litoral",
    enq: "na cabeceira da lezíria, onde o Tejo deixa de ser estuário" },
  "pt/azambuja": { distrito: "Lisboa", clima: "mediterranico-interior",
    enq: "no limite norte da lezíria, já com a planície ribatejana à volta" },
  "pt/cadaval": { distrito: "Lisboa", clima: "atlantico-centro", art: "o",
    enq: "no vale entre a serra de Montejunto e a bacia do Oeste" },

  // ── Distrito de Setúbal ─────────────────────────────────────────────────────────────────
  "pt/caparica": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a",
    enq: "no alto da arriba fóssil, acima do areal da Costa" },
  "pt/costa-da-caparica": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a", agua: "mar", vento: "a nortada",
    enq: "no areal contínuo que corre da Trafaria à Fonte da Telha" },
  "pt/piedade": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a",
    enq: "na encosta de Almada virada ao Tejo e a Lisboa" },
  "pt/moita": { distrito: "Setúbal", clima: "mediterranico-litoral", art: "a",
    enq: "no braço sul do Mar da Palha, em frente à lezíria" },
  "pt/palmela": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "no esporão da Arrábida que domina a planície do Sado" },
  "pt/azeitao": { distrito: "Setúbal", clima: "mediterranico-litoral",
    enq: "no vale abrigado entre a Arrábida e a serra de São Luís" },

  // ── Distrito do Porto — o arco norte e nascente ─────────────────────────────────────────
  "pt/bougado": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto da Trofa, acima do vale do Ave" },
  "pt/trofa": { distrito: "Porto", clima: "atlantico-norte", art: "a",
    enq: "na margem sul do Ave, no limite norte do distrito" },
  "pt/santo-tirso": { distrito: "Porto", clima: "atlantico-norte",
    enq: "na margem do Ave, entre a serra da Agrela e o rio" },
  "pt/paredes": { distrito: "Porto", clima: "atlantico-norte",
    enq: "nos montes do vale do Sousa, a nascente de Gondomar" },
  "pt/alfena": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto de Valongo, encostado ao concelho da Maia" },
  "pt/sao-pedro-da-cova": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no vale mineiro que sobe a sul de Gondomar" },
  "pt/baguim-do-monte": { distrito: "Porto", clima: "atlantico-norte", art: "o",
    enq: "no alto que separa Rio Tinto da bacia do Sousa" },
  "pt/valbom": { distrito: "Porto", clima: "atlantico-norte",
    enq: "na margem direita do Douro, defronte das encostas de Gaia" },
  "pt/baiao": { distrito: "Porto", clima: "atlantico-norte",
    enq: "nas encostas do Marão que descem para o Douro" },

  // ── Distrito do Porto — Matosinhos, Maia e Gaia ─────────────────────────────────────────
  "pt/leca-da-palmeira": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "a norte da foz do Leça, defronte do porto de Leixões" },
  "pt/leca-do-bailio": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no vale alto do Leça, entre a Maia e Matosinhos" },
  "pt/vermoim": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto central da Maia, junto ao eixo para o aeroporto" },
  "pt/sao-tiago-de-custoias": { distrito: "Porto", clima: "atlantico-norte",
    enq: "entre Matosinhos e a Maia, no planalto que o Leça contorna" },
  "pt/contumil": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no corredor ferroviário a nascente do Porto" },
  "pt/vilar-de-andorinho": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto de Gaia, acima da curva do Douro" },
  "pt/vilar-do-paraiso": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no planalto sul de Gaia, entre Mafamude e Valadares" },
  "pt/canelas": { distrito: "Porto", clima: "atlantico-norte",
    enq: "no interior sul de Gaia, a um par de quilómetros da praia" },
  "pt/arcozelo": { distrito: "Porto", clima: "atlantico-norte", agua: "mar", vento: "a nortada",
    enq: "entre Valadares e o areal de Miramar" },

  // ── Distrito de Braga ───────────────────────────────────────────────────────────────────
  "pt/fafe": { distrito: "Braga", clima: "atlantico-norte",
    enq: "nos montes a nascente de Guimarães, à entrada da Cabreira" },
  "pt/cabeceiras-de-basto": { distrito: "Braga", clima: "atlantico-norte",
    enq: "no alto Tâmega, debaixo da serra da Cabreira" },

  // ── Distrito de Viana do Castelo ────────────────────────────────────────────────────────
  "pt/moncao": { distrito: "Viana do Castelo", clima: "atlantico-norte",
    enq: "na margem do Minho, de frente para a Galiza" },
  "pt/valenza": { distrito: "Viana do Castelo", clima: "atlantico-norte",
    enq: "na curva fortificada do Minho, em frente a Tui" },

  // ── Distrito de Aveiro ──────────────────────────────────────────────────────────────────
  "pt/ilhavo": { distrito: "Aveiro", clima: "atlantico-centro", agua: "ria",
    enq: "no braço sul da ria, a meio caminho entre Aveiro e a barra" },
  "pt/gafanha": { distrito: "Aveiro", clima: "atlantico-centro", art: "a", agua: "mar", vento: "a nortada",
    enq: "no cordão de areia que separa a ria do mar da Barra" },
  "pt/feira": { distrito: "Aveiro", clima: "atlantico-norte", art: "a",
    enq: "no vale do Uíma, à volta do castelo de Santa Maria" },
  "pt/arouca": { distrito: "Aveiro", clima: "atlantico-norte",
    enq: "no vale do Arda, ao pé da serra da Freita" },

  // ── Distrito de Coimbra ─────────────────────────────────────────────────────────────────
  "pt/sao-martinho-do-bispo": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "no Baixo Mondego, na margem esquerda a poente de Coimbra" },
  "pt/ribeira-de-frades": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "na várzea do Mondego, a jusante da cidade" },
  "pt/sao-paulo-de-frades": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "no planalto que fecha Coimbra a norte" },
  "pt/eiras": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "no vale que sobe de Coimbra para a saída da Figueira" },
  "pt/condeixa-a-nova": { distrito: "Coimbra", clima: "atlantico-centro",
    enq: "no sopé do planalto calcário, ao lado das ruínas de Conímbriga" },

  // ── Distrito de Santarém e de Leiria ────────────────────────────────────────────────────
  "pt/torres-novas": { distrito: "Santarém", clima: "mediterranico-interior",
    enq: "na bacia do Almonda, encostada à serra de Aire" },
  "pt/samora-correia": { distrito: "Santarém", clima: "mediterranico-interior",
    enq: "na lezíria da margem esquerda do Tejo, em pleno campo aberto" },
  "pt/alcobaca": { distrito: "Leiria", clima: "atlantico-centro",
    enq: "no vale onde se juntam o Alcoa e o Baça" },

  // ── Distrito de Faro ────────────────────────────────────────────────────────────────────
  "pt/quelfes": { distrito: "Faro", clima: "algarvio", vento: "o levante",
    enq: "no interior do concelho de Olhão, a um passo da ria Formosa" },
};

/** Chaves que o armazém de lugares escreve de outra maneira, apontadas à linha verdadeira.
 *
 *  Não é uma comodidade: `Bomfim` é a grafia antiga da freguesia do Porto e o armazém serve
 *  AS DUAS, com a mesma posição e o mesmo tempo. Dar-lhes duas linhas obrigaria a inventar
 *  dois enquadramentos diferentes para o mesmo sítio — que é exactamente a falsidade contra
 *  a qual a regra do enquadramento único foi escrita. */
export const PT_ALIAS: Readonly<Record<string, string>> = {
  "pt/bomfim": "pt/bonfim",
  // O armazém escreve a Costa da Caparica das duas maneiras, e são o mesmo areal.
  "pt/costa-de-caparica": "pt/costa-da-caparica",
};

/** O nome de cada tipo de clima, pronto a entrar atrás de «um» ou de «o». */
export const CLIMA_NOME: Readonly<Record<Clima, string>> = {
  "atlantico-norte": "clima temperado de verão suave, o Csb da classificação de Köppen",
  "transmontano": "clima temperado de feição continental, de verões quentes e invernos rigorosos",
  "montanha": "clima de montanha, o mais frio e o mais chuvoso do país",
  "atlantico-centro": "clima temperado de litoral, a meio caminho entre o Csb do noroeste e o Csa do sul",
  "mediterranico-litoral": "clima mediterrânico de verão quente, o Csa de Köppen temperado pelo oceano",
  "mediterranico-interior": "clima mediterrânico de feição continental, o Csa levado ao extremo pela distância ao mar",
  "algarvio": "clima mediterrânico abrigado pelas serras, o mais ameno do continente",
  "insular-acores": "clima oceânico sem estação seca, de amplitudes térmicas pequenas",
  "insular-madeira": "clima subtropical de montanha atlântica, com uma vertente húmida e outra ao abrigo",
};

/** O que esse clima FAZ ao tempo que faz — a oração que explica o nome.
 *
 *  REGRA DE SINTAXE, e não de estilo: estas orações entram sempre atrás de «onde», de «em
 *  que» ou de «que», nunca soltas. O português europeu põe o pronome átono DEPOIS do verbo
 *  numa oração principal («concentra-se») e ANTES dele numa subordinada («onde se
 *  concentra»); uma oração escrita para um sítio e colada no outro sai errada. Prendê-la à
 *  subordinada em todos os gabaritos resolve os dois casos de uma vez, e o guarda exige-o. */
export const CLIMA_MECANICA: Readonly<Record<Clima, string>> = {
  "atlantico-norte": "o Atlântico corta os extremos nos dois sentidos e a chuva do ano cabe quase toda no semestre de outubro a março",
  "transmontano": "o mar fica longe demais para moderar o que quer que seja e a diferença entre a madrugada e a tarde está entre as maiores do continente",
  "montanha": "cada cem metros de altitude valem mais do que uma semana de calendário e cai neve onde o litoral apenas tem chuva",
  "atlantico-centro": "a brisa do mar entra quase todas as tardes de verão e corta o pico de calor que o interior tem à mesma hora",
  "mediterranico-litoral": "o verão fica seco meses a fio e o calor depende menos do sol do que da direção de onde sopra o vento",
  "mediterranico-interior": "a distância ao mar deixa o termómetro solto nos dois sentidos, com tardes acima dos quarenta graus e geada no inverno",
  "algarvio": "a serra do Caldeirão e a de Monchique travam o ar frio do norte e deixam o inverno mais ameno do que em qualquer outro ponto do continente",
  "insular-acores": "não há estação seca nenhuma e o tempo muda em horas, porque as depressões do Atlântico Norte passam mesmo por cima",
  "insular-madeira": "a vertente norte recebe a nuvem e a chuva enquanto a sul fica ao abrigo, e a cota decide mais do que o mês do calendário",
};

/** A segunda oração para o mesmo clima. Duas e não uma, pela razão medida do lado francês: o
 *  mesmo lugar aparece em dezanove vistas, e com uma só oração um leitor que passe do radar
 *  para os pólenes relê a mesma frase de cento e cinquenta caracteres. A alternância pende da
 *  ORDEM DA VISTA e não de um resumo — com resumo, continuavam a sair quatro iguais em cada
 *  cinco. */
export const CLIMA_MECANICA_2: Readonly<Record<Clima, string>> = {
  "atlantico-norte": "as frentes atlânticas chegam em série de novembro a fevereiro e o verão fica preso entre a nortada da tarde e a neblina da manhã",
  "transmontano": "o inverno traz geada e nevoeiro de vale enquanto o verão passa semanas inteiras acima dos trinta e cinco graus",
  "montanha": "o relevo obriga o ar húmido do Atlântico a subir, e o que sobe arrefece e acaba em chuva ou em nevoeiro durante metade do ano",
  "atlantico-centro": "o inverno é chuvoso sem ser frio e o verão é seco sem ser tórrido, porque o oceano nunca está a mais de meia dúzia de quilómetros",
  "mediterranico-litoral": "a chuva do ano inteiro cabe no semestre frio e uma só depressão atlântica traz num par de dias o que seria um mês",
  "mediterranico-interior": "o verão é longo, seco e sem brisa, e a diferença entre o nascer do sol e as quatro da tarde chega aos vinte graus",
  "algarvio": "o sol de inverno é o mais fiável do país e o calor do verão depende de o vento vir do mar ou da planície alentejana",
  "insular-acores": "o oceano mantém o termómetro entre limites estreitos o ano inteiro e cobra essa estabilidade em humidade, nuvem e chuviscos",
  "insular-madeira": "o mar à volta nunca arrefece o suficiente para um inverno a sério e a montanha ao centro cria dois climas na mesma ilha",
};

export interface PtCidadeRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Um homónimo tapado dentro do mesmo país não pode herdar a ficha do lugar principal —
   *  mesma regra de city-desc-overrides, e pela mesma razão: há Santo António na Madeira e em
   *  Lisboa, Lagoa nos Açores e no Algarve, e todos partilham o slug. */
  shadowed?: boolean;
}

/** As chaves por que um lugar pode ser procurado — o slug que o chamador traz e, em segundo,
 *  o slug do nome. Reimplementado aqui em vez de importado de city-desc-overrides, porque
 *  esse módulo arrasta 22 MB de retratos atrás de si e nada disso é preciso para ler uma
 *  chave. */
function ptKeys(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`pt/${slug.toLowerCase()}`);
  const bySlugify = `pt/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** A ficha portuguesa de um lugar, ou undefined. Só responde por Portugal: o guarda da LÍNGUA
 *  está no chamador, porque só ele sabe em que língua a página se desenha. */
export function ptCidadeFactos(place: PtCidadeRef): PtCidadeFactos | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !PT_CC.has(cc.toUpperCase())) return undefined;
  for (const key of ptKeys(place.name, place.slug)) {
    const row = PT_CIDADES[PT_ALIAS[key] ?? key];
    if (row) return row;
  }
  return undefined;
}

/** Verdadeiro quando esta página deve ler a camada portuguesa: a língua É o português E o
 *  lugar está em Portugal. As duas condições, nunca só uma — é isto que mantém a campanha
 *  dentro dos limites que lhe foram dados.
 *
 *  O caso perigoso não é o francês nem o alemão: é o BRASIL, Angola, Moçambique, Cabo Verde,
 *  Timor e a Guiné. Mesma língua, nomes de cidade repetidos dos dois lados do Atlântico
 *  (Lagoa, Santo António, São Martinho, Olinda, Braga, Guarda), e um distrito português dito
 *  sobre uma cidade brasileira seria uma afirmação falsa, não um desajeito de estilo. O
 *  guarda prova os casos NEGATIVOS, não os positivos. */
export function ehPaginaPtPt(lang: string, countryCode?: string): boolean {
  return lang === "pt" && !!countryCode && PT_CC.has(countryCode.toUpperCase());
}

// ── «NO DISTRITO DO PORTO», NUNCA «NO DISTRITO DE PORTO» ───────────────────────────────────
//
// O nome de um distrito português pode levar artigo, e a preposição contrai-se com ele. A
// escrita não o diz — Porto e Faro, Guarda e Beja são iguais a olho e diferentes na frase. São
// vinte linhas ao todo, dezoito distritos e duas regiões autónomas, por isso estão aqui uma a
// uma em vez de adivinhadas.
//
// Uma linha em falta não inventa nada: distritoEm() devolve undefined e os gabaritos que dela
// precisavam saem do sorteio. A regra corrige, não adivinha.
const DISTRITO_EM: Readonly<Record<string, string>> = {
  "Aveiro": "no distrito de Aveiro",
  "Beja": "no distrito de Beja",
  "Braga": "no distrito de Braga",
  "Bragança": "no distrito de Bragança",
  "Castelo Branco": "no distrito de Castelo Branco",
  "Coimbra": "no distrito de Coimbra",
  "Évora": "no distrito de Évora",
  "Faro": "no distrito de Faro",
  "Guarda": "no distrito da Guarda",
  "Leiria": "no distrito de Leiria",
  "Lisboa": "no distrito de Lisboa",
  "Portalegre": "no distrito de Portalegre",
  "Porto": "no distrito do Porto",
  "Santarém": "no distrito de Santarém",
  "Setúbal": "no distrito de Setúbal",
  "Viana do Castelo": "no distrito de Viana do Castelo",
  "Vila Real": "no distrito de Vila Real",
  "Viseu": "no distrito de Viseu",
  // As ilhas não têm distrito desde 1976, e escrever-lhes um seria um erro de facto.
  "Madeira": "na Madeira",
  "Açores": "nos Açores",
};

/** «no distrito do Porto», «na Madeira» — com a preposição já lá dentro. */
export function distritoEm(distrito: string): string | undefined {
  return DISTRITO_EM[distrito];
}

const DISTRITO_DE: Readonly<Record<string, string>> = {
  "Aveiro": "do distrito de Aveiro",
  "Beja": "do distrito de Beja",
  "Braga": "do distrito de Braga",
  "Bragança": "do distrito de Bragança",
  "Castelo Branco": "do distrito de Castelo Branco",
  "Coimbra": "do distrito de Coimbra",
  "Évora": "do distrito de Évora",
  "Faro": "do distrito de Faro",
  "Guarda": "do distrito da Guarda",
  "Leiria": "do distrito de Leiria",
  "Lisboa": "do distrito de Lisboa",
  "Portalegre": "do distrito de Portalegre",
  "Porto": "do distrito do Porto",
  "Santarém": "do distrito de Santarém",
  "Setúbal": "do distrito de Setúbal",
  "Viana do Castelo": "do distrito de Viana do Castelo",
  "Vila Real": "do distrito de Vila Real",
  "Viseu": "do distrito de Viseu",
  "Madeira": "da Madeira",
  "Açores": "dos Açores",
};

/** «do distrito do Porto», «dos Açores» — com a preposição já lá dentro. */
export function distritoDe(distrito: string): string | undefined {
  return DISTRITO_DE[distrito];
}

/** Para o guarda: os nomes de distrito que as duas tabelas conhecem. */
export const DISTRITO_CHAVES: readonly string[] = Object.keys(DISTRITO_EM);

// ── «TEMPO EM PORTO» É A FRASE QUE DENUNCIA UMA TRADUÇÃO ───────────────────────────────────
//
// O nome de uma localidade portuguesa pode levar artigo, e a preposição contrai-se com ele:
// em Lisboa mas NO Porto, em Faro mas NA Guarda, em Sintra mas NOS Olivais. A grafia não
// decide nada, por isso o artigo é um campo da ficha e não uma dedução.
//
// É o mesmo problema de `dans le Rhône` do lado francês, com uma diferença: aqui aparece no
// nome que o leitor procurou, e não num nome de região que ele mal lê. Um sítio que escreve
// «Tempo em Porto» diz a um leitor português, à primeira linha, que o texto foi traduzido.
const PREP: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  em: { o: "no", a: "na", os: "nos", as: "nas" },
  de: { o: "do", a: "da", os: "dos", as: "das" },
  a:  { o: "ao", a: "à",  os: "aos", as: "às" },
};

/** «em» + «Porto» = «no Porto»; «em» + «Lisboa» = «em Lisboa». A preposição vem crua, o
 *  artigo vem da ficha, e a contracção sai feita. */
export function comPrep(prep: "em" | "de" | "a", nome: string, art?: PtCidadeFactos["art"]): string {
  if (!art) return `${prep} ${nome}`;
  return `${PREP[prep][art]} ${nome}`;
}

/** O nome como SUJEITO, com o seu artigo: «O Porto», «A Guarda», «Os Olivais», «As Caldas da
 *  Rainha» — e «Lisboa» sem nada, porque não leva artigo.
 *
 *  Um nome nu à cabeça da frase é a mesma falha de «Tempo em Porto», um degrau mais abaixo:
 *  «Guarda dá o nome ao distrito da Guarda» não é português. `inicial` decide se o artigo
 *  sai com maiúscula, porque a mesma forma serve à cabeça da frase e no meio dela. */
export function comArtigo(nome: string, art: PtCidadeFactos["art"], inicial: boolean): string {
  if (!art) return nome;
  return `${inicial ? art[0].toUpperCase() + art.slice(1) : art} ${nome}`;
}

/** O nome é um PLURAL — «os Olivais», «as Caldas da Rainha». Decide a concordância de todo o
 *  verbo que o tome por sujeito: «ficam», e não «fica». São poucos nomes, mas um verbo no
 *  singular atrás deles é um erro que nenhum português deixa passar. */
export function ehPlural(art: PtCidadeFactos["art"]): boolean {
  return art === "os" || art === "as";
}
