// PARÁGRAFO PORTUGUÊS PARA AS PRAIAS PORTUGUESAS — /pt/beach-weather/<slug>.
//
// Irmão de pt-city-copy.ts (localidades) com a mesma porta de duas metades — língua portuguesa
// E país Portugal — e outra CHAVE, que não é um detalhe: as páginas de praia selam-se com o
// slug curado de `lib/travel-data` (BEACHES) e não com o slug do armazém de lugares. Lagos,
// Cascais, Nazaré, Peniche, Tavira, Sesimbra e Figueira da Foz estão nas duas tabelas e não
// querem dizer o mesmo: a linha de lugar fala de uma vila com milhares de habitantes, esta
// linha fala do areal. É a razão pela qual a camada neerlandesa separou nl-city-copy de
// nl-beach-copy e a espanhola fez o mesmo; aqui pesa mais, porque SETE destas trinta e sete
// linhas levam o nome de uma povoação inteira e duas levam o nome de uma ilha.
//
// ── O QUE A PESQUISA PORTUGUESA PEDE DO MAR, MEDIDO A 08.10.2026 ───────────────────────────
//
// Google Trends Portugal, média de doze meses, num único grupo para que os valores se possam
// comparar entre si:
//
//     ondas                           60,2
//     marés                           37,1
//     maré                            21,2
//     temperatura do mar              16,4
//     tempo na praia                   4,6
//
// e contra as fórmulas que o reflexo sugeria: «previsão de ondas» 0,1 · «previsão do surf» 0,0
// · «altura das ondas» 0,0. As três não existem como pesquisa, ainda que a SERP esteja cheia
// delas — a Surfguru titula «Previsão de Ondas e Vento», a Windy.app «vento, ondas e previsão
// do tempo». Um título de concorrente não é uma pesquisa.
//
// A SERP de «tempo na praia de carcavelos» confirma e acrescenta duas coisas. Primeira, a
// FÓRMULA do título é «Tempo na praia <nome>» (Tutiempo) com o CONCELHO ou o DISTRITO atrás
// («Praia de Carcavelos, Lisboa» na Foreca, «Carcavelos, Oeiras» no otempo.pt, «Informação
// para a praia: Carcavelos, Cascais» no IPMA) — a mesma entidade que a camada de localidades
// já carrega. Segunda, as pesquisas relacionadas são «Temperatura mar Carcavelos», «Tempo
// carcavelos 14 dias», «Tempo carcavelos ipma», «Meteorologia carcavelos hoje». O IPMA aparece
// duas vezes, e é por aí que passa o vocabulário do aviso em Portugal.
//
// ── O QUE JÁ HAVIA, E QUE NÃO SE DEVE CONFUNDIR COM ISTO ───────────────────────────────────
//
//   beach-desc-overrides   Estas praias já têm uma frase-guia escrita à mão em português. É uma
//                          frase de POSTAL — falésias de arenito dourado, vila piscatória,
//                          Reserva Mundial de Surf — e não diz nada do tempo nem do mar. Esta
//                          camada não a repete; o guardião mede a sobreposição de cada
//                          parágrafo com a frase-guia DA SUA praia e exige que fique baixa.
//   cityVerticalContext    Geometria solar calculada da latitude. É um gabarito e comporta-se
//                          como tal: duas praias à mesma latitude recebem a mesma frase.
//
// ── O ACESSO VAI REPARTIDO À MÃO, E A RAZÃO É UMA MEDIDA ───────────────────────────────────
//
// «Areia fina, água rasa, bom para famílias» serve a vinte destas trinta e sete. Por isso o
// acesso são DOIS campos e não um, como na camada espanhola, e cada um responde a uma pergunta
// diferente: `rasgo` à FÍSICA do sítio (para onde olha a enseada, de onde vem a areia, que
// relevo há atrás, como se porta a água) e `matiz` ao CALENDÁRIO (quando roda o vento, em que
// mês está o máximo da água, quando cai a chuva do ano).
//
// ── A COSTA É UM CAMPO DA LINHA, PORQUE SÃO TRÊS MARES DIFERENTES ──────────────────────────
//
// E esta é a medida que mais separa estas praias umas das outras:
//
//   `oeste`   A costa atlântica, de Vila do Conde a Sagres. Manda a NORTADA, e com ela o
//             AFLORAMENTO COSTEIRO: o vento de norte empurra a água de superfície para o largo
//             e deixa subir a água fria do fundo. É o mecanismo pelo qual a água de agosto fica
//             nos dezasseis ou dezassete graus com o ar a vinte e oito, e é a resposta
//             portuguesa a «temperatura do mar» — que nenhum outro mercado tem assim. A maré
//             corre dois a três metros e meio e move a linha de água dezenas de metros.
//   `sul`     O Sotavento e o Barlavento algarvios, mais Sesimbra e o Portinho da Arrábida,
//             que olham a sul atrás de serra. O afloramento NÃO entra aqui, e por isso a água
//             é vários graus mais quente; a ondulação chega filtrada e o vento que conta é o
//             levante.
//   `ilha`    Madeira, Porto Santo e Açores. Sem afloramento: a água move-se entre dezoito e
//             vinte e três graus os doze meses, com o máximo em SETEMBRO e não em agosto, e a
//             ondulação grande vem de tempestades a milhares de quilómetros.
//
// Preenche-se à mão e NUNCA se deduz do `entorno`: uma regex por «sul» apanha também «a serra
// fecha o norte», e uma por «Algarve» apanha a linha da região inteira.
import { stableHash } from "@/lib/seo/stable-hash";

