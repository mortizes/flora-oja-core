/**
 * Diccionario de sinónimos comunes en botánica (español)
 * Mapea términos comunes a términos de búsqueda alternativos
 */
const SINONIMOS_BOTANICOS: Record<string, string[]> = {
  // Árboles
  roble: ["quercus", "rebollo", "melojo", "carballo"],
  encina: ["quercus ilex", "carrasca", "chaparro"],
  haya: ["fagus", "faya"],
  pino: ["pinus", "abeto"],
  fresno: ["fraxinus"],
  olmo: ["ulmus"],
  chopo: ["populus", "alamo", "álamo"],
  sauce: ["salix", "sauces", "mimbre"],
  abedul: ["betula"],
  acebo: ["ilex", "aquifolio"],
  tejo: ["taxus"],
  enebro: ["juniperus", "sabina"],
  serbal: ["sorbus"],
  avellano: ["corylus"],
  almez: ["celtis"],
  cerezo: ["prunus cerasus", "cerezo silvestre"],
  manzano: ["malus"],
  
  // Arbustos
  brezo: ["erica", "calluna", "brecina"],
  retama: ["genista", "cytisus", "retamo"],
  espino: ["crataegus", "majuelo", "espino albar"],
  zarza: ["rubus", "zarzamora", "mora"],
  boj: ["buxus"],
  madroño: ["arbutus"],
  lentisco: ["pistacia lentiscus"],
  cornicabra: ["pistacia terebinthus"],
  
  // Flores
  orquidea: ["orchis", "ophrys", "dactylorhiza", "orchidaceae"],
  violeta: ["viola"],
  rosa: ["rosa", "rosaceae", "rosal"],
  lirio: ["iris", "lilium"],
  campanilla: ["campanula"],
  amapola: ["papaver"],
  margarita: ["bellis", "leucanthemum", "chrysanthemum"],
  narciso: ["narcissus"],
  azucena: ["lilium candidum"],
  madreselva: ["lonicera"],
  genciana: ["gentiana"],
  primavera: ["primula"],
  dedalera: ["digitalis"],
  tomillo: ["thymus"],
  lavanda: ["lavandula", "espliego"],
  romero: ["rosmarinus", "salvia rosmarinus"],
  salvia: ["salvia"],
  oregano: ["origanum"],
  menta: ["mentha", "hierbabuena"],
  
  // Helechos
  helecho: ["pteridium", "polystichum", "asplenium", "dryopteris", "filicopsida"],
  
  // Gramíneas
  cesped: ["poa", "festuca", "agrostis", "gramineae", "poaceae"],
  hierba: ["grass", "graminea", "poaceae"],
  
  // Familias comunes
  rosaceas: ["rosaceae"],
  asteraceas: ["asteraceae", "compositae", "compuestas"],
  labiadas: ["lamiaceae", "labiatae"],
  leguminosas: ["fabaceae", "leguminosae"],
  cruciferas: ["brassicaceae", "cruciferae"],
  umbeliferas: ["apiaceae", "umbelliferae"],
  liliaceas: ["liliaceae"],
  gramineas: ["poaceae", "gramineae"],
  ranunculaceas: ["ranunculaceae"],
  cariofilaceas: ["caryophyllaceae"],
  escrofulariáceas: ["scrophulariaceae"],
};

/**
 * Normaliza un texto para búsquedas:
 * - Convierte a minúsculas
 * - Elimina tildes y diacríticos
 * - Elimina espacios extra
 */
export const normalizeText = (text: string | null | undefined): string => {
  if (!text) return "";

  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .replace(/&/g, " y ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/** Normaliza ignorando también todos los separadores para comparar palabras unidas. */
export const compactNormalize = (text: string | null | undefined): string =>
  normalizeText(text).replace(/\s/g, "");

/** Devuelve las palabras significativas de una consulta normalizada. */
export const tokenizeSearch = (text: string | null | undefined): string[] =>
  normalizeText(text).split(" ").filter(Boolean);

/** Comprueba una consulta tolerante: palabras en cualquier orden y coincidencias parciales. */
const matchesFlexibleSearchDirect = (text: string, search: string): boolean => {
  const normalizedText = normalizeText(text);
  const compactText = compactNormalize(text);
  const query = normalizeText(search);
  if (!query) return true;
  if (normalizedText.includes(query) || compactText.includes(compactNormalize(search))) return true;

  return tokenizeSearch(search).every((token) =>
    normalizedText.split(" ").some((word) =>
      word.includes(token) ||
      token.includes(word) ||
      levenshteinDistance(word, token) <= allowedEditDistance(token),
    ),
  );
};

export const matchesFlexibleSearch = (
  text: string | null | undefined,
  search: string | null | undefined,
): boolean => {
  if (!normalizeText(search)) return true;
  return expandSearchTerms(search ?? "").some((term) =>
    matchesFlexibleSearchDirect(text ?? "", term),
  );
};

const allowedEditDistance = (token: string): number =>
  token.length <= 3 ? 0 : token.length <= 6 ? 1 : 2;

const levenshteinDistance = (left: string, right: string): number => {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      current[column] = Math.min(
        current[column - 1] + 1,
        previous[column] + 1,
        previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
      );
    }
    for (let column = 0; column <= right.length; column += 1) previous[column] = current[column];
  }
  return previous[right.length];
};

/**
 * Obtiene sinónimos de un término de búsqueda
 */
export const getSinonimos = (term: string): string[] => {
  const normalizedTerm = normalizeText(term);
  
  // Buscar el término en las claves
  if (SINONIMOS_BOTANICOS[normalizedTerm]) {
    return [normalizedTerm, ...SINONIMOS_BOTANICOS[normalizedTerm]];
  }
  
  // Buscar el término en los valores (búsqueda inversa)
  for (const [key, values] of Object.entries(SINONIMOS_BOTANICOS)) {
    if (values.some(v => normalizeText(v) === normalizedTerm)) {
      return [key, ...values];
    }
  }
  
  return [normalizedTerm];
};

/**
 * Expande una búsqueda añadiendo sinónimos
 */
export const expandSearchTerms = (query: string): string[] => {
  const terms = tokenizeSearch(query);
  const expanded = new Set<string>();
  
  terms.forEach(term => {
    const sinonimos = getSinonimos(term);
    sinonimos.forEach(s => expanded.add(s));
  });
  
  return Array.from(expanded);
};

/**
 * Comprueba si un texto contiene otro, ignorando tildes y mayúsculas
 */
export const includesNormalized = (
  text: string | null | undefined,
  search: string
): boolean => {
  return normalizeText(text).includes(normalizeText(search));
};

/**
 * Comprueba si alguno de los textos contiene la búsqueda
 */
export const anyIncludesNormalized = (
  texts: (string | null | undefined)[],
  search: string
): boolean => {
  const normalizedSearch = normalizeText(search);
  return texts.some((text) => normalizeText(text).includes(normalizedSearch));
};

/**
 * Comprueba si un texto contiene alguno de los términos expandidos
 */
export const matchesExpandedSearch = (
  text: string | null | undefined,
  searchQuery: string
): boolean => {
  if (!text) return false;
  
  const normalizedText = normalizeText(text);
  const expandedTerms = expandSearchTerms(searchQuery);
  
  return expandedTerms.some(term => normalizedText.includes(term));
};
