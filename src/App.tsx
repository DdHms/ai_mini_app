import { useEffect, useState } from 'react';
import { TelegramAPI } from './TelegramAPI';
import { ChatInterface } from './ChatInterface';
import { Bot, Key, ShieldCheck, Loader2 } from 'lucide-react';

// Extend Window to include Telegram WebApp
declare global {
  interface Window {
    Telegram: any;
  }
}

function App() {
  const [token, setToken] = useState<string>('');
  const [api, setApi] = useState<TelegramAPI | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string>('');
  const [botInfo, setBotInfo] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialize Telegram WebApp
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      
      // Attempt to load token from Cloud Storage
      tg.CloudStorage.getItem('bot_token', (err: any, storedToken: string) => {
        if (!err && storedToken) {
          verifyAndSetToken(storedToken);
        }
        setIsReady(true);
      });
    } else {
      setIsReady(true); // Fallback for testing in browser
    }
  }, []);

  const verifyAndSetToken = async (inputToken: string) => {
    setIsVerifying(true);
    setError('');
    const newApi = new TelegramAPI(inputToken);
    try {
      const data = await newApi.getMe();
      if (data.ok) {
        setBotInfo(data.result);
        setApi(newApi);
        setToken(inputToken);
        
        // Save to Cloud Storage
        window.Telegram?.WebApp?.CloudStorage.setItem('bot_token', inputToken);
      } else {
        setError('Invalid Token. Please check and try again.');
      }
    } catch (e) {
      setError('Connection failed. Are you online?');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    window.Telegram?.WebApp?.CloudStorage.removeItem('bot_token');
    setApi(null);
    setToken('');
    setBotInfo(null);
  };

  if (!isReady) {
    return (
      <div className="min-h-screen bg-[var(--tg-theme-bg-color,white)] flex items-center justify-center">
        <Loader2 className="animate-spin text-[var(--tg-theme-button-color,#0088cc)]" size={32} />
      </div>
    );
  }

  if (api && botInfo) {
    return <ChatInterface api={api} onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-[var(--tg-theme-bg-color,white)] text-[var(--tg-theme-text-color,black)] p-6 flex flex-col items-center justify-center space-y-8">
      <div className="text-center space-y-2">
        <div className="bg-[var(--tg-theme-button-color,#0088cc)] p-4 rounded-3xl inline-block shadow-lg">
          <Bot size={48} className="text-[var(--tg-theme-button-text-color,white)]" />
        </div>
        <h1 className="text-2xl font-bold mt-4">Generic TMA Client</h1>
        <p className="text-sm opacity-60">Control any Telegram Bot from this interface.</p>
      </div>

      <div className="w-full max-w-sm space-y-4 bg-[var(--tg-theme-secondary-bg-color,#f4f4f5)] p-6 rounded-3xl shadow-sm">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider opacity-50 flex items-center gap-2">
            <Key size={14} /> Bot Token
          </label>
          <input
            type="password"
            placeholder="123456789:ABCDefgh..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full bg-[var(--tg-theme-bg-color,white)] border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--tg-theme-button-color,#0088cc)] outline-none transition-all text-[var(--tg-theme-text-color,black)]"
          />
        </div>

        {error && <p className="text-red-500 text-xs px-1">{error}</p>}

        <button
          onClick={() => verifyAndSetToken(token)}
          disabled={isVerifying || !token}
          className="w-full bg-[var(--tg-theme-button-color,#0088cc)] text-[var(--tg-theme-button-text-color,white)] py-3 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity"
        >
          {isVerifying ? (
            <>
              <Loader2 className="animate-spin" size={20} /> Verifying...
            </>
          ) : (
            <>
              <ShieldCheck size={20} /> Test Connection
            </>
          )}
        </button>
      </div>

      <div className="max-w-xs text-center">
        <p className="text-[10px] opacity-40">
          Your token is stored in <span className="font-bold">Telegram Cloud Storage</span>. 
          It is only accessible by you through this Mini App.
        </p>
      </div>
    </div>
  );
}

export default App;