export interface PtPraiaFicha {
  /** Um grupo PREPOSICIONAL que situa a praia, pronto para ir atrás de «A praia fica».
   *  Nunca uma oração, nunca um verbo conjugado, nunca o nome da própria praia — e nunca uma
   *  paisagem sem ponto de referência: «numa baía aberta» não responde ONDE fica. */
  entorno: string;
  /** A FÍSICA do sítio, oração principal em minúscula e sem ponto final, para ir atrás de dois
   *  pontos ou de uma vírgula. Um MECANISMO antes de uma cifra: o relevo, o rumo e a
   *  profundidade são verdade em cada passo do robô; uma temperatura concreta não. */
  rasgo: string;
  /** O CALENDÁRIO do sítio, com as mesmas regras de forma e outro acesso. */
  matiz: string;
  /** O vento regional COM o seu artigo («a nortada», «o levante»). Leva o artigo posto porque
   *  só aparece em aposição entre travessões: assim nenhuma preposição fica à frente e nenhum
   *  verbo atrás, que é o que quebra a concordância entre um plural e um singular. */
  vento?: string;
  /** Qual dos três mares. Ver o cabeçalho; preenche-se à mão. */
  costa: "oeste" | "sul" | "ilha";
}

/** Chaves: o slug curado de `lib/travel-data` (BEACHES), em minúsculas. */
export const PT_PRAIAS: Readonly<Record<string, PtPraiaFicha>> = {
  // ── A LINHA DA REGIÃO ─────────────────────────────────────────────────────────────────────
  // Fala do litoral inteiro e nunca de uma praia em particular — as outras vinte e uma do
  // Algarve têm página própria, e Albufeira fica a trinta quilómetros desta coordenada.
  "algarve": {
    costa: "sul",
    entorno: "ao longo dos cento e cinquenta quilómetros de litoral algarvio, entre a foz do Guadiana e o cabo de São Vicente",
    rasgo: "a serra do Caldeirão fecha o norte e deixa a faixa costeira ao abrigo do vento do interior, de modo que é a brisa de mar que manda nas tardes de verão",
    matiz: "a água é aqui vários graus mais quente do que na costa oeste, porque o afloramento que arrefece o Atlântico português não entra na costa sul",
    vento: "o levante",
  },

  // ── BARLAVENTO ALGARVIO ───────────────────────────────────────────────────────────────────
  "lagos": {
    costa: "sul",
    entorno: "na baía do Barlavento algarvio, onde a costa de falésias dá lugar ao areal contínuo da Meia Praia",
    rasgo: "a ponta da Piedade avança para o mar e abriga a baía do vento de oeste, o que explica que o mar esteja liso aqui com dois metros a quebrar do outro lado do cabo",
    matiz: "o vento de leste seca o ar no verão e mantém a água morna junto à praia; com nortada forte entra água fria pela ponta em dois dias",
    vento: "o levante",
  },
  "praia-do-camilo": {
    costa: "sul",
    entorno: "numa enseada estreita entre falésias de arenito a oeste de Lagos, com a descida feita por uma escada de madeira",
    rasgo: "duas paredes de rocha fecham o areal pelos lados e deixam entrar pouca ondulação, de modo que a água está quase sempre mais calma do que na praia aberta ao lado",
    matiz: "o areal é pequeno e a maré cheia reduz-o a metade, de maneira que a hora conta aqui mais do que o dia",
  },
  "praia-da-marinha": {
    costa: "sul",
    entorno: "no litoral de Lagoa, no trecho de falésia talhada que vai do Carvoeiro a Benagil",
    rasgo: "a rocha calcária ergue-se vinte metros acima da areia e fecha o areal pelos dois lados, o que o abriga do vento mas também lhe tira o sol mais cedo que à praia aberta",
    matiz: "a maré alta reduz o areal a uma faixa estreita no sopé da falésia, e é por isso que a hora da maré decide a visita",
  },
  "benagil-beach": {
    costa: "sul",
    entorno: "numa pequena enseada da costa de Lagoa, ao lado da gruta com a abertura no teto",
    rasgo: "o mar escavou a rocha por baixo e abriu uma câmara com entrada só pela água, pelo que o acesso depende de a ondulação estar baixa e não de o céu estar limpo",
    matiz: "o mar calmo é de maio a setembro; no inverno a mesma entrada fica intransitável semanas inteiras",
  },
  "carvoeiro": {
    costa: "sul",
    entorno: "numa enseada de falésia no concelho de Lagoa, com a vila a descer em degraus até à areia",
    rasgo: "as falésias partem esta costa em areais curtos, cada um com o seu próprio abrigo, de modo que duas praias a um quilómetro de distância não têm o mesmo mar no mesmo dia",
    matiz: "o máximo da água do mar chega em agosto e setembro, um mês depois do máximo do sol",
  },
  "portimao-praia-da-rocha": {
    costa: "sul",
    entorno: "na margem oeste da foz do Arade, no centro do Barlavento algarvio",
    rasgo: "o molhe do porto de Portimão prende a areia que a corrente traz de leste e mantém o areal largo, enquanto a falésia atrás dele corta o vento de terra",
    matiz: "o levante de verão sopra ao longo da praia e não contra ela, pelo que o areal fica ao abrigo quando o vento é mais forte",
    vento: "o levante",
  },
  "praia-de-sao-rafael": {
    costa: "sul",
    entorno: "no trecho de costa recortada entre a Galé e a marina, no litoral central algarvio",
    rasgo: "os pináculos que saem do fundo à frente do areal partem o mar antes de ele chegar à areia, e é esse anteparo que mantém a profundidade quase igual junto à margem",
    matiz: "o areal reduz-se com a maré cheia, e o que fica a descoberto na vazante é o mesmo anteparo que a resguarda",
  },
  "albufeira": {
    costa: "sul",
    entorno: "no centro do litoral algarvio, numa costa de falésias de arenito cortada por enseadas sucessivas",
    rasgo: "o areal da baía está encaixado entre dois esporões de rocha que o protegem da ondulação de sudoeste, a única que chega com força a esta costa",
    matiz: "os dias de mar mexido são de inverno e vêm sempre de sudoeste; no verão a ondulação chega filtrada pela costa",
  },
  "praia-da-falesia": {
    costa: "sul",
    entorno: "no litoral de Olhos de Água, ao pé de uma parede de arenito que corre sem interrupção por seis mil metros",
    rasgo: "a parede corre paralela ao areal e tapa o vento de norte em toda a sua extensão, o que torna este um dos trechos algarvios mais resguardados nas tardes de nortada",
    matiz: "a areia solta da falésia alimenta a praia o ano inteiro, e é nos temporais de inverno que ela recua e volta",
  },
  "vilamoura": {
    costa: "sul",
    entorno: "no litoral central do Algarve, ao lado da maior marina artificial do país",
    rasgo: "os dois molhes da marina interrompem a corrente que corre junto à costa e a areia acumula-se a oeste deles, de modo que o areal não é igual dos dois lados da entrada",
    matiz: "a brisa de mar entra a partir do meio-dia de abril a setembro e é ela que torna a tarde suportável quando o interior passa dos trinta e cinco graus",
  },

  // ── SOTAVENTO ALGARVIO E RIA FORMOSA ──────────────────────────────────────────────────────
  "tavira": {
    costa: "sul",
    entorno: "no Sotavento algarvio, atrás do cordão de ilhas-barreira da ria Formosa",
    rasgo: "uma ilha de areia separa a praia do continente e as marés enchem e vazam a ria por entre os canais duas vezes por dia, de modo que a corrente nas barras é mais forte do que a ondulação",
    matiz: "no verão a água dentro da ria passa dos vinte e cinco graus, muito acima da do mar aberto do outro lado da ilha",
  },
  "praia-do-barril": {
    costa: "sul",
    entorno: "na ilha de Tavira, onde o acesso se faz por uma passadeira sobre a ria e por um comboio antigo",
    rasgo: "uma duna contínua separa a ria do oceano e a praia fica do lado de fora, exposta à ondulação, enquanto a água morna da ria fica do lado de dentro",
    matiz: "o vento do fim da tarde vira de mar para terra quando a ria arrefece primeiro do que o areal",
  },
  "ilha-deserta-faro": {
    costa: "sul",
    entorno: "na ponta sul da ria Formosa, na ilha mais exterior do cordão e sem uma casa em toda a extensão",
    rasgo: "é a terra mais a sul de Portugal continental e não tem relevo nenhum atrás de si, pelo que o vento atravessa a ilha de um lado ao outro sem encontrar obstáculo",
    matiz: "o acesso depende do barco e o barco depende da maré, pelo que aqui a tabela das marés manda mais do que a previsão do céu",
  },

  // ── A COSTA OESTE DO ALGARVE E O ALENTEJO ─────────────────────────────────────────────────
  "sagres": {
    costa: "oeste",
    entorno: "na ponta sudoeste da Europa, onde a costa oeste encontra a costa sul num ângulo quase recto",
    rasgo: "duas costas a um quilómetro de distância: com nortada o Tonel fica desfeito e a Mareta lisa, e basta mudar de lado da vila para mudar de mar",
    matiz: "o afloramento é aqui mais forte do que em qualquer outro ponto do país, e em pleno agosto a água pode ficar nos dezasseis graus",
    vento: "a nortada",
  },
  "praia-da-cordoama": {
    costa: "oeste",
    entorno: "a oeste de Vila do Bispo, ao fundo de uma estrada de terra batida sem povoação pelo meio",
    rasgo: "nenhum cabo trava aqui o mar que vem do largo e o fundo cai depressa junto à areia, o que torna a corrente de retorno mais forte do que a onda faria supor",
    matiz: "o nevoeiro da manhã é frequente de maio a agosto e levanta a meio da manhã quando a nortada começa",
    vento: "a nortada",
  },
  "praia-do-amado": {
    costa: "oeste",
    entorno: "na Carrapateira, numa baía aberta a noroeste entre dois promontórios de xisto",
    rasgo: "o fundo de areia muda de forma de uma maré para a outra e com ele mudam os bancos onde a onda quebra, e é essa instabilidade que faz a praia funcionar com ondulações de alturas diferentes",
    matiz: "o vento de norte entra a partir do meio-dia quase todos os dias de verão e desfaz o mar da tarde",
    vento: "a nortada",
  },
  "praia-da-bordeira": {
    costa: "oeste",
    entorno: "a norte da Carrapateira, onde a ribeira chega ao mar por entre um campo de dunas",
    rasgo: "a duna avança sobre a ribeira e fecha-lhe a foz no verão, de modo que a lagoa que se forma por dentro tem água muito mais quente do que o oceano a vinte metros dela",
    matiz: "as chuvas de inverno abrem a foz outra vez, e é por isso que a mesma praia tem uma lagoa em agosto e um rio em fevereiro",
  },
  "praia-da-amoreira": {
    costa: "oeste",
    entorno: "no concelho mais ocidental do Algarve, entre a Arrifana e Odeceixe, onde uma ribeira corta o areal",
    rasgo: "a corrente de água doce corre encostada à duna e deixa duas temperaturas lado a lado, a de dentro morna e a de fora a do oceano aberto",
    matiz: "a maré decide qual das duas águas manda: na enchente o mar sobe o rio, na vazante o rio corta a praia ao meio",
  },
  "odeceixe": {
    costa: "oeste",
    entorno: "num vale encaixado da costa vicentina, à saída da ribeira de Seixe",
    rasgo: "a praia fica num vale encaixado entre duas encostas altas, o que lhe dá abrigo do vento que desfaz as praias abertas a norte e a sul dela",
    matiz: "o nevoeiro do verão alentejano entra por este vale de manhã e fica preso mais tempo do que em praia aberta",
  },
  "zambujeira-do-mar": {
    costa: "oeste",
    entorno: "no litoral alentejano, num patamar de falésia a vinte metros acima do areal",
    rasgo: "a falésia desta costa é recta e sem cabos durante quilómetros, de modo que não há aqui nenhum abrigo natural de vento — a praia tem o mar que o largo lhe manda",
    matiz: "é uma das costas mais ventosas do país no verão, e o vento levanta-se cedo e cai ao anoitecer",
    vento: "a nortada",
  },
  "comporta": {
    costa: "oeste",
    entorno: "numa restinga de areia a sul de Setúbal, entre o estuário do Sado e o oceano",
    rasgo: "são dezenas de quilómetros de duna contínua sem uma rocha pelo meio, pelo que o areal se desloca com o vento em vez de ficar preso entre cabos",
    matiz: "a nortada de verão sopra ao longo da costa e arrasta a areia seca pelo areal nas horas da tarde",
    vento: "a nortada",
  },

  // ── ARRÁBIDA E ESTUÁRIO DO TEJO ───────────────────────────────────────────────────────────
  "portinho-da-arrabida": {
    costa: "sul",
    entorno: "ao pé da serra da Arrábida, numa enseada virada a sul com a montanha de quinhentos metros atrás",
    rasgo: "a serra tapa por completo o vento de norte e a enseada abre para dentro da baía de Setúbal, de modo que o mar aqui é mais calmo e mais claro do que em qualquer praia da costa oeste",
    matiz: "a água é vários graus mais quente do que a vinte quilómetros a oeste, porque a serra e a orientação a sul deixam o afloramento de fora",
  },
  "sesimbra": {
    costa: "sul",
    entorno: "numa baía da costa sul da Arrábida, com a vila encaixada entre o mar e a encosta",
    rasgo: "a encosta fecha a baía pelo norte e pelo oeste e deixa-a aberta só a sul, pelo que a ondulação do Atlântico chega filtrada e a frota de pesca sai com mar que fecharia o Guincho",
    matiz: "nos dias de nortada forte a diferença de temperatura da água entre esta baía e o outro lado da serra chega a vários graus",
  },
  "praia-do-guincho": {
    costa: "oeste",
    entorno: "a oeste de Cascais, ao pé da serra de Sintra e já virada ao Atlântico aberto",
    rasgo: "a serra desvia a nortada e canaliza-a sobre o areal, o que faz desta uma das praias mais ventosas do país e a razão pela qual nela se correm provas de vela e de windsurf",
    matiz: "o vento é mais forte à tarde e no verão do que no inverno, ao contrário da ondulação, que é maior de novembro a março",
    vento: "a nortada",
  },
  "cascais": {
    costa: "sul",
    entorno: "na boca do Tejo, no ponto onde a costa deixa de olhar a sul e passa a olhar a oeste",
    rasgo: "a serra de Sintra corta a nortada pelo norte e deixa esta baía abrigada, enquanto a praia do outro lado da serra, a seis quilómetros, recebe o vento inteiro",
    matiz: "a nortada levanta-se perto do meio-dia no verão e cai ao anoitecer: aqui o vento da tarde é a regra e não a excepção",
    vento: "a nortada",
  },
  "praia-da-adraga": {
    costa: "oeste",
    entorno: "a norte do cabo da Roca, ao fundo de uma ravina que desce de Almoçageme até ao mar",
    rasgo: "rochedos soltos saem da areia à frente do areal e quebram a ondulação em duas, o que torna a corrente junto à praia mais forte do que a onda faria supor",
    matiz: "o sol desaparece atrás da falésia muito antes do poente, pelo que a tarde acaba aqui mais cedo do que no relógio",
  },
  "praia-da-ursa": {
    costa: "oeste",
    entorno: "logo a norte do cabo da Roca, ao pé da falésia mais alta da costa portuguesa, com acesso só por um carreiro",
    rasgo: "a falésia tem aqui cerca de cem metros e cai direita ao mar, de modo que o areal é estreito e a maré cheia o cobre quase por inteiro",
    matiz: "o nevoeiro que sobe a falésia é obra da água fria do afloramento e fecha-se de repente, mesmo em dias de céu limpo no interior",
  },

  // ── A COSTA DE PENICHE E DA NAZARÉ ────────────────────────────────────────────────────────
  "ericeira": {
    costa: "oeste",
    entorno: "numa costa de recifes a noroeste de Lisboa, com a vila no alto da falésia",
    rasgo: "o fundo de rocha a pouca profundidade levanta a ondulação de repente em vez de a deixar subir devagar, e é esse degrau que faz a onda quebrar sempre no mesmo sítio",
    matiz: "a ondulação longa de noroeste é de outubro a março; no verão o mar chega curto e a nortada é o que decide o dia",
    vento: "a nortada",
  },
  "peniche": {
    costa: "oeste",
    entorno: "numa península que avança para o Atlântico, com praias viradas para norte e para sul ao mesmo tempo",
    rasgo: "o cabo Carvoeiro separa duas exposições opostas: quando o vento de norte desfaz um dos lados, o outro fica a favor, e por isso há quase sempre uma praia a funcionar",
    matiz: "o nevoeiro do verão é obra do afloramento — a água fria condensa o ar húmido logo acima dela e a névoa entra pela península ao amanhecer",
    vento: "a nortada",
  },
  "baleal": {
    costa: "oeste",
    entorno: "numa ilha ligada à terra por uma língua de areia, a norte de Peniche",
    rasgo: "a istmo tem praia dos dois lados e cada um recebe um mar diferente no mesmo dia, de modo que a escolha entre eles se faz pelo rumo do vento e não pela hora",
    matiz: "nos temporais de inverno o mar passa por cima da língua de areia, e é esse galgamento que lhe muda a forma de ano para ano",
    vento: "a nortada",
  },
  "nazare": {
    costa: "oeste",
    entorno: "numa baía aberta a norte de Lisboa, com o canhão submarino a chegar quase à linha de rebentação",
    rasgo: "um desfiladeiro submerso de milhares de metros de fundo encosta à costa e concentra num ponto a energia que a ondulação trazia espalhada, e é esse funil que explica a altura das ondas do Norte",
    matiz: "as ondas grandes são de inverno, de outubro a março, quando as depressões do Atlântico norte geram a ondulação longa que o canhão amplifica",
  },
  "figueira-da-foz": {
    costa: "oeste",
    entorno: "na foz do Mondego, no litoral centro, com a serra da Boa Viagem a fechar o norte da baía",
    rasgo: "o molhe norte do porto travou a areia que a corrente trazia do norte e deixou um areal de largura invulgar, o que faz a distância da marginal à água ser aqui maior do que em qualquer outra praia do país",
    matiz: "a nortada entra a partir do meio-dia quase todos os dias de verão, e é por isso que o abrigo de vento conta aqui mais do que a sombra",
    vento: "a nortada",
  },
  "costa-nova": {
    costa: "oeste",
    entorno: "no cordão dunar a sul de Aveiro, entre a ria e o oceano, com os palheiros listados na frente",
    rasgo: "a praia é uma faixa de areia com água dos dois lados e a barra de Aveiro, logo a norte, deixa passar a corrente de maré que enche e vaza a ria inteira",
    matiz: "a nortada deste trecho é das mais constantes do país no verão, e o nevoeiro da manhã entra pela ria antes de entrar pela praia",
    vento: "a nortada",
  },

  // ── AS ILHAS ──────────────────────────────────────────────────────────────────────────────
  "madeira": {
    costa: "ilha",
    entorno: "numa ilha vulcânica a seiscentos quilómetros da costa africana, com montanhas acima dos mil e oitocentos metros",
    rasgo: "o relevo divide a ilha em duas: o norte recebe a nuvem que o nordeste empurra contra a encosta e o sul fica à sombra dela, de modo que chove num lado enquanto o outro está ao sol",
    matiz: "a água move-se entre os dezoito e os vinte e três graus ao longo do ano, e o máximo chega em setembro e não em agosto",
  },
  "porto-santo": {
    costa: "ilha",
    entorno: "numa ilha baixa a quarenta quilómetros a nordeste do Funchal, sem nenhum relevo acima dos quinhentos metros",
    rasgo: "não há aqui montanha que faça sombra de chuva nem que trave o vento, pelo que a ilha recebe o tempo que o oceano lhe traz e o recebe igual de um extremo ao outro",
    matiz: "chove pouco e quase só entre novembro e fevereiro; o resto do ano é seco, e é essa seca que a distingue da ilha vizinha",
  },
  "azores-ponta-delgada": {
    costa: "ilha",
    entorno: "na costa sul de São Miguel, a meio do Atlântico norte e a mil e quinhentos quilómetros do continente",
    rasgo: "o anticiclone que leva o nome do arquipélago manda nos dias calmos, e quando ele sai do lugar as depressões entram sem encontrar nenhuma terra pelo caminho",
    matiz: "a ondulação grande chega de noroeste no inverno, gerada por tempestades a milhares de quilómetros, e o máximo da água do mar é em setembro",
  },
};

