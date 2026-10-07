// FATOS DAS CIDADES BRASILEIRAS — a base da camada brasileira, e só dela.
//
// Irmã de pt-city-facts.ts, e escrita DEPOIS dela de propósito: a camada portuguesa já existia
// quando esta começou, e a primeira coisa que a medição mostrou foi que quase nada se
// aproveita. Mesma língua, mercado de busca invertido.
//
// ── O QUE A BUSCA BRASILEIRA PEDE, MEDIDO EM 07.10.2026 ───────────────────────────────────
//
// Google Trends Brasil (geo=BR, média de doze meses) e as SERP de google.com.br com
// hl=pt-BR&gl=BR para «tempo belo horizonte» e «clima de salvador bahia».
//
//   A SEGUNDA PALAVRA SE INVERTE   Em Portugal: `tempo` 59, `meteorologia` 36,7,
//                                  `previsão do tempo` 3,4. No Brasil: `tempo são paulo` 62,
//                                  `clima são paulo` 19,1, `temperatura são paulo` 11,8,
//                                  `previsão do tempo são paulo` 10,3 e `meteorologia são
//                                  paulo` 0,1. A palavra que é a segunda de Portugal é a
//                                  ÚLTIMA do Brasil, e a que é a última de Portugal está em
//                                  quarto aqui. Só `tempo <cidade>` vale nos dois.
//   O HORIZONTE É 15, NÃO 14       `previsão do tempo 15 dias` 7,2 contra 0 de `7 dias`.
//                                  Climatempo, que é o primeiro resultado orgânico das duas
//                                  SERP testadas, titula «Previsão do Tempo para 15 Dias em
//                                  Belo Horizonte (MG)». Em Portugal o número é 14. Os dois
//                                  mercados escrevem números diferentes na mesma língua.
//   HORA A HORA EXISTE AQUI        3,2 no Brasil contra 0 em Portugal.
//   AMANHÃ CONTINUA MANDANDO       59, o mesmo que em Portugal.
//   A SIGLA DA UF ESTÁ EM TODA     O próprio Google rotula «Belo Horizonte, MG» e «Salvador -
//   PARTE                          BA». Climatempo escreve «Belo Horizonte (MG)», o INMET
//                                  «Salvador, BA», a ClicTempo «Belo Horizonte - MG», o G1
//                                  «Salvador, BA | Previsão do Tempo», O TEMPO «Belo
//                                  Horizonte - MG | Hoje e Amanhã». Não há um só concorrente
//                                  que escreva o nome da cidade sem a sigla ao lado.
//   O INMET É A AUTORIDADE         4,6 de média. Bem abaixo do IPMA em Portugal (40,6), mas é
//                                  ele que publica os alertas amarelo, laranja e vermelho, e
//                                  é o segundo resultado orgânico nas duas SERP.
//
// «Outras perguntas» em «clima de salvador bahia»: **«Qual é o tipo de clima de Salvador?»** em
// primeiro lugar — exatamente a mesma pergunta que o Google faz em Portugal, e exatamente a que
// uma tabela de tipos climáticos sabe responder. Em «tempo belo horizonte»: «Vai chover em BH
// nas próximas horas?», que é a forma brasileira arquetípica da pergunta.
//
// ── POR QUE ESTA CAMADA NÃO PODE SER A PORTUGUESA COM OUTROS NOMES ────────────────────────
//
// Além do vocabulário de busca, três coisas separam os dois textos:
//
//   1. A ORTOGRAFIA DIVERGE em palavras que um texto de tempo usa o tempo todo: «umidade» no
//      Brasil, «humidade» em Portugal; «úmido» e «húmido»; «fenômeno» e «fenómeno». O Acordo
//      Ortográfico não uniu essas. Como a interface deste site é pt-PT, a regra aqui é EVITAR
//      as palavras divergentes em vez de escolher um lado — o guarda proíbe as duas grafias.
//   2. A COLOCAÇÃO DO PRONOME é oposta: o brasileiro diz «se concentra» onde o português diz
//      «concentra-se». A saída é a mesma da camada portuguesa e serve aos dois: toda oração
//      com pronome átono entra atrás de «onde», «em que» ou «que», onde as duas normas
//      coincidem na próclise.
//   3. OS FENÔMENOS SÃO OUTROS. Portugal tem a nortada e o afloramento costeiro; o Brasil tem
//      a friagem, o veranico e a ZCAS. Nenhum deles aparece num texto traduzido.
import { slugify } from "@/lib/slug";

/** Os códigos de país desta camada. O Brasil é um só. */
export const BR_CC: ReadonlySet<string> = new Set(["BR"]);

/** A tipologia climática como a geografia brasileira a ensina — classificação de Köppen, que é
 *  a que o IBGE, o INMET e os livros escolares usam. Um TIPO, não uma temperatura. */
export type ClimaBr =
  | "equatorial"            // Af/Am — Amazônia
  | "tropical-savana"       // Aw — Centro-Oeste, interior do Sudeste e do Nordeste
  | "tropical-litoral-ne"   // As — litoral do Nordeste, chuva no inverno
  | "semiarido"             // BSh — sertão
  | "tropical-umido"        // Af/Am litorâneo — Bahia sul, Espírito Santo, litoral norte de SP
  | "tropical-altitude"     // Cwa/Cwb — planalto do Sudeste
  | "subtropical"           // Cfa — Sul
  | "subtropical-altitude"; // Cfb — serras do Sul e do Sudeste

