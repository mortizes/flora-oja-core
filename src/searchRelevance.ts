/**
 * Utilidad para calcular la relevancia de resultados de búsqueda
 * Prioriza coincidencias exactas y que comienzan con el término buscado
 */

import { matchesFlexibleSearch, normalizeText, tokenizeSearch } from "./normalize.ts";

interface SearchableItem {
  nombre_cientifico: string;
  nombre_comun: string | null;
  sinonimos?: string[] | null;
}

/**
 * Calcula un score de relevancia para un resultado de búsqueda
 * Mayor score = más relevante
 * Usa normalización para ignorar tildes y mayúsculas
 */
export const calculateSearchScore = (
  item: SearchableItem,
  searchQuery: string,
): number => {
  const query = normalizeText(searchQuery);
  if (!query) return 0;
  const fields = [
    { value: normalizeText(item.nombre_comun), exact: 1000, prefix: 500, contains: 220 },
    { value: normalizeText(item.nombre_cientifico), exact: 900, prefix: 450, contains: 180 },
    ...((item.sinonimos ?? []).map((sinonimo) => ({
      value: normalizeText(sinonimo), exact: 850, prefix: 380, contains: 100,
    }))),
  ];
  const tokens = tokenizeSearch(query);
  let score = 0;

  for (const field of fields) {
    if (field.value === query) score = Math.max(score, field.exact);
    else if (field.value.startsWith(query)) score = Math.max(score, field.prefix);
    else if (field.value.includes(query)) score = Math.max(score, field.contains);

    const matchedTokens = tokens.filter((token) => field.value.includes(token)).length;
    if (matchedTokens) score += matchedTokens * 35;
    const fuzzyTokens = tokens.filter((token) =>
      field.value.split(" ").some((word) =>
        levenshteinDistance(word, token) <= (token.length <= 6 ? 1 : 2),
      ),
    ).length;
    if (fuzzyTokens) score += fuzzyTokens * 12;
  }

  const allText = fields.map((field) => field.value).join(" ");
  if (matchesFlexibleSearch(allText, query)) score += 80;
  if (score > 0 && allText.length > 60) score -= 5;
  return score;
};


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
 * Ordena un array de resultados por relevancia
 */
export const sortByRelevance = <T extends SearchableItem>(
  items: T[],
  searchQuery: string
): T[] => {
  if (!searchQuery.trim()) {
    return items;
  }

  return items
    .map(item => ({
      item,
      score: calculateSearchScore(item, searchQuery),
    }))
    .sort((a, b) => b.score - a.score) // Mayor score primero
    .map(({ item }) => item);
};

