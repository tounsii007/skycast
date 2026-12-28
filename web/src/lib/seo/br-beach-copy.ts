// PARÁGRAFO BRASILEIRO PARA AS PRAIAS BRASILEIRAS — /pt/beach-weather/<slug>.
//
// Irmão de br-city-copy.ts (municípios) e de pt-beach-copy.ts (as praias portuguesas), com a
// mesma porta de duas metades — língua pt E país BR — e a chave das páginas de praia: o slug
// curado de `lib/travel-data` (BEACHES), nunca o slug do armazém de lugares. Copacabana,
// Ipanema, Florianópolis, Salvador, Fortaleza, Natal, Guarujá, Ubatuba, Itacaré, Trancoso e
// Arraial do Cabo estão nas duas tabelas e não querem dizer a mesma coisa: a linha de lugar
// fala de uma cidade, esta fala da areia.
//
// ── POR QUE ESTA CAMADA NÃO É A PORTUGUESA COM OUTRO SOTAQUE ───────────────────────────────
//
// MEDIDO em 08.10.2026, Google Trends Brasil, média de doze meses. Dois grupos, porque um termo
// de cabeça achata a cauda inteira (com «praia» no grupo, TODO o resto arredonda para 0,0):
//
//     maré                            51,4        tábua de maré                   36,6
//     swell                            2,8        tempo na praia                  35,2
//     previsão de ondas                1,0        mar hoje                        32,3
//     previsão das ondas               0,3        maré hoje                       25,2
//     altura das ondas                 0,2        temperatura da água do mar       0,6
//
// e noutro grupo: surf 2,0 · ondas 1,7 · marés 0,0.
//
// Contra Portugal, onde as ONDAS lideram com 60,2 e as MARÉS ficam no plural com 37,1, aqui é a
// MARÉ no SINGULAR que manda — e «marés» no plural vale ZERO. As ondas, que do lado português
// são a primeira palavra, aqui são termo fraco. A mesma língua, a ordem invertida e o número
// gramatical trocado; é o mesmo padrão de «meteorologia», que cai de 36,7 em Portugal para 0,1
// no Brasil.
//
// A SERP concorda com a maré e não com as fórmulas. As perguntas que o próprio Google abre em
// «tempo na praia de copacabana» são «Como está o mar ... neste momento?» e «Qual a temperatura
// do mar ... hoje?»; as pesquisas relacionadas de «surf florianópolis ondas» trazem «previsão do
// mar», «ondas floripa», «surf florianopolis hoje». E os títulos dos concorrentes: a Climatempo
// escreve «Previsão do tempo para Praia de Copacabana - RJ» — com a SIGLA, como em toda a
// camada brasileira —, a Surfguru «Previsão de Ondas e Vento», a waves.com.br «Surfe em
// Florianópolis, Santa Catarina», com SURFE de e final, que é a forma brasileira.
//
// A ortografia tem de ser cuidada aqui pelo mesmo motivo que em br-city-copy: a interface do
// sítio é pt-PT e o texto é pt-BR, e as palavras em que as duas normas divergem são justamente
// as de um texto de tempo. A solução não é escolher, é EVITAR — o guardião proíbe as duas formas
// de umidade, de úmido e de fenômeno no parágrafo renderizado.
//
// ── A COSTA É UM CAMPO DA LINHA, PORQUE SÃO CINCO MARES ────────────────────────────────────
//
//   `nordeste`   Do Maranhão à Bahia. O ALÍSIO sopra o ano inteiro e quase sempre do mesmo
//                rumo, e os ARRECIFES de arenito ou de coral formam piscinas na maré baixa —
//                é o mecanismo de Galinhas, de Maragogi, dos Carneiros, de Taipu de Fora e do
//                Forte, e é a razão pela qual nessas praias a TÁBUA DE MARÉ decide o dia mais
//                do que a previsão do céu. A água fica entre vinte e seis e vinte e nove graus
//                todos os meses.
//   `sudeste`    Do Espírito Santo a São Paulo. Quem manda são as frentes frias, que trazem a
//                RESSACA, e num ponto a RESSURGÊNCIA: em Arraial do Cabo e no Cabo Frio o vento
//                nordeste empurra a água de superfície para fora e deixa subir água de quinze
//                graus em pleno verão. É o gémeo brasileiro do afloramento português, e nenhuma
//                outra costa do país o tem assim.
//   `sul`        De Santa Catarina ao Rio Grande do Sul. A água anda entre dezoito e vinte e
//                quatro graus e a estação conta: aqui há inverno no mar, o que não há no
//                Nordeste.
//   `rio`        Alter do Chão e Atins. São praias de ÁGUA DOCE, e o calendário não é o das
//                ondas mas o do NÍVEL do rio — a areia aparece quando o rio baixa e desaparece
//                quando ele sobe. Uma frase sobre maré aqui seria falsa.
//   `oceanica`   Fernando de Noronha. Duas faces na mesma ilha, o mar de dentro e o mar de
//                fora, e uma estação de ondulação de dezembro a março vinda do Atlântico norte.
//
// Preenche-se à mão e nunca se deduz do `entorno`.
import { stableHash } from "@/lib/seo/stable-hash";

