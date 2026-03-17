import { useEffect, useRef, useState } from 'react';

function Message({ msg }) {
  const isUser = msg.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-2xl w-full ${isUser ? 'flex flex-col items-end' : ''}`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
            <span className="text-xs font-mono text-orange-500 uppercase tracking-widest font-bold">
              KwenzuAmi
            </span>
          </div>
        )}

        <div
          className={`px-4 py-3 text-sm font-mono leading-relaxed ${
            isUser
              ? 'bg-gray-800/60 border border-gray-700 text-gray-200 text-right'
              : 'bg-gray-900 border-l-2 text-gray-300'
          }`}
          style={!isUser ? { borderLeftColor: '#f97316' } : {}}
        >
          {msg.content.split('\n').map((line, i) => (
            <p key={i} className={line === '' ? 'mt-2' : 'leading-relaxed'}>
              {line}
            </p>
          ))}
        </div>

        {isUser && (
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-mono text-gray-600 uppercase tracking-widest">
              Tu
            </span>
            <div className="w-1.5 h-1.5 bg-gray-600 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-gray-900 border-l-2 px-4 py-3" style={{ borderLeftColor: '#f97316' }}>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <span className="text-xs font-mono text-orange-400 uppercase tracking-widest">
            A analisar...
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, loading, error, onSend }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    onSend(text);
    setInput('');
    textareaRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.map((msg, i) => (
          <Message key={i} msg={msg} />
        ))}
        {loading && <TypingIndicator />}
        {error && (
          <div className="text-xs font-mono text-red-400 border border-red-900 bg-red-950/20 px-3 py-2 text-center">
            ✕ {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-800 bg-gray-950 px-6 py-4">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <div className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1.5">
              A tua resposta
            </div>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Sem rodeios. Sem narrativa. O que vais fazer?"
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 text-gray-200 font-mono text-sm px-3 py-2.5 resize-none placeholder-gray-700 focus:outline-none focus:border-orange-500 transition-colors"
            />
            <div className="text-xs font-mono text-gray-700 mt-1">
              Enter para enviar · Shift+Enter para nova linha
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`px-6 py-3 font-mono font-bold text-sm uppercase tracking-widest border transition-all duration-200 mb-5 ${
              loading || !input.trim()
                ? 'border-gray-800 text-gray-700 cursor-not-allowed'
                : 'border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black'
            }`}
          >
            {loading ? '...' : 'ENVIAR →'}
          </button>
        </div>
      </div>
    </div>
  );
}
