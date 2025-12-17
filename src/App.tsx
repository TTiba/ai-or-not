import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Home } from './pages/Home';
import { WhyItWorks } from './pages/WhyItWorks';
import { BrainCircuit, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { Button } from './components/ui/button';
import { useAuth } from './context/AuthContext';
import { useState } from 'react';
import { LoginModal } from './components/LoginModal';

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden bg-[radial-gradient(#FF00FF_1px,transparent_1px)] [background-size:30px_30px]">
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />

      <header className="w-full py-6 px-4 border-b border-primary/20 backdrop-blur-md sticky top-0 z-50 bg-black/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-lg shadow-[0_0_15px_rgba(255,0,255,0.5)] rotate-3">
              <BrainCircuit className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-primary tracking-tight drop-shadow-[0_0_5px_rgba(255,0,255,0.8)]">
              AI ou Não?
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/betting" className="bg-primary text-black hover:bg-primary/80 text-sm font-medium transition-colors px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(255,0,255,0.4)]">
              Apostas
            </Link>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full shadow-[0_0_10px_rgba(255,0,255,0.2)]">
                  <UserIcon className="h-4 w-4" />
                  {user.name}
                </div>
                <Button variant="ghost" size="sm" onClick={logout} className="text-foreground/60 hover:text-primary hover:bg-primary/10">
                  <LogOut className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Sair</span>
                </Button>
              </div>
            ) : (
              <Button variant="default" size="sm" onClick={() => setIsLoginModalOpen(true)} className="bg-primary text-white hover:bg-primary/80 rounded-xl font-['Outfit'] shadow-[0_0_15px_rgba(255,0,255,0.4)] hover:shadow-[0_0_25px_rgba(255,0,255,0.6)] transition-all">
                <LogIn className="h-4 w-4 mr-2" />
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}

import { SolanaWalletProvider } from './context/SolanaWalletContext';
import { BettingPage } from './pages/BettingPage';

function App() {
  return (
    <SolanaWalletProvider>
      <Router>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/por-que-funciona" element={<WhyItWorks />} />
            <Route path="/betting" element={<BettingPage />} />
          </Routes>
        </AppLayout>
      </Router>
    </SolanaWalletProvider>
  );
}

export default App;
