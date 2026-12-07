export function probarReducer(
  reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[]
): boolean {
  const iguales = (a: number[], b: number[]) =>
    Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);

  try {
    // 1. Añadir desde vacío y desde lista existente sin mutar
    const vacio: number[] = [];
    const r0 = reducer(vacio, { tipo: "añadir", id: 7 });
    if (!iguales(r0, [7]) || !iguales(vacio, [])) return false;

    const inicial = [1];
    const r1 = reducer(inicial, { tipo: "añadir", id: 2 });
    if (!iguales(r1, [1, 2]) || !iguales(inicial, [1]) || r1 === inicial)
      return false;

    // 2. Rechaza duplicados sin mutar
    const baseDup = [1, 2];
    const rDup = reducer(baseDup, { tipo: "añadir", id: 2 });
    if (!iguales(rDup, [1, 2]) || !iguales(baseDup, [1, 2])) return false;

    // 3. Permite cuarto integrante y rechaza quinto sin mutar
    const tres = [1, 2, 3];
    const rCuarto = reducer(tres, { tipo: "añadir", id: 4 });
    if (!iguales(rCuarto, [1, 2, 3, 4]) || !iguales(tres, [1, 2, 3]))
      return false;

    const lleno = [1, 2, 3, 4];
    const rQuinto = reducer(lleno, { tipo: "añadir", id: 5 });
    if (!iguales(rQuinto, [1, 2, 3, 4]) || !iguales(lleno, [1, 2, 3, 4]))
      return false;

    // 4. Retirar sin mutar (existente e inexistente)
    const baseRet = [1, 2, 3];
    const rRet = reducer(baseRet, { tipo: "retirar", id: 2 });
    if (!iguales(rRet, [1, 3]) || !iguales(baseRet, [1, 2, 3])) return false;

    const rRetNo = reducer(baseRet, { tipo: "retirar", id: 99 });
    if (!iguales(rRetNo, [1, 2, 3]) || !iguales(baseRet, [1, 2, 3]))
      return false;

    // 5. Vaciar sin mutar
    const baseVac = [1, 2, 3];
    const rVac = reducer(baseVac, { tipo: "vaciar" });
    if (!iguales(rVac, []) || !iguales(baseVac, [1, 2, 3])) return false;

    return true;
  } catch {
    return false;
  }
}
