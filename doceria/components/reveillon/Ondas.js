// As sete ondas da virada: uma sobre a outra, como as camadas de um doce.
const LARGURA = 1440;

// Onda que se repete a cada LARGURA/n, desenhada com folga dos dois lados para poder balançar.
function onda(n, altura, fase) {
  const passo = LARGURA / n / 2;
  let d = `M${-2 * passo + fase} ${altura}`;
  for (let i = -2, sobe = true; i * passo < LARGURA + 4 * passo; i++, sobe = !sobe)
    d += ` q${passo / 2} ${sobe ? -altura : altura} ${passo} 0`;
  return `${d} V400 H${-2 * passo + fase} Z`;
}

export function Onda({ cor, topo, n = 3, altura = 22, fase = 0, tempo = 9, borda }) {
  return (
    <svg className="rv-onda" style={{ top: topo, "--tempo": `${tempo}s` }} viewBox={`0 0 ${LARGURA} 400`} preserveAspectRatio="none" aria-hidden="true">
      <path d={onda(n, altura, fase)} fill={cor} stroke={borda} strokeWidth={borda ? 3 : 0} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
