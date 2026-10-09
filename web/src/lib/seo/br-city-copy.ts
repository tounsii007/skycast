// PARÁGRAFO BRASILEIRO PARA AS CIDADES BRASILEIRAS — em cada vista, numa só língua.
//
// Irmã de pt-city-copy.ts, e com a mesma porta: o parágrafo só aparece se a língua da página
// for o português E o lugar ficar no Brasil. As duas camadas se excluem por construção, porque
// cada uma exige o SEU país, e é isso que permite escrever brasileiro de um lado e português
// europeu do outro sem que nenhum dos dois vaze para o outro.
//
// Os números estão em br-city-facts; o que decorre deles está aqui:
//
//   1. A SIGLA DA UF ENTRA EM APOSIÇÃO, entre parênteses, logo depois do nome. Não é enfeite:
//      não há um concorrente brasileiro que escreva a cidade sem ela, e o próprio Google
//      rotula «Belo Horizonte, MG». É a entidade por onde o mercado arruma os seus lugares,
//      como o distrito em Portugal.
//   2. CADA VISTA FALA A SUA PALAVRA BRASILEIRA. «Pancadas de chuva» e não «aguaceiros»,
//      «geada» e «estiagem» e «veranico», «alerta do INMET» e não «aviso do IPMA».
//   3. O HORIZONTE É 15. Climatempo titula «Previsão do Tempo para 15 Dias em Belo Horizonte
//      (MG)»; em Portugal o mesmo número é 14. Dois mercados, uma língua, números diferentes.
//
// ── TRÊS REGRAS QUE O GUARDA EXIGE ───────────────────────────────────────────────────────
//
//   NADA DE «umidade»/«humidade»   A interface deste site é pt-PT e o texto é pt-BR; as duas
//                                  grafias divergem e qualquer uma das duas fica errada ao
//                                  lado da outra. A saída não é escolher, é não usar — há
//                                  «ar pesado», «abafado», «mormaço», «vapor» e «chuva».
//                                  Vale também para úmido/húmido e fenômeno/fenómeno.
//   {mecanica} ATRÁS DE SUBORDINADA O brasileiro põe o pronome átono antes do verbo na oração
//                                  principal, o português depois. Na subordinada as duas
//                                  normas coincidem, então toda oração entra atrás de «onde»,
//                                  «em que» ou «que» — e aí o mesmo texto serve aos dois.
//   {fenomeno} SÓ EM APOSIÇÃO       «a friagem», «o veranico» trazem o seu artigo, portanto
//                                  nenhuma preposição pode ficar na frente, e nenhum verbo
//                                  atrás: a friagem é singular, os alísios são plurais.
import { stableHash } from "./stable-hash";
import { TITLE_BODY_BUDGET, clampTitle, titleWidth } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMA_BR_MEC,
  CLIMA_BR_MEC_2,
  CLIMA_BR_NOME,
  brCidadeFatos,
  ehPaginaPtBr,
  estadoDe,
  estadoEm,
  regiaoEm,
  type BrCidadeFatos,
  type BrCidadeRef,
} from "./br-city-facts";
import { comArtigo, comPrep, ehPlural } from "./pt-city-facts";

/** As vistas com parágrafo brasileiro. Os nomes seguem EXATAMENTE os de PtCityView, DeCityView
 *  e FrCityView: os mesmos dezenove pontos de engate, nada a traduzir no sítio de chamada. */
export type BrCityView =
  | "weather" | "nowcast" | "pollen" | "air" | "uv" | "climate" | "history" | "longrange"
  | "besttime" | "heat" | "fire" | "mountain" | "solar" | "wind" | "farming" | "soaring"
  | "confidence" | "flood" | "outdoor" | "surf";

interface Gabaritos {
  base: readonly [string, string, string];
  fenomeno?: readonly string[];
}

/** Aberturas:
 *    {oCity} {oCityL}  o nome como SUJEITO, com artigo — «o Rio de Janeiro», «São Paulo»
 *    {emCity} {deCity} «no Recife», «do Recife» — preposição já contraída
 *    {uf}              «SP», «MG» — SEMPRE entre parênteses, nunca solta
 *    {posicao}         «fica em Minas Gerais», «é a capital do Pará»
 *    {estadoDe}        «de Minas Gerais», «do Pará»
 *    {regiao}          «no Sudeste»
 *    {clima} {mecanica} {enq} {fenomeno}
 */
