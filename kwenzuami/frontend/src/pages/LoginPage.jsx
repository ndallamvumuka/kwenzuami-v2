import { useState } from 'react';

export default function LoginPage({ onLogin, loading, error }) {
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    if (phone.trim().length >= 8) onLogin(phone.trim());
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 px-4">
      {/* Noise texture overlay */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="w-full max-w-sm relative">
        {/* Logo block */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2 h-8 bg-orange-500" />
            <div>
              <div className="font-mono font-black text-2xl text-white tracking-widest uppercase">
                KwenzuAmi
              </div>
              <div className="font-mono text-xs text-gray-500 tracking-widest uppercase">
                Filtro de Realidade v2.0
              </div>
            </div>
          </div>
          <div className="w-full h-px bg-gradient-to-r from-orange-500 to-transparent" />
        </div>

        {/* Manifesto */}
        <div className="mb-8 border-l-2 border-gray-700 pl-4">
          <p className="font-mono text-xs text-gray-500 leading-relaxed">
            Aqui não há motivação. Há diagnóstico.
            <br />
            A tua ideia vai ser testada contra a realidade de Luanda.
            <br />
            Se não aguentar, descartamos juntos. Se aguentar, construímos.
          </p>
        </div>

        {/* Auth form */}
        <div className="space-y-3">
          <div>
            <div className="font-mono text-xs text-gray-500 uppercase tracking-widest mb-2">
              Número de Telefone
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={handleKey}
              placeholder="+244 9XX XXX XXX"
              className="w-full bg-gray-900 border border-gray-700 text-gray-200 font-mono text-sm px-4 py-3 placeholder-gray-700 focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>

          {error && (
            <div className="font-mono text-xs text-red-400 border border-red-900 bg-red-950/30 px-3 py-2">
              ✕ {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || phone.trim().length < 8}
            className={`w-full py-3 font-mono font-bold text-sm uppercase tracking-widest border transition-all duration-200 ${
              loading || phone.trim().length < 8
                ? 'border-gray-700 text-gray-700 cursor-not-allowed'
                : 'border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1 h-1 bg-orange-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </span>
                A ligar...
              </span>
            ) : (
              'ENTRAR NO SISTEMA →'
            )}
          </button>
        </div>

        {/* Footer note */}
        <div className="mt-8 font-mono text-xs text-gray-700 text-center leading-relaxed">
          Sem password. Sem email. Só o teu número
          <br />e a tua capacidade de raciocinar sob pressão.
        </div>
      </div>
    </div>
  );
}