export interface BrCidadeFatos {
  /** A sigla de duas letras. É o traço de mercado mais forte que o Brasil tem: todos os
   *  concorrentes a escrevem ao lado do nome, e o próprio Google rotula assim. */
  uf: string;
  /** O nome do estado por extenso. */
  estado: string;
  /** Norte, Nordeste, Centro-Oeste, Sudeste ou Sul. */
  regiao: "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";
  clima: ClimaBr;
  /** O grupo PREPOSICIONAL que situa a cidade, pronto para vir depois de uma vírgula. Nunca
   *  uma oração, nunca um verbo conjugado.
   *
   *  OBRIGATÓRIO em todo gabarito, e pela razão medida do lado português: dezenas de cidades
   *  da Grande São Paulo e da Baixada Fluminense dividem estado, região E tipo de clima. Só o
   *  enquadramento as separa. */
  enq: string;
  /** A oração curta que nomeia o estado, quando a forma padrão não serve — as 27 capitais não
   *  «ficam» no seu estado, elas o governam, e São Paulo e Rio de Janeiro ainda por cima
   *  repetiriam o próprio nome. */
  posicao?: string;
  /** O artigo que o nome da cidade leva: «no Rio de Janeiro», «no Recife», mas «em São Paulo»
   *  e «em Salvador». Mesma mecânica da camada portuguesa, e pela mesma razão. */
  art?: "o" | "a" | "os" | "as";
  /** A cidade está À BEIRA de água, e de qual. «rio» não é um detalhe no Brasil: Manaus e
   *  Belém vivem de um rio que é maior que muitos mares, e a pergunta sobre o nível das águas
   *  lá é a pergunta sobre a cheia e a vazante, não sobre banho. */
  agua?: "mar" | "rio";
  /** O fenômeno regional com nome próprio, com o seu artigo. Preenchido À MÃO e só onde há
   *  prova de que ocorre:
   *
   *    a friagem   massa de ar frio que sobe do sul e derruba a temperatura da Amazônia e do
   *                Centro-Oeste em pleno inverno seco
   *    o veranico  a estiagem de uma a três semanas no meio da estação chuvosa, típica do
   *                Centro-Oeste e do Sudeste
   *    a ZCAS      Zona de Convergência do Atlântico Sul, a faixa que para dias seguidos sobre
   *                o Sudeste e o Centro-Oeste e despeja a chuva do verão
   *    o minuano   o vento frio e seco do sudoeste no Rio Grande do Sul
   *    a maresia   o ar carregado de sal do litoral */
  fenomeno?: string;
}

/** Chaves `br/<slug>` em minúsculas. O slug é o que slugify() produz sobre o nome que o
 *  armazém de lugares guarda. */
