// PARÁGRAFO PORTUGUÊS PARA AS LOCALIDADES PORTUGUESAS — em cada vista, numa só língua.
//
// Gémeo de de-city-copy.ts, fr-city-copy.ts e us-city-copy.ts, mesma porta e mesmo contrato: o
// parágrafo só aparece se a língua da página for o português E o lugar ficar em Portugal.
// Nenhum outro mercado, nenhuma outra língua. Não é uma precaução — é a encomenda de
// 06.10.2026: melhorar as páginas portuguesas das cidades portuguesas sem tocar nas outras
// trinta e três línguas nem nas páginas portuguesas de cidades estrangeiras. Mexer nas cadeias
// comuns (i18n-seo, city-vertical-context) teria feito exactamente isso.
//
// `ptCityCopy` é por isso a única porta, e verifica quatro coisas por esta ordem: língua, país,
// homónimo tapado, ficha. Faltando uma, devolve `undefined` e o chamador desenha como dantes. O
// risco deste ficheiro fica assim limitado por cima: no pior caso falta um parágrafo, nunca
// aparece um parágrafo falso.
//
// ── O QUE A PESQUISA PORTUGUESA PEDE, MEDIDO A 06.10.2026 ─────────────────────────────────
//
// Google Trends Portugal (média de doze meses) e as SERP de google.pt, hl=pt-PT, gl=PT. Os
// números estão em pt-city-facts; o que deles decorre está aqui.
//
//   O DISTRITO      tempo.pt leva «Distrito de Lisboa» no fio de Ariadne, otempo.pt titula «O
//                   Tempo em Lisboa, Distrito de Lisboa - 14 dias». É a entidade por que o
//                   mercado português arruma os lugares, e não constava do texto de nenhuma
//                   vista deste sítio.
//   AMANHÃ          «tempo amanhã» 77,2 contra 1,4 de «tempo 14 dias» e 0 de «tempo hora a
//                   hora». Uma palavra pesa mais do que todas as fórmulas de horizonte juntas.
//   CATORZE DIAS    O horizonte longo que o mercado escreve é 14 (tempo.pt, otempo.pt,
//                   Ventusky) ou 10 (IPMA). «16 dias» não aparece em nenhuma SERP portuguesa.
//   O IPMA          «ipma» 40,6 de média anual. É por aí que passa o vocabulário do risco em
//                   Portugal: aviso amarelo, aviso laranja, aviso vermelho.
//   A ÁGUA DO MAR   A SERP de «temperatura da água do mar cascais» é inteira de sítios
//                   dedicados ao assunto — e a resposta portuguesa tem um mecanismo que mais
//                   nenhum país tem assim: o afloramento costeiro, que a nortada provoca.
//
// Daqui NÃO decorre que se devam amontoar estas palavras — deixou de ser um factor de
// classificação há vinte anos e lê-se como uma máquina. Decorrem duas coisas, e ambas estão
// nos gabaritos em baixo:
//
//   1. CADA VISTA FALA A SUA PALAVRA PORTUGUESA. O radar diz «radar de chuva» e «aguaceiros»,
//      a página do pólen nomeia as gramíneas e a oliveira, a do clima diz «normais
//      climatológicas», a do calor diz «onda de calor» e «noite tropical», a do fogo diz
//      «risco de incêndio rural». Até aqui todas levavam o mesmo parágrafo de geometria solar,
//      que não continha nenhuma destas palavras.
//   2. O PARÁGRAFO NOMEIA O DISTRITO E O ENQUADRAMENTO PRÓPRIO DA LOCALIDADE.
//
// ── TRÊS ARMADILHAS DE LÍNGUA, TODAS PRÓPRIAS DO PORTUGUÊS ────────────────────────────────
//
//   «Tempo em Porto»     O nome leva artigo e a preposição contrai-se com ele: no Porto, na
//                        Guarda, nos Olivais, mas em Lisboa e em Faro. Nenhum gabarito põe uma
//                        preposição à frente do nome: ou usa {emCity} / {deCity} / {aCity},
//                        que já a trazem contraída, ou {oCity}, que é o nome como sujeito e
//                        traz o artigo — «O Porto dá o nome…», não «Porto dá o nome…». E os
//                        dois nomes plurais da tabela, os Olivais e as Caldas da Rainha,
//                        levam o verbo no plural atrás de si. É a primeira coisa por que um
//                        leitor português vê que o texto foi traduzido.
//   «concentra-se»       O português europeu põe o pronome átono DEPOIS do verbo na oração
//                        principal e ANTES dele na subordinada. Uma oração escrita para um
//                        sítio e colada no outro sai errada, e {mecanica} entra em dezanove
//                        vistas. Por isso {mecanica} vem SEMPRE atrás de «onde», «em que» ou
//                        «que» — a subordinada resolve os dois casos de uma vez.
//   «falar de a nortada» {vento} traz o seu artigo, portanto nenhuma preposição pode ficar à
//                        frente dele, e nunca lhe segue um verbo: a nortada é singular, os
//                        ventos de leste são plurais, e um gabarito não concorda com os dois.
//                        A aposição entre travessões resolve ambos — « — {vento} — ».
//
// E uma quarta, que não é de língua mas de factos: o distrito, o clima e o vento são IGUAIS
// para as dezoito freguesias do Porto que esta tabela serve. Só o enquadramento as distingue.
// Por isso {enq} é obrigatório em TODOS os gabaritos e o guarda exige-o — torna a ausência de
// repetições uma propriedade estrutural e não uma estatística que um dia deixa de valer.
import { stableHash } from "./stable-hash";
import { TITLE_BODY_BUDGET, clampTitle } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMA_MECANICA,
  CLIMA_MECANICA_2,
  CLIMA_NOME,
  comArtigo,
  comPrep,
  ehPlural,
  distritoDe,
  distritoEm,
  ehPaginaPtPt,
  ptCidadeFactos,
  type PtCidadeFactos,
  type PtCidadeRef,
} from "./pt-city-facts";

/** As vistas para as quais há parágrafo português. Os nomes seguem EXACTAMENTE os de
 *  DeCityView (de-city-copy) e FrCityView: os mesmos dezanove pontos de engate, portanto nada
 *  a traduzir no sítio de chamada e um só lugar a reler quando se acrescenta uma vista. */
