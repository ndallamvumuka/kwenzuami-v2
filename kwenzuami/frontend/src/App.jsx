import { useKwenzu } from './hooks/useKwenzu';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  const {
    phase,
    sessionId,
    messages,
    dna,
    loading,
    error,
    login,
    sendMessage,
    newRoute,
  } = useKwenzu();

  if (phase === 'auth') {
    return <LoginPage onLogin={login} loading={loading} error={error} />;
  }

  return (
    <DashboardPage
      sessionId={sessionId}
      messages={messages}
      dna={dna}
      loading={loading}
      error={error}
      onSend={sendMessage}
      onNewRoute={newRoute}
    />
  );
}
