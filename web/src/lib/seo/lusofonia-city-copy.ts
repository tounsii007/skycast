// PARÁGRAFO PARA OS RESTANTES PAÍSES DE LÍNGUA PORTUGUESA — em cada vista, numa só língua.
//
// Terceira irmã de pt-city-copy e br-city-copy. As três portas exigem cada uma o SEU conjunto
// de países, e a união dos três é exactamente a tabela `pt` de lib/seo/lang-country: PT, BR,
// AO, MZ, CV, GW, ST e TL. Nenhuma localidade pode receber dois parágrafos, e nenhuma do
// mundo lusófono fica sem camada.
//
// O QUE ESTA CAMADA DIZ E AS OUTRAS NÃO PODEM DIZER são os fenómenos com nome próprio que a
// tradução nunca traz:
//
//   o cacimbo          a estação fresca e de nevoeiro do litoral angolano, de Maio a Setembro.
//                      Vem da corrente fria que sobe a costa — o mesmo mecanismo que em
//                      Portugal se chama afloramento costeiro, e por isso Luanda e Benguela
//                      recebem menos chuva do que a latitude faria esperar.
//   a época ciclónica  de Novembro a Abril no canal de Moçambique. Não é um pormenor: no
//                      Google Trends de Moçambique «ciclone» vale 3,6, quase tanto quanto
//                      «meteorologia maputo».
//   a bruma seca       a poeira do Sara que atravessa o Atlântico e escurece o céu de Cabo
//                      Verde durante dias, sem uma gota de chuva.
//   a gravana          a estação fresca e seca de São Tomé, de Junho a Setembro.
//
// A divisão administrativa muda de país para país, e com ela a preposição: província em
// Angola e em Moçambique, ilha em Cabo Verde e em São Tomé, região na Guiné-Bissau, município
// em Timor-Leste. É um campo da ficha e não uma dedução, porque município é masculino e os
// outros três são femininos.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMA_LUSO_MEC,
  CLIMA_LUSO_MEC_2,
  CLIMA_LUSO_NOME,
  divDe,
  divEm,
  ehPaginaLuso,
  lusoCidadeFactos,
  paisDe,
  paisEm,
  type LusoCidadeFactos,
  type LusoCidadeRef,
} from "./lusofonia-city-facts";
import { comArtigo, comPrep } from "./pt-city-facts";

/** As mesmas dezanove vistas das outras camadas. */
export type LusoCityView =
  | "weather" | "nowcast" | "pollen" | "air" | "uv" | "climate" | "history" | "longrange"
  | "besttime" | "heat" | "fire" | "mountain" | "solar" | "wind" | "farming" | "soaring"
  | "confidence" | "flood" | "outdoor" | "surf";

interface Gabaritos {
  base: readonly [string, string, string];
  fenomeno?: readonly string[];
}

/** Aberturas: {oCity} {oCityL} {emCity} {deCity} {aCity} {divEm} {divDe} {paisEm} {paisDe}
 *  {clima} {mecanica} {enq} {fenomeno}. {mecanica} sempre atrás de subordinada; {fenomeno} só
 *  em aposição entre travessões; {enq} obrigatório. */