export const BR_CIDADES: Readonly<Record<string, BrCidadeFatos>> = {
  // ── As 27 capitais ───────────────────────────────────────────────────────────────────────
  "br/sao-paulo": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    posicao: "é a capital do estado de mesmo nome",
    enq: "num planalto a oitocentos metros, a setenta quilômetros do mar" },
  "br/rio-de-janeiro": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido", art: "o",
    posicao: "é a capital do estado de mesmo nome", agua: "mar", fenomeno: "a maresia",
    enq: "entre a baía de Guanabara e os morros da Tijuca" },
  "br/belo-horizonte": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    posicao: "é a capital de Minas Gerais", fenomeno: "o veranico",
    enq: "numa bacia cercada pela serra do Curral, a oitocentos metros" },
  "br/salvador": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital da Bahia", agua: "mar", fenomeno: "a maresia",
    enq: "na ponta da península que fecha a baía de Todos-os-Santos" },
  "br/fortaleza": { uf: "CE", estado: "Ceará", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital do Ceará", agua: "mar",
    enq: "no litoral de dunas do Ceará, sob os ventos alísios" },
  "br/manaus": { uf: "AM", estado: "Amazonas", regiao: "Norte", clima: "equatorial",
    posicao: "é a capital do Amazonas", agua: "rio", fenomeno: "a friagem",
    enq: "no encontro das águas do rio Negro com o Solimões" },
  "br/brasilia": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    posicao: "é a capital federal", fenomeno: "o veranico",
    enq: "no planalto central, a mil metros de altitude" },
  "br/curitiba": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical-altitude",
    posicao: "é a capital do Paraná",
    enq: "no primeiro planalto paranaense, a novecentos metros" },
  "br/recife": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "tropical-litoral-ne", art: "o",
    posicao: "é a capital de Pernambuco", agua: "mar",
    enq: "sobre os braços de rio e as ilhas que lhe deram o nome" },
  "br/goiania": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    posicao: "é a capital de Goiás", fenomeno: "o veranico",
    enq: "no planalto do cerrado goiano, a setecentos metros" },
  "br/belem": { uf: "PA", estado: "Pará", regiao: "Norte", clima: "equatorial",
    posicao: "é a capital do Pará", agua: "rio",
    enq: "na foz do Guamá, junto à baía do Guajará" },
  "br/porto-alegre": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    posicao: "é a capital do Rio Grande do Sul", agua: "rio", fenomeno: "o minuano",
    enq: "na margem do Guaíba, onde cinco rios se juntam" },
  "br/maceio": { uf: "AL", estado: "Alagoas", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital de Alagoas", agua: "mar",
    enq: "entre a laguna Mundaú e as praias de arrecife" },
  "br/sao-luis": { uf: "MA", estado: "Maranhão", regiao: "Nordeste", clima: "equatorial",
    posicao: "é a capital do Maranhão", agua: "mar",
    enq: "numa ilha entre as baías de São Marcos e São José" },
  "br/campo-grande": { uf: "MS", estado: "Mato Grosso do Sul", regiao: "Centro-Oeste", clima: "tropical-savana",
    posicao: "é a capital de Mato Grosso do Sul", fenomeno: "a friagem",
    enq: "no divisor de águas entre as bacias do Paraná e do Paraguai" },
  "br/natal": { uf: "RN", estado: "Rio Grande do Norte", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital do Rio Grande do Norte", agua: "mar",
    enq: "na foz do Potengi, junto às dunas de Genipabu" },
  "br/teresina": { uf: "PI", estado: "Piauí", regiao: "Nordeste", clima: "tropical-savana",
    posicao: "é a capital do Piauí", agua: "rio",
    enq: "entre os rios Parnaíba e Poti, longe de qualquer brisa do mar" },
  "br/joao-pessoa": { uf: "PB", estado: "Paraíba", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital da Paraíba", agua: "mar",
    enq: "na ponta mais oriental das Américas, sobre o rio Sanhauá" },
  "br/aracaju": { uf: "SE", estado: "Sergipe", regiao: "Nordeste", clima: "tropical-litoral-ne",
    posicao: "é a capital de Sergipe", agua: "mar",
    enq: "na margem do rio Sergipe, a poucos quilômetros da barra" },
  "br/cuiaba": { uf: "MT", estado: "Mato Grosso", regiao: "Centro-Oeste", clima: "tropical-savana",
    posicao: "é a capital de Mato Grosso", fenomeno: "a friagem",
    enq: "na depressão do rio Cuiabá, à entrada do Pantanal" },
  "br/porto-velho": { uf: "RO", estado: "Rondônia", regiao: "Norte", clima: "equatorial",
    posicao: "é a capital de Rondônia", agua: "rio", fenomeno: "a friagem",
    enq: "na margem direita do Madeira, junto às cachoeiras de Santo Antônio" },
  "br/macapa": { uf: "AP", estado: "Amapá", regiao: "Norte", clima: "equatorial",
    posicao: "é a capital do Amapá", agua: "rio",
    enq: "sobre a linha do Equador, na margem norte do Amazonas" },
  "br/florianopolis": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical",
    posicao: "é a capital de Santa Catarina", agua: "mar",
    enq: "numa ilha ligada ao continente por três pontes" },
  "br/boa-vista": { uf: "RR", estado: "Roraima", regiao: "Norte", clima: "tropical-savana",
    posicao: "é a capital de Roraima", agua: "rio",
    enq: "na margem do rio Branco, no lavrado de Roraima" },
  "br/rio-branco": { uf: "AC", estado: "Acre", regiao: "Norte", clima: "equatorial",
    posicao: "é a capital do Acre", agua: "rio", fenomeno: "a friagem",
    enq: "nas duas margens do rio Acre, na ponta sudoeste do país" },
  "br/vitoria": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido",
    posicao: "é a capital do Espírito Santo", agua: "mar", fenomeno: "a maresia",
    enq: "numa ilha dentro da baía, ao pé do Convento da Penha" },
  "br/palmas": { uf: "TO", estado: "Tocantins", regiao: "Norte", clima: "tropical-savana",
    posicao: "é a capital do Tocantins", agua: "rio",
    enq: "entre a serra do Lajeado e o lago da usina do Lajeado" },

  // ── Grande São Paulo ─────────────────────────────────────────────────────────────────────
  "br/guarulhos": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na várzea do Tietê, em volta do aeroporto internacional" },
  "br/osasco": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na margem direita do Tietê, logo a oeste da capital" },
  "br/santo-andre": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no alto do ABC, junto à represa Billings" },
  "br/sao-bernardo-do-campo": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "entre a Billings e a borda da serra do Mar" },
  "br/maua": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Tamanduateí, a sudeste do ABC" },
  "br/diadema": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "num esporão alto entre São Bernardo e a capital" },
  "br/carapicuiba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no eixo oeste da Grande São Paulo, junto ao Tietê" },
  "br/barueri": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na curva do Tietê onde fica Alphaville" },
  "br/taboao-da-serra": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na borda sudoeste da capital, no caminho de Sorocaba" },
  "br/itaquaquecetuba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na planície do alto Tietê, a leste da capital" },
  "br/suzano": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no alto Tietê, entre a capital e Mogi" },
  "br/mogi-das-cruzes": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na bacia agrícola do alto Tietê, cercada de serras" },
  "br/jardim-angela": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no extremo sul da capital, sobre os braços da Guarapiranga" },

  // ── Interior e litoral de São Paulo ──────────────────────────────────────────────────────
  "br/campinas": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    fenomeno: "o veranico",
    enq: "no planalto a seiscentos metros, no eixo da Anhanguera" },
  "br/sao-jose-dos-campos": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Paraíba, entre a Mantiqueira e a serra do Mar" },
  "br/ribeirao-preto": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    fenomeno: "o veranico",
    enq: "no nordeste paulista, em plena região dos canaviais" },
  "br/sorocaba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do rio Sorocaba, a sudoeste da capital" },
  "br/sao-jose-do-rio-preto": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no noroeste paulista, na bacia do rio Preto" },
  "br/piracicaba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "sobre o salto do rio Piracicaba, no centro do estado" },
  "br/bauru": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no espigão central paulista, entre o Tietê e o Paranapanema" },
  "br/franca": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na borda da serra da Canastra, a mil metros" },
  "br/jundiai": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "ao pé da serra do Japi, a meio caminho entre a capital e Campinas" },
  "br/limeira": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Tatu, entre Campinas e Piracicaba" },
  "br/sumare": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na região metropolitana de Campinas, junto à Anhanguera" },
  "br/taubate": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no meio do vale do Paraíba, entre duas serras" },
  "br/santos": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    fenomeno: "a maresia",
    enq: "na ilha de São Vicente, ao pé da serra do Mar" },
  "br/sao-vicente": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    enq: "na face oeste da ilha, onde começou a colonização" },
  "br/praia-grande": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    enq: "num cordão contínuo de areia de vinte quilômetros" },
  "br/guaruja": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    art: "o",
    enq: "na ilha de Santo Amaro, do outro lado do canal do porto" },

  // ── Rio de Janeiro ───────────────────────────────────────────────────────────────────────
  "br/nova-iguacu": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no centro da Baixada Fluminense, ao pé da serra do Mar" },
  "br/duque-de-caxias": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "na planície da Baixada, na beira norte da Guanabara" },
  "br/sao-joao-de-meriti": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no trecho mais adensado da Baixada Fluminense" },
  "br/belford-roxo": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "na bacia do rio Sarapuí, no coração da Baixada" },
  "br/niteroi": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    fenomeno: "a maresia",
    enq: "na margem leste da Guanabara, diante do Pão de Açúcar" },
  "br/campos-dos-goytacazes": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "na planície do baixo Paraíba do Sul, no norte fluminense" },
  "br/volta-redonda": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na curva do Paraíba do Sul, entre a Mantiqueira e o mar" },
  "br/petropolis": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "subtropical-altitude",
    enq: "no alto da serra dos Órgãos, a oitocentos metros" },

  // ── Minas Gerais ─────────────────────────────────────────────────────────────────────────
  "br/contagem": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Betim, a oeste da capital mineira" },
  "br/betim": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na bacia do Paraopeba, na saída para o oeste mineiro" },
  "br/ribeirao-das-neves": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vetor norte da região metropolitana, sobre colinas secas" },
  "br/juiz-de-fora": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Paraibuna, na Zona da Mata mineira" },
  "br/uberlandia": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-savana",
    fenomeno: "o veranico",
    enq: "no planalto do Triângulo Mineiro, a novecentos metros" },
  "br/uberaba": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no Triângulo Mineiro, na bacia do rio Grande" },
  "br/montes-claros": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "semiarido",
    enq: "no norte de Minas, já dentro do polígono das secas" },

  // ── Nordeste ─────────────────────────────────────────────────────────────────────────────
  "br/jaboatao-dos-guararapes": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "tropical-litoral-ne",
    agua: "mar",
    enq: "entre os morros dos Guararapes e as praias do sul do Recife" },
  "br/olinda": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "tropical-litoral-ne", agua: "mar",
    enq: "nas colinas que olham o Recife de cima, ao norte" },
  "br/paulista": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "tropical-litoral-ne", agua: "mar",
    enq: "no litoral norte pernambucano, depois de Olinda" },
  "br/caruaru": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "semiarido",
    enq: "no agreste pernambucano, a novecentos metros de altitude" },
  "br/petrolina": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "semiarido", agua: "rio",
    enq: "na margem do São Francisco, no sertão irrigado" },
  "br/feira-de-santana": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "semiarido",
    enq: "no portal do sertão baiano, onde as estradas se cruzam" },
  "br/campina-grande": { uf: "PB", estado: "Paraíba", regiao: "Nordeste", clima: "semiarido",
    enq: "no planalto da Borborema, a quinhentos metros" },
  "br/caucaia": { uf: "CE", estado: "Ceará", regiao: "Nordeste", clima: "tropical-litoral-ne", agua: "mar",
    enq: "no litoral oeste da Grande Fortaleza, nas dunas do Cumbuco" },

  // ── Centro-Oeste e Norte ─────────────────────────────────────────────────────────────────
  "br/aparecida-de-goiania": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    enq: "no vetor sul da Grande Goiânia, sobre o cerrado" },
  "br/anapolis": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    enq: "entre Goiânia e Brasília, a mil metros no cerrado" },
  "br/varzea-grande": { uf: "MT", estado: "Mato Grosso", regiao: "Centro-Oeste", clima: "tropical-savana",
    fenomeno: "a friagem",
    enq: "na margem oposta do rio Cuiabá, em frente à capital" },
  "br/ceilandia": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    art: "a",
    enq: "no oeste do Distrito Federal, no alto do mesmo planalto" },
  "br/ananindeua": { uf: "PA", estado: "Pará", regiao: "Norte", clima: "equatorial",
    enq: "na saída leste de Belém, entre igarapés e a rodovia" },

  // ── Sul ──────────────────────────────────────────────────────────────────────────────────
  "br/londrina": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical",
    enq: "no norte do Paraná, na terra roxa do antigo café" },
  "br/maringa": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical",
    enq: "no noroeste paranaense, numa cidade desenhada em torno do parque" },
  "br/ponta-grossa": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical-altitude",
    enq: "nos Campos Gerais, ao lado dos arenitos de Vila Velha" },
  "br/sao-jose-dos-pinhais": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical-altitude",
    enq: "a leste de Curitiba, onde o planalto cai para a serra" },
  "br/joinville": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical",
    enq: "na planície da baía da Babitonga, ao pé da serra" },
  "br/blumenau": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical", agua: "rio",
    enq: "no vale encaixado do Itajaí-Açu, entre morros" },
  "br/canoas": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    fenomeno: "o minuano",
    enq: "na planície ao norte de Porto Alegre, junto ao Gravataí" },
  "br/viamao": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    enq: "entre Porto Alegre e a lagoa dos Patos, sobre coxilhas" },
  "br/pelotas": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    fenomeno: "o minuano", agua: "rio",
    enq: "na margem do canal São Gonçalo, na planície do sul gaúcho" },
  "br/santa-maria": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    fenomeno: "o minuano",
    enq: "no centro geográfico do estado, ao pé da serra de São Martinho" },
  "br/caxias-do-sul": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical-altitude",
    enq: "na serra gaúcha, a oitocentos metros, entre parreirais" },

  // ── Espírito Santo ───────────────────────────────────────────────────────────────────────
  "br/serra": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    art: "a",
    enq: "no litoral norte da Grande Vitória, sob o monte Mestre Álvaro" },
  "br/vila-velha": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido", agua: "mar",
    fenomeno: "a maresia",
    enq: "na margem sul da baía, ao pé do convento da Penha" },
  "br/cariacica": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no fundo da baía de Vitória, onde a planície encontra os morros" },

  // ── SEGUNDA LEVA (07.10.2026): o resto do que o armazém de lugares realmente serve ───────
  //
  // A primeira leva pegou as 27 capitais e as maiores não capitais. Esta fecha a lista de
  // lugares do repositório — interior e litoral dos estados grandes, as regiões
  // administrativas do Distrito Federal e os distritos da cidade de São Paulo, que o armazém
  // guarda com população própria e que por isso têm página.
  //
  // Esses distritos são o caso em que o enquadramento carrega tudo: estado, região, clima e
  // fenômeno são idênticos para os catorze da capital paulista, e só a posição dentro da
  // cidade os separa.
  //
  // Ficam de fora, com nome: `grajau`, `sao-jose`, `lajeado`, `pedreira` e `jaragua`. Ou o
  // nome serve dois lugares do país, ou as coordenadas do armazém caem num estado diferente
  // do da cidade conhecida por esse nome — `lajeado` está registrado a 23,53 S / 46,41 O, que
  // é a Grande São Paulo, enquanto a Lajeado conhecida fica no Rio Grande do Sul. Mesma regra
  // de sempre: antes nenhum parágrafo do que um parágrafo falso.

  // ── Distritos da cidade de São Paulo ─────────────────────────────────────────────────────
  "br/capao-redondo": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "no extremo sudoeste da capital, acima do vale do Pirajuçara" },
  "br/sapopemba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na borda leste da capital, no espigão que desce para o Tamanduateí" },
  "br/sacoma": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "no sudeste da capital, onde a avenida do Estado corta a várzea" },
  "br/jardim-sao-luis": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "no sul da capital, entre o Campo Limpo e a represa" },
  "br/cidade-ademar": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "no sul da capital, no divisor entre o Jabaquara e a Guarapiranga" },
  "br/brasilandia": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "na serra da Cantareira, no extremo norte da capital" },
  "br/campo-limpo": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "no sudoeste da capital, sobre as colinas do Pirajuçara" },
  "br/jabaquara": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "ao lado do aeroporto de Congonhas, no sul da capital" },
  "br/itaquera": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "na zona leste da capital, em volta do parque do Carmo" },
  "br/itaim-paulista": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "o", enq: "no extremo leste da capital, na divisa com Itaquaquecetuba" },
  "br/cidade-tiradentes": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "na ponta leste da capital, no alto da serra do Itaquera" },
  "br/cidade-dutra": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "na margem da Guarapiranga, no extremo sul da capital" },
  "br/pirituba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "no noroeste da capital, entre o Tietê e a Cantareira" },
  "br/vila-andrade": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "no sudoeste da capital, entre o Morumbi e a Guarapiranga" },

  // ── Regiões administrativas do Distrito Federal ──────────────────────────────────────────
  "br/samambaia": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    art: "a", fenomeno: "o veranico",
    enq: "no sudoeste do Distrito Federal, sobre a chapada" },
  "br/taguatinga": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    fenomeno: "o veranico",
    enq: "no eixo oeste do Distrito Federal, na primeira cidade-satélite" },
  "br/plano-piloto": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    art: "o", enq: "entre as duas asas desenhadas por Lúcio Costa, junto ao lago Paranoá" },
  "br/planaltina": { uf: "DF", estado: "Distrito Federal", regiao: "Centro-Oeste", clima: "tropical-savana",
    art: "a", enq: "no nordeste do Distrito Federal, perto da nascente do rio Preto" },

  // ── Grande São Paulo e interior paulista ─────────────────────────────────────────────────
  "br/cotia": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "a oeste da capital, na saída para Sorocaba, entre matas remanescentes" },
  "br/itapevi": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Cotia, na ponta oeste da região metropolitana" },
  "br/embu-das-artes": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no sudoeste metropolitano, num núcleo colonial virado centro de artesanato" },
  "br/ferraz-de-vasconcelos": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no alto Tietê, entre Poá e Itaquaquecetuba" },
  "br/francisco-morato": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no norte metropolitano, na linha de trem para Jundiaí" },
  "br/sao-caetano-do-sul": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no ABC, na planície do Tamanduateí junto à capital" },
  "br/americana": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "entre Campinas e Piracicaba, na margem do lago de Salto Grande" },
  "br/santa-barbara-d-oeste": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no vale do Piracicaba, ao lado de Americana" },
  "br/indaiatuba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "ao sul de Campinas, na bacia do rio Capivari" },
  "br/hortolandia": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "na região metropolitana de Campinas, no eixo da Anhanguera" },
  "br/jacarei": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na entrada do vale do Paraíba, junto à represa do Jaguari" },
  "br/braganca-paulista": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na serra da Mantiqueira paulista, à beira do lago do Jaguari" },
  "br/pindamonhangaba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no meio do vale do Paraíba, entre a Mantiqueira e a Bocaina" },
  "br/marilia": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no espigão do oeste paulista, a seiscentos metros" },
  "br/presidente-prudente": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no extremo oeste paulista, entre o Paraná e o Paranapanema" },
  "br/aracatuba": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no noroeste paulista, na bacia do rio Tietê baixo" },
  "br/araraquara": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no centro do estado, na borda do planalto dos canaviais" },
  "br/sao-carlos": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "a oitocentos metros no centro paulista, na cuesta de Itaqueri" },
  "br/rio-claro": { uf: "SP", estado: "São Paulo", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "na depressão periférica paulista, junto ao rio Corumbataí" },

  // ── Rio de Janeiro ───────────────────────────────────────────────────────────────────────
  "br/mage": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no fundo da baía de Guanabara, ao pé da serra dos Órgãos" },
  "br/itaborai": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    enq: "a leste da Guanabara, na planície que vai para o norte fluminense" },
  "br/cabo-frio": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-savana",
    agua: "mar", fenomeno: "a maresia",
    enq: "na Região dos Lagos, onde a ressurgência deixa o mar frio em pleno verão" },
  "br/marica": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    agua: "mar", enq: "entre as lagoas costeiras e a restinga, a leste de Niterói" },
  "br/rio-das-ostras": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-savana",
    agua: "mar", enq: "no litoral norte fluminense, na foz do rio das Ostras" },
  "br/angra-dos-reis": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-umido",
    agua: "mar", enq: "na Costa Verde, entre a serra do Mar e as ilhas da baía" },
  "br/nova-friburgo": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "subtropical-altitude",
    enq: "na serra fluminense, a oitocentos metros entre vales encaixados" },
  "br/teresopolis": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "subtropical-altitude",
    enq: "aos pés do Dedo de Deus, no alto da serra dos Órgãos" },
  "br/barra-mansa": { uf: "RJ", estado: "Rio de Janeiro", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no médio Paraíba do Sul, vizinha de Volta Redonda" },

  // ── Minas Gerais ─────────────────────────────────────────────────────────────────────────
  "br/santa-luzia": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    art: "a", enq: "no vale do rio das Velhas, a nordeste da capital mineira" },
  "br/ibirite": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "a sudoeste de Belo Horizonte, junto à represa de Ibirité" },
  "br/sete-lagoas": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-savana",
    art: "as", enq: "no planalto calcário a norte da capital mineira" },
  "br/divinopolis": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-altitude",
    enq: "no centro-oeste mineiro, na confluência do Itapecerica com o Pará" },
  "br/ipatinga": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no vale do Aço, num fundo de vale cercado de morros" },
  "br/governador-valadares": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "tropical-savana",
    enq: "no vale do rio Doce, ao pé do pico de Ibituruna" },
  "br/pocos-de-caldas": { uf: "MG", estado: "Minas Gerais", regiao: "Sudeste", clima: "subtropical-altitude",
    enq: "dentro da caldeira de um vulcão extinto, a mil e duzentos metros" },

  // ── Bahia e Sergipe ──────────────────────────────────────────────────────────────────────
  "br/vitoria-da-conquista": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-altitude",
    art: "a", enq: "no planalto do sudoeste baiano, a novecentos metros" },
  "br/itabuna": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-umido",
    enq: "no vale do Cachoeira, no coração da antiga zona do cacau" },
  "br/camacari": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-litoral-ne",
    agua: "mar", enq: "no litoral norte baiano, entre o polo industrial e as praias" },
  "br/lauro-de-freitas": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-litoral-ne",
    agua: "mar", enq: "logo ao norte de Salvador, no começo da Estrada do Coco" },
  "br/juazeiro": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "semiarido", agua: "rio",
    enq: "na margem baiana do São Francisco, em frente a Petrolina" },
  "br/porto-seguro": { uf: "BA", estado: "Bahia", regiao: "Nordeste", clima: "tropical-umido",
    agua: "mar", enq: "no extremo sul baiano, onde a esquadra de Cabral aportou" },
  "br/nossa-senhora-do-socorro": { uf: "SE", estado: "Sergipe", regiao: "Nordeste", clima: "tropical-litoral-ne",
    enq: "na margem do rio Sergipe, vizinha de Aracaju" },

  // ── Nordeste: Alagoas, Pernambuco, Paraíba, Rio Grande do Norte, Ceará ───────────────────
  "br/arapiraca": { uf: "AL", estado: "Alagoas", regiao: "Nordeste", clima: "semiarido",
    art: "a", enq: "no agreste alagoano, no antigo cinturão do fumo" },
  "br/cabo-de-santo-agostinho": { uf: "PE", estado: "Pernambuco", regiao: "Nordeste", clima: "tropical-litoral-ne",
    art: "o", agua: "mar", enq: "no litoral sul pernambucano, no cabo que avança para o Atlântico" },
  "br/mossoro": { uf: "RN", estado: "Rio Grande do Norte", regiao: "Nordeste", clima: "semiarido",
    enq: "no oeste potiguar, entre as salinas e o sertão" },
  "br/parnamirim": { uf: "RN", estado: "Rio Grande do Norte", regiao: "Nordeste", clima: "tropical-litoral-ne",
    enq: "ao sul de Natal, em volta do aeroporto e das dunas de Pirangi" },
  "br/juazeiro-do-norte": { uf: "CE", estado: "Ceará", regiao: "Nordeste", clima: "semiarido",
    enq: "aos pés da chapada do Araripe, no Cariri cearense" },
  "br/maracanau": { uf: "CE", estado: "Ceará", regiao: "Nordeste", clima: "tropical-litoral-ne",
    enq: "no cinturão industrial da Grande Fortaleza, afastada da brisa do mar" },
  "br/sobral": { uf: "CE", estado: "Ceará", regiao: "Nordeste", clima: "semiarido",
    enq: "na margem do Acaraú, no sertão norte cearense" },

  // ── Maranhão, Piauí, Pará, Tocantins ─────────────────────────────────────────────────────
  "br/sao-jose-de-ribamar": { uf: "MA", estado: "Maranhão", regiao: "Nordeste", clima: "equatorial",
    agua: "mar", enq: "na costa leste da ilha de São Luís, virada para a baía de São José" },
  "br/imperatriz": { uf: "MA", estado: "Maranhão", regiao: "Nordeste", clima: "tropical-savana",
    art: "a", agua: "rio", enq: "na margem do Tocantins, na divisa com o Pará" },
  "br/timon": { uf: "MA", estado: "Maranhão", regiao: "Nordeste", clima: "tropical-savana",
    agua: "rio", enq: "na margem maranhense do Parnaíba, em frente a Teresina" },
  "br/parauapebas": { uf: "PA", estado: "Pará", regiao: "Norte", clima: "equatorial",
    enq: "na serra dos Carajás, ao lado da maior mina de ferro do mundo" },
  "br/castanhal": { uf: "PA", estado: "Pará", regiao: "Norte", clima: "equatorial",
    enq: "no nordeste paraense, no eixo de Belém para o litoral" },
  "br/santarem": { uf: "PA", estado: "Pará", regiao: "Norte", clima: "equatorial", agua: "rio",
    enq: "no encontro do Tapajós com o Amazonas, a meio caminho entre Belém e Manaus" },

  // ── Centro-Oeste ─────────────────────────────────────────────────────────────────────────
  "br/rondonopolis": { uf: "MT", estado: "Mato Grosso", regiao: "Centro-Oeste", clima: "tropical-savana",
    fenomeno: "a friagem", enq: "no sul mato-grossense, na confluência do Vermelho com o Poxoréu" },
  "br/sinop": { uf: "MT", estado: "Mato Grosso", regiao: "Centro-Oeste", clima: "tropical-savana",
    fenomeno: "a friagem", enq: "no norte mato-grossense, no limite entre o cerrado e a floresta" },
  "br/dourados": { uf: "MS", estado: "Mato Grosso do Sul", regiao: "Centro-Oeste", clima: "subtropical",
    enq: "no planalto do sul de Mato Grosso do Sul, na bacia do Ivinhema" },
  "br/rio-verde": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    fenomeno: "o veranico", enq: "no sudoeste goiano, em pleno cerrado de lavoura" },
  "br/aguas-lindas-de-goias": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    enq: "na borda oeste do Distrito Federal, já do lado goiano" },
  "br/luziania": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    enq: "ao sul do Distrito Federal, na bacia do rio Corumbá" },
  "br/valparaiso-de-goias": { uf: "GO", estado: "Goiás", regiao: "Centro-Oeste", clima: "tropical-savana",
    enq: "na divisa sul do Distrito Federal, no eixo da BR-040" },

  // ── Sul ──────────────────────────────────────────────────────────────────────────────────
  "br/foz-do-iguacu": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical", agua: "rio",
    enq: "na tríplice fronteira, onde o Iguaçu desce em cataratas para o Paraná" },
  "br/cascavel": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical",
    enq: "no oeste paranaense, a setecentos metros no planalto da soja" },
  "br/guarapuava": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical-altitude",
    enq: "no terceiro planalto paranaense, a mil metros" },
  "br/colombo": { uf: "PR", estado: "Paraná", regiao: "Sul", clima: "subtropical-altitude",
    enq: "no norte da Grande Curitiba, sobre o calcário do Açungui" },
  "br/jaragua-do-sul": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical",
    enq: "no vale do Itapocu, entre morros cobertos de mata" },
  "br/palhoca": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical", agua: "mar",
    art: "a", enq: "na margem continental do estreito, em frente à ilha de Santa Catarina" },
  "br/lages": { uf: "SC", estado: "Santa Catarina", regiao: "Sul", clima: "subtropical-altitude",
    enq: "no planalto serrano catarinense, a novecentos metros" },
  "br/gravatai": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    fenomeno: "o minuano", enq: "na planície ao norte de Porto Alegre, no vale do Gravataí" },
  "br/novo-hamburgo": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    enq: "no vale do rio dos Sinos, na antiga colônia alemã do calçado" },
  "br/sao-leopoldo": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    enq: "na margem do rio dos Sinos, no primeiro núcleo da imigração alemã" },
  "br/alvorada": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    art: "a", enq: "entre Porto Alegre e Viamão, sobre coxilhas baixas" },
  "br/passo-fundo": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical-altitude",
    fenomeno: "o minuano", enq: "no planalto médio gaúcho, a setecentos metros" },
  "br/rio-grande": { uf: "RS", estado: "Rio Grande do Sul", regiao: "Sul", clima: "subtropical",
    art: "o", agua: "mar", fenomeno: "o minuano",
    enq: "na barra da lagoa dos Patos, na ponta sul do litoral gaúcho" },

  // ── Espírito Santo ───────────────────────────────────────────────────────────────────────
  "br/cachoeiro-de-itapemirim": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no vale do Itapemirim, entre pedreiras de mármore" },
  "br/linhares": { uf: "ES", estado: "Espírito Santo", regiao: "Sudeste", clima: "tropical-umido",
    enq: "no norte capixaba, junto ao rio Doce e à lagoa Juparanã" },
};

