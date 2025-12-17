import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Chrome } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAuth } from '../context/AuthContext';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { loginWithEmail, registerWithEmail, loginWithGoogle, error, clearError } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (isLogin) {
            await loginWithEmail(email, password);
        } else {
            await registerWithEmail(name, email, password);
        }

        setIsLoading(false);
    };

    // Close modal if user is successfully logged in
    const { user } = useAuth();
    React.useEffect(() => {
        if (user) {
            onClose();
            // Reset form
            setName('');
            setEmail('');
            setPassword('');
            setIsLogin(true);
        }
    }, [user, onClose]);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        await loginWithGoogle();
        setIsLoading(false);
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        clearError();
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-md bg-card rounded-3xl border-2 border-primary/50 shadow-[0_0_40px_rgba(255,0,255,0.3)] overflow-hidden flex flex-col max-h-full"
                    >
                        <div className="flex justify-between items-center p-6 pb-2 bg-card z-10 shrink-0">
                            <h2 className="text-2xl font-['Monoton'] text-primary drop-shadow-[0_0_5px_rgba(255,0,255,0.8)]">
                                {isLogin ? 'Entrar' : 'Criar Conta'}
                            </h2>
                            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-primary/20 text-foreground/80 hover:text-primary">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="p-6 pt-2 overflow-y-auto">
                            <div className="space-y-4">
                                <Button
                                    variant="outline"
                                    className="w-full h-12 text-lg font-['Outfit'] border-primary/30 hover:bg-primary/10 hover:border-primary text-foreground relative shrink-0"
                                    onClick={handleGoogleLogin}
                                    disabled={isLoading}
                                >
                                    <Chrome className="mr-2 h-5 w-5 text-primary" />
                                    Continuar com Google
                                </Button>

                                <div className="relative py-2 shrink-0">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-primary/20" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-card px-2 text-foreground/50 font-['Outfit']">Ou continue com email</span>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <AnimatePresence mode="popLayout">
                                        {!isLogin && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="space-y-2 overflow-hidden"
                                            >
                                                <label className="text-sm font-medium font-['Outfit'] text-foreground/80 ml-1">Nome</label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-3.5 h-5 w-5 text-foreground/40" />
                                                    <Input
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        placeholder="Seu nome"
                                                        className="pl-10 h-12 bg-black/20 border-primary/20 focus-visible:ring-primary text-foreground placeholder:text-foreground/30 font-['Outfit']"
                                                        required={!isLogin}
                                                    />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium font-['Outfit'] text-foreground/80 ml-1">Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-3.5 h-5 w-5 text-foreground/40" />
                                            <Input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="seu@email.com"
                                                className="pl-10 h-12 bg-black/20 border-primary/20 focus-visible:ring-primary text-foreground placeholder:text-foreground/30 font-['Outfit']"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium font-['Outfit'] text-foreground/80 ml-1">Senha</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-foreground/40" />
                                            <Input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="pl-10 h-12 bg-black/20 border-primary/20 focus-visible:ring-primary text-foreground placeholder:text-foreground/30 font-['Outfit']"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="text-red-500 text-sm font-medium text-center bg-red-50 p-2 rounded-lg"
                                        >
                                            {error}
                                        </motion.div>
                                    )}

                                    <Button
                                        type="submit"
                                        className="w-full h-12 text-lg bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-['Outfit'] font-bold mt-2 shrink-0"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Criar Conta')}
                                    </Button>
                                </form>

                                <div className="text-center pt-2 pb-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={toggleMode}
                                        className="text-sm text-foreground/60 hover:text-primary font-['Outfit'] underline decoration-dotted underline-offset-4"
                                    >
                                        {isLogin ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Entre'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