/** Para o guardião: as chaves em cru. */
export const PT_PRAIA_CHAVES = Object.keys(PT_PRAIAS);

// ── OS GABARITOS ────────────────────────────────────────────────────────────────────────────
//
// Quatro grupos. BASE serve as três costas; os outros três entram só na sua. A escolha pende do
// slug e não da costa, de modo que duas praias vizinhas da mesma costa não abrem igual.
//
// `{rasgo}` e `{matiz}` entram sempre atrás de dois pontos, de uma vírgula ou de um travessão,
// nunca no princípio de uma oração — é a mesma regra de `{mecanica}` nas camadas de localidades,
// e serve para que nenhuma delas precise de concordar com o que vem antes.

const BASE: readonly string[] = [
  "A praia fica {entorno}. O que a distingue é a física do sítio: {rasgo}. E há um traço de calendário que vale a pena saber antes de escolher o dia — {matiz}.",
  "{praia} fica {entorno}, e para ler a previsão aqui conta menos o número do que o sítio: {rasgo}. Pelo calendário, {matiz}.",
  "Do mar {entorno}, as ondas e as marés contam mais do que o céu, e por uma razão de forma: {rasgo}. A isso junta-se um traço do ano — {matiz}.",
];

const OESTE: readonly string[] = [
  "A água do mar {entorno} não acompanha a do ar, e a culpa é do afloramento costeiro: o vento de norte empurra a água de superfície para o largo e deixa subir a fria do fundo, pelo que em pleno agosto o mar pode ficar dez graus abaixo do ar. Quanto ao sítio, {rasgo}.",
  "{praia} fica {entorno}, nesta costa atlântica em que a maré corre dois a três metros e meio e move a linha de água dezenas de metros entre a vazante e a enchente. O que a torna diferente das vizinhas: {rasgo}.",
  "As ondas que chegam {entorno} nascem longe de onde quebram — uma ondulação de noroeste atravessa o Atlântico com bom tempo por cima dela, de modo que um dia sem vento pode trazer mar grande. E aqui, {rasgo}.",
];