export interface BrPraiaFicha {
  /** Grupo PREPOSICIONAL que situa a praia, pronto para ir atrás de «A praia fica». Nunca uma
   *  oração, nunca o nome da própria praia, e sempre com um ponto de referência: «numa baía
   *  aberta» não responde ONDE fica. */
  entorno: string;
  /** A sigla do estado, SEM parênteses — o gabarito põe-nos. É o traço mais forte do mercado
   *  brasileiro (a Climatempo, o INMET, a G1 e o Google rotulam todos assim) e por isso entra
   *  também aqui, e não só na camada de municípios. */
  uf: string;
  /** A FÍSICA do sítio: para onde olha a enseada, de onde vem a areia, que relevo há atrás,
   *  como se porta a água. Oração em minúscula e sem ponto final. Um MECANISMO antes de uma
   *  cifra — o relevo e o rumo são verdade a cada passo do robô, uma temperatura não. */
  rasgo: string;
  /** O CALENDÁRIO do sítio, com as mesmas regras de forma e outro acesso: quando vira o vento,
   *  em que mês o mar fica grande, quando o rio baixa, quando chove. */
  matiz: string;
  /** O fenômeno com nome próprio e COM o artigo, só para aposição entre travessões. */
  fenomeno?: string;
  /** Qual dos cinco mares. Ver o cabeçalho. */
  costa: "nordeste" | "sudeste" | "sul" | "rio" | "oceanica";
}