/** Chaves que o armazém escreve de outra maneira, apontadas para a linha verdadeira. */
export const BR_ALIAS: Readonly<Record<string, string>> = {
  // O armazém guarda o município das duas formas; é o mesmo lugar.
  "br/jaboatao": "br/jaboatao-dos-guararapes",
};

/** O nome de cada tipo de clima, pronto para entrar depois de «um» ou de «o». */
export const CLIMA_BR_NOME: Readonly<Record<ClimaBr, string>> = {
  "equatorial": "clima equatorial, quente o ano inteiro e sem inverno nenhum",
  "tropical-savana": "clima tropical de savana, o Aw de Köppen, com uma estação seca e uma chuvosa bem marcadas",
  "tropical-litoral-ne": "clima tropical litorâneo do Nordeste, cuja chuva cai no inverno e não no verão",
  "semiarido": "clima semiárido, o único do país em que a chuva é a exceção e não a regra",
  "tropical-umido": "clima tropical de litoral, sem estação seca de verdade",
  "tropical-altitude": "clima tropical de altitude, que a elevação torna mais ameno do que a latitude faria supor",
  "subtropical": "clima subtropical, o Cfa de Köppen, com chuva distribuída pelos doze meses",
  "subtropical-altitude": "clima subtropical de altitude, o mais frio do Brasil",
};