export type PtCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "outdoor"
  | "surf"
  /** `/weather/<lugar>/tomorrow` e `/weather/<lugar>/weekend`, as duas janelas da pagina
   *  principal. Acrescentadas a 09.10.2026.
   *
   *  «amanha» sai como continuacao nua de «<cidade> tempo » em 6 cidades de 6 (Lisboa, Porto,
   *  Braga, Coimbra, Faro, Aveiro; posicao mediana 2) - a segunda linha que o Google oferece.
   *  No corpus das capitais inglesas a mesma palavra saia em 1 caso de 34, e por isso cada
   *  mercado mede-se sozinho. «fim de semana» nao sai nunca sozinho (0 de 6): a pagina merece
   *  o paragrafo, mas nao e uma alavanca de posicionamento.
   *
   *  O que a sonda diz do CONTEUDO: `hora a hora` e a continuacao de substancia, e aparece
   *  `hoje amanha` - quem pergunta por amanha pergunta ao mesmo tempo por hoje. Tambem `ipma`
   *  e `sapo`, que sao marcas e nao materia de um paragrafo. Ate esta linha as duas paginas
   *  recebiam o paragrafo da latitude de city-vertical-context, que nao nomeia nem amanha nem
   *  o fim de semana e e construido com a SO latitude: duas localidades do mesmo paralelo
   *  recebiam a mesma frase. */
  | "tomorrow"
  | "weekend";

/** Os gabaritos de uma vista. `vento` só serve onde a ficha traz um vento com nome; uma
 *  localidade sem ele nunca vê essas linhas. */
interface Gabaritos {
  base: readonly [string, string, string];
  vento?: readonly string[];
}

/** As aberturas disponíveis em qualquer gabarito:
 *    {oCity}       o nome como SUJEITO, com o seu artigo e com maiúscula: «O Porto»,
 *                  «As Caldas da Rainha», «Lisboa». À cabeça da frase é esta a fuga a usar
 *    {oCityL}      o mesmo com o artigo em minúscula, para dentro da frase
 *    {emCity}      «no Porto», «em Lisboa», «nos Olivais» — preposição já contraída
 *    {deCity}      «do Porto», «de Lisboa», «dos Olivais» — idem
 *    {aCity}       «ao Porto», «a Lisboa», «à Guarda» — idem, para «uma viagem ao Porto»
 *    {posicao}     «fica no distrito de Leiria», «dá o nome ao distrito do Porto» — a oração
 *                  curta que nomeia o distrito sem o repetir às capitais
 *    {distritoDe}  «do distrito do Porto», «dos Açores» — preposição já contraída
 *    {clima}       «clima mediterrânico de verão quente, o Csa de Köppen temperado pelo oceano»
 *    {mecanica}    a oração que diz o que esse clima faz ao tempo — SEMPRE atrás de uma
 *                  subordinada, ver a nota de clítico acima
 *    {enq}         o grupo preposicional que situa a localidade — OBRIGATÓRIO
 *    {vento}       «a nortada», «o levante» — só em APOSIÇÃO entre travessões
 */