/** Chaves: o slug curado de `lib/travel-data` (BEACHES), em minúsculas. */
export const BR_PRAIAS: Readonly<Record<string, BrPraiaFicha>> = {
  // ── RIO DE JANEIRO ────────────────────────────────────────────────────────────────────────
  "copacabana": {
    costa: "sudeste", uf: "RJ",
    entorno: "na orla sul do Rio, entre o Pão de Açúcar e o Arpoador, com o morro do Leme a fechar uma ponta",
    rasgo: "a curva de quatro quilómetros abre para sul e recebe de frente a ondulação que as frentes frias mandam, sem nenhuma ilha à frente que a trave",
    matiz: "a ressaca de inverno chega com o mar de sul e levanta a areia contra o paredão; no verão a maré de sizígia soma-se a ela",
    fenomeno: "a ressaca",
  },
  "ipanema-rio": {
    costa: "sudeste", uf: "RJ",
    entorno: "entre o Arpoador e o morro Dois Irmãos, a dois quilómetros da praia vizinha e já virada para outro ângulo",
    rasgo: "os Dois Irmãos cortam o vento de oeste na ponta do Leblon e deixam a faixa do Posto Nove aberta ao sul, o que explica por que a corrente aqui é mais forte do que na curva ao lado",
    matiz: "é no verão, e não no inverno, que o mar fica mais mexido nesta ponta, porque a ondulação de sudeste entra em cheio",
  },
  "barra-da-tijuca-rio": {
    costa: "sudeste", uf: "RJ",
    entorno: "na zona oeste do Rio, num areal reto de dezoito quilómetros com a pedra da Gávea no extremo leste",
    rasgo: "é a praia mais longa da cidade e não tem nenhum morro pelo meio, de modo que o vento corre nela de ponta a ponta e o mar muda de altura de um posto para o outro",
    matiz: "o vento sudoeste das frentes frias desarruma o mar daqui mais do que nas praias da zona sul, que ficam abrigadas pelos morros",
  },
  "arraial-do-cabo": {
    costa: "sudeste", uf: "RJ",
    entorno: "na ponta de areia que fecha a região dos Lagos, com o cabo a separar duas águas de temperatura diferente",
    rasgo: "o vento nordeste empurra a água de superfície para o largo e deixa subir água fria do fundo — a ressurgência —, e é por isso que o mar aqui é transparente e dez graus mais frio do que a cem quilómetros a oeste",
    matiz: "a subida de água fria é mais forte justamente no verão, quando o nordeste sopra mais: em janeiro a água pode cair para quinze graus com trinta e cinco na praia",
    fenomeno: "a ressurgência",
  },
  "praia-do-farol-arraial-do-cabo": {
    costa: "sudeste", uf: "RJ",
    entorno: "na ilha do Farol, do outro lado do canal de Arraial, com acesso só por barco",
    rasgo: "a ilha fica no lado de fora do cabo e recebe primeiro a água que sobe do fundo, pelo que a visibilidade dentro da água é das maiores do litoral brasileiro",
    matiz: "o acesso depende do mar no canal, e o canal fecha com vento sul — não com chuva",
  },
  "buzios": {
    costa: "sudeste", uf: "RJ",
    entorno: "numa península da região dos Lagos com praias viradas para os quatro rumos",
    rasgo: "a península tem praia dos dois lados e cada lado recebe um mar diferente no mesmo dia, de modo que a escolha se faz pelo rumo do vento e não pela hora",
    matiz: "chove aqui menos do que em qualquer outro ponto do litoral fluminense, e o ar seco é efeito da mesma água fria que sobe no cabo vizinho",
  },
  "ilha-grande": {
    costa: "sudeste", uf: "RJ",
    entorno: "numa ilha montanhosa da baía da Ilha Grande, entre Angra e Paraty, sem estrada em toda a extensão",
    rasgo: "a serra da ilha chega aos mil metros e prende a nuvem que vem do mar, o que faz desta uma das áreas mais chuvosas do país e mantém a mata até à beira da areia",
    matiz: "a chuva concentra-se de dezembro a março e cai de tarde, depois de a manhã ter aberto",
  },
  "praia-de-lopes-mendes": {
    costa: "sudeste", uf: "RJ",
    entorno: "no lado de fora da ilha Grande, a duas horas de trilha do povoado, virada para o oceano aberto",
    rasgo: "fica do lado oposto à baía e por isso recebe a ondulação do oceano sem o anteparo das ilhas, o que lhe dá onda constante onde o resto da ilha tem água parada",
    matiz: "o mar grande vem com as frentes frias de abril a setembro, exatamente quando a baía do outro lado está lisa",
  },

  // ── SÃO PAULO ─────────────────────────────────────────────────────────────────────────────
  "guaruja": {
    costa: "sudeste", uf: "SP",
    entorno: "na ilha de Santo Amaro, em frente ao porto de Santos, com a serra do Mar logo atrás do continente",
    rasgo: "a ilha está entre o estuário do porto e o oceano, pelo que a água de algumas praias carrega a pluma do canal e a de outras não, dependendo do rumo da maré vazante",
    matiz: "a serra atrás descarrega a chuva de verão à tarde, e os maiores acumulados do estado caem a poucos quilómetros daqui",
  },
  "ubatuba": {
    costa: "sudeste", uf: "SP",
    entorno: "no litoral norte paulista, numa costa recortada com mais de oitenta praias entre pontas de mata",
    rasgo: "cada enseada tem a sua própria exposição entre dois esporões, e é por isso que num mesmo dia há praia lisa e praia com onda a dez minutos de carro",
    matiz: "é uma das áreas mais chuvosas do estado e chove mais de tarde no verão, quando a serra do Mar levanta o ar húmido vindo do oceano",
  },
  "ilhabela": {
    costa: "sudeste", uf: "SP",
    entorno: "numa ilha do litoral norte paulista separada do continente por um canal de dois quilómetros",
    rasgo: "o canal entre a ilha e a terra funciona como um funil de vento, o que faz desta a sede histórica da vela brasileira e também o trecho onde a travessia fecha primeiro",
    matiz: "a face voltada ao oceano tem onda quando o canal está liso, e a diferença entre as duas aumenta nos meses de frente fria",
  },

  // ── SANTA CATARINA E PARANÁ ───────────────────────────────────────────────────────────────
  "florianopolis": {
    costa: "sul", uf: "SC",
    entorno: "numa ilha do litoral catarinense com praias no lado do oceano e no lado da baía",
    rasgo: "o cordão de morros divide a ilha ao meio: o lado leste recebe a ondulação do oceano e o lado oeste fica na baía, de modo que há sempre um dos dois a funcionar",
    matiz: "o mar grande é de outono e inverno, quando as frentes frias passam uma atrás da outra; no verão a água sobe para vinte e quatro graus",
  },
  "ilha-do-campeche": {
    costa: "sul", uf: "SC",
    entorno: "numa ilha pequena a dois quilómetros da costa leste de Florianópolis, com acesso só por barco",
    rasgo: "a ilha fica à frente de uma praia aberta e serve-lhe de anteparo, o que explica a água mais clara e mais calma do lado que olha para o continente",
    matiz: "o número de visitantes é limitado por dia e o barco depende do mar, pelo que aqui a condição do canal pesa mais do que a previsão de chuva",
  },
  "praia-do-rosa": {
    costa: "sul", uf: "SC",
    entorno: "numa enseada do litoral sul catarinense fechada por dois morros, com uma lagoa logo atrás do cordão de areia",
    rasgo: "os dois morros encaixam a enseada e concentram nela a ondulação de sul, e a lagoa de água morna fica do lado de dentro do mesmo cordão de areia",
    matiz: "as baleias francas entram nesta enseada entre junho e novembro, que é também a estação do mar grande",
  },
  "ilha-do-mel": {
    costa: "sul", uf: "PR",
    entorno: "na boca da baía de Paranaguá, numa ilha sem carros e com dois lados de mar diferente",
    rasgo: "a ilha fecha a entrada da baía e tem por isso uma face de oceano aberto e uma face de água de estuário, separadas por um istmo de poucas centenas de metros",
    matiz: "a corrente de maré na boca da baía é mais forte do que a onda em qualquer dos dois lados, e inverte duas vezes por dia",
  },

  // ── BAHIA ─────────────────────────────────────────────────────────────────────────────────
  "salvador-bahia": {
    costa: "nordeste", uf: "BA",
    entorno: "na ponta que separa a baía de Todos-os-Santos do oceano aberto, com praias nos dois lados",
    rasgo: "o Farol da Barra marca o ângulo onde a cidade vira: para dentro da baía a água é calma e rasa, para fora bate o oceano com a ondulação de sudeste",
    matiz: "a chuva aqui é de outono e inverno, de abril a julho, ao contrário do centro do país — e é o que mais surpreende quem chega em junho",
  },
  "praia-do-forte": {
    costa: "nordeste", uf: "BA",
    entorno: "no litoral norte baiano, numa vila com um castelo do século dezesseis e arrecifes à frente da areia",
    rasgo: "uma linha de arrecifes corre paralela à praia e na maré baixa fecha piscinas de água parada entre a pedra e a areia",
    matiz: "as tartarugas desovam aqui de setembro a março, e é no mesmo período que o alísio sopra mais fraco",
  },
  "morro-de-sao-paulo": {
    costa: "nordeste", uf: "BA",
    entorno: "na ponta norte da ilha de Tinharé, no baixo sul baiano, com acesso por barco ou por lancha",
    rasgo: "as praias estão numeradas de norte para sul e a exposição muda a cada ponta, pelo que a Primeira tem água parada e a Quarta já recebe a ondulação aberta",
    matiz: "a travessia desde Salvador depende do mar na baía e não da chuva, e fecha mais vezes entre maio e julho",
  },
  "itacare": {
    costa: "nordeste", uf: "BA",
    entorno: "na foz do rio de Contas, no litoral sul baiano, a oitenta quilómetros ao norte de Ilhéus",
    rasgo: "o rio chega ao mar no meio da vila e os areais ficam a sul dele, encaixados entre esporões cobertos que dão a cada um a sua própria onda",
    matiz: "chove aqui o ano inteiro, com o máximo entre abril e julho, e é essa chuva sem estação seca que mantém a vegetação fechada até à areia",
  },
  "taipu-de-fora": {
    costa: "nordeste", uf: "BA",
    entorno: "na península de Maraú, em frente à baía de Camamu, a duas horas de estrada de terra de Itacaré",
    rasgo: "o arrecife corre a centenas de metros da praia e deixa, na maré baixa, uma lagoa rasa larga o suficiente para se atravessar a pé",
    matiz: "a piscina só existe nas marés de menor amplitude e por poucas horas, de modo que a visita se marca pela tábua e não pelo dia",
  },
  "trancoso": {
    costa: "nordeste", uf: "BA",
    entorno: "no extremo sul da Bahia, num patamar de falésia acima da praia, com o Quadrado no alto",
    rasgo: "a praia fica ao pé de uma falésia de barro colorido e a areia que a alimenta vem dela, pelo que o areal recua e volta conforme a chuva lava a encosta",
    matiz: "a estação de chuva é de novembro a janeiro e o mar fica mais calmo entre agosto e outubro",
  },
  "praia-do-espelho": {
    costa: "nordeste", uf: "BA",
    entorno: "entre Trancoso e Caraíva, ao fim de uma estrada de terra, com arrecifes à frente e falésia atrás",
    rasgo: "os arrecifes formam piscinas na maré baixa e refletem o céu na água parada, e é esse espelho de pedra e água que dá nome ao lugar",
    matiz: "a praia só mostra as piscinas em maré baixa, pelo que a hora da maré decide a visita mais do que o dia",
  },
  "caraiva": {
    costa: "nordeste", uf: "BA",
    entorno: "na foz do rio Caraíva, no extremo sul baiano, numa vila sem carros e sem estrada asfaltada",
    rasgo: "o rio separa a vila da praia e atravessa-se de canoa, e a barra abre e fecha com as chuvas, mudando por onde a água doce chega ao mar",
    matiz: "é no verão que o rio fica mais cheio e a travessia mais demorada; de agosto a outubro a barra estreita",
  },

  // ── ALAGOAS, PERNAMBUCO E O ARQUIPÉLAGO ───────────────────────────────────────────────────
  "maragogi": {
    costa: "nordeste", uf: "AL",
    entorno: "na costa dos Corais, no extremo norte de Alagoas, com o arrecife a seis quilómetros da areia",
    rasgo: "a barreira de corais corre ao largo e cria, entre ela e a praia, uma faixa de água rasa e sem onda — as galés só emergem nas marés mais baixas do mês",
    matiz: "a visita às piscinas depende da tábua e não do céu: são as marés de lua nova e cheia que abrem o arrecife",
  },
  "praia-do-frances": {
    costa: "nordeste", uf: "AL",
    entorno: "a sul de Maceió, numa praia partida ao meio por uma linha de arrecifes",
    rasgo: "o arrecife divide a praia em duas metades no mesmo areal: de um lado a água fica parada e rasa, do outro bate a onda aberta",
    matiz: "o alísio sopra de sudeste quase todo o ano e é mais forte entre agosto e novembro, quando levanta a areia seca",
  },
  "praia-do-gunga": {
    costa: "nordeste", uf: "AL",
    entorno: "na foz da lagoa do Roteiro, no litoral sul alagoano, entre a falésia e o encontro das águas",
    rasgo: "a lagoa e o mar encontram-se no mesmo ponto e a areia que os separa muda de forma com a maré, de maneira que a divisa entre a água doce e a salgada não está duas vezes no mesmo lugar",
    matiz: "a chuva do litoral alagoano é de maio a julho, e é nela que a lagoa sobe e abre a barra",
  },
  "porto-de-galinhas": {
    costa: "nordeste", uf: "PE",
    entorno: "no litoral sul pernambucano, a sessenta quilómetros do Recife, com o arrecife a algumas centenas de metros da areia",
    rasgo: "a linha de arenito corre paralela à praia e fecha, na vazante, piscinas de água quase parada; na enchente a mesma linha desaparece sob o mar",
    matiz: "as piscinas abrem só na maré baixa e as jangadas saem por isso em horários que mudam todos os dias",
  },
  "praia-dos-carneiros": {
    costa: "nordeste", uf: "PE",
    entorno: "na foz do rio Formoso, no sul de Pernambuco, com a igrejinha de mil setecentos e trinta e dois sobre a areia",
    rasgo: "o rio chega ao mar entre coqueirais e a maré sobe pelo seu leito, de modo que a mesma praia tem água de rio na vazante e água de mar na enchente",
    matiz: "a chuva do litoral pernambucano cai de abril a julho e é nessa estação que o rio escurece a água junto à foz",
  },
  "baia-do-sancho": {
    costa: "oceanica", uf: "PE",
    // Linha da ENSEADA. A linha do ARQUIPÉLAGO fica em `fernando-de-noronha-baia-do-sancho`,
    // a trezentos e cinquenta metros desta coordenada: as duas páginas existem e por isso cada
    // uma fala de uma coisa diferente — esta da descida e do paredão, aquela das duas faces da
    // ilha. Repetir a mesma frase nas duas seria escrever a mesma página duas vezes.
    entorno: "numa enseada do lado norte de Fernando de Noronha, ao fundo de uma fenda na falésia com escadas de ferro",
    rasgo: "o paredão fecha a enseada em semicírculo e corta o alísio por completo, pelo que a água fica parada aqui quando o resto da costa está mexido",
    matiz: "a face norte da ilha é a abrigada entre abril e novembro; na estação de ondulação, de dezembro a março, é a única que recebe o mar de fora",
  },
  "fernando-de-noronha-baia-do-sancho": {
    costa: "oceanica", uf: "PE",
    // Linha do ARQUIPÉLAGO: fala das duas faces da ilha e nunca da descida da enseada, que tem
    // página própria em `baia-do-sancho`.
    entorno: "num arquipélago vulcânico a trezentos e cinquenta quilómetros do litoral pernambucano",
    rasgo: "a ilha tem duas faces opostas — o mar de dentro, voltado para o continente e abrigado, e o mar de fora, virado ao oceano aberto —, e a mesma data é boa numa e má na outra",
    matiz: "a ondulação longa do Atlântico norte chega de dezembro a março e inverte a regra: nessa estação é o mar de fora que fica grande e o de dentro que serve",
  },

  // ── CEARÁ, RIO GRANDE DO NORTE E MARANHÃO ─────────────────────────────────────────────────
  "fortaleza": {
    costa: "nordeste", uf: "CE",
    entorno: "no litoral norte cearense, numa costa que corre de leste para oeste em vez de de norte para sul",
    rasgo: "a costa está virada ao norte e o alísio sopra ao longo dela e não contra ela, o que mantém o vento constante o ano inteiro e a onda pequena perto da areia",
    matiz: "a estação de chuva é curta e vai de fevereiro a maio; o resto do ano é seco, e o vento é mais forte de agosto a dezembro",
  },
  "cumbuco": {
    costa: "nordeste", uf: "CE",
    entorno: "no município de Caucaia, no primeiro campo de dunas móveis a seguir à capital cearense",
    rasgo: "a areia avança para o interior empurrada pelo vento de leste e barra as águas que correm atrás dela, de modo que o desenho do lugar muda de um ano para o outro",
    matiz: "o vento sopra mais forte de julho a janeiro e cai entre março e maio, que é a estação da chuva curta do litoral",
  },
  "jericoacoara": {
    costa: "nordeste", uf: "CE",
    entorno: "no extremo oeste do litoral cearense, dentro de um parque nacional e com acesso só por areia",
    rasgo: "uma duna de cinquenta metros fica entre a vila e o poente, e a lagoa de Paraíso está do lado de dentro do cordão de dunas, abrigada do mesmo vento que levanta a areia na praia",
    matiz: "o vento sopra mais forte de agosto a dezembro; as lagoas enchem na chuva de fevereiro a maio e baixam depois dela",
  },
  "canoa-quebrada": {
    costa: "nordeste", uf: "CE",
    entorno: "no litoral leste do Ceará, ao pé de uma falésia vermelha com a lua e a estrela talhadas na parede",
    rasgo: "a falésia cai sobre a praia e dá-lhe sombra de tarde, e a areia que a alimenta vem dela e não do mar",
    matiz: "o alísio é mais forte entre agosto e dezembro e arrasta a areia ao longo do areal nas horas da tarde",
  },
  "natal": {
    costa: "nordeste", uf: "RN",
    entorno: "na foz do rio Potengi, no canto nordeste do continente, onde a costa vira de leste para oeste",
    rasgo: "a cidade fica no ângulo da costa e tem por isso duas exposições: a praia do Forte olha para norte e a de Ponta Negra para leste, com mares diferentes no mesmo dia",
    matiz: "a chuva vai de março a julho e o resto do ano é seco; o alísio não para em nenhum mês",
  },
  "praia-de-genipabu": {
    costa: "nordeste", uf: "RN",
    // Linha da PRAIA. A linha do CAMPO DE DUNAS está em `genipabu`, a seiscentos metros desta
    // coordenada. Cada uma fala de uma coisa: esta do mar e da falésia, aquela das dunas móveis
    // e da lagoa. Sem isso seriam duas páginas com o mesmo parágrafo.
    entorno: "a vinte e cinco quilómetros a norte de Natal, onde a duna chega até à beira do mar",
    rasgo: "a areia desce da duna diretamente para a água e não há cordão de vegetação pelo meio, de modo que a linha de maré se desloca muito mais do que numa praia de areal fixo",
    matiz: "a maré alta encosta à base da duna e fecha a passagem pela praia, o que marca a hora em que os veículos podem circular",
  },
  "genipabu": {
    costa: "nordeste", uf: "RN",
    // Linha do CAMPO DE DUNAS — ver a nota em `praia-de-genipabu`.
    entorno: "no campo de dunas móveis a norte do rio Ceará-Mirim, entre a lagoa de Genipabu e o oceano",
    rasgo: "o alísio reconstrói as dunas todos os anos e por isso elas são classificadas como móveis: o desenho do campo em agosto não é o de março",
    matiz: "a lagoa atrás das dunas enche com a chuva de março a julho e baixa de setembro a dezembro, quando o vento é mais forte",
  },
  "pipa": {
    costa: "nordeste", uf: "RN",
    entorno: "no litoral sul potiguar, num patamar de falésia sobre enseadas separadas por pontas de arenito",
    rasgo: "as pontas de arenito encaixam cada enseada e dão-lhe a sua própria água, pelo que a baía dos Golfinhos fica calma enquanto o Madeiro, a um quilómetro, tem onda",
    matiz: "o mar está mais calmo de setembro a fevereiro, e a chuva curta vai de março a julho",
  },
  "atins-lencois-maranhenses": {
    costa: "rio", uf: "MA",
    entorno: "na foz do rio Preguiças, no limite leste dos Lençóis Maranhenses, com o campo de dunas a começar atrás da vila",
    rasgo: "entre as dunas formam-se lagoas de água da chuva e não do mar, pelo que o que decide a visita não é a maré mas o quanto choveu nos meses anteriores",
    matiz: "as lagoas enchem de janeiro a maio, estão no ponto de junho a setembro e secam a partir de outubro",
  },

  // ── A AMAZÓNIA ────────────────────────────────────────────────────────────────────────────
  "alter-do-chao": {
    costa: "rio", uf: "PA",
    entorno: "na margem do Tapajós, a trinta quilómetros de Santarém, no encontro do rio com a baía do Lago Verde",
    rasgo: "a praia é um banco de areia de rio e não de mar: aparece quando o Tapajós baixa e fica submersa quando ele sobe, de modo que a sua existência é estacional e não diária",
    matiz: "a areia emerge de agosto a dezembro, com o nível mais baixo em outubro e novembro; de março a junho o banco está debaixo de água",
  },
};