/** O que esse clima FAZ com o tempo que faz.
 *
 *  REGRA DE SINTAXE: estas orações entram sempre atrás de «onde», «em que» ou «que». O
 *  brasileiro põe o pronome átono ANTES do verbo também na oração principal, o português
 *  DEPOIS; na subordinada as duas normas coincidem na próclise, e é por isso que prendê-las à
 *  subordinada é o que faz o mesmo texto servir aos dois lados. O guarda exige. */
export const CLIMA_BR_MEC: Readonly<Record<ClimaBr, string>> = {
  "equatorial": "a temperatura quase não muda de mês para mês e quem manda no dia é a chuva, que cai forte e vai embora rápido",
  "tropical-savana": "o ano se parte em duas metades, uma de céu limpo e ar seco entre maio e setembro, outra de pancadas de fim de tarde entre outubro e abril",
  "tropical-litoral-ne": "a estação chuvosa cai no meio do ano, ao contrário do resto do país, porque é o vento do mar e não o calor do verão que traz a água",
  "semiarido": "tudo depende de poucos meses de chuva concentrada, e um atraso de três semanas nessa janela já é notícia",
  "tropical-umido": "chove em todos os meses e o calor vem acompanhado de ar pesado, porque o mar fica ao lado e a serra prende a nuvem",
  "tropical-altitude": "cada cem metros de altitude descontam meio grau, e é por isso que as noites de inverno surpreendem quem só olha a latitude",
  "subtropical": "as quatro estações aparecem de verdade e a chuva não tem mês preferido, de modo que o que mudar o dia será a passagem de uma frente",
  "subtropical-altitude": "o inverno traz geada e, em alguns anos, neve, e a amplitude entre a madrugada e a tarde é das maiores do país",
};

