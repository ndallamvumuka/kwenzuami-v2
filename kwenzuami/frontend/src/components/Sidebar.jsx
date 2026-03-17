export default function Sidebar({ dna, sessionId, onNewRoute, loading }) {
  const { nivel_delirio, pontos_travagem, ancora_acao, fase, aprovado } = dna;

  const deliryColor =
    nivel_delirio < 30
      ? { bar: 'bg-green-500', text: 'text-green-400', label: 'PRAGMÁTICO' }
      : nivel_delirio < 60
      ? { bar: 'bg-yellow-500', text: 'text-yellow-400', label: 'RISCO MÉDIO' }
      : nivel_delirio < 80
      ? { bar: 'bg-orange-500', text: 'text-orange-400', label: 'ALERTA' }
      : { bar: 'bg-red-600', text: 'text-red-400', label: 'DELÍRIO TOTAL' };

  const phases = [
    { id: 0, label: 'RACIOCÍNIO', sub: 'Teste de lógica pura' },
    { id: 1, label: 'FILTRO KWENZU', sub: 'Viabilidade em Luanda' },
    { id: 2, label: 'MAPA DE GUERRA', sub: 'Cristalização + Expansão' },
  ];

  return (
    <aside className="w-72 flex-shrink-0 flex flex-col border-r border-gray-800 bg-gray-950 overflow-y-auto">
      <div className="p-5 space-y-6 flex-1">

        {/* DNA HEADER */}
        <div>
          <div className="text-xs font-mono text-gray-600 tracking-widest uppercase mb-1">
            Diagnóstico Activo
          </div>
          <div className="font-mono font-black text-white text-base tracking-[0.15em] uppercase">
            DNA DE REALIDADE
          </div>
          <div className="w-full h-px bg-orange-500 mt-2 opacity-50" />
        </div>

        {/* DELIRIUM BAR */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">
              Nível de Delírio
            </span>
            <span className={`text-xs font-mono font-bold ${deliryColor.text}`}>
              {nivel_delirio}%
            </span>
          </div>
          <div className="w-full bg-gray-800 h-2 border border-gray-700">
            <div
              className={`h-full transition-all duration-700 ease-out ${deliryColor.bar}`}
              style={{ width: `${nivel_delirio}%` }}
            />
          </div>
          <div className={`text-xs font-mono font-bold tracking-widest ${deliryColor.text}`}>
            {deliryColor.label}
          </div>
        </div>

        {/* PHASES */}
        <div>
          <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-3">
            Protocolo de Fluxo
          </div>
          <div className="space-y-1.5">
            {phases.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-3 px-2 py-2 border-l-2 transition-all duration-500 ${
                  fase === p.id
                    ? 'border-orange-500 bg-orange-500/10'
                    : fase > p.id
                    ? 'border-green-600 bg-green-900/10'
                    : 'border-gray-800 opacity-40'
                }`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    fase === p.id
                      ? 'bg-orange-500 animate-pulse'
                      : fase > p.id
                      ? 'bg-green-500'
                      : 'bg-gray-700'
                  }`}
                />
                <div>
                  <div className="text-xs font-mono font-bold text-gray-300 tracking-widest">
                    {p.label}
                  </div>
                  <div className="text-xs font-mono text-gray-600">{p.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BRAKING POINTS */}
        <div>
          <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">
            Pontos de Travagem
          </div>
          {!pontos_travagem || pontos_travagem.length === 0 ? (
            <div className="text-xs font-mono text-gray-700 italic">
              Aguardando análise...
            </div>
          ) : (
            <div className="space-y-1.5">
              {pontos_travagem.map((pt, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs font-mono text-red-400"
                >
                  <span className="text-red-600 flex-shrink-0 mt-0.5">✕</span>
                  <span className="leading-relaxed">{pt}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ACTION ANCHOR */}
        <div>
          <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">
            Âncora de Acção
          </div>
          <div
            className={`text-xs font-mono p-2.5 border leading-relaxed ${
              ancora_acao
                ? 'border-green-800 bg-green-950/40 text-green-400'
                : 'border-gray-800 text-gray-700 italic'
            }`}
          >
            {ancora_acao || 'Nenhuma acção concreta identificada'}
          </div>
        </div>

        {/* APPROVED BADGE */}
        {aprovado && (
          <div className="border border-orange-500 bg-orange-500/10 py-2 text-xs font-mono text-orange-400 text-center tracking-widest font-bold">
            ⬡ APROVADO — MAPA DE GUERRA
          </div>
        )}

        {/* WAR MAP */}
        {fase >= 2 && aprovado && (
          <div className="border border-orange-500/30 bg-orange-500/5 p-3">
            <div className="text-xs font-mono font-bold text-orange-400 uppercase tracking-widest mb-3">
              ⬡ MAPA DE GUERRA
            </div>
            <div className="text-xs font-mono text-gray-500 space-y-1">
              <div className="text-gray-400 font-bold mb-1.5">Raio 50km — Luanda:</div>
              <div>→ Talatona: empresas, poder de compra</div>
              <div>→ Viana: indústria, logística, B2B</div>
              <div>→ Kilamba: nova classe média</div>
              <div>→ Morro Bento: tecnologia, serviços</div>
              <div className="text-gray-400 font-bold mt-3 mb-1.5">Expansão:</div>
              <div>→ Lagos (Nigéria) — 200M mercado</div>
              <div>→ Nairóbi (Quénia) — hub de startups</div>
              <div>→ Casablanca — porta para Europa</div>
            </div>
          </div>
        )}

        {/* SESSION INFO */}
        <div className="border-t border-gray-800 pt-4">
          <div className="text-xs font-mono text-gray-700 uppercase tracking-widest mb-2">
            Sessão
          </div>
          <div className="text-xs font-mono text-gray-600 break-all">
            {sessionId ? sessionId.slice(0, 18) + '...' : '—'}
          </div>
        </div>

        {/* NEW ROUTE */}
        <button
          onClick={onNewRoute}
          disabled={loading}
          className={`w-full py-2.5 font-mono font-bold text-sm tracking-widest uppercase border transition-all duration-200 ${
            loading
              ? 'border-gray-800 text-gray-700 cursor-not-allowed'
              : 'border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black'
          }`}
        >
          ↺ NOVA ROTA
        </button>
      </div>
    </aside>
  );
}