const GABARITOS: Record<LusoCityView, Gabaritos> = {
  weather: {
    base: [
      "{oCity} fica {divEm}, {enq}, e o tempo que ali faz responde a um {clima}, em que {mecanica}. É esse regime, e não o dia de hoje, que decide para que lado pende a previsão dos dias seguintes.",
      "O tempo {emCity}, {enq}, segue o clima {divDe}, um {clima}, em que {mecanica}. Sabê-lo vale mais do que um valor isolado para ler a tendência de amanhã e a das semanas à frente.",
      "{oCity} fica {divEm}, {enq}, e o que governa o seu tempo é um {clima}, onde {mecanica}. Uma previsão lê-se melhor contra este pano de fundo do que contra a média {paisDe}.",
    ],
    fenomeno: [
      "{oCity} fica {divEm}, {enq}, e tem uma estação com nome próprio — {fenomeno} — que muda um mês inteiro mais do que dois graus a mais ou a menos. Por baixo está um {clima}, onde {mecanica}.",
    ],
  },
  nowcast: {
    base: [
      "O radar de chuva {deCity}, {enq}, serve para a próxima hora e não para o dia: um aguaceiro tropical nasce e morre em meia hora. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e a diferença entre aguaceiros dispersos e chuva assente vê-se melhor no eco do radar do que numa percentagem, sobretudo sob um {clima}, em que {mecanica}.",
      "Ver chover {emCity}, {enq}, é uma coisa e saber se a célula vem para cá é outra. O clima {divDe} é um {clima}, aquele em que {mecanica}.",
    ],
  },
  pollen: {
    base: [
      "O pólen {deCity}, {enq}, segue menos a floração do que a poeira que o tempo seco levanta, que é o que mais irrita as vias respiratórias nestas latitudes. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e quem tem alergia nota que o pico não cai no mesmo mês todos os anos: depende da chuva da estação anterior e de um {clima}, em que {mecanica}.",
      "A concentração de pólen {emCity}, {enq}, sobe com o ar seco e com vento e cai na primeira chuva séria. Por baixo está o clima {divDe}, um {clima}, em que {mecanica}.",
    ],
  },
  air: {
    base: [
      "A qualidade do ar {emCity}, {enq}, depende tanto do trânsito e das queimadas como do tempo: sem vento, as partículas ficam presas junto ao chão. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o ar que ali se respira muda com a hora e com a estação muito mais do que com o dia da semana, porque vive de um {clima}, onde {mecanica}.",
      "As partículas {emCity}, {enq}, sobem sobretudo na estação seca, quando nada as lava do ar. Entre uma coisa e outra está o clima {divDe}, um {clima}, em que {mecanica}.",
    ],
    fenomeno: [
      "O que mais carrega o ar {emCity}, {enq}, é a estação que a região conhece pelo nome — {fenomeno} — e não o trânsito do dia. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
    ],
  },
  uv: {
    base: [
      "O índice ultravioleta {emCity}, {enq}, está entre os mais altos do mundo por causa da latitude, e não acompanha a sensação de calor. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e a queimadura solar apanha-se às horas do meio-dia mesmo com o céu encoberto, porque a nuvem fina deixa passar a maior parte do ultravioleta. Conta para isso um {clima}, em que {mecanica}.",
      "A radiação ultravioleta {deCity}, {enq}, é forte o ano inteiro e não só no verão. Por baixo está o clima {divDe}, um {clima}, onde {mecanica}.",
    ],
  },
  climate: {
    base: [
      "O clima {deCity}, {enq}, é um {clima}, onde {mecanica}. As normais climatológicas abaixo são a referência contra a qual se mede se um mês foi quente ou chuvoso, e {oCityL} fica {divEm}.",
      "{oCity} fica {divEm}, {enq}, e o que distingue o seu ano médio não é a temperatura mas o reparto da chuva, próprio de um {clima}, em que {mecanica}.",
      "As médias mensais {deCity}, {enq}, desenham o clima {divDe}, um {clima}, aquele em que {mecanica}. É contra esta linha de base que faz sentido ler a chuva acumulada de um mês.",
    ],
  },
  history: {
    base: [
      "O registo do passado {deCity}, {enq}, serve para pôr o dia de hoje em escala, porque só com anos atrás se vê se um mês foi mesmo fora do comum. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e um ano isolado diz pouco sobre um {clima}, onde {mecanica} — por isso a série vale mais do que o recorde.",
      "Comparar meses antigos {emCity}, {enq}, mostra o que a memória não guarda. A variação de ano para ano é grande no clima {divDe}, um {clima}, em que {mecanica}.",
    ],
  },
  longrange: {
    base: [
      "A tendência de longo prazo {deCity}, {enq}, não é uma previsão dia a dia: para além dos dez dias resta o desvio provável face à média. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e a janela mensal lê-se como probabilidade e não como calendário, porque nenhum modelo acerta um dia a semanas de distância sob um {clima}, em que {mecanica}.",
      "Olhar para as semanas seguintes {emCity}, {enq}, é olhar para o sinal e não para o detalhe. O clima {divDe} é um {clima}, aquele em que {mecanica}.",
    ],
  },
  besttime: {
    base: [
      "A melhor altura para uma viagem {aCity}, {enq}, decide-se pela estação da chuva muito mais do que pelo termómetro. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o mês certo depende do que se vai lá fazer, porque o que serve para andar na rua não é o que serve para a praia num {clima}, em que {mecanica}.",
      "Escolher o mês para ir {aCity}, {enq}, é escolher entre a estação seca e a das chuvas. A diferença entre as duas está toda no clima {divDe}, um {clima}, onde {mecanica}.",
    ],
    fenomeno: [
      "Quem escolhe o mês para ir {aCity}, {enq}, faz bem em saber da estação que a região nomeia — {fenomeno} — porque é ela, e não a média, que decide como será a semana. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
    ],
  },
  heat: {
    base: [
      "O calor {emCity}, {enq}, mede-se pelas noites tanto como pelas tardes: é a noite que não arrefece que impede o corpo de recuperar. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e uma onda de calor conta-se em dias seguidos e não em picos isolados, por causa de um {clima}, onde {mecanica}.",
      "O stress térmico {deCity}, {enq}, junta temperatura e vapor de água, e os dois comportam-se de maneira diferente no clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  fire: {
    base: [
      "O risco de queimada {emCity}, {enq}, não vem do calor sozinho, mas de semanas sem chuva, ar seco e vento. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o perigo de fogo sobe antes de a temperatura o anunciar, porque o mato seca ao longo de semanas sob um {clima}, em que {mecanica}.",
      "A perigosidade {deCity}, {enq}, lê-se no estado da vegetação e não no dia de hoje, e esse estado é obra do clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "A estação em que o fogo corre {emCity}, {enq}, é a que a região nomeia — {fenomeno} — e é nela, não nos dias mais quentes, que o risco se concentra. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
    ],
  },
  mountain: {
    base: [
      "Nas serras à volta {deCity}, {enq}, a cota decide mais do que o mês: cada cem metros valem cerca de meio grau. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o tempo nas alturas próximas não é o da cidade, porque a nuvem fica presa na encosta de um {clima}, onde {mecanica}.",
      "A montanha perto {deCity}, {enq}, tem o seu próprio dia, com mais vento, mais frio e mais nevoeiro do que o resto do clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  solar: {
    base: [
      "A produção fotovoltaica {emCity}, {enq}, segue as horas de sol e o ângulo com que ele chega, e nestas latitudes esse ângulo é dos melhores do mundo. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o que separa um bom mês solar de um mau não é a temperatura mas a nebulosidade, própria de um {clima}, em que {mecanica}.",
      "O rendimento de um painel {emCity}, {enq}, cai com o calor extremo tanto quanto com a nuvem, e os dois chegam juntos no clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  wind: {
    base: [
      "O vento {emCity}, {enq}, tem um ciclo diário mais vincado do que a temperatura: fraco de manhã, firme à tarde. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e as rajadas contam mais do que a média, porque é a rajada que derruba o que estava de pé num {clima}, em que {mecanica}.",
      "A direção do vento {emCity}, {enq}, diz mais sobre o dia do que a sua força, porque é ela que traz ar do mar ou do interior. O clima {divDe} é um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "O regime de vento que marca o ano {emCity}, {enq}, tem nome próprio — {fenomeno} — e é ele que separa uma metade do ano da outra. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
    ],
  },
  farming: {
    base: [
      "A meteorologia agrícola {emCity}, {enq}, gira em torno de duas datas que mudam de ano para ano: a abertura das chuvas e o fim delas. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e a janela de sementeira depende tanto da água no solo como da chuva do dia, e manda nas duas um {clima}, em que {mecanica}.",
      "Para uma parcela à volta {deCity}, {enq}, é o calendário do clima {divDe} que decide, um {clima}, aquele em que {mecanica}.",
    ],
  },
  soaring: {
    base: [
      "O voo a vela à volta {deCity}, {enq}, vive das térmicas, e as térmicas vivem do contraste entre um solo que aquece e ar fresco por cima. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o tecto do dia adivinha-se de manhã, pela rapidez com que a inversão da noite se desfaz sob um {clima}, em que {mecanica}.",
      "As condições de voo à volta {deCity}, {enq}, seguem o clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  confidence: {
    base: [
      "A fiabilidade de uma previsão {emCity}, {enq}, depende da situação tanto como do prazo, e a rede de observação destas latitudes é mais esparsa do que a europeia. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e o que separa os modelos é quase sempre o que o relevo local faz a uma massa de ar que um {clima}, em que {mecanica}, já preparou.",
      "O que torna uma previsão fiável ou não {emCity}, {enq}, é o tipo de tempo e não o número de dias. O clima {divDe} é um {clima}, aquele em que {mecanica}.",
    ],
  },
  flood: {
    base: [
      "O risco de cheia {emCity}, {enq}, depende do que as bacias a montante já receberam: em solo saturado uma chuva normal chega onde em solo seco não faria nada. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e uma subida das águas lê-se no estado das linhas de água antes de se ler no céu, sob um {clima}, em que {mecanica}.",
      "As cheias à volta {deCity}, {enq}, seguem a estação da chuva do clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
    fenomeno: [
      "A época em que a água sobe {emCity}, {enq}, é a que a região nomeia — {fenomeno} — e é por isso que a cheia tem calendário e não só meteorologia. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
    ],
  },
  outdoor: {
    base: [
      "Para uma saída à volta {deCity}, {enq}, o que conta é o encadeamento das horas e a janela seca, não a média do dia. {oCity} fica {divEm}, num {clima}, onde {mecanica}.",
      "{oCity} fica {divEm}, {enq}, e uma boa hora para estar na rua depende de um {clima}, em que {mecanica}.",
      "Andar a pé, correr ou pedalar à volta {deCity}, {enq}, planeia-se pelo vale de calor ou pelo de chuva do dia, conforme a estação do clima {divDe}, um {clima}, aquele em que {mecanica}.",
    ],
  },
  // ── O MAR ─────────────────────────────────────────────────────────────────────────────────
  //
  // Esta camada NÃO tem medição própria de Trends para o mar — os seis países não dão volume
  // suficiente para separar fórmulas, e inventar uma ordem a partir de três valores seria
  // adivinhar. Fica por isso o vocabulário que os dois mercados medidos TÊM em comum (o mar, a
  // maré, a ondulação, a temperatura da água) e fica de fora tudo o que neles divergiu: nem o
  // plural português «marés» nem o singular brasileiro em exclusivo, nem «previsão de ondas»,
  // que em Portugal vale 0,1 e no Brasil 1,0.
  //
  // 45 das 109 fichas são de beira-mar; 35 têm mesmo estado do mar, quase todas angolanas (26)
  // — a costa de Angola é, nesta camada, o litoral que conta.
  surf: {
    base: [
      "O mar {emCity}, {enq}, lê-se por três coisas: a maré, que sobe e desce duas vezes por dia, a ondulação, que vem de longe, e o vento local. Em fundo, um {clima}, onde {mecanica}.",
      "As ondas que chegam {aCity}, {enq}, nascem longe de onde quebram, e um dia de céu limpo pode trazer ondulação grande. {oCity} fica {divEm}, sob um {clima}, em que {mecanica}.",
      "A temperatura da água {emCity}, {enq}, não acompanha a do ar e varia menos ao longo do ano do que a praia faria supor. Por baixo está um {clima}, onde {mecanica}.",
    ],
    fenomeno: [
      "{oCity} fica {divEm}, {enq}, e tem uma estação com nome próprio — {fenomeno} — que marca a ondulação e o vento, não só o céu. Em fundo, um {clima}, onde {mecanica}.",
    ],
  },
};

export function lusoCityCopy(view: LusoCityView, lang: string, place: LusoCidadeRef): string | undefined {
  if (!ehPaginaLuso(lang, place.countryCode)) return undefined;
  const f = lusoCidadeFactos(place);
  if (!f) return undefined;
  return (
    lusoGabarito(view, localizedCity(place.name, "pt", place.countryCode), f, `${place.slug ?? place.name}|${view}`) ??
    undefined
  );
}

/** O desenho nu, sem a porta — para o guarda. */
export function lusoGabarito(
  view: LusoCityView,
  city: string,
  f: LusoCidadeFactos,
  semente: string,
): string | null {
  const pool = GABARITOS[view];
  if (!pool) return null;
  // A vista do mar so existe a beira-mar: sem `agua: "mar"` esta camada nao escreve nada.
  if (view === "surf" && f.agua !== "mar") return null;
  const todos = f.fenomeno ? [...pool.base, ...(pool.fenomeno ?? [])] : [...pool.base];
  const t = todos[stableHash(semente) % todos.length];
  const vals: Record<string, string | undefined> = {
    city,
    oCity: comArtigo(city, f.art, true),
    oCityL: comArtigo(city, f.art, false),
    emCity: comPrep("em", city, f.art),
    deCity: comPrep("de", city, f.art),
    aCity: comPrep("a", city, f.art),
    divEm: divEm(f),
    divDe: divDe(f),
    paisEm: paisEm(f.pais),
    paisDe: paisDe(f.pais),
    clima: CLIMA_LUSO_NOME[f.clima],
    mecanica: ((LUSO_CITY_VIEWS.indexOf(view) + stableHash(f.enq)) % 2 === 0
      ? CLIMA_LUSO_MEC
      : CLIMA_LUSO_MEC_2)[f.clima],
    enq: f.enq,
    fenomeno: f.fenomeno,
  };
  return t.replace(/\{(\w+)\}/g, (m, k: string) => vals[k] ?? m);
}

/**
 * As perguntas da FAQ para estes seis países.
 *
 * A primeira é a mesma que o Google faz em Portugal e no Brasil — «Qual é o tipo de clima
 * de …?» — e a única que uma tabela de tipos sabe responder sem citar um número que muda.
 *
 * A segunda é o fenómeno, e é aqui que esta camada diz o que nenhuma tradução diz: o cacimbo
 * angolano, a época ciclónica do canal de Moçambique, a bruma seca cabo-verdiana, a gravana
 * são-tomense.
 *
 * A terceira é a água, e divide-se como no Brasil: no mar a pergunta é de banho, no rio é de
 * cheia. Em Soyo o Congo entra no oceano; em Tete o Zambeze sobe metros. Dar-lhes a resposta
 * do mar seria dizer uma coisa sem sentido.
 */
export function lusoCityFaq(
  lang: string,
  place: LusoCidadeRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!ehPaginaLuso(lang, place.countryCode)) return [];
  const f = lusoCidadeFactos(place);
  if (!f) return [];
  const nome = cityLoc ?? localizedCity(place.name, "pt", place.countryCode);
  const suj = comArtigo(nome, f.art, true);
  const em = comPrep("em", nome, f.art);
  const de = comPrep("de", nome, f.art);
  const clima = CLIMA_LUSO_NOME[f.clima];
  const mec = CLIMA_LUSO_MEC[f.clima];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Qual é o tipo de clima ${de}?`,
      a: `Um ${clima}. É o regime em que ${mec}. ${suj} fica ${divEm(f)}, ${f.enq}, e é a essa escala que se calculam as normais climatológicas contra as quais faz sentido comparar um dia — comparar com a média ${paisDe(f.pais)} diria pouco, porque num país destes o litoral e o interior alto têm climas diferentes.`,
    },
  ];
  if (f.fenomeno) {
    faq.push({
      q: `O que é ${f.fenomeno} ${em}?`,
      a: `É o nome que a região dá à estação que mais marca o ano por aqui — ${f.fenomeno} — e é um facto de calendário antes de ser de meteorologia: repete-se todos os anos nas mesmas semanas. ${suj} fica ${divEm(f)}, ${f.enq}, e é contra o pano de fundo de um ${clima} que ela age, aquele em que ${mec}.`,
    });
  }
  if (f.agua === "mar") {
    faq.push({
      q: `Qual é a temperatura da água do mar ${em}?`,
      a: `A água segue o ar com um a dois meses de atraso, e nestas latitudes a variação ao longo do ano é pequena — bem menor do que a que um europeu espera. ${suj} fica ${divEm(f)}, ${f.enq}, e o que mais mexe com a temperatura da água aqui não é o mês do calendário mas a corrente que passa ao largo, que pode arrefecer a costa inteira enquanto o ar continua quente.`,
    });
  }
  if (f.agua === "rio") {
    faq.push({
      q: `O rio ${em} sobe muito ao longo do ano?`,
      a: `Sobe, e é essa a pergunta que importa aqui. O nível de um grande rio acompanha a chuva da bacia inteira, que pode estar a centenas de quilómetros, e por isso continua a subir depois de ter parado de chover na própria cidade. ${suj} fica ${divEm(f)}, ${f.enq}, de maneira que a cheia e a vazante marcam o ano mais do que a temperatura marca.`,
    });
  }
  return faq;
}

export const LUSO_CITY_VIEWS = Object.keys(GABARITOS) as LusoCityView[];
export const LUSO_CITY_GABARITOS: Readonly<Record<LusoCityView, Gabaritos>> = GABARITOS;