const GABARITOS: Record<BrCityView, Gabaritos> = {
  weather: {
    base: [
      "{oCity} ({uf}) {posicao}, {enq}, e o tempo que faz ali responde a um {clima}, em que {mecanica}. É esse regime, e não o dia de hoje, que decide para que lado pende a previsão de amanhã e a dos quinze dias seguintes.",
      "O tempo {emCity} ({uf}), {enq}, segue o clima {estadoDe}, um {clima}, em que {mecanica}. Saber disso vale mais do que um número solto para ler tanto a tendência de amanhã quanto a das duas semanas à frente.",
      "{oCity} ({uf}) {posicao}, {enq}, e o que governa o seu tempo é um {clima}, onde {mecanica}. Uma previsão se lê melhor contra esse pano de fundo do que contra a média de um país que vai do Equador ao paralelo 33.",
    ],
    fenomeno: [
      "{oCity} ({uf}) {posicao}, {enq}, e tem um fenômeno regional de nome próprio — {fenomeno} — que muda um dia mais do que dois graus a mais ou a menos. Por baixo está um {clima}, onde {mecanica}.",
    ],
  },
  nowcast: {
    base: [
      "O radar de chuva {deCity} ({uf}), {enq}, serve para a próxima hora e não para o dia inteiro: uma pancada de fim de tarde nasce e morre em quarenta minutos. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a diferença entre pancadas isoladas e chuva de verdade se vê melhor no eco do radar do que na porcentagem do dia, ainda mais sob um {clima}, em que {mecanica}.",
      "Ver chover {emCity} ({uf}), {enq}, é uma coisa; saber se a célula vem para cá é outra, e isso depende da direção em que ela corre. O clima {estadoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "A chuva {deCity} ({uf}), {enq}, costuma vir junto com o fenômeno que a região nomeia — {fenomeno} — e por isso a meia hora anterior no radar diz mais do que qualquer porcentagem. {oCity} vive num {clima}, onde {mecanica}.",
    ],
  },
  pollen: {
    base: [
      "O pólen {deCity} ({uf}), {enq}, acompanha a floração das gramíneas e o pó que o tempo seco levanta, e no Brasil é a estiagem, mais do que a primavera, que piora a rinite. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e quem tem alergia percebe que o pico não cai no mesmo mês todo ano: depende da chuva da estação anterior e de um {clima}, em que {mecanica}.",
      "A concentração de pólen {emCity} ({uf}), {enq}, sobe com o ar seco e com vento e cai na primeira chuva séria. Por baixo está o clima {estadoDe}, um {clima}, em que {mecanica}.",
    ],
  },
  air: {
    base: [
      "A qualidade do ar {emCity} ({uf}), {enq}, depende tanto do trânsito quanto do tempo: sem vento e com inversão térmica, a fumaça fica presa rente ao chão. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a poluição que se respira ali muda com a hora e com a estação muito mais do que com o dia da semana, porque vive de um {clima}, onde {mecanica}.",
      "As partículas e o ozônio {emCity} ({uf}), {enq}, não sobem ao mesmo tempo — as partículas no inverno parado, o ozônio nas tardes de sol. Entre os dois está o clima {estadoDe}, um {clima}, em que {mecanica}.",
    ],
  },
  uv: {
    base: [
      "O índice ultravioleta {emCity} ({uf}), {enq}, é mais alto do que a sensação térmica deixa supor, porque a radiação segue a altura do sol e não a temperatura do ar. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a queimadura de sol pega nas horas do meio-dia mesmo com o céu encoberto, porque a nuvem fina deixa passar a maior parte do ultravioleta. Conta para isso um {clima}, em que {mecanica}.",
      "A radiação ultravioleta {deCity} ({uf}), {enq}, fica entre as mais fortes do mundo por causa da latitude. Por baixo está o clima {estadoDe}, um {clima}, onde {mecanica}.",
    ],
  },
  climate: {
    base: [
      "O clima {deCity} ({uf}), {enq}, é um {clima}, onde {mecanica}. As normais climatológicas logo abaixo são a referência contra a qual se mede se um mês foi quente ou chuvoso, e {oCityL} {posicao}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o que distingue o seu ano médio não é a temperatura mas a repartição da chuva, própria de um {clima}, em que {mecanica}.",
      "As médias mensais {deCity} ({uf}), {enq}, desenham o clima {estadoDe}, um {clima}, aquele em que {mecanica}. É contra essa linha de base que faz sentido ler a chuva acumulada de um mês ou de um ano.",
    ],
  },
  history: {
    base: [
      "O registro do passado {deCity} ({uf}), {enq}, serve para pôr o dia de hoje em escala, porque só com dez anos atrás se vê se uma tarde foi mesmo fora do comum. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e um ano isolado diz pouco sobre um {clima}, onde {mecanica} — por isso a série inteira vale mais do que o recorde.",
      "Comparar meses antigos {emCity} ({uf}), {enq}, mostra o que a memória não guarda. A variação de um ano para o outro é grande no clima {estadoDe}, um {clima}, em que {mecanica}.",
    ],
  },
  longrange: {
    base: [
      "A tendência de longo prazo {deCity} ({uf}), {enq}, não é uma previsão dia a dia: além dos dez dias o que resta é o desvio provável em relação à média. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a janela mensal se lê como probabilidade e não como calendário, porque nenhum modelo acerta um dia a semanas de distância sob um {clima}, em que {mecanica}.",
      "Olhar para as semanas seguintes {emCity} ({uf}), {enq}, é olhar para o sinal e não para o detalhe. O clima {estadoDe} é um {clima}, aquele em que {mecanica}.",
    ],
  },
  besttime: {
    base: [
      "A melhor época para uma viagem {aCity} ({uf}), {enq}, se decide mais pela chuva do que pelo termômetro. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o mês certo depende do que se vai fazer ali, porque o que serve para andar na rua não é o que serve para a praia num {clima}, em que {mecanica}.",
      "Escolher o mês para ir {aCity} ({uf}), {enq}, é escolher entre a estação seca e a chuvosa. A diferença entre as duas está toda no clima {estadoDe}, um {clima}, onde {mecanica}.",
    ],
    fenomeno: [
      "Quem escolhe o mês para ir {aCity} ({uf}), {enq}, faz bem em contar com o fenômeno que a região nomeia — {fenomeno} — porque é ele, e não a média do mês, que decide a semana. {oCity} vive num {clima}, onde {mecanica}.",
    ],
  },
  heat: {
    base: [
      "O calor {emCity} ({uf}), {enq}, se mede pelas noites tanto quanto pelas tardes: é a noite acima dos vinte graus que impede o corpo de se recuperar. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e uma onda de calor se conta em dias seguidos e não em picos isolados, por causa de um {clima}, onde {mecanica}.",
      "O estresse térmico {deCity} ({uf}), {enq}, junta temperatura e vapor de água, e os dois se comportam de maneira diferente no clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "O que quebra o calor {emCity} ({uf}), {enq}, costuma ter nome próprio na região — {fenomeno} — e um verão sem ele é vários graus mais pesado do que o termômetro admite. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },
  fire: {
    base: [
      "O risco de queimada {emCity} ({uf}), {enq}, não vem do calor sozinho, mas de semanas sem chuva, ar seco e vento. {oCity} vive num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o perigo de fogo sobe antes de a temperatura anunciar, porque o mato seca ao longo de semanas sob um {clima}, em que {mecanica}.",
      "A perigosidade {deCity} ({uf}), {enq}, se lê no estado da vegetação e não no dia de hoje, e esse estado é obra do clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "O que transforma um foco em incêndio {emCity} ({uf}), {enq}, é o fenômeno que a região nomeia — {fenomeno} — e por isso o dia de vento merece mais atenção do que o dia quente. {oCity} vive num {clima}, onde {mecanica}.",
    ],
  },
  mountain: {
    base: [
      "Nas serras em volta {deCity} ({uf}), {enq}, a altitude decide mais do que o mês: cada cem metros valem meio grau. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o tempo nas alturas próximas não é o da cidade, porque a nuvem fica presa na encosta de um {clima}, onde {mecanica}.",
      "A serra perto {deCity} ({uf}), {enq}, tem o seu próprio dia, com mais vento, mais frio e mais nevoeiro do que o resto do clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  solar: {
    base: [
      "A geração solar {emCity} ({uf}), {enq}, acompanha as horas de sol e o ângulo com que ele chega, e o Brasil tem dos melhores índices do mundo. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o que separa um bom mês solar de um ruim não é a temperatura mas a nebulosidade, própria de um {clima}, em que {mecanica}.",
      "O rendimento de um painel {emCity} ({uf}), {enq}, cai com o calor extremo tanto quanto com a nuvem, e os dois chegam juntos no clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  wind: {
    base: [
      "O vento {emCity} ({uf}), {enq}, tem um ciclo diário mais marcado do que a temperatura: fraco de manhã, firme à tarde. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e as rajadas contam mais do que a média, porque é a rajada que derruba o galho num {clima}, em que {mecanica}.",
      "A direção do vento {emCity} ({uf}), {enq}, diz mais sobre o dia do que a sua força, porque é ela que traz ar do mar ou do interior. O clima {estadoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "O vento que marca o ano {emCity} ({uf}), {enq}, tem nome próprio — {fenomeno} — e a hora em que ele entra vale mais do que a média diária de qualquer tabela. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },
  farming: {
    base: [
      "A meteorologia agrícola {emCity} ({uf}), {enq}, gira em torno de duas datas que mudam de ano para ano: a abertura das chuvas e o fim delas. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a janela de plantio depende tanto da água no solo quanto da chuva do dia, e manda nas duas um {clima}, em que {mecanica}.",
      "Para uma lavoura em volta {deCity} ({uf}), {enq}, é o calendário do clima {estadoDe} que decide, um {clima}, aquele em que {mecanica}.",
    ],
  },
  soaring: {
    base: [
      "O voo a vela em volta {deCity} ({uf}), {enq}, vive das térmicas, e as térmicas vivem do contraste entre um solo que esquenta e ar frio em cima. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o teto do dia se adivinha de manhã, pela rapidez com que a inversão da noite se desfaz sob um {clima}, em que {mecanica}.",
      "As condições de voo em volta {deCity} ({uf}), {enq}, seguem o clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  confidence: {
    base: [
      "A confiabilidade de uma previsão {emCity} ({uf}), {enq}, depende da situação tanto quanto do prazo: há dias em que os modelos concordam e dias em que se separam já no segundo. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e o que separa os modelos é quase sempre o que o relevo local faz com uma massa de ar que um {clima}, em que {mecanica}, já preparou.",
      "O que torna uma previsão confiável ou não {emCity} ({uf}), {enq}, é o tipo de tempo e não o número de dias. O clima {estadoDe} é um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "A previsão mais incerta {emCity} ({uf}), {enq}, é a do fenômeno regional — {fenomeno} — cujo início e fim se decidem em poucas horas e arrastam tudo o mais atrás de si. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },
  flood: {
    base: [
      "O risco de enchente {emCity} ({uf}), {enq}, depende do que as bacias acima já receberam: em solo encharcado, uma chuva comum basta onde em solo seco não faria nada. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e a subida das águas se lê no estado dos córregos antes de se ler no céu, sob um {clima}, em que {mecanica}.",
      "As cheias em volta {deCity} ({uf}), {enq}, seguem a estação da chuva do clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  outdoor: {
    base: [
      "Para um programa ao ar livre em volta {deCity} ({uf}), {enq}, o que conta é o encadeamento das horas e a janela sem chuva, não a média do dia. {oCity} {posicao}, num {clima}, onde {mecanica}.",
      "{oCity} ({uf}) {posicao}, {enq}, e uma boa hora para estar na rua depende de um {clima}, em que {mecanica}.",
      "Caminhar, correr ou pedalar em volta {deCity} ({uf}), {enq}, se planeja pelo vale de calor ou pelo vale de chuva do dia, conforme a estação do clima {estadoDe}, um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "Quem sai de casa {emCity} ({uf}), {enq}, planeja melhor pela hora em que entra o fenômeno que a região nomeia — {fenomeno} — do que pela máxima do dia. {oCity} {posicao}, num {clima}, onde {mecanica}.",
    ],
  },
  // ── O MAR ─────────────────────────────────────────────────────────────────────────────────
  //
  // MEDIDO a 08.10.2026, Google Trends Brasil, média de doze meses. Dois grupos, porque um termo
  // de cabeça achata toda a cauda (com «praia» no grupo, TODO o resto arredonda para 0,0 — e
  // concluir dali que a cauda não existe seria o erro):
  //
  //     maré                            51,4        tábua de maré                   36,6
  //     swell                            2,8        tempo na praia                  35,2
  //     previsão de ondas                1,0        mar hoje                        32,3
  //     previsão das ondas               0,3        maré hoje                       25,2
  //     altura das ondas                 0,2        temperatura da água do mar       0,6
  //
  // e noutro grupo: surf 2,0 · ondas 1,7 · marés 0,0.
  //
  // DUAS COISAS QUE INVERTEM PORTUGAL. Primeira: aqui é a MARÉ que lidera, não as ondas — e no
  // SINGULAR, porque «marés» no plural vale ZERO (em Portugal ganha o plural). Segunda: as ondas
  // são termo fraco, enquanto do lado português são o primeiro. Mesma língua, mercados opostos,
  // exactamente como «meteorologia» a cair de 36,7 para 0,1.
  //
  // A SERP concorda com a maré e discorda das fórmulas: as perguntas que o próprio Google abre
  // em «tempo na praia de copacabana» são «Como está o mar ... neste momento?» e «Qual a
  // temperatura do mar ... hoje?», e as pesquisas relacionadas de «surf florianópolis ondas»
  // trazem «previsão do mar», «ondas floripa», «surf florianopolis hoje». Os títulos dos
  // concorrentes escrevem «Previsão de Ondas e Vento» (Surfguru) e «Surfe em Florianópolis,
  // Santa Catarina» (waves.com.br) — note-se o SURFE com e final, que é a forma brasileira.
  //
  // Só para municípios À BEIRA-MAR: `brGabarito` devolve null sem `agua: "mar"`. Das 1.596
  // fichas, 134 são de beira-mar e 50 têm mesmo estado do mar.
  surf: {
    base: [
      "A maré manda na praia {emCity} ({uf}), {enq}: a água sobe e desce duas vezes por dia, e num areal raso isso move a linha da água dezenas de metros de uma hora para a outra. Por trás está um {clima}, em que {mecanica}.",
      "Como está o mar {emCity} ({uf}), {enq}, depende de duas coisas diferentes: a ondulação, que nasce longe e chega com bom tempo por cima, e o vento local, que de terra alisa a onda e do mar a desarruma. O regime é um {clima}, onde {mecanica}.",
      "Para o banho e para o surfe {emCity} ({uf}), {enq}, o que separa um dia bom de um dia revolto não é a temperatura do ar: é a combinação de maré, ondulação e vento. {oCity} {posicao}, sob um {clima}, em que {mecanica}.",
    ],
    fenomeno: [
      "{oCity} ({uf}) tem no calendário do mar um nome próprio — {fenomeno} — e nesses dias muda o vento antes de mudar a onda, {enq}. O fundo é um {clima}, onde {mecanica}.",
    ],
  },
};

/** O parágrafo brasileiro de uma cidade brasileira para uma vista, ou undefined. */
export function brCityCopy(view: BrCityView, lang: string, place: BrCidadeRef): string | undefined {
  if (!ehPaginaPtBr(lang, place.countryCode)) return undefined;
  const f = brCidadeFatos(place);
  if (!f) return undefined;
  return (
    brGabarito(view, localizedCity(place.name, "pt", place.countryCode), f, `${place.slug ?? place.name}|${view}`) ??
    undefined
  );
}

/** «fica em Minas Gerais» por padrão; as 27 capitais trazem a sua própria oração, porque uma
 *  capital não fica no seu estado — ela o governa — e São Paulo e Rio de Janeiro ainda
 *  repetiriam o próprio nome. */
function posicaoDe(f: BrCidadeFatos): string | undefined {
  if (f.posicao) return f.posicao;
  const em = estadoEm(f.estado);
  return em ? `${ehPlural(f.art) ? "ficam" : "fica"} ${em}` : undefined;
}

/** O desenho nu, sem a porta — para o guarda. */
export function brGabarito(
  view: BrCityView,
  city: string,
  f: BrCidadeFatos,
  semente: string,
): string | null {
  const pool = GABARITOS[view];
  if (!pool) return null;
  // A vista do mar so existe a beira-mar. Um paragrafo sobre mare debaixo de um municipio do
  // cerrado seria falso, e a propria pagina se recusa quando nao ha estado do mar.
  if (view === "surf" && f.agua !== "mar") return null;
  const pos = posicaoDe(f);
  const eDe = estadoDe(f.estado);
  const usavel = (t: string) =>
    (pos !== undefined || !t.includes("{posicao}")) && (eDe !== undefined || !t.includes("{estadoDe}"));
  const todos = (f.fenomeno ? [...pool.base, ...(pool.fenomeno ?? [])] : [...pool.base]).filter(usavel);
  if (todos.length === 0) return null;

  const t = todos[stableHash(semente) % todos.length];
  const vals: Record<string, string | undefined> = {
    city,
    oCity: comArtigo(city, f.art, true),
    oCityL: comArtigo(city, f.art, false),
    emCity: comPrep("em", city, f.art),
    deCity: comPrep("de", city, f.art),
    aCity: comPrep("a", city, f.art),
    uf: f.uf,
    posicao: pos,
    estadoDe: eDe,
    regiao: regiaoEm(f.regiao),
    clima: CLIMA_BR_NOME[f.clima],
    // Alternância pela ORDEM DA VISTA e não por resumo — a mesma cidade aparece em dezenove
    // vistas, e com resumo saíam quatro orações iguais em cada cinco (medido no lado francês).
    mecanica: ((BR_CITY_VIEWS.indexOf(view) + stableHash(f.enq)) % 2 === 0 ? CLIMA_BR_MEC : CLIMA_BR_MEC_2)[f.clima],
    enq: f.enq,
    fenomeno: f.fenomeno,
  };
  return t.replace(/\{(\w+)\}/g, (m, k: string) => vals[k] ?? m);
}

/**
 * O título da página /weather de uma cidade brasileira, em português — undefined em todo o
 * resto.
 *
 * O título comum é «{c}: tempo hoje, por hora e a 16 dias», e no mercado brasileiro erra três
 * vezes. Medido em 07.10.2026 no Google Trends Brasil e nas SERP de google.com.br:
 *
 *   • «tempo amanhã» 59, e não estava no título.
 *   • «16 dias» não aparece em nenhuma SERP brasileira. Climatempo, primeiro resultado
 *     orgânico das duas buscas testadas, titula «Previsão do Tempo para 15 Dias». Quinze, não
 *     dezesseis — e também não catorze, que é o número de Portugal.
 *   • A SIGLA DA UF faltava, e não há um concorrente que a omita: «Belo Horizonte, MG» no
 *     próprio Google, «Belo Horizonte (MG)» na Climatempo, «Belo Horizonte - MG» na ClicTempo
 *     e em O TEMPO, «Salvador, BA» no INMET e no G1.
 *
 * E A CAUDA PERDEU O «hoje», medido no servidor local em 07.10.2026 sobre a página
 * renderizada: «Tempo em Belo Horizonte (MG) amanhã — hoje e 15 dias» dá 51 contra 49 de
 * orçamento, e o corte caía DENTRO da cauda, deixando «… amanhã — hoje» pendurado. Uma cauda
 * só serve se cair inteira. «hoje» é também o termo mais fraco dos três: o que a busca
 * brasileira pede é «amanhã» (59) e o horizonte que os concorrentes escrevem é 15 dias.
 *
 * O corte cai depois de «amanhã», e é por isso que a cabeça leva só o nome, a sigla e ele:
 * medido em 07.10.2026 contra o orçamento de 49 caracteres, «Tempo em São Bernardo do Campo
 * (SP) hoje e amanhã» dá 50 e seria cortado DENTRO da cabeça, onde o primeiro a cair seria
 * justamente «amanhã». Com «amanhã» antes do travessão, nem ele nem a sigla — que é o que
 * distingue esta cidade das homônimas de outro estado — podem ser perdidos por um nome
 * comprido; só a cauda cai.
 */
export function brCityTitle(label: string, lang: string, place: BrCidadeRef): string | undefined {
  if (!ehPaginaPtBr(lang, place.countryCode)) return undefined;
  const f = brCidadeFatos(place);
  if (!f) return undefined;
  // Três degraus, por ordem do que vale mais. O nome e a sigla são o que identifica a página e
  // ficam sempre; «amanhã» e o horizonte são palavras de busca e caem primeiro.
  const base = `Tempo ${comPrep("em", label, f.art)} (${f.uf})`;
  // 1.º degrau: há nomes maiores do que o orçamento inteiro — «Setor Complementar de Indústria e
  // Abastecimento» dá 65 só com a sigla. Um título sem separador não se encurta, e cortar dentro
  // do nome escreveria outro nome. Aí esta camada ABDICA e deixa o título comum, que tem cauda
  // por onde o deckel pega. O parágrafo e as perguntas da cidade ficam de pé.
  if (titleWidth(base) > TITLE_BODY_BUDGET) return undefined;
  // 2.º degrau: cabe o nome com a sigla mas não com «amanhã» (São José do Vale do Rio Preto passa
  // por UM caráter). Deixa-se cair «amanhã» e o deckel come a cauda — fica o nome com a sigla.
  if (titleWidth(`${base} amanhã`) > TITLE_BODY_BUDGET) return clampTitle(`${base} — 15 dias`);
  return `${base} amanhã — 15 dias`;
}

/**
 * As perguntas que o próprio «Outras perguntas» do Google faz para as cidades brasileiras.
 *
 * MEDIDO em 07.10.2026. Em «clima de salvador bahia» o bloco abre com «Qual é o tipo de clima
 * de Salvador?» — a mesma pergunta que o Google faz em Portugal, e a que uma tabela de tipos
 * sabe responder sem citar um número que muda. As outras três do bloco pedem NÚMEROS (mês mais
 * frio, média anual) e ficam de fora pela mesma razão de sempre.
 *
 * A segunda pergunta é o fenômeno regional, e é aqui que esta camada diz o que nenhum texto
 * traduzido diria: a friagem, o veranico, a ZCAS, o minuano. São fatos estáveis, verificáveis
 * e invisíveis num valor do dia.
 *
 * A terceira é a água, e no Brasil ela se parte em duas: o mar, onde a pergunta é de banho, e
 * o RIO, onde a pergunta é de cheia e vazante. Manaus e Belém vivem de um rio que sobe e desce
 * metros ao longo do ano, e dar a eles a resposta do mar seria dizer uma coisa sem sentido.
 */
export function brCityFaq(
  lang: string,
  place: BrCidadeRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!ehPaginaPtBr(lang, place.countryCode)) return [];
  const f = brCidadeFatos(place);
  if (!f) return [];
  const pos = posicaoDe(f);
  if (!pos) return [];
  const nome = cityLoc ?? localizedCity(place.name, "pt", place.countryCode);
  const em = comPrep("em", nome, f.art);
  const de = comPrep("de", nome, f.art);
  const suj = comArtigo(nome, f.art, true);
  const clima = CLIMA_BR_NOME[f.clima];
  const mec = CLIMA_BR_MEC[f.clima];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Qual é o tipo de clima ${de} (${f.uf})?`,
      a: `Um ${clima}. É o regime em que ${mec}. ${suj} ${pos}, ${f.enq}, e é nessa escala que o INMET publica os alertas amarelo, laranja e vermelho e que se calculam as normais climatológicas contra as quais faz sentido comparar um dia.`,
    },
  ];
  if (f.fenomeno) {
    faq.push({
      q: `O que é ${f.fenomeno} ${em}?`,
      a: `É o nome que a região dá ao fenômeno que mais muda um dia por aqui — ${f.fenomeno} — e saber que ele existe explica variações que a média do mês nunca mostra. ${suj} ${pos}, ${f.enq}, e é contra o pano de fundo de um ${clima} que ele age, aquele em que ${mec}.`,
    });
  }
  if (f.agua === "mar") {
    faq.push({
      q: `Qual é a temperatura da água do mar ${em}?`,
      a: `A água segue o ar com um a dois meses de atraso: fica mais fria no fim do inverno, bem depois das noites mais frias, e mais quente no fim do verão, bem depois do solstício. ${suj} ${pos}, ${f.enq}, e no litoral brasileiro esse atraso é pequeno porque a corrente que passa aqui é quente o ano inteiro — a diferença entre o mês mais frio e o mais quente da água raramente passa de quatro ou cinco graus.`,
    });
  }
  if (f.agua === "rio") {
    faq.push({
      q: `O rio ${em} sobe muito ao longo do ano?`,
      a: `Sobe, e essa é a pergunta que importa aqui — não a de banho. O nível de um grande rio brasileiro acompanha a chuva da bacia inteira, que pode estar a centenas de quilômetros, e por isso ele continua subindo depois que parou de chover na cidade. ${suj} ${pos}, ${f.enq}, de modo que a cheia e a vazante marcam o ano mais do que a temperatura, e a diferença entre as duas se mede em metros.`,
    });
  }
  return faq;
}

/** As vistas que têm gabarito — para o guarda e para quem quiser saber se vale o engate. */
/** As vistas cujo título tem um defeito MEDIDO no mercado brasileiro. Curta de propósito. */
export type BrViewTituloVista = "air" | "pollen";

const VISTA_TITULOS: Record<BrViewTituloVista, string> = {
  // Os mesmos três defeitos que o lado português tinha, e nenhum deles é menos defeito aqui:
  // «AQI» é um acrónimo inglês — o Brasil lê a qualidade do ar pelo IQAr que os órgãos
  // estaduais publicam —, «PM2.5» escreve o decimal com ponto onde o português do Brasil
  // escreve vírgula, e «pólen» põe esta página a competir com a página de pólen do próprio
  // sítio, que tem título próprio.
  //
  // ── «HOJE» E «AGORA» SÃO A PROCURA BRASILEIRA ─────────────────────────────────────────
  //
  // Medido a 09.10.2026 na autocompletação, no prefixo «qualidade do ar <cidade> » e sobre as
  // 24 maiores cidades do país — no ESPAÇO DE PREFIXO desta página, não numa lista solta — e
  // conferido numa segunda passagem de 12 cidades, que deu o mesmo (hoje 10/12, agora 7/12):
  //
  //     hoje 16/24    agora 8/24    indice 4/24    mapa 2/24    tempo real 2/24
  //     cetesb 2/24   IQAr 0/24     poluição 0/24   partículas 0/24
  //
  // O «IQAr» foi uma hipótese e a medição derrubou-a: o acrónimo aparece no prefixo SOLTO
  // («índice de qualidade do ar (iqar)») e em ZERO das 24 cidades. Não é o que o brasileiro
  // teclea com o nome da sua cidade, e por isso não entra — ao contrário do IQA magrebino, que
  // a medição de lá confirmou. As duas palavras que este título LEVAVA estão ambas a 0/24.
  //
  // E «indice» conta-se sem acento: com acento dá 1/24, sem acento 4/24. A forma que se
  // TECLEA não é a forma do dicionário, e uma sonda só responde à pergunta que se lhe faz.
  //
  // ── «HOJE» FICA NA CAUDA, AO CONTRÁRIO DO LADO PORTUGUÊS, E A RAZÃO É A TABELA ─────────
  //
  // Os nomes brasileiros são longos. Pôr «hoje» na cabeça mede, sobre os 1.632 nomes:
  //
  //     na cabeça   hoje 100 %, mas 8 cidades acima do orçamento
  //     na cauda    hoje  98 %, e só 1 acima — a mesma de antes desta mudança
  //
  // «Acima do orçamento» aqui não é um título largo: é `brViewTitle` a devolver undefined (ver
  // o fim desta função), logo essas cidades caem no gabarito COMUM, que é precisamente o «AQI,
  // PM2.5 e pólen» que esta camada existe para corrigir. Dois pontos de «hoje» valem menos do
  // que sete cidades devolvidas ao defeito.
  //
  // Medido com o verdadeiro clampTitle sobre os 1.632 nomes (orçamento 49), antes → depois:
  //
  //     hoje          0 % →  98 %
  //     agora         —   →  86 %
  //     poluição     92 % →   8 %
  //     partículas   16 % →   0 %
  //     cauda toda perdida   124 cidades → 26
  //
  // `poluição` fica no fim a 8 % pela mesma razão que `partículas` do lado português: é o
  // terceiro elo, ou seja um PONTO DE CORTE a mais, e sem ele o `agora` desce de 86 % para
  // 84 %. Um corte que não mexe nenhum número não é melhoria — e este mexe para o lado errado.
  air: "Qualidade do ar {emCity} — hoje, agora e poluição",
  // E o de pólen nomeava bétula e ambrósia, que são espécies do hemisfério norte. No Brasil
  // quem tem rinite reage sobretudo às gramíneas e à poeira que a estiagem levanta.
  //
  // ── A PROCURA BRASILEIRA DE PÓLEN POR CIDADE É QUASE NULA, E ISSO TAMBÉM SE ESCREVE ────
  //
  // Medido a 09.10.2026 no prefixo «pólen <cidade> » sobre as 24 maiores cidades:
  //
  //     hoje 2/24    nivel 2/24    gramíneas 0/24    risco 0/24    alérgico 0/24
  //
  // LIDO em vez de contado, o prefixo devolve sobretudo NEGÓCIOS chamados «Pólen» — padaria em
  // Porto Alegre, escola no Rio, papel em Curitiba, pilates em São Paulo. De dez cidades
  // sondadas uma a uma, só São Paulo e Curitiba devolvem a leitura meteorológica. Não há aqui
  // um mercado para optimizar; há uma cauda para não desperdiçar.
  //
  // «risco alérgico» sai e «nível» entra, e quem decide é o defletor e não o dicionário: o
  // «risco alérgico» ocupa quinze unidades no segundo elo e saía em 16 % das páginas, com 0/24
  // de procura. Medido com o verdadeiro clampTitle sobre os 1.632 nomes (orçamento 49):
  //
  //     gramíneas    98 % → 98 %     (intacta: continua a ser o primeiro elo)
  //     2.º elo      16 % → 86 %     («risco alérgico» → «nível»)
  //     alergia       —   → 16 %
  //
  // `alergia` fecha a lista, e sem ela o `nível` desce de 86 % para 84 % — o mesmo motivo dos
  // outros três títulos desta dupla de camadas. As espécies do hemisfério norte continuam de
  // fora, que é o defeito com que esta entrada começou.
  pollen: "Pólen {emCity} hoje — gramíneas, nível e alergia",
};

// E A SIGLA FICA DE FORA DESTES DOIS, ao contrário do título principal. Medido em 07.10.2026
// contra o orçamento de 49: «Qualidade do ar em Santo Antônio do Descoberto (GO)» dá 51 só na
// cabeça, e o defletor então começa a comer PALAVRAS da cabeça — a primeira a cair seria
// justamente a sigla. Sem ela a mesma cabeça dá 45 e passa inteira. A sigla continua onde
// mais importa, no título da página principal e no primeiro parágrafo do corpo.

/**
 * O título de uma vista secundária para uma cidade brasileira, ou undefined.
 *
 * DEFLETOR AQUI DENTRO, porque o chamador não o aplica: `ps()` passa por maybeClampTitle, mas
 * a via dos títulos próprios — deViewTitle, frViewTitle, ptViewTitle, este — não passa por
 * nada. Um título que o Google corta aos sessenta perde exactamente a cauda que o distingue,
 * e perde-a em todas as cidades ao mesmo tempo.
 */
export function brViewTitle(
  view: BrViewTituloVista,
  label: string,
  lang: string,
  place: BrCidadeRef,
): string | undefined {
  if (!ehPaginaPtBr(lang, place.countryCode)) return undefined;
  const f = brCidadeFatos(place);
  if (!f) return undefined;
  // SEM `keep`, e medido a 09.10.2026 em vez de suposto: o `clampTitle` só protege um `keep` que
  // ENCONTRA, logo uma camada que ALTERE o nome ao interpolá-lo tem de lhe dar a forma inserida
  // (a francesa com `frKeep`, a grega com `elKeep` — lá o acusativo troca a terminação). A
  // `comPrep` põe só um PREFIXO, «${PREP} ${nome}», e o nome fica inteiro: 1.631 × 2 títulos
  // medidos, ZERO sem a etiqueta. Quem aqui puser uma contracção que toque no nome, passa a
  // precisar de um `keep`.
  const t = clampTitle(
    VISTA_TITULOS[view].replace("{emCity}", comPrep("em", label, f.art)).replace("{uf}", f.uf),
  );
  // Mesmo motivo de brCityTitle: se o deckel não conseguiu descer até ao orçamento, é porque o
  // nome do lugar é maior do que o orçamento. Abdicar vale mais do que publicar um título largo.
  if (titleWidth(t) > TITLE_BODY_BUDGET) return undefined;
  return t;
}

/** Para o guarda: os gabaritos de título em cru. */
export const BR_VISTA_TITULOS: Readonly<Record<BrViewTituloVista, string>> = VISTA_TITULOS;

export const BR_CITY_VIEWS = Object.keys(GABARITOS) as BrCityView[];

/** Os gabaritos crus, para que o guarda leia a FONTE. */
export const BR_CITY_GABARITOS: Readonly<Record<BrCityView, Gabaritos>> = GABARITOS;

/** Para o guarda: o orçamento do título, reexportado para não duplicar a constante. */
export const BR_TITLE_BUDGET = TITLE_BODY_BUDGET;
export { clampTitle as brClampTitle };