const GABARITOS: Record<PtCityView, Gabaritos> = {
  // ── A PÁGINA PRINCIPAL ────────────────────────────────────────────────────────────────────
  // Só aparece onde a localidade não tem retrato escrito à mão (city-desc-overrides): o
  // chamador tenta primeiro o retrato e só desce aqui à falta dele, de maneira que os dois
  // nunca ficam um debaixo do outro a dizer o mesmo.
  weather: {
    base: [
      "{oCity} {posicao}, {enq}, e o tempo que lá faz responde a um {clima}, em que {mecanica}. É esse regime, e não o dia de hoje, que decide para que lado pende a previsão de amanhã e a dos catorze dias seguintes.",
      "O tempo {emCity}, {enq}, segue o clima {distritoDe}, um {clima}, em que {mecanica}. Saber isto vale mais do que um valor isolado para ler tanto a tendência de amanhã como a das duas semanas à frente.",
      "{oCity} {posicao}, {enq}, e o que governa o seu tempo é um {clima}, onde {mecanica}. Uma previsão lê-se melhor contra este pano de fundo do que contra a média do país, que junta o litoral e o interior na mesma conta.",
    ],
    vento: [
      "{oCity} {posicao}, {enq}, e o vento regional tem ali nome próprio — {vento} — que muda um dia mais do que dois graus a mais ou a menos. Por baixo está um {clima}, onde {mecanica}, e é esse regime que a previsão de amanhã e a dos catorze dias seguem.",
    ],
  },

  // ── AS DEZOITO VISTAS SECUNDÁRIAS ────────────────────────────────────────────────────────
  // Cada uma fala a palavra que a pesquisa portuguesa usa para a sua matéria. Até aqui todas
  // levavam o mesmo parágrafo de geometria solar, tirado só da latitude — duas cidades do
  // mesmo paralelo entravam na SERP com a mesma frase a dois números de distância.
  nowcast: {
    base: [
      "O radar de chuva {deCity}, {enq}, serve para a próxima hora e não para o dia inteiro: um aguaceiro de verão nasce e morre em quarenta minutos. {oCity} {posicao}, e o regime por detrás é um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e a diferença entre aguaceiros dispersos e chuva certa vê-se melhor no eco do radar do que na percentagem do dia, sobretudo sob um {clima}, em que {mecanica}.",
      "Ver chover {emCity}, {enq}, é uma coisa e saber se a célula vem para cá é outra, e isso depende da direção em que ela corre. O clima {distritoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "A célula de chuva que passa {emCity}, {enq}, corre com o vento regional — {vento} — e não com o que se sente à superfície. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },
  pollen: {
    base: [
      "O pólen {deCity}, {enq}, segue o calendário das gramíneas e da oliveira, que na Primavera portuguesa dominam o ar muito acima das espécies do norte da Europa. {oCity} {posicao}, e o calendário desloca-se com um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e quem tem rinite nota que o pico não cai no mesmo dia todos os anos: depende da chuva do inverno anterior e de um {clima}, em que {mecanica}.",
      "A concentração de pólen {emCity}, {enq}, sobe com o tempo seco e com vento e cai com a primeira chuva séria. Por baixo está o clima {distritoDe}, um {clima}, em que {mecanica}.",
    ],
  },
  air: {
    base: [
      "A qualidade do ar {emCity}, {enq}, depende tanto do trânsito como do tempo: sem vento e com inversão, as partículas finas ficam presas junto ao chão. {oCity} {posicao}, e a frequência disso depende de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e a poluição que lá se respira muda com a hora e com a estação muito mais do que com o dia da semana, porque vive de um {clima}, onde {mecanica}.",
      "As partículas e o ozono {emCity}, {enq}, não sobem ao mesmo tempo — as partículas no inverno parado, o ozono nas tardes de sol. Entre os dois está o clima {distritoDe}, um {clima}, em que {mecanica}.",
    ],
    vento: [
      "O que limpa o ar {emCity}, {enq}, é o vento regional — {vento} — e é a sua ausência, não a sua presença, que faz os piores dias do ano. {oCity} {posicao}, e o pano de fundo é um {clima}, onde {mecanica}.",
    ],
  },
  uv: {
    base: [
      "O índice ultravioleta {emCity}, {enq}, é mais alto do que a sensação térmica deixa supor, porque a radiação segue a altura do sol e não a temperatura. {oCity} {posicao}, e o número de dias claros vem de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o escaldão apanha-se às horas de meio-dia mesmo com céu encoberto, porque a nuvem fina deixa passar a maior parte do ultravioleta. Conta para isso um {clima}, em que {mecanica}.",
      "A radiação ultravioleta {deCity}, {enq}, é a razão por que o fim da Primavera engana tanta gente. Por baixo está o clima {distritoDe}, um {clima}, onde {mecanica}.",
    ],
  },
  climate: {
    base: [
      "O clima {deCity}, {enq}, é um {clima}, onde {mecanica}. As normais climatológicas aqui em baixo são a referência contra a qual se mede se um mês foi quente ou chuvoso, e {oCityL} {posicao}.",
      "{oCity} {posicao}, {enq}, e o que distingue o seu ano médio não é a temperatura mas o reparto da chuva, próprio de um {clima}, em que {mecanica}.",
      "As médias mensais {deCity}, {enq}, desenham o clima {distritoDe}, um {clima}, aquele em que {mecanica}. É contra esta linha de base que faz sentido ler a precipitação acumulada de um mês ou de um ano.",
    ],
  },
  history: {
    base: [
      "O registo do passado {deCity}, {enq}, serve para pôr o dia de hoje em escala, porque só com dez anos atrás é que se vê se uma tarde foi mesmo excecional. {oCity} {posicao}, e a escala certa é a de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e um ano isolado diz pouco sobre um {clima}, onde {mecanica} — por isso a série inteira vale mais do que o recorde.",
      "Comparar meses antigos {emCity}, {enq}, mostra o que a memória não guarda. A variação de ano para ano é grande no clima {distritoDe}, um {clima}, em que {mecanica}.",
    ],
  },
  longrange: {
    base: [
      "A tendência de longo prazo {deCity}, {enq}, não é uma previsão dia a dia: além dos dez dias, o que resta é o desvio provável em relação à média. {oCity} {posicao}, e essa média é a de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e a janela mensal lê-se como probabilidade e não como calendário, porque nenhum modelo acerta um dia à distância de semanas sob um {clima}, em que {mecanica}.",
      "Olhar para as semanas seguintes {emCity}, {enq}, é olhar para o sinal e não para o detalhe. O clima {distritoDe} é um {clima}, aquele em que {mecanica}.",
    ],
  },
  besttime: {
    base: [
      "A melhor altura para uma viagem {aCity}, {enq}, decide-se mais pela chuva e pelo vento do que pelo termómetro. {oCity} {posicao}, e os dois vêm de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o mês certo depende do que se vai lá fazer, porque o que serve para andar a pé não é o que serve para a praia num {clima}, em que {mecanica}.",
      "Escolher o mês para ir {aCity}, {enq}, é escolher entre meia estação e época alta. A diferença entre as duas está toda no clima {distritoDe}, um {clima}, onde {mecanica}.",
    ],
    vento: [
      "Quem escolhe o mês para ir {aCity}, {enq}, faz bem em contar com o vento regional — {vento} — que decide, mais do que a temperatura, se uma tarde de verão na rua é agradável. {oCity} {posicao}, e por baixo está um {clima}, onde {mecanica}.",
    ],
  },
  heat: {
    base: [
      "O calor {emCity}, {enq}, mede-se pelas noites tanto como pelas tardes: é a noite tropical, acima dos vinte graus, que impede o corpo de recuperar. {oCity} {posicao}, e essas noites vêm de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e uma onda de calor conta-se em dias seguidos e não em picos isolados, por causa de um {clima}, onde {mecanica}.",
      "O stress térmico {deCity}, {enq}, junta temperatura e humidade, e as duas comportam-se de maneira diferente no clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "O que corta o calor {emCity}, {enq}, é o vento regional — {vento} — e uma tarde de verão sem ele é vários graus mais pesada do que o termómetro admite. {oCity} {posicao}, e o fundo da questão é um {clima}, onde {mecanica}.",
    ],
  },
  fire: {
    base: [
      "O risco de incêndio rural {emCity}, {enq}, não vem do calor sozinho, mas de semanas sem chuva, ar abaixo dos trinta por cento de humidade e vento. {oCity} {posicao}, e as três juntam-se num {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o perigo de fogo sobe antes de a temperatura o anunciar, porque o combustível seca ao longo de semanas sob um {clima}, em que {mecanica}.",
      "A perigosidade {deCity}, {enq}, lê-se no estado do mato e não no dia de hoje, e esse estado é obra do clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "O que transforma um fogo pequeno em grande incêndio {emCity}, {enq}, é o vento regional — {vento} — e é por isso que o dia de vento merece mais atenção do que o dia quente. {oCity} {posicao}, e o estado do mato é obra de um {clima}, onde {mecanica}.",
    ],
  },
  mountain: {
    base: [
      "Nas serras à volta {deCity}, {enq}, a cota decide mais do que o mês: cada cem metros valem meio grau e mudam a chuva em neve. {oCity} {posicao}, e a cota trabalha dentro de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o tempo nas alturas próximas não é o da cidade, porque a nuvem fica presa na encosta de um {clima}, onde {mecanica}.",
      "A montanha perto {deCity}, {enq}, tem o seu próprio dia, com mais vento, mais frio e mais nevoeiro do que o resto do clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  solar: {
    base: [
      "A produção fotovoltaica {emCity}, {enq}, segue as horas de sol e o ângulo com que ele chega, e Portugal tem das melhores da Europa. {oCity} {posicao}, e o que se mete pelo meio é a nuvem de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o que separa um bom mês solar de um mau não é a temperatura mas a nebulosidade, própria de um {clima}, em que {mecanica}.",
      "O rendimento de um painel {emCity}, {enq}, cai com o calor extremo tanto quanto com a nuvem, e os dois chegam juntos no clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  wind: {
    base: [
      "O vento {emCity}, {enq}, tem um ciclo diário mais vincado do que a temperatura, fraco de manhã e firme à tarde. {oCity} {posicao}, e esse ciclo é o de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e as rajadas contam mais do que a média, porque é a rajada que derruba um guarda-sol num {clima}, em que {mecanica}.",
      "A direção do vento {emCity}, {enq}, diz mais sobre o dia do que a sua força, porque é ela que traz ar do mar ou do interior. O clima {distritoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "O vento que marca o ano {emCity}, {enq}, tem nome próprio — {vento} — e a hora a que se levanta e a que acalma vale mais do que a média diária de qualquer tabela. {oCity} {posicao}, e o resto do ano segue um {clima}, onde {mecanica}.",
    ],
  },
  farming: {
    base: [
      "A meteorologia agrícola {emCity}, {enq}, joga-se em duas datas que mudam de ano para ano, a última geada da Primavera e a primeira do Outono. {oCity} {posicao}, e as duas datas movem-se com um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e a janela de trabalho no campo depende tanto do enxugo do solo como da chuva do dia, e manda nas duas um {clima}, em que {mecanica}.",
      "Para uma parcela à volta {deCity}, {enq}, é o calendário do clima {distritoDe} que decide, um {clima}, aquele em que {mecanica}.",
    ],
  },
  soaring: {
    base: [
      "O voo a vela à volta {deCity}, {enq}, vive das térmicas, e as térmicas vivem do contraste entre um solo que aquece e ar fresco por cima. {oCity} {posicao}, e os meses bons são os de um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o tecto do dia adivinha-se de manhã, pela rapidez com que a inversão da noite se desfaz sob um {clima}, em que {mecanica}.",
      "As condições de voo à volta {deCity}, {enq}, seguem o clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  confidence: {
    base: [
      "A fiabilidade de uma previsão {emCity}, {enq}, depende da situação tanto como do prazo: há dias em que os modelos concordam e dias em que se separam logo ao segundo. {oCity} {posicao}, e o que inclina a balança é um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e o que separa os modelos é quase sempre o que o relevo local faz a uma massa de ar que um {clima}, em que {mecanica}, já preparou.",
      "O que torna uma previsão fiável ou não {emCity}, {enq}, é o tipo de tempo e não o número de dias. O clima {distritoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "A previsão mais incerta {emCity}, {enq}, é a do vento regional — {vento} — cujo início e fim se jogam em poucas horas e arrastam atrás de si tudo o resto. {oCity} {posicao}, e o resto do tempo segue um {clima}, onde {mecanica}.",
    ],
  },
  flood: {
    base: [
      "O risco de cheia {emCity}, {enq}, depende do que as bacias a montante já receberam: em solo saturado, uma chuva normal chega onde em solo seco não faria nada. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e uma subida das águas lê-se no estado das linhas de água antes de se ler no céu, sob um {clima}, em que {mecanica}.",
      "As cheias à volta {deCity}, {enq}, seguem a estação da chuva do clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  outdoor: {
    base: [
      "Para uma saída à volta {deCity}, {enq}, o que conta é o encadeamento das horas e a janela seca, não a média do dia. {oCity} {posicao}, e essa janela muda com um {clima}, onde {mecanica}.",
      "{oCity} {posicao}, {enq}, e uma boa hora para estar na rua depende de um {clima}, em que {mecanica}.",
      "Andar a pé, correr ou pedalar à volta {deCity}, {enq}, planeia-se pelo vale de calor ou pelo vale de chuva do dia, conforme a estação do clima {distritoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "Quem sai à rua {emCity}, {enq}, planeia melhor pela hora a que o vento regional — {vento} — se levanta do que pela temperatura máxima do dia. {oCity} {posicao}, e a hora certa depende de um {clima}, onde {mecanica}.",
    ],
  },
  // ── O MAR ─────────────────────────────────────────────────────────────────────────────────
  //
  // MEDIDO a 08.10.2026, Google Trends Portugal, média de doze meses, num único grupo para que
  // os valores se possam comparar entre si:
  //
  //     ondas                           60,2
  //     marés                           37,1
  //     maré                            21,2
  //     temperatura do mar              16,4
  //     tempo na praia                   4,6
  //
  // e num grupo anterior, contra as fórmulas que o reflexo sugeria:
  //
  //     previsão de ondas                0,1
  //     previsão do surf                 0,0
  //     altura das ondas                 0,0
  //
  // São ONDAS em primeiro lugar e MARÉS em segundo — e no PLURAL, que vale quase o dobro do
  // singular. As três fórmulas com «previsão» não existem como pesquisa, ainda que a SERP esteja
  // cheia delas: a Surfguru titula «Previsão de Ondas e Vento», a Windy.app «vento, ondas e
  // previsão do tempo». Um título de concorrente não é uma pesquisa, e é essa a diferença que
  // esta vista precisava de ouvir.
  //
  // (No Brasil a ordem inverte-se e o número gramatical troca: lá é a MARÉ, no singular, com
  // «marés» a valer zero. Ver br-city-copy — a mesma língua, dois mares diferentes.)
  //
  // Só para localidades À BEIRA-MAR: `ptGabarito` devolve null quando a ficha não traz
  // `agua: "mar"`, como a camada espanhola e a neerlandesa fazem na mesma vista. Das 195
  // fichas, 37 são de beira-mar e 18 têm mesmo estado do mar (lib/seo/surf-coverage-data).
  surf: {
    base: [
      "As ondas que chegam {aCity}, {enq}, nascem longe de onde quebram: um mar de fundo atravessa o Atlântico com bom tempo por cima. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "Entre as ondas e as marés {deCity}, {enq}, são as marés que mudam a praia: a água sobe e desce duas vezes por dia e corre a linha de água dezenas de metros. {oCity} {posicao}, num {clima}, em que {mecanica}.",
      "A temperatura do mar {emCity}, {enq}, não acompanha a do ar: a água aquece e arrefece devagar e em pleno verão fica abaixo do que a praia faria supor. O clima {distritoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    vento: [
      "O vento com nome — {vento} — decide o estado do mar {emCity}, {enq}: de terra alisa a onda e sustém-na de pé mais tempo, de mar desarruma-a. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },

  // ── /weather/<lugar>/tomorrow ─────────────────────────────────────────────────
  // «amanhã» é a segunda linha dos sugeridos de «<cidade> tempo » em 6 cidades de 6. As
  // continuações medidas dizem que a pergunta é a HORA e não o dia: `hora a hora` é a de
  // substância, e `hoje amanhã` mostra que hoje e amanhã se perguntam juntos. Os três gabaritos
  // falam por isso do reparto das horas e da emenda entre os dois dias, nunca do tempo que vai
  // fazer — isso di-lo a página, e um parágrafo perene não o pode saber.
  tomorrow: {
    base: [
      "{oCity} {posicao}, {enq}, e o tempo de amanhã lê-se ali hora a hora melhor do que pelo número do dia, porque por baixo está um {clima}, em que {mecanica}.",
      "O tempo {emCity}, {enq}, segue o clima {distritoDe}, um {clima}, onde {mecanica}. É por isso que hoje e amanhã se perguntam juntos: a emenda entre os dois dias diz mais do que qualquer um deles sozinho.",
      "{oCity} {posicao}, {enq}: uma previsão para amanhã dá um número para o dia, e a manhã, a tarde e a noite querem três. O regime de fundo é um {clima}, onde {mecanica}.",
    ],
    vento: [
      "{oCity} {posicao}, {enq}, e o vento regional tem ali nome próprio — {vento} — que decide a que hora o dia de amanhã muda de cara. Por baixo está um {clima}, onde {mecanica}.",
    ],
  },

  // ── /weather/<lugar>/weekend ──────────────────────────────────────────────────
  // «fim de semana» não sai como continuação nua em nenhuma das seis cidades: a página merece o
  // parágrafo, não é uma alavanca. As continuações que existem distinguem QUAL fim de semana
  // (`próximo fim de semana`), e por isso os gabaritos nomeiam sábado e domingo em vez de os
  // somar. Nenhum diz qual dos dois dias é o melhor: sobre todas estas localidades não se pode
  // saber.
  weekend: {
    base: [
      "{oCity} {posicao}, {enq}, e um fim de semana lê-se ali um dia de cada vez: sábado e domingo não são o mesmo dia duas vezes. O regime é um {clima}, onde {mecanica}.",
      "Um fim de semana {emCity}, {enq}, vale menos como média do que como dois dias separados, porque o que os afasta é o clima {distritoDe}, um {clima}, em que {mecanica}.",
      "{oCity} {posicao}, {enq}: o que separa o sábado do domingo pesa mais do que o número do fim de semana inteiro, e por trás está um {clima}, onde {mecanica}.",
    ],
    vento: [
      "{oCity} {posicao}, {enq}, e entre o sábado e o domingo manda muitas vezes o vento regional — {vento} — mais do que o termómetro. Por baixo está um {clima}, onde {mecanica}.",
    ],
  },
};

/**
 * O parágrafo português de uma localidade portuguesa para uma vista, ou undefined.
 *
 * Quatro verificações por esta ordem — língua, país, homónimo tapado, ficha — e à falta de
 * qualquer uma o chamador desenha como dantes.
 */
export function ptCityCopy(view: PtCityView, lang: string, place: PtCidadeRef): string | undefined {
  if (!ehPaginaPtPt(lang, place.countryCode)) return undefined;
  const f = ptCidadeFactos(place);
  if (!f) return undefined;
  const texto = ptGabarito(
    view,
    localizedCity(place.name, "pt", place.countryCode),
    f,
    `${place.slug ?? place.name}|${view}`,
  );
  return texto ?? undefined;
}

/** A oração curta que nomeia o distrito. Uma capital de distrito não «fica no distrito de
 *  Leiria» — ela dá-lhe o nome, e escrever a primeira forma sobre Leiria, Faro ou o Porto
 *  seria uma frase que nenhum português escreveria. Daí a alternativa, e daí o campo `sede`. */
function posicaoDe(f: PtCidadeFactos): string | undefined {
  if (f.posicao) return f.posicao;
  const em = distritoEm(f.distrito);
  // «Os Olivais FICAM no distrito de Lisboa», «As Caldas da Rainha FICAM no distrito de
  // Leiria». São só dois nomes em toda a tabela, e é por isso mesmo que uma concordância
  // errada ali salta à vista de qualquer leitor.
  return em ? `${ehPlural(f.art) ? "ficam" : "fica"} ${em}` : undefined;
}

/** O desenho nu, sem a porta — para o guarda, que precisa de percorrer a tabela inteira. */
export function ptGabarito(
  view: PtCityView,
  city: string,
  f: PtCidadeFactos,
  semente: string,
): string | null {
  const pool = GABARITOS[view];
  if (!pool) return null;
  // A vista do mar só existe à beira-mar. Uma frase sobre marés debaixo de uma localidade da
  // Beira Interior seria falsa, e a página já se recusa a si mesma quando não há estado do mar.
  if (view === "surf" && f.agua !== "mar") return null;

  // Um distrito que falte às tabelas de artigo afasta os gabaritos que dele precisavam, em vez
  // de escrever «no distrito de Porto». A regra corrige, não adivinha.
  const pos = posicaoDe(f);
  const dDe = distritoDe(f.distrito);
  const usavel = (t: string) =>
    (pos !== undefined || !t.includes("{posicao}")) && (dDe !== undefined || !t.includes("{distritoDe}"));

  const todos = (f.vento ? [...pool.base, ...(pool.vento ?? [])] : [...pool.base]).filter(usavel);
  if (todos.length === 0) return null;

  // Resumido sobre o slug E a vista: duas localidades vizinhas raramente abrem da mesma
  // maneira na mesma vista, e a mesma localidade abre forçosamente de outra de uma vista para
  // a outra — senão um leitor que passe do radar para os pólenes relê a mesma frase.
  const t = todos[stableHash(semente) % todos.length];
  const vals: Record<string, string | undefined> = {
    city,
    oCity: comArtigo(city, f.art, true),
    oCityL: comArtigo(city, f.art, false),
    emCity: comPrep("em", city, f.art),
    deCity: comPrep("de", city, f.art),
    aCity: comPrep("a", city, f.art),
    posicao: pos,
    distritoDe: dDe,
    clima: CLIMA_NOME[f.clima],
    // Duas tabelas para a mesma oração, e a alternância pende da ORDEM DA VISTA e não de um
    // resumo. A mesma localidade aparece em dezanove vistas: com resumo, continuavam a sair
    // quatro orações iguais em cada cinco (medido do lado francês, 05.10.2026). Pela ordem,
    // duas vistas vizinhas caem forçosamente em tabelas diferentes, e a localidade só decide
    // qual das duas vem primeiro.
    mecanica: ((PT_CITY_VIEWS.indexOf(view) + stableHash(f.enq)) % 2 === 0
      ? CLIMA_MECANICA
      : CLIMA_MECANICA_2)[f.clima],
    enq: f.enq,
    vento: f.vento,
  };
  return t.replace(/\{(\w+)\}/g, (m, k: string) => vals[k] ?? m);
}

/**
 * O título da página /weather de uma localidade portuguesa, em português — undefined em todo o
 * lado restante. Mesma porta e mesma razão de `deCityTitle` e `frCityTitle`.
 *
 * O TÍTULO COMUM ERA «{c}: tempo hoje, por hora e a 16 dias», e dois terços da sua cauda não
 * são pesquisas portuguesas. Medido no Google Trends Portugal, média de doze meses:
 *
 *   • «tempo amanhã» 77,2 — e não figurava no título. É a palavra que faltava, e vale mais do
 *     que todas as fórmulas de horizonte somadas.
 *   • «tempo hoje» 2,6 — fica, porque é curto e porque é a outra metade da pergunta.
 *   • «tempo hora a hora» 0 — ocupava o lugar da palavra mais procurada.
 *   • «16 dias» não aparece em nenhuma SERP portuguesa. tempo.pt, otempo.pt e Ventusky titulam
 *     todos a 14 dias; o IPMA titula a 10. O 16 é o hábito alemão, herdado da vorlage comum.
 *
 * E «Tempo em Porto» seria pior do que qualquer um destes erros, por isso o nome entra por
 * comPrep: «Tempo no Porto», «Tempo em Lisboa», «Tempo na Guarda», «Tempo nos Olivais».
 *
 * O corte cai a seguir a «amanhã»: clampTitle corta no último separador que ainda cabe, e um
 * nome comprido deve perder «14 dias» e não «amanhã».
 *
 * E A CAUDA É CURTA PORQUE O ORÇAMENTO É DE 49 CARACTERES (TITLE_BODY_BUDGET). Medido no
 * servidor local a 06.10.2026: «Tempo no Porto hoje e amanhã — Previsão a 14 dias» tem 48 e
 * passava inteiro, mas «Tempo em Lisboa hoje e amanhã — Previsão a 14 dias» tem 50 e saía
 * cortado a meio da cauda, como «… — Previsão», que é um fragmento pendurado. Um caractere
 * de diferença entre a capital e a segunda cidade. Com «— 14 dias» a cauda ou cabe inteira ou
 * cai inteira, e é essa a forma que otempo.pt também escreve («O Tempo em Lisboa, Distrito de
 * Lisboa - 14 dias»).
 *
 * PORQUE NÃO NA VORLAGE COMUM: ela serve também /pt/weather/italy/rome. Mudá-la seria mudar
 * páginas portuguesas de cidades ESTRANGEIRAS, fora do que esta passagem toca.
 *
 * O chamador passa o resultado tal e qual ao seu `clampTitle`; aqui não se corta nada.
 */
export function ptCityTitle(label: string, lang: string, place: PtCidadeRef): string | undefined {
  if (!ehPaginaPtPt(lang, place.countryCode)) return undefined;
  const f = ptCidadeFactos(place);
  return `Tempo ${comPrep("em", label, f?.art)} hoje e amanhã — 14 dias`;
}

/**
 * As perguntas que o próprio «As pessoas também perguntam» do Google faz para as localidades
 * portuguesas, respondidas — e uma lista vazia em todo o lado restante.
 *
 * MEDIDO A 06.10.2026, não suposto. Em «que clima tem lisboa», o bloco traz «Qual é o tipo de
 * clima de Lisboa?» em primeiro lugar, e o resultado orgânico de topo responde «clima
 * mediterrânico» — exactamente a tipologia que pt-city-facts carrega. As outras três perguntas
 * do bloco pedem NÚMEROS (mês mais frio, temperatura média anual), que mudam de fonte para
 * fonte e que esta tabela não tem; ficam de fora pela mesma razão por que o lado americano
 * recusou as suas.
 *
 * A SEGUNDA ONDE HÁ ÁGUA. A SERP de «temperatura da água do mar cascais» é inteira de sítios
 * dedicados ao assunto. A resposta não cita NENHUM número: explica o afloramento costeiro, que
 * é o mecanismo pelo qual a nortada faz subir água fria do fundo e deixa o mar da costa oeste
 * vários graus abaixo do mar do Algarve em pleno agosto. Está no glossário do IPMA, não muda
 * de uma passagem de robô para a outra, e é a coisa que o número do dia não diz.
 *
 * E a ria tem resposta PRÓPRIA, não uma variante da do mar: a ria de Aveiro e a ria Formosa
 * são lagunas rasas onde o afloramento não entra e a água aquece muito acima do mar aberto à
 * mesma latitude. Dar-lhes a resposta do mar seria dizer o contrário da verdade.
 *
 * A pergunta do vento só aparece onde a ficha traz um vento com nome. E {vento} nunca toca num
 * verbo — «a nortada» é singular, e a aposição resolve-o.
 */
export function ptCityFaq(
  lang: string,
  place: PtCidadeRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!ehPaginaPtPt(lang, place.countryCode)) return [];
  const f = ptCidadeFactos(place);
  if (!f) return [];
  const pos = posicaoDe(f);
  if (!pos) return [];
  const nome = cityLoc ?? localizedCity(place.name, "pt", place.countryCode);
  const em = comPrep("em", nome, f.art);
  const de = comPrep("de", nome, f.art);
  const clima = CLIMA_NOME[f.clima];
  const mecanica = CLIMA_MECANICA[f.clima];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Qual é o tipo de clima ${de}?`,
      a: `Um ${clima}. É o regime em que ${mecanica}. ${nome} ${pos}, ${f.enq}, e é a essa escala que o IPMA publica os avisos amarelo, laranja e vermelho e que se calculam as normais climatológicas contra as quais faz sentido comparar um dia.`,
    },
  ];
  if (f.vento) {
    faq.push({
      q: `Que vento sopra ${em}?`,
      a: `O vento regional tem aqui nome próprio — ${f.vento} — e a sua presença muda um dia com mais segurança do que dois graus a mais ou a menos: seca o ar, limpa o céu e faz cair a sensação térmica. ${nome} ${pos}, ${f.enq}, e nos dias em que ele afrouxa o ar fica parado e mais pesado do que o termómetro admite.`,
    });
  }
  if (f.agua === "mar") {
    faq.push({
      q: `Qual é a temperatura da água do mar ${em}?`,
      a: `A água segue o ar com um a dois meses de atraso: está no mais frio no fim do inverno, muito depois das noites mais frias, e no mais quente no fim do verão, muito depois do solstício. ${nome} ${pos}, ${f.enq}, e a esse atraso junta-se uma segunda causa que é só portuguesa — o afloramento costeiro. Uma semana de vento de norte empurra a água da superfície para o largo e obriga a água fria do fundo a subir junto à costa, o que pode fazer o mar descer vários graus em poucos dias com o sol todo no céu.`,
    });
  }
  if (f.agua === "ria") {
    faq.push({
      q: `A água da ria ${em} é mais quente do que o mar?`,
      a: `É, e por duas razões. Uma ria é uma laguna rasa, de maré, que o sol aquece em poucas horas enquanto o mar aberto precisa de semanas. A outra é o afloramento costeiro, que arrefece o mar da costa com vento de norte e não entra nos canais abrigados. ${nome} ${pos}, ${f.enq}, de maneira que a diferença entre a água de dentro e a de fora pode chegar a vários graus no mesmo dia e no mesmo sítio.`,
    });
  }
  return faq;
}

/**
 * O título da variante temporal de uma localidade portuguesa, ou undefined.
 *
 * SÓ «amanhã», e só porque é o caso em que a medição e a SERP dizem a mesma coisa. No Google
 * Trends Portugal «tempo amanhã» vale 77,2 — mais do que todas as fórmulas de horizonte
 * somadas — e esta é a página que responde exactamente a essa pergunta.
 *
 * O título comum é «{c}: tempo amanhã — Previsão hora a hora». Dois reparos, ambos medidos a
 * 06.10.2026 na SERP de «tempo lisboa amanhã»:
 *
 *   • O nome entra NU atrás de dois pontos, portanto sem artigo. tempo.pt, que é o primeiro
 *     resultado dessa pesquisa, titula «Tempo para Lisboa amanhã»; Meteox titula «Previsão do
 *     tempo Lisboa - hoje e amanhã». Nenhum dos dois escreve «Porto:» — escrevem a frase.
 *   • «Previsão» antes de «hora a hora» não acrescenta pesquisa nenhuma e ocupa espaço no
 *     orçamento de 49 caracteres.
 *
 * «hora a hora» FICA, e isto é uma correcção à leitura isolada do Trends: medido solto, «tempo
 * hora a hora» dá 0, mas nas pesquisas relacionadas desta SERP aparece «Tempo Lisboa amanhã
 * hora a hora». Como modificador de «amanhã» o termo existe; como pesquisa autónoma, não. É
 * por isso que ele saiu do título da página principal e permanece no desta.
 *
 * As outras três variantes — weekend, 14-days, hourly — ficam como estão: os títulos
 * portugueses comuns já dizem «fim de semana», «a 14 dias» e «hora a hora», que é exactamente
 * o que a SERP portuguesa escreve. Só se mexe no que está errado.
 */
export function ptVariantTitle(
  variant: string,
  label: string,
  lang: string,
  place: PtCidadeRef,
): string | undefined {
  if (variant !== "tomorrow") return undefined;
  if (!ehPaginaPtPt(lang, place.countryCode)) return undefined;
  const f = ptCidadeFactos(place);
  return clampTitle(`Tempo ${comPrep("em", label, f?.art)} amanhã — hora a hora`);
}

/** As vistas cujo título português tem um defeito MEDIDO. Deliberadamente curta: os restantes
 *  títulos portugueses foram relidos a 06.10.2026 contra a SERP e estão certos. Só se mexe no
 *  que está errado. */
export type PtViewTituloVista = "air" | "pollen";

const VISTA_TITULOS: Record<PtViewTituloVista, string> = {
  // «AQI» NÃO É A PALAVRA PORTUGUESA PARA ISTO, e «PM2.5» não é a escrita portuguesa de um
  // decimal. O título comum dizia «{city}: qualidade do ar — AQI, PM2.5 e pólen», o que junta
  // três defeitos: um acrónimo inglês que a pesquisa portuguesa não usa, um ponto decimal onde
  // o português escreve vírgula, e «pólen» — que faz esta página concorrer com a página de
  // pólen deste mesmo sítio, que tem título próprio e responde melhor à pergunta.
  //
  // ── «HOJE» É A PROCURA, E ATÉ 09.10.2026 NÃO ESTAVA ESCRITO ────────────────────────────
  //
  // Medido a 09.10.2026 na autocompletação, no prefixo «qualidade do ar <cidade> » e sobre as
  // 24 maiores cidades portuguesas — ou seja no ESPAÇO DE PREFIXO desta página, e não numa
  // lista solta, onde dois termos com prefixo comum não se comparam:
  //
  //     hoje  11/24     índice 1/24     mapa 1/24     ipma 1/24     agora 1/24
  //     poluição 0/24   partículas 0/24
  //
  // As DUAS palavras que o título levava estão as duas a zero, e a que a procura pede não
  // estava escrita em parte nenhuma. «partículas» tem ainda um defeito que só a LEITURA dos
  // resultados mostra, e que uma contagem esconde: sozinha, «partículas <cidade>» devolve
  // «filtro particulas» e «limpeza filtro de partículas» — em Portugal a palavra é do filtro
  // do motor diesel, não do ar que se respira.
  //
  // «mapa» e «ipma» ficam de fora de propósito: esta vista não tem mapa, e o IPMA é casa de
  // outra gente. Prometer no título o que a página não mostra é o defeito que esta camada
  // existe para corrigir, não um que ela possa acrescentar.
  //
  // ── A ORDEM VEM DA MEDIÇÃO, PORQUE O DEFLETOR CORTA PELA DIREITA ───────────────────────
  //
  // «hoje» entra na CABEÇA e não na cauda, e isso é medido e não gosto: na cabeça sai em 100 %
  // das páginas, porque a cabeça nunca é largada. Medido com o verdadeiro clampTitle sobre os
  // 193 nomes da tabela (orçamento 49), antes → depois:
  //
  //     hoje          0 % → 100 %
  //     índice        —   →  87 %
  //     poluição     95 % →  26 %
  //     partículas   26 % →   0 %
  //     cauda toda perdida   9 lugares → 0
  //
  // `poluição` cair de 95 para 26 é o PREÇO e não um descuido: a cabeça já diz «Qualidade do
  // ar», logo ali «poluição» é um quase-sinónimo — a mesma leitura que levou a camada do
  // Magrebe a pôr o «IQA» à frente da «pollution». Troca-se a visibilidade de uma palavra com
  // 0/24 de procura pela de uma com 11/24, nas 193 páginas ao mesmo tempo.
  //
  // E `partículas` FICA ESCRITA A 0 % com conhecimento de causa, porque não é enfeite: é o
  // terceiro elo, e um terceiro elo é um PONTO DE CORTE a mais. Medido sem ela — «índice e
  // poluição» — a `poluição` desce de 26 % para 13 %. A regra da casa diz que um corte que não
  // mexe nenhum número não é melhoria; este mexe, e mexe para o lado errado.
  air: "Qualidade do ar {emCity} hoje — índice, poluição e partículas",
  // O TÍTULO DO PÓLEN NOMEAVA AS ESPÉCIES ERRADAS, e em maiúsculas inglesas. Era «{city}:
  // Previsão de Pólen — Gramíneas, Bétula e Ambrósia». Medido a 06.10.2026 contra os boletins
  // polínicos portugueses (Rede Portuguesa de Aerobiologia, SPAIC): o que domina o ar em
  // Portugal são as gramíneas, a parietária, a oliveira e o pinheiro. A bétula é uma árvore do
  // norte da Europa e a ambrósia é marginal — nenhuma das duas aparece nos boletins
  // portugueses. A oliveira, que está nos dados desta página, estava fora do título.
  //
  // E o português escreve títulos em caixa de frase, não em Title Case inglesa.
  //
  // ── MEDIDO A 09.10.2026 E DEIXADO COMO ESTAVA ─────────────────────────────────────────
  //
  // Das quatro vistas portuguesas e brasileiras com título próprio, esta é a única que a
  // medição NÃO mandou mexer. Vale escrever porquê, para que o próximo leitor não «arrume» os
  // 13 % do fim.
  //
  // Procura, no prefixo «pólen <cidade> » sobre as 24 maiores cidades:
  //
  //     hoje 3/24     indice 2/24     níveis 1/24
  //     gramíneas 0/24   oliveira 0/24   risco 0/24   boletim polínico 0/24
  //
  // Nenhum nome de espécie é tecleado COM a cidade: a procura por cidade é rasa e o que ela
  // pede — «hoje» — já está na cabeça, a 100 %. As espécies continuam certas pelos boletins
  // (Rede Portuguesa de Aerobiologia, SPAIC) e é por isso que ficam, apesar do 0/24; aqui
  // mede-se a procura, não a verdade do ar.
  //
  // Uma nota sobre a sonda, porque a primeira leitura deu um falso achado: no mesmo prefixo,
  // «ar» parecia dar 6/24, o que seria «pólen no ar <cidade>». Não é medição — «ar» é
  // subcadeia de «lugar», «alergia» e «partículas». Uma sonda de duas letras não mede nada.
  //
  // Sobrevivência com o verdadeiro clampTitle sobre os 193 nomes (orçamento 49):
  //
  //     hoje 100 %   gramíneas 99 %   oliveira 78 %   risco 13 %   cauda toda perdida 0
  //
  // «risco» PARECE desperdício a 13 % e não é: tirá-lo faz a `oliveira` DESCER de 78 % para
  // 73 %. Com três elos o defletor corta na vírgula e entrega «gramíneas, oliveira»; com dois
  // tem de entregar «gramíneas e oliveira», que é mais largo. O elo fraco é o ponto de corte
  // que carrega o elo do meio. Trocá-lo por «níveis» mede pior ainda — níveis 3 %.
  pollen: "Pólen {emCity} hoje — gramíneas, oliveira e risco",
};

/**
 * O título de uma vista secundária para uma localidade portuguesa, em português — ou undefined.
 *
 * MESMA PORTA de ptCityTitle. Aqui ela não é cosmética: nomear as gramíneas e a oliveira no
 * título da página portuguesa de Helsínquia seria um erro de facto, porque o calendário
 * polínico do norte da Europa é outro.
 *
 * O chamador passa o resultado tal e qual ao seu clamp habitual; aqui não se corta nada.
 */
export function ptViewTitle(
  view: PtViewTituloVista,
  label: string,
  lang: string,
  place: PtCidadeRef,
): string | undefined {
  if (!ehPaginaPtPt(lang, place.countryCode)) return undefined;
  // Mesma contracção do título principal: «Qualidade do ar no Porto», nunca «em Porto».
  const f = ptCidadeFactos(place);
  // E O DEFLETOR AQUI DENTRO, porque o chamador NÃO o aplica. Medido a 06.10.2026 no servidor
  // local: a página de pólen do Porto saía com um título de 67 caracteres, contra os 49 de
  // orçamento, porque `ps()` passa pelo maybeClampTitle e esta via — deViewTitle, frViewTitle,
  // ptViewTitle — não passa por nada. Um título que o Google corta aos sessenta perde
  // exactamente a cauda que o distingue, e perde-a em TODAS as cidades ao mesmo tempo.
  //
  // E SEM `keep`, DE PROPÓSITO — medido a 09.10.2026, não suposto. O `clampTitle` só protege um
  // `keep` que ENCONTRA (`keepArg && s.includes(keepArg)`), e por isso as camadas que ALTERAM o
  // nome ao interpolá-lo têm de lhe dar a forma inserida e não a etiqueta: a francesa com
  // `frKeep` (o artigo próprio, «Le Kram» → «au Kram») e a grega com `elKeep` (o acusativo,
  // «Πειραιάς» → «στον Πειραιά»). Aqui a `comPrep` constrói «${PREP} ${nome}», ou seja um
  // PREFIXO, e o nome fica sempre inteiro: 193 × 2 títulos medidos, ZERO sem a etiqueta e zero
  // acima do orçamento. Não há forma alterada a proteger — quem puser aqui uma contracção que
  // toque no nome, passa a precisar de um `keep` como as outras duas.
  return clampTitle(VISTA_TITULOS[view].replace("{emCity}", comPrep("em", label, f?.art)));
}

/** Para o guarda: os gabaritos de título em cru. */
export const PT_VISTA_TITULOS: Readonly<Record<PtViewTituloVista, string>> = VISTA_TITULOS;

/** As vistas que têm gabarito — para o guarda e para um chamador que queira saber se vale a
 *  pena o engate. */
export const PT_CITY_VIEWS = Object.keys(GABARITOS) as PtCityView[];

/** Os gabaritos em cru, para que o guarda leia a FONTE e não só o que o resumo tocou. */
export const PT_CITY_GABARITOS: Readonly<Record<PtCityView, Gabaritos>> = GABARITOS;
