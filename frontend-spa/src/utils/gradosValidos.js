export function gradosValidosPara(nivel, modalidad) {
  if (modalidad === "EBA") {
    if (nivel === "Primaria") return ["1", "2", "3"];
    if (nivel === "Secundaria") return ["1", "2", "3", "4"];
    return []; 
  }

  const GRADOS_POR_NIVEL = {
    Inicial: ["3", "4", "5"],
    Primaria: ["1", "2", "3", "4", "5", "6"],
    Secundaria: ["1", "2", "3", "4", "5"],
  };

  return GRADOS_POR_NIVEL[nivel] || [];
}