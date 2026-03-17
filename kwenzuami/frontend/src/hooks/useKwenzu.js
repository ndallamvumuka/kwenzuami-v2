import { useState, useCallback } from 'react';
import { authAPI, chatAPI } from '../lib/api';

const INITIAL_DNA = {
  nivel_delirio: 50,
  pontos_travagem: [],
  ancora_acao: null,
  fase: 0,
  aprovado: false,
};

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: `KwenzuAmi ativada.\n\nAntes de ouvir a tua ideia, responde com lógica pura:\n\nTens um problema que custa 5x o teu capital actual. O lucro só vem em 30 dias. O que fazes nas próximas 24 horas para não parar a operação?\n\nNão me digas o que farias num mundo ideal. Diz o que farias agora, com o que tens.`,
};

export function useKwenzu() {
  const [phase, setPhase] = useState('auth'); // 'auth' | 'chat'
  const [userId, setUserId] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [dna, setDna] = useState(INITIAL_DNA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(async (phoneNumber) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.login(phoneNumber);
      setUserId(data.user_id);
      setSessionId(data.session_id);
      setPhase('chat');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim() || loading || !sessionId) return;
      setLoading(true);
      setError(null);

      setMessages((prev) => [...prev, { role: 'user', content: text }]);

      try {
        const data = await chatAPI.send(sessionId, text);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.mensagem },
        ]);
        setDna(data.dna);
      } catch (err) {
        setError(err.message);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `Sistema fora por um momento. Erro: ${err.message}`,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [sessionId, loading]
  );

  const newRoute = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await authAPI.newSession(userId);
      setSessionId(data.session_id);
      setMessages([INITIAL_MESSAGE]);
      setDna(INITIAL_DNA);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return {
    phase,
    userId,
    sessionId,
    messages,
    dna,
    loading,
    error,
    login,
    sendMessage,
    newRoute,
  };
}
