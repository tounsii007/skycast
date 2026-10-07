// FACTOS DAS LOCALIDADES DOS RESTANTES PAÍSES DE LÍNGUA PORTUGUESA.
//
// Angola, Moçambique, Cabo Verde, Guiné-Bissau, São Tomé e Príncipe e Timor-Leste. Terceira
// irmã de pt-city-facts e br-city-facts, e a razão de ser UMA camada para seis países é que
// nenhum deles sozinho justifica a sua: juntos somam pouco mais de duzentas localidades na
// lista de lugares do repositório, contra as 1.648 páginas brasileiras.
//
// ── O QUE A MEDIÇÃO MOSTROU, 07.10.2026 ──────────────────────────────────────────────────
//
// Google Trends por país, média de doze meses:
//
//            tempo <cidade>   meteorologia <cidade>   clima <cidade>   previsão do tempo
//   Angola        38,0                22,0                 3,8               2,4
//   Moçambique    19,5                 4,1                 0,5               5,9
//   Cabo Verde     0,7                28,8 (solto)        11,8               0,1
//
// `tempo <cidade>` é a cabeça em todos os mercados de língua portuguesa medidos até aqui —
// Portugal 59, Brasil 62, Angola 38, Moçambique 19,5. O que muda é o SEGUNDO termo: Angola e
// Cabo Verde seguem Portugal («meteorologia»), Moçambique segue o Brasil («previsão do
// tempo»). Faz sentido: a norma escrita de Angola e de Cabo Verde é a europeia.
//
// E um termo próprio: **`ciclone` 3,6 em Moçambique**, quase tão procurado quanto
// «meteorologia maputo». É o país da costa oriental africana que os ciclones do canal
// atravessam, e isso aparece na busca.
//
// ── O QUE ESTA CAMADA NÃO FAZ, E PORQUÊ ──────────────────────────────────────────────────
//
// NÃO escreve títulos próprios. Para Portugal e para o Brasil houve SERP a comparar — que
// número os concorrentes escrevem, que palavra levam ao lado do nome. Para estes seis não há
// concorrente local de peso a medir, e inventar um título a partir de três números do Trends
// seria adivinhar. O título comum fica; o que esta camada acrescenta é o PARÁGRAFO e a FAQ,
// que valem por si e não dependem de uma comparação que não foi feita.
import { slugify } from "@/lib/slug";

/** Os seis países que esta camada serve. São exactamente os que a tabela `pt` de
 *  lib/seo/lang-country lista além de PT e BR, e é por isso que a soma das três camadas cobre
 *  a lusofonia inteira sem sobreposição. */
export const LUSO_CC: ReadonlySet<string> = new Set(["AO", "MZ", "CV", "GW", "ST", "TL"]);

export type ClimaLuso =
  | "litoral-benguela"      // costa angolana: a corrente fria, o cacimbo, o deserto que sobe
  | "planalto-angolano"     // Huambo, Lubango, Cuíto: 1.500 a 1.800 m
  | "tropical-norte"        // Cabinda, Uíge, Malanje, as Lundas
  | "litoral-mocambique"    // Maputo a Pemba: calor, monção e a época ciclónica
  | "planalto-mocambique"   // Lichinga, Chimoio, Gurúè
  | "vale-zambeze"          // Tete e Moatize: o forno de Moçambique
  | "insular-saheliano"     // Cabo Verde
  | "tropical-monconico"    // Guiné-Bissau
  | "equatorial-insular"    // São Tomé e Príncipe
  | "monconico-timor";      // Timor-Leste