/** Para o guardião: as chaves em cru. */
export const BR_PRAIA_CHAVES = Object.keys(BR_PRAIAS);

// ── OS GABARITOS ────────────────────────────────────────────────────────────────────────────
//
// BASE serve as cinco costas; os outros grupos entram só na sua. A escolha pende do slug, de
// modo que duas praias vizinhas da mesma costa não abrem igual. `{rasgo}` e `{matiz}` entram
// sempre atrás de dois pontos, de uma vírgula ou de um travessão — nunca a abrir uma oração.

const BASE: readonly string[] = [
  "A praia fica {entorno}. O que a distingue é a forma do lugar: {rasgo}. E há um traço de calendário que vale saber antes de escolher o dia — {matiz}.",
  "{praia} ({uf}) fica {entorno}, e para ler a previsão aqui conta menos o número do que o sítio: {rasgo}. Pelo calendário, {matiz}.",
  "Como está o mar {entorno} depende mais da forma da costa do que do céu do dia: {rasgo}. A isso junta-se um traço do ano — {matiz}.",
];

const NORDESTE: readonly string[] = [
  "A maré manda nesta praia ({uf}) mais do que a onda: a água sobe e desce duas vezes por dia e num areal raso isso move a linha da água dezenas de metros. {praia} fica {entorno}, e {rasgo}.",
  "{praia} fica {entorno}, nesta costa em que o alísio sopra o ano inteiro e quase sempre do mesmo rumo, pelo que o vento é um dado e não uma variável. No lugar em si, {rasgo}.",
  "A água {entorno} fica entre vinte e seis e vinte e nove graus em todos os meses do ano, de modo que aqui não há estação de banho — há estação de chuva e estação de vento. Quanto à forma do lugar, {rasgo}.",
];

