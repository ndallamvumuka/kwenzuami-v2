import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function DashboardPage({ sessionId, messages, dna, loading, error, onSend, onNewRoute }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950" style={{ fontFamily: '"Courier New", Courier, monospace' }}>

      {/* TOP BAR */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-800 bg-gray-950 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          <span className="font-mono font-black text-orange-500 text-sm tracking-widest uppercase">
            KwenzuAmi
          </span>
          <span className="font-mono text-xs text-gray-600">
            — Filtro de Realidade v2.0
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-gray-600">
          <span>
            FASE <span className="text-orange-400 font-bold">{dna.fase}/2</span>
          </span>
          <span>
            DELÍRIO <span className={`font-bold ${
              dna.nivel_delirio < 30 ? 'text-green-400'
              : dna.nivel_delirio < 60 ? 'text-yellow-400'
              : dna.nivel_delirio < 80 ? 'text-orange-400'
              : 'text-red-400'
            }`}>{dna.nivel_delirio}%</span>
          </span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-green-400">ONLINE</span>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          dna={dna}
          sessionId={sessionId}
          onNewRoute={onNewRoute}
          loading={loading}
        />
        <ChatWindow
          messages={messages}
          loading={loading}
          error={error}
          onSend={onSend}
        />
      </div>
    </div>
  );
}