export interface LusoCidadeFactos {
  /** O código do país, que aqui é um dado da linha e não do caminho. */
  pais: "AO" | "MZ" | "CV" | "GW" | "ST" | "TL";
  /** A divisão administrativa do primeiro nível, sem o seu genérico. */
  div: string;
  /** O genérico, que muda de país para país e manda na preposição: Angola e Moçambique têm
   *  províncias, Cabo Verde e São Tomé têm ilhas, a Guiné-Bissau tem regiões e Timor-Leste
   *  tem municípios. */
  divTipo: "província" | "ilha" | "região" | "município";
  clima: ClimaLuso;
  /** O grupo preposicional que situa a localidade. OBRIGATÓRIO — em Luanda são vinte e um
   *  bairros a partilhar província, clima e fenómeno, e só ele os distingue. */
  enq: string;
  art?: "o" | "a" | "os" | "as";
  agua?: "mar" | "rio";
  /** O fenómeno regional com nome próprio, com artigo. Quatro, e cada um é a palavra que o
   *  seu país usa e que nenhuma tradução traz:
   *    o cacimbo       a estação fresca e de nevoeiro do litoral angolano, de Maio a Setembro
   *    a época ciclónica   de Novembro a Abril no canal de Moçambique
   *    a bruma seca    a poeira do Sara que escurece o céu de Cabo Verde
   *    a gravana       a estação fresca e seca de São Tomé, de Junho a Setembro */
  fenomeno?: string;
}