const SUDESTE: readonly string[] = [
  "O mar {entorno} muda com as frentes frias, que chegam de sul e trazem a ressaca dois ou três dias antes de o céu fechar. No lugar em si, {rasgo}.",
  "{praia} ({uf}) fica {entorno}, e nesta costa a água varia com a estação: anda pelos vinte e cinco graus no verão e cai vários no inverno. Quanto à forma do lugar, {rasgo}.",
];

const SUL: readonly string[] = [
  "A água {entorno} anda entre dezoito e vinte e quatro graus ao longo do ano — nesta costa há inverno no mar, o que no Nordeste não existe. Quanto ao lugar, {rasgo}.",
  "{praia} ({uf}) fica {entorno}, e o mar grande vem com as frentes frias, uma atrás da outra entre o outono e o inverno. No sítio em si, {rasgo}.",
];

const RIO: readonly string[] = [
  "Esta é uma praia de água doce, e por isso o calendário não é o das ondas mas o do NÍVEL do rio: a areia aparece quando ele baixa e fica submersa quando ele sobe. {praia} ({uf}) fica {entorno}, e {rasgo}.",
  "{praia} fica {entorno}, onde não há maré a contar: {rasgo}. O que decide o dia é o ano hidrológico — {matiz}.",
];

const OCEANICA: readonly string[] = [
  "{praia} ({uf}) fica {entorno}, e numa ilha no meio do oceano a ondulação grande nasce a milhares de quilómetros e chega sem aviso no céu. No lugar em si, {rasgo}.",
];

