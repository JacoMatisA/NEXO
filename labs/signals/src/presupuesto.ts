import { signal, computed } from "@preact/signals-core";

export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(
    () => limite - costes.value.reduce((acum, coste) => acum + coste, 0)
  );

  function añadir(coste: number) {
    costes.value = [...costes.value, coste];
  }

  function retirar(indice: number) {
    costes.value = costes.value.filter((_, i) => i !== indice);
  }

  return { costes, disponible, añadir, retirar };
}