export const LUSO_CIDADES: Readonly<Record<string, LusoCidadeFactos>> = {
  // ── ANGOLA — Luanda e os seus bairros ────────────────────────────────────────────────────
  "ao/luanda": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", fenomeno: "o cacimbo",
    enq: "na baía aberta onde o Kwanza desagua, à beira da corrente fria" },
  "ao/viana": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "no planalto interior a sudeste da capital, longe da brisa do mar" },
  "ao/cazenga": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "a nascente do centro de Luanda, na primeira coroa densa" },
  "ao/kikolo": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "no eixo norte de Luanda, na saída para o Cacuaco" },
  "ao/maianga": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "no centro alto de Luanda, acima da marginal" },
  "ao/camama": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "no planalto sul da capital, no corredor para Viana" },
  "ao/talatona": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "no sul de Luanda, na cidade nova erguida sobre a Samba" },
  "ao/cacuaco": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", enq: "no litoral a norte da baía, onde a costa vira para o Bengo" },
  "ao/sambizanga": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "na encosta que desce do centro de Luanda para o porto" },
  "ao/rangel": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    art: "o", enq: "no interior do casco urbano de Luanda, a leste do Maculusso" },
  "ao/samba": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    art: "a", agua: "mar", enq: "na frente marítima a sul da baía de Luanda" },
  "ao/kilamba": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    enq: "na centralidade erguida de raiz no planalto a sul da capital" },
  "ao/calumbo": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    agua: "rio", enq: "na margem do Kwanza, no limite sul da província de Luanda" },
  "ao/zango": { pais: "AO", div: "Luanda", divTipo: "província", clima: "litoral-benguela",
    art: "o", enq: "no interior de Viana, num bairro de reassentamento" },
  "ao/panguila": { pais: "AO", div: "Bengo", divTipo: "província", clima: "litoral-benguela",
    enq: "a norte do Cacuaco, já na província do Bengo" },

  // ── ANGOLA — o planalto e o resto do país ───────────────────────────────────────────────
  "ao/huambo": { pais: "AO", div: "Huambo", divTipo: "província", clima: "planalto-angolano",
    enq: "no centro do planalto, a mil setecentos metros de altitude" },
  "ao/lubango": { pais: "AO", div: "Huíla", divTipo: "província", clima: "planalto-angolano",
    enq: "numa bacia da serra da Chela, a mil setecentos metros" },
  "ao/cuito": { pais: "AO", div: "Bié", divTipo: "província", clima: "planalto-angolano",
    enq: "no coração do planalto central, na bacia alta do Cuanza" },
  "ao/menongue": { pais: "AO", div: "Cuando Cubango", divTipo: "província", clima: "planalto-angolano",
    agua: "rio", enq: "na margem do Cubango, à entrada das terras do fim do mundo" },
  "ao/benguela": { pais: "AO", div: "Benguela", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", fenomeno: "o cacimbo",
    enq: "numa planície costeira entre a serra e o mar frio" },
  "ao/lobito": { pais: "AO", div: "Benguela", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", enq: "na restinga que fecha a melhor baía natural do país" },
  "ao/navegantes": { pais: "AO", div: "Benguela", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", enq: "na frente de pesca de Benguela, virada à baía" },
  "ao/mossamedes": { pais: "AO", div: "Namibe", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", fenomeno: "o cacimbo",
    enq: "onde o deserto do Namibe encosta no Atlântico" },
  "ao/sumbe": { pais: "AO", div: "Cuanza Sul", divTipo: "província", clima: "litoral-benguela",
    agua: "mar", enq: "na foz do Keve, a meio da costa angolana" },
  "ao/cabinda": { pais: "AO", div: "Cabinda", divTipo: "província", clima: "tropical-norte",
    agua: "mar", enq: "no enclave a norte da foz do Congo, entre floresta e mar" },
  "ao/soyo": { pais: "AO", div: "Zaire", divTipo: "província", clima: "tropical-norte",
    agua: "rio", enq: "na própria foz do Congo, onde o rio entra no oceano" },
  "ao/mbanza-kongo": { pais: "AO", div: "Zaire", divTipo: "província", clima: "tropical-norte",
    enq: "no planalto do antigo reino do Congo, a quinhentos metros" },
  "ao/uige": { pais: "AO", div: "Uíge", divTipo: "província", clima: "tropical-norte",
    enq: "nas colinas do norte, no antigo cinturão do café" },
  "ao/malanje": { pais: "AO", div: "Malanje", divTipo: "província", clima: "tropical-norte",
    enq: "no planalto a nascente, perto das quedas de Kalandula" },
  "ao/n-dalatando": { pais: "AO", div: "Cuanza Norte", divTipo: "província", clima: "tropical-norte",
    enq: "nas serras húmidas do Cuanza Norte, entre cafezais" },
  "ao/saurimo": { pais: "AO", div: "Lunda Sul", divTipo: "província", clima: "tropical-norte",
    enq: "no planalto das Lundas, na bacia do Kasai" },
  "ao/dundo": { pais: "AO", div: "Lunda Norte", divTipo: "província", clima: "tropical-norte",
    agua: "rio", enq: "na fronteira norte, à beira do Chicapa e das minas de diamante" },
  "ao/chitato": { pais: "AO", div: "Lunda Norte", divTipo: "província", clima: "tropical-norte",
    enq: "ao lado do Dundo, no extremo nordeste do país" },
  "ao/luena": { pais: "AO", div: "Moxico", divTipo: "província", clima: "tropical-norte",
    enq: "no alto das chanas do Moxico, na linha de caminho de ferro de Benguela" },

  // ── MOÇAMBIQUE ──────────────────────────────────────────────────────────────────────────
  "mz/maputo": { pais: "MZ", div: "Maputo", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", fenomeno: "a época ciclónica",
    enq: "na baía onde o Espírito Santo se abre para o índico" },
  "mz/matola": { pais: "MZ", div: "Maputo", divTipo: "província", clima: "litoral-mocambique",
    art: "a", agua: "rio", enq: "no vale do Matola, a poente da capital" },
  "mz/beira": { pais: "MZ", div: "Sofala", divTipo: "província", clima: "litoral-mocambique",
    art: "a", agua: "mar", fenomeno: "a época ciclónica",
    enq: "num delta plano à beira-mar, quase ao nível da água" },
  "mz/nampula": { pais: "MZ", div: "Nampula", divTipo: "província", clima: "planalto-mocambique",
    enq: "no planalto do norte, entre inselbergs de granito" },
  "mz/quelimane": { pais: "MZ", div: "Zambézia", divTipo: "província", clima: "litoral-mocambique",
    agua: "rio", fenomeno: "a época ciclónica",
    enq: "na margem dos Bons Sinais, num dos pontos mais chuvosos do país" },
  "mz/chimoio": { pais: "MZ", div: "Manica", divTipo: "província", clima: "planalto-mocambique",
    enq: "no planalto de Manica, a setecentos metros, perto da fronteira" },
  "mz/tete": { pais: "MZ", div: "Tete", divTipo: "província", clima: "vale-zambeze",
    agua: "rio", enq: "nas duas margens do Zambeze, no fundo do vale mais quente do país" },
  "mz/moatize": { pais: "MZ", div: "Tete", divTipo: "província", clima: "vale-zambeze",
    enq: "a nascente de Tete, sobre a bacia carbonífera" },
  "mz/songo": { pais: "MZ", div: "Tete", divTipo: "província", clima: "vale-zambeze",
    art: "o", agua: "rio", enq: "no alto da barragem de Cahora Bassa, acima do lago" },
  "mz/lichinga": { pais: "MZ", div: "Niassa", divTipo: "província", clima: "planalto-mocambique",
    enq: "no planalto do Niassa, a mil trezentos metros, acima do lago" },
  "mz/cuamba": { pais: "MZ", div: "Niassa", divTipo: "província", clima: "planalto-mocambique",
    enq: "no sul do Niassa, no cruzamento ferroviário para Nacala" },
  "mz/pemba": { pais: "MZ", div: "Cabo Delgado", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "numa das maiores baías naturais do mundo, no extremo norte" },
  "mz/nacala": { pais: "MZ", div: "Nampula", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "numa baía profunda do norte, no melhor porto da costa oriental" },
  "mz/mocuba": { pais: "MZ", div: "Zambézia", divTipo: "província", clima: "litoral-mocambique",
    agua: "rio", enq: "na margem do Licungo, no interior da Zambézia" },
  "mz/gurue": { pais: "MZ", div: "Zambézia", divTipo: "província", clima: "planalto-mocambique",
    enq: "ao pé do monte Namúli, entre plantações de chá" },
  "mz/xai-xai": { pais: "MZ", div: "Gaza", divTipo: "província", clima: "litoral-mocambique",
    agua: "rio", fenomeno: "a época ciclónica",
    enq: "na planície baixa do Limpopo, a poucos quilómetros da foz" },
  "mz/maxixe": { pais: "MZ", div: "Inhambane", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "na margem oposta da baía de Inhambane" },
  "mz/inhambane": { pais: "MZ", div: "Inhambane", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "numa península de areia entre a baía e o índico" },
  "mz/angoche": { pais: "MZ", div: "Nampula", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "num antigo porto suaíli, atrás de uma barreira de ilhas" },
  "mz/montepuez": { pais: "MZ", div: "Cabo Delgado", divTipo: "província", clima: "planalto-mocambique",
    enq: "no interior de Cabo Delgado, sobre o planalto dos rubis" },
  "mz/dondo": { pais: "MZ", div: "Sofala", divTipo: "província", clima: "litoral-mocambique",
    art: "o", enq: "a noroeste da Beira, no corredor para o Zimbabué" },
  "mz/chibuto": { pais: "MZ", div: "Gaza", divTipo: "província", clima: "litoral-mocambique",
    enq: "no interior de Gaza, sobre as areias pesadas do Limpopo" },
  "mz/chokwe": { pais: "MZ", div: "Gaza", divTipo: "província", clima: "litoral-mocambique",
    agua: "rio", enq: "no regadio do Limpopo, no vale que as cheias alcançam" },
  "mz/manhica": { pais: "MZ", div: "Maputo", divTipo: "província", clima: "litoral-mocambique",
    art: "a", agua: "rio", enq: "no vale do Incomáti, a norte da capital" },
  "mz/vilankulo": { pais: "MZ", div: "Inhambane", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "em frente ao arquipélago do Bazaruto, na costa de Inhambane" },
  "mz/mocimboa-da-praia": { pais: "MZ", div: "Cabo Delgado", divTipo: "província", clima: "litoral-mocambique",
    agua: "mar", enq: "numa enseada do extremo norte, perto da fronteira tanzaniana" },
  "mz/manica": { pais: "MZ", div: "Manica", divTipo: "província", clima: "planalto-mocambique",
    art: "a", enq: "na fronteira com o Zimbabué, no alto das serras de Manica" },

  // ── CABO VERDE ──────────────────────────────────────────────────────────────────────────
  "cv/praia": { pais: "CV", div: "Santiago", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", fenomeno: "a bruma seca",
    enq: "num planalto sobre o mar, no sul da maior ilha do arquipélago" },
  "cv/mindelo": { pais: "CV", div: "São Vicente", divTipo: "ilha", clima: "insular-saheliano",
    agua: "mar", fenomeno: "a bruma seca",
    enq: "na cratera submersa de Porto Grande, entre montes pelados" },
  "cv/espargos": { pais: "CV", div: "Sal", divTipo: "ilha", clima: "insular-saheliano",
    enq: "no centro plano da ilha do Sal, ao lado do aeroporto" },
  "cv/santa-maria": { pais: "CV", div: "Sal", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", enq: "na ponta sul do Sal, sobre um areal de oito quilómetros" },
  "cv/assomada": { pais: "CV", div: "Santiago", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", enq: "no interior montanhoso de Santiago, acima dos quinhentos metros" },
  "cv/tarrafal": { pais: "CV", div: "Santiago", divTipo: "ilha", clima: "insular-saheliano",
    art: "o", agua: "mar", enq: "na baía abrigada do norte de Santiago" },
  "cv/porto-novo": { pais: "CV", div: "Santo Antão", divTipo: "ilha", clima: "insular-saheliano",
    art: "o", agua: "mar", enq: "na vertente seca e sul de Santo Antão, em frente a São Vicente" },
  "cv/ribeira-grande": { pais: "CV", div: "Santo Antão", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", enq: "na vertente norte de Santo Antão, no fundo de uma ribeira verde" },
  "cv/ponta-do-sol": { pais: "CV", div: "Santo Antão", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", enq: "na ponta setentrional de Santo Antão, debaixo das falésias" },
  "cv/sal-rei": { pais: "CV", div: "Boa Vista", divTipo: "ilha", clima: "insular-saheliano",
    agua: "mar", fenomeno: "a bruma seca",
    enq: "na ilha mais próxima de África, entre dunas e praias desertas" },
  "cv/sao-filipe": { pais: "CV", div: "Fogo", divTipo: "ilha", clima: "insular-saheliano",
    agua: "mar", enq: "numa falésia da ilha do Fogo, ao pé de um vulcão activo" },
  "cv/pedra-badejo": { pais: "CV", div: "Santiago", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", enq: "no litoral leste de Santiago, na foz de uma ribeira" },
  "cv/vila-do-maio": { pais: "CV", div: "Maio", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", agua: "mar", enq: "na ilha mais plana e mais seca do grupo de Sotavento" },
  "cv/nova-sintra": { pais: "CV", div: "Brava", divTipo: "ilha", clima: "insular-saheliano",
    art: "a", enq: "no alto da Brava, a ilha mais pequena e mais verde do arquipélago" },

  // ── GUINÉ-BISSAU ────────────────────────────────────────────────────────────────────────
  "gw/bissau": { pais: "GW", div: "Bissau", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "no estuário do Geba, onde o rio ainda é largo como um braço de mar" },
  "gw/gabu": { pais: "GW", div: "Gabú", divTipo: "região", clima: "tropical-monconico",
    enq: "no interior leste, já na savana que anuncia o Sael" },
  "gw/bafata": { pais: "GW", div: "Bafatá", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "na margem do Geba, a meio caminho entre a costa e a fronteira" },
  "gw/cacheu": { pais: "GW", div: "Cacheu", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "no estuário do Cacheu, entre mangais e arrozais" },
  "gw/farim": { pais: "GW", div: "Oio", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "no limite navegável do Cacheu, no norte do país" },
  "gw/mansoa": { pais: "GW", div: "Oio", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "no vale do Mansoa, no cruzamento das estradas do norte" },
  "gw/bolama": { pais: "GW", div: "Bolama", divTipo: "região", clima: "tropical-monconico",
    agua: "mar", enq: "numa ilha do arquipélago dos Bijagós, na antiga capital" },
  "gw/bubaque": { pais: "GW", div: "Bolama", divTipo: "região", clima: "tropical-monconico",
    agua: "mar", enq: "no centro do arquipélago dos Bijagós, entre canais de maré" },
  "gw/catio": { pais: "GW", div: "Tombali", divTipo: "região", clima: "tropical-monconico",
    enq: "no sul do país, na zona de maior chuva da Guiné" },
  "gw/buba": { pais: "GW", div: "Quinara", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "no fundo da ria do Grande de Buba, a sul do Geba" },
  "gw/quinhamel": { pais: "GW", div: "Biombo", divTipo: "região", clima: "tropical-monconico",
    agua: "rio", enq: "a poente de Bissau, entre bolanhas e mangais" },
  "gw/sao-domingos": { pais: "GW", div: "Cacheu", divTipo: "região", clima: "tropical-monconico",
    enq: "na fronteira norte com o Senegal, acima do rio Cacheu" },

  // ── SÃO TOMÉ E PRÍNCIPE ─────────────────────────────────────────────────────────────────
  "st/sao-tome": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    agua: "mar", fenomeno: "a gravana",
    enq: "na baía Ana Chaves, mesmo em cima do Equador" },
  "st/santo-antonio": { pais: "ST", div: "Príncipe", divTipo: "ilha", clima: "equatorial-insular",
    agua: "mar", enq: "na ilha do Príncipe, numa enseada cercada de floresta" },
  "st/neves": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    art: "as", agua: "mar", enq: "no noroeste da ilha, ao pé do pico de São Tomé" },
  "st/agua-ize": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    agua: "mar", enq: "na costa leste, numa antiga roça virada ao mar" },
  "st/pantufo": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    agua: "mar", enq: "a nascente da capital, numa praia de pescadores" },
  "st/ribeira-afonso": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    art: "a", agua: "mar", enq: "no sudeste da ilha, onde a floresta desce até à água" },
  "st/porto-alegre": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    art: "o", agua: "mar", enq: "no extremo sul da ilha, diante do ilhéu das Rolas" },
  "st/monte-cafe": { pais: "ST", div: "São Tomé", divTipo: "ilha", clima: "equatorial-insular",
    art: "o", fenomeno: "a gravana",
    enq: "a setecentos metros no interior, na antiga roça do café" },

  // ── TIMOR-LESTE ─────────────────────────────────────────────────────────────────────────
  "tl/dili": { pais: "TL", div: "Díli", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "numa planície estreita entre as montanhas e o mar de Banda" },
  "tl/baukau": { pais: "TL", div: "Baucau", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "num terraço calcário sobre a costa norte, a quinhentos metros" },
  "tl/maliana": { pais: "TL", div: "Bobonaro", divTipo: "município", clima: "monconico-timor",
    enq: "numa planície de arrozais junto à fronteira com a Indonésia" },
  "tl/suai": { pais: "TL", div: "Cova Lima", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "na costa sul, a mais chuvosa da ilha, sobre a planície de Suai" },
  "tl/likisa": { pais: "TL", div: "Liquiçá", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "na costa norte a poente de Díli, entre o mar e a encosta" },
  "tl/aileu": { pais: "TL", div: "Aileu", divTipo: "município", clima: "monconico-timor",
    enq: "nas montanhas a sul da capital, acima dos novecentos metros" },
  "tl/lospalos": { pais: "TL", div: "Lautém", divTipo: "município", clima: "monconico-timor",
    enq: "no planalto do extremo leste, perto do parque de Nino Konis Santana" },
  "tl/ainaro": { pais: "TL", div: "Ainaro", divTipo: "município", clima: "monconico-timor",
    enq: "ao pé do Ramelau, a montanha mais alta da ilha" },
  "tl/same": { pais: "TL", div: "Manufahi", divTipo: "município", clima: "monconico-timor",
    enq: "na vertente sul da cordilheira, a caminho da costa chuvosa" },
  "tl/viqueque": { pais: "TL", div: "Viqueque", divTipo: "município", clima: "monconico-timor",
    enq: "no interior da costa sul, numa planície de arroz e búfalos" },
  "tl/gleno": { pais: "TL", div: "Ermera", divTipo: "município", clima: "monconico-timor",
    enq: "no país do café, nas montanhas a sudoeste de Díli" },
  "tl/pante-makasar": { pais: "TL", div: "Oecusse", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "no enclave de Oecusse, separado do resto do país" },
  "tl/manatutu": { pais: "TL", div: "Manatuto", divTipo: "município", clima: "monconico-timor",
    agua: "mar", enq: "na costa norte a nascente de Díli, na foz do Laclo" },
  "tl/atauro": { pais: "TL", div: "Atauro", divTipo: "município", clima: "monconico-timor",
    art: "o", agua: "mar", enq: "numa ilha vulcânica ao largo da capital, em águas fundas" },
};

export const CLIMA_LUSO_NOME: Readonly<Record<ClimaLuso, string>> = {
  "litoral-benguela": "clima de costa fria, seco apesar da latitude tropical",
  "planalto-angolano": "clima de planalto tropical, ameno o ano inteiro por causa da altitude",
  "tropical-norte": "clima tropical chuvoso, com uma estação das chuvas longa e um curto intervalo seco",
  "litoral-mocambique": "clima tropical de costa do índico, com uma estação quente e chuvosa e outra fresca e seca",
  "planalto-mocambique": "clima tropical de altitude, mais fresco e mais chuvoso do que a costa à mesma latitude",
  "vale-zambeze": "clima tropical de vale fechado, o mais quente de todo o país",
  "insular-saheliano": "clima árido de ilhas atlânticas, na latitude do Sael e sob os ventos alísios",
  "tropical-monconico": "clima tropical de monção, com meio ano de chuva e meio ano sem nenhuma",
  "equatorial-insular": "clima equatorial de ilha, quente e abafado o ano inteiro",
  "monconico-timor": "clima de monção dupla, em que a costa norte e a costa sul chovem em épocas diferentes",
};

export const CLIMA_LUSO_MEC: Readonly<Record<ClimaLuso, string>> = {
  "litoral-benguela": "uma corrente fria sobe ao longo da costa e rouba a chuva ao ar que vem do mar, de modo que chove menos aqui do que em muitos sítios bem mais a sul",
  "planalto-angolano": "a altitude desconta à latitude o que ela daria em calor, e as noites de Julho pedem casaco a quinze graus do Equador",
  "tropical-norte": "a chuva cai de Outubro a Maio e o intervalo seco é curto demais para o chão alguma vez secar por completo",
  "litoral-mocambique": "o ano se parte entre Novembro e Abril, quentes e chuvosos, e Maio a Outubro, frescos e secos, e é na primeira metade que o canal traz as tempestades",
  "planalto-mocambique": "cada quinhentos metros de altitude tiram três graus, e é por isso que o planalto tem manhãs frias que a costa ao lado nunca conhece",
  "vale-zambeze": "o vale fechado prende o ar quente e o devolve multiplicado, com tardes acima dos quarenta graus durante meses",
  "insular-saheliano": "o alísio sopra quase todos os dias do ano e a chuva cabe em poucas semanas entre Agosto e Outubro, quando chega",
  "tropical-monconico": "a monção entra em Maio e sai em Novembro, e entre uma coisa e outra praticamente não cai água nenhuma",
  "equatorial-insular": "a temperatura quase não muda de mês para mês e o que separa as estações é a chuva, não o termómetro",
  "monconico-timor": "a montanha ao centro divide a ilha em duas: quando uma vertente recebe a monção, a outra está seca",
};

export const CLIMA_LUSO_MEC_2: Readonly<Record<ClimaLuso, string>> = {
  "litoral-benguela": "o nevoeiro da manhã substitui a chuva durante metade do ano e é dele, e não dos aguaceiros, que vive a vegetação da faixa costeira",
  "planalto-angolano": "a estação das chuvas vai de Setembro a Abril com trovoadas de fim de tarde, e o resto do ano o céu fica aberto e o ar seco",
  "tropical-norte": "as trovoadas de fim de tarde são a regra na estação húmida e a humidade alta mantém a noite quente mesmo quando a tarde arrefece",
  "litoral-mocambique": "o calor vem acompanhado de ar pesado e a chuva chega concentrada, de modo que um só episódio pode valer um mês inteiro",
  "planalto-mocambique": "o nevoeiro sobe dos vales nas manhãs da estação seca e a chuva de verão dura mais semanas do que na costa",
  "vale-zambeze": "a estação seca é longa e dura, e quando a chuva volta ela chega em poucos episódios muito fortes sobre um chão que já não absorve",
  "insular-saheliano": "entre Dezembro e Fevereiro a poeira que vem de leste pode baixar a visibilidade durante dias seguidos sem que caia uma gota",
  "tropical-monconico": "a humidade sobe antes da chuva e só desce depois dela, e por isso os meses de Maio e de Novembro são os mais pesados do ano",
  "equatorial-insular": "chove mais no sul e no interior alto do que no norte da ilha, e a diferença entre os dois lados conta-se em metros de água por ano",
  "monconico-timor": "a costa sul recebe chuva em duas épocas do ano e a norte apenas numa, de modo que a mesma data significa coisas opostas nos dois lados",
};

export interface LusoCidadeRef {
  countryCode?: string;
  name: string;
  slug?: string;
  shadowed?: boolean;
}

function lusoKeys(cc: string, name: string, slug?: string): string[] {
  const c = cc.toLowerCase();
  const keys: string[] = [];
  if (slug) keys.push(`${c}/${slug.toLowerCase()}`);
  const bySlugify = `${c}/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** A ficha de um lugar dos seis países, ou undefined.
 *
 *  A CHAVE LEVA O CÓDIGO DO PAÍS, e isso aqui não é detalhe: `santa-maria` é uma ilha do Sal
 *  e uma cidade do Rio Grande do Sul, `santo-antonio` é no Príncipe e na Madeira,
 *  `porto-alegre` é no sul do Brasil e no sul de São Tomé, `benfica` é um bairro de Lisboa e
 *  outro de Luanda, `ribeira-grande` é de Santo Antão e dos Açores. Sem o código no prefixo,
 *  cada um destes pares seria uma afirmação falsa sobre o outro. */
export function lusoCidadeFactos(place: LusoCidadeRef): LusoCidadeFactos | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !LUSO_CC.has(cc.toUpperCase())) return undefined;
  for (const key of lusoKeys(cc, place.name, place.slug)) {
    const row = LUSO_CIDADES[key];
    if (row) return row;
  }
  return undefined;
}

/** Verdadeiro quando esta página deve ler esta camada: português E um dos seis países. */
export function ehPaginaLuso(lang: string, countryCode?: string): boolean {
  return lang === "pt" && !!countryCode && LUSO_CC.has(countryCode.toUpperCase());
}

/** O nome do país com a preposição já contraída. Seis linhas, e a Guiné é a única com
 *  artigo — «na Guiné-Bissau», contra «em Angola» e «em Timor-Leste». */
const PAIS_EM: Readonly<Record<string, string>> = {
  AO: "em Angola", MZ: "em Moçambique", CV: "em Cabo Verde",
  GW: "na Guiné-Bissau", ST: "em São Tomé e Príncipe", TL: "em Timor-Leste",
};
const PAIS_DE: Readonly<Record<string, string>> = {
  AO: "de Angola", MZ: "de Moçambique", CV: "de Cabo Verde",
  GW: "da Guiné-Bissau", ST: "de São Tomé e Príncipe", TL: "de Timor-Leste",
};

export function paisEm(pais: string): string | undefined { return PAIS_EM[pais]; }
export function paisDe(pais: string): string | undefined { return PAIS_DE[pais]; }

/** «na província de Benguela», «na ilha de Santiago», «no município de Baucau».
 *
 *  O genérico decide a preposição, e é por isso que ele é um campo da ficha e não uma
 *  dedução: província, ilha e região são femininos, município é masculino. */
export function divEm(f: LusoCidadeFactos): string {
  const art = f.divTipo === "município" ? "no" : "na";
  return `${art} ${f.divTipo} de ${f.div}`;
}

/** «da província de Benguela», «do município de Baucau». */
export function divDe(f: LusoCidadeFactos): string {
  const art = f.divTipo === "município" ? "do" : "da";
  return `${art} ${f.divTipo} de ${f.div}`;
}

/** Para o guarda: os países que as tabelas de preposição conhecem. */
export const PAIS_CHAVES: readonly string[] = Object.keys(PAIS_EM);
