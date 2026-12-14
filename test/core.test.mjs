import assert from "node:assert/strict";
import test from "node:test";
import { normalizeText, getSinonimos, matchesFlexibleSearch } from "../src/normalize.ts";
import { sortByRelevance } from "../src/searchRelevance.ts";
import { isPointInPolygon, haversineDistance, distanceToNearestPolygon } from "../src/geo.ts";

test("normaliza tildes y reconoce sinónimos", () => {
  assert.equal(normalizeText("  ÁrBOL  "), "arbol");
  assert.ok(getSinonimos("quercus").includes("roble"));
  assert.ok(matchesFlexibleSearch("Quercus pyrenaica", "roble"));
});
test("admite palabras reordenadas y erratas leves", () => {
  assert.ok(matchesFlexibleSearch("Quercus pyrenaica", "pyrenaica quercus"));
  assert.ok(matchesFlexibleSearch("Anthoxanthum odoratum", "anthoxanthum odratum"));
});
test("ordena las especies manteniendo la colección original", () => {
  const especies = [
    { nombre_cientifico: "Quercus pyrenaica", nombre_comun: "Rebollo" },
    { nombre_cientifico: "Rosa canina", nombre_comun: "Rosal silvestre" }
  ];
  assert.equal(sortByRelevance(especies, "rosa")[0], especies[1]);
  assert.equal(especies[0].nombre_comun, "Rebollo");
});
test("comprueba si un punto está dentro del polígono", () => {
  const vertices = [{lat:0,lng:0},{lat:0,lng:2},{lat:2,lng:2},{lat:2,lng:0}];
  assert.ok(isPointInPolygon({lat:1,lng:1}, vertices));
  assert.equal(isPointInPolygon({lat:3,lng:3}, vertices), false);
});
test("calcula distancias en metros y admite una colección vacía", () => {
  assert.ok(Math.abs(haversineDistance({lat:0,lng:0}, {lat:0,lng:1}) - 111195) < 1);
  assert.equal(distanceToNearestPolygon({lat:0,lng:0}, []).index, -1);
});