/** A segunda oração para o mesmo clima — a mesma cidade aparece em dezenove vistas, e sem
 *  alternância o leitor relê a mesma frase de cento e cinquenta caracteres. */
export const CLIMA_BR_MEC_2: Readonly<Record<ClimaBr, string>> = {
  "equatorial": "a chuva é diária em boa parte do ano e o céu costuma abrir entre um aguaceiro e o seguinte, de modo que a previsão vale por horas e não por dias",
  "tropical-savana": "a seca de inverno deixa o ar raspando os vinte por cento e o fim dela, em outubro, chega de uma vez, com trovoada",
  "tropical-litoral-ne": "o sol de verão é o mais confiável do país e a chuva chega pelo leste, em faixas que passam de madrugada",
  "semiarido": "o calor é constante, a nuvem é rara e a diferença entre um ano bom e um ano ruim cabe em duas ou três chuvas",
  "tropical-umido": "a serra do Mar levanta o ar do oceano e o devolve em chuva, por isso o litoral recebe várias vezes mais água do que o planalto logo atrás",
  "tropical-altitude": "o verão traz pancadas de fim de tarde quase diárias e o inverno é seco, com manhãs frias e tardes de camiseta",
  "subtropical": "uma frente fria pode derrubar quinze graus em um dia, e é essa passagem, não o calendário, que separa um tempo do outro",
  "subtropical-altitude": "o nevoeiro sobe do vale quase toda manhã no inverno e a chuva se distribui pelo ano sem estação seca",
};

