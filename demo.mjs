import { matchesFlexibleSearch } from "./src/normalize.ts";
import { sortByRelevance } from "./src/searchRelevance.ts";

const ejemplos = [
  { nombre_cientifico: "Quercus pyrenaica", nombre_comun: "Rebollo", sinonimos: ["Roble melojo"] },
  { nombre_cientifico: "Rosa canina", nombre_comun: "Rosal silvestre", sinonimos: [] },
  { nombre_cientifico: "Fagus sylvatica", nombre_comun: "Haya", sinonimos: [] },
];
const consulta = process.argv.slice(2).join(" ") || "roble";
const coincidencias = ejemplos.filter(especie =>
  [especie.nombre_cientifico, especie.nombre_comun, ...especie.sinonimos]
    .some(nombre => matchesFlexibleSearch(nombre, consulta))
);
for (const especie of sortByRelevance(coincidencias, consulta)) {
  console.log(especie.nombre_cientifico + " · " + especie.nombre_comun);
}
if (!coincidencias.length) console.log("Sin coincidencias en las tres especies de ejemplo.");