const FENOMENO: readonly string[] = [
  "Há aqui um nome próprio no calendário do mar — {fenomeno} — e nesses dias muda a água antes de mudar o céu. {praia} ({uf}) fica {entorno}, e {rasgo}.",
];

/** O saco de gabaritos de uma praia: BASE mais o grupo da sua costa, mais o do fenômeno. */
export function brPraiaBolsa(f: BrPraiaFicha): readonly string[] {
  const daCosta =
    f.costa === "nordeste" ? NORDESTE
    : f.costa === "sudeste" ? SUDESTE
    : f.costa === "sul" ? SUL
    : f.costa === "rio" ? RIO
    : OCEANICA;
  return f.fenomeno ? [...BASE, ...daCosta, ...FENOMENO] : [...BASE, ...daCosta];
}

/** Para o guardião: os grupos em cru. */
export const BR_PRAIA_GRUPOS: Readonly<Record<string, readonly string[]>> = {
  BASE, NORDESTE, SUDESTE, SUL, RIO, OCEANICA, FENOMENO,
};

/** A porta: língua portuguesa E praia brasileira. */
export function brPaginaPraia(lang: string, countryCode: string | undefined): boolean {
  return lang === "pt" && countryCode === "BR";
}

/** O parágrafo brasileiro de uma praia brasileira — undefined em todo o lado restante. */
export function brBeachCopy(
  slug: string,
  lang: string,
  countryCode: string | undefined,
  beachName: string,
): string | undefined {
  if (!brPaginaPraia(lang, countryCode)) return undefined;
  const f = BR_PRAIAS[slug.toLowerCase()];
  if (!f) return undefined;
  const bolsa = brPraiaBolsa(f);
  const t = bolsa[stableHash("praia-br", slug) % bolsa.length];
  return t
    .replace(/\{praia\}/g, beachName)
    .replace(/\{entorno\}/g, f.entorno)
    .replace(/\{uf\}/g, f.uf)
    .replace(/\{rasgo\}/g, f.rasgo)
    .replace(/\{matiz\}/g, f.matiz)
    .replace(/\{fenomeno\}/g, f.fenomeno ?? "");
}