export interface BrCidadeRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Um homônimo encoberto dentro do mesmo país não herda a ficha do lugar principal. */
  shadowed?: boolean;
}

function brKeys(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`br/${slug.toLowerCase()}`);
  const bySlugify = `br/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** A ficha brasileira de um lugar, ou undefined. Só responde pelo Brasil; o guarda da LÍNGUA
 *  está no chamador. */
export function brCidadeFatos(place: BrCidadeRef): BrCidadeFatos | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !BR_CC.has(cc.toUpperCase())) return undefined;
  for (const key of brKeys(place.name, place.slug)) {
    const row = BR_CIDADES[BR_ALIAS[key] ?? key];
    if (row) return row;
  }
  return undefined;
}

/** Verdadeiro quando esta página deve ler a camada brasileira: a língua É o português E o
 *  lugar está no Brasil.
 *
 *  O vizinho perigoso aqui é PORTUGAL, e o inverso do que a camada portuguesa teme: Braga,
 *  Guarda, Santa Maria, Olinda e São Martinho existem dos dois lados do Atlântico, e um
 *  «estado» brasileiro dito sobre uma cidade portuguesa seria uma afirmação falsa. O guarda
 *  prova os casos NEGATIVOS. */
export function ehPaginaPtBr(lang: string, countryCode?: string): boolean {
  return lang === "pt" && !!countryCode && BR_CC.has(countryCode.toUpperCase());
}

// ── «NO PARÁ», «NA BAHIA», «EM MINAS GERAIS» ───────────────────────────────────────────────
//
// O nome de um estado brasileiro pode ou não levar artigo, e a escrita não diz qual: o Pará e
// Pernambuco, a Bahia e Alagoas, o Ceará e Goiás. São vinte e sete linhas, então estão aqui
// uma a uma em vez de adivinhadas. Linha faltando ⇒ undefined ⇒ o gabarito que precisava dela
// sai do sorteio.
const ESTADO_EM: Readonly<Record<string, string>> = {
  "Acre": "no Acre", "Alagoas": "em Alagoas", "Amapá": "no Amapá", "Amazonas": "no Amazonas",
  "Bahia": "na Bahia", "Ceará": "no Ceará", "Distrito Federal": "no Distrito Federal",
  "Espírito Santo": "no Espírito Santo", "Goiás": "em Goiás", "Maranhão": "no Maranhão",
  "Mato Grosso": "em Mato Grosso", "Mato Grosso do Sul": "em Mato Grosso do Sul",
  "Minas Gerais": "em Minas Gerais", "Pará": "no Pará", "Paraíba": "na Paraíba",
  "Paraná": "no Paraná", "Pernambuco": "em Pernambuco", "Piauí": "no Piauí",
  "Rio de Janeiro": "no Rio de Janeiro", "Rio Grande do Norte": "no Rio Grande do Norte",
  "Rio Grande do Sul": "no Rio Grande do Sul", "Rondônia": "em Rondônia", "Roraima": "em Roraima",
  "Santa Catarina": "em Santa Catarina", "São Paulo": "em São Paulo", "Sergipe": "em Sergipe",
  "Tocantins": "no Tocantins",
};

const ESTADO_DE: Readonly<Record<string, string>> = {
  "Acre": "do Acre", "Alagoas": "de Alagoas", "Amapá": "do Amapá", "Amazonas": "do Amazonas",
  "Bahia": "da Bahia", "Ceará": "do Ceará", "Distrito Federal": "do Distrito Federal",
  "Espírito Santo": "do Espírito Santo", "Goiás": "de Goiás", "Maranhão": "do Maranhão",
  "Mato Grosso": "de Mato Grosso", "Mato Grosso do Sul": "de Mato Grosso do Sul",
  "Minas Gerais": "de Minas Gerais", "Pará": "do Pará", "Paraíba": "da Paraíba",
  "Paraná": "do Paraná", "Pernambuco": "de Pernambuco", "Piauí": "do Piauí",
  "Rio de Janeiro": "do Rio de Janeiro", "Rio Grande do Norte": "do Rio Grande do Norte",
  "Rio Grande do Sul": "do Rio Grande do Sul", "Rondônia": "de Rondônia", "Roraima": "de Roraima",
  "Santa Catarina": "de Santa Catarina", "São Paulo": "de São Paulo", "Sergipe": "de Sergipe",
  "Tocantins": "do Tocantins",
};

/** «no Pará», «na Bahia», «em Minas Gerais» — com a preposição já contraída. */
export function estadoEm(estado: string): string | undefined {
  return ESTADO_EM[estado];
}

/** «do Pará», «da Bahia», «de Minas Gerais». */
export function estadoDe(estado: string): string | undefined {
  return ESTADO_DE[estado];
}

/** Para o guarda: os estados que as duas tabelas conhecem. */
export const ESTADO_CHAVES: readonly string[] = Object.keys(ESTADO_EM);

/** «no Nordeste», «no Centro-Oeste» — as cinco regiões levam todas o mesmo artigo. */
export function regiaoEm(regiao: BrCidadeFatos["regiao"]): string {
  return `no ${regiao}`;
}