const SUL: readonly string[] = [
  "A água {entorno} é vários graus mais quente do que na costa oeste do país, porque o afloramento que arrefece o Atlântico português não entra na costa virada a sul. Quanto à forma do sítio, {rasgo}.",
  "{praia} fica {entorno}, e a ondulação chega-lhe filtrada: o cabo de São Vicente trava a maior parte do mar de noroeste antes de ele dobrar para esta costa. No sítio em si, {rasgo}.",
];

const ILHA: readonly string[] = [
  "A praia fica {entorno}, e no meio do oceano a água do mar varia pouco: anda entre os dezoito e os vinte e três graus os doze meses, com o máximo em setembro. Do sítio em si, {rasgo}.",
  "{praia} fica {entorno}. Numa ilha sem continente a barlavento, a ondulação grande vem de tempestades a milhares de quilómetros e chega sem aviso no céu — e {rasgo}.",
];

const VENTO: readonly string[] = [
  "O vento com nome — {vento} — decide o estado do mar {entorno}: de terra alisa a onda e sustém-na de pé mais tempo, de mar desarruma-a, e por isso dois dias com a mesma ondulação não se parecem. Além disso, {matiz}.",
];

/** O saco de gabaritos de uma praia: BASE mais o grupo da sua costa, mais o do vento se o tiver. */
export function ptPraiaBolsa(f: PtPraiaFicha): readonly string[] {
  const daCosta = f.costa === "oeste" ? OESTE : f.costa === "sul" ? SUL : ILHA;
  return f.vento ? [...BASE, ...daCosta, ...VENTO] : [...BASE, ...daCosta];
}

/** Para o guardião: os cinco grupos em cru. */
export const PT_PRAIA_GRUPOS: Readonly<Record<string, readonly string[]>> = { BASE, OESTE, SUL, ILHA, VENTO };

/** A porta: língua portuguesa E praia portuguesa. Falhando uma, devolve undefined. */
export function ptPaginaPraia(lang: string, countryCode: string | undefined): boolean {
  return lang === "pt" && countryCode === "PT";
}

/**
 * O parágrafo português de uma praia portuguesa — undefined em todo o lado restante.
 *
 * O nome entra como o chamador o traz (já localizado), e nunca é construído a partir do slug:
 * «azores-ponta-delgada» não é o nome de nada.
 */
export function ptBeachCopy(
  slug: string,
  lang: string,
  countryCode: string | undefined,
  beachName: string,
): string | undefined {
  if (!ptPaginaPraia(lang, countryCode)) return undefined;
  const f = PT_PRAIAS[slug.toLowerCase()];
  if (!f) return undefined;
  const bolsa = ptPraiaBolsa(f);
  const t = bolsa[stableHash("praia-pt", slug) % bolsa.length];
  return t
    .replace(/\{praia\}/g, beachName)
    .replace(/\{entorno\}/g, f.entorno)
    .replace(/\{rasgo\}/g, f.rasgo)
    .replace(/\{matiz\}/g, f.matiz)
    .replace(/\{vento\}/g, f.vento ?? "");
}
