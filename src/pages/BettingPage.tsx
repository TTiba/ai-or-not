import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToPosts } from '../services/postService';
import { placeBet, depositCredits } from '../services/bettingService';
import type { Post } from '../types';
import { WalletButton } from '../components/WalletButton';
import { useWallet } from '@solana/wallet-adapter-react';
import { Button } from '../components/ui/button';
import { Coins, TrendingUp, AlertCircle } from 'lucide-react';
import { EmbedDisplay } from '../components/EmbedDisplay';

export const BettingPage = () => {
    const { user } = useAuth();
    const { connected } = useWallet();
    const [posts, setPosts] = useState<Post[]>([]);
    const [depositAmount, setDepositAmount] = useState(10);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = subscribeToPosts((updatedPosts) => {
            // Filter only active betting posts if needed, or show all
            setPosts(updatedPosts.filter(p => !p.result && p.bettingEndsAt > Date.now()));
        });
        return () => unsubscribe();
    }, []);

    const handleDeposit = async () => {
        if (!user || !connected) return;
        setLoading(true);
        try {
            // Simulate tx signature
            await new Promise(resolve => setTimeout(resolve, 1000));
            await depositCredits(user.id, depositAmount);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleBet = async (postId: string, choice: 'real' | 'ai') => {
        if (!user) return;
        setLoading(true);
        try {
            await placeBet(user.id, postId, choice, 10); // Fixed 10 credits bet for mvp
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const calculateOdds = (pool: { real: number, ai: number }, choice: 'real' | 'ai') => {
        const total = pool.real + pool.ai;
        const side = pool[choice];
        if (side === 0) return total === 0 ? 2.0 : total; // Fallback
        return (total / side).toFixed(2);
    };

    return (
        <div className="container mx-auto py-8">
            <div className="flex justify-between items-center mb-8 bg-black/40 p-6 rounded-2xl border border-primary/20 backdrop-blur-sm">
                <div>
                    <h1 className="text-3xl font-bold text-primary mb-2">Crypto Betting</h1>
                    <p className="text-secondary-foreground">Aposte SOL nos resultados Real vs AI</p>
                </div>

                <div className="flex items-center gap-6">
                    {user && (
                        <div className="text-right">
                            <p className="text-sm text-gray-400">Seus Créditos</p>
                            <div className="text-2xl font-bold text-primary flex items-center justify-end gap-2">
                                <Coins className="h-5 w-5" />
                                {user.credits}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col items-end gap-2">
                        <WalletButton />
                        {connected && user && (
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                                    className="w-20 bg-black/50 border border-primary/30 rounded px-2 py-1 text-white"
                                />
                                <Button size="sm" onClick={handleDeposit} disabled={loading}>
                                    Depositar
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl mb-6 text-red-200 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            <div className="grid gap-6">
                {posts.map(post => (
                    <div key={post.id} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex gap-6 items-start hover:border-primary/30 transition-all">
                        <div className="w-48 h-32 bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0 relative flex items-center justify-center">
                            <div className="w-full h-full pointer-events-none opacity-80 hover:opacity-100 transition-opacity">
                                <EmbedDisplay url={post.url} />
                            </div>
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center gap-4 mb-2 flex-wrap">
                                <div className="text-sm text-primary flex items-center gap-1 bg-primary/10 px-2 py-1 rounded">
                                    <Coins className="h-3 w-3" />
                                    Pool: {post.bettingPool.real + post.bettingPool.ai}
                                </div>
                                <div className="text-sm text-secondary-foreground flex items-center gap-1 bg-white/5 px-2 py-1 rounded">
                                    <TrendingUp className="h-3 w-3" />
                                    Public: {post.votes.real + post.votes.ai} votes
                                </div>
                                <span className="text-sm text-zinc-400">Ends in {Math.ceil((post.bettingEndsAt - Date.now()) / (1000 * 60 * 60 * 24))} days</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <div className="bg-cyan-500/5 border border-cyan-500/20 p-3 rounded-lg flex justify-between items-center group cursor-pointer hover:bg-cyan-500/10 transition-colors"
                                    onClick={() => handleBet(post.id, 'real')}>
                                    <div>
                                        <div className="text-cyan-400 font-bold">REAL</div>
                                        <div className="text-xs text-cyan-100/60 mt-1">
                                            Win Prob: {((post.votes.real / (post.votes.real + post.votes.ai || 1)) * 100).toFixed(0)}%
                                        </div>
                                        <div className="text-xs text-cyan-400/60">Odds: {calculateOdds(post.bettingPool, 'real')}x</div>
                                    </div>
                                    <Button size="sm" variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/20" disabled={loading}>
                                        Bet 10
                                    </Button>
                                </div>

                                <div className="bg-fuchsia-500/5 border border-fuchsia-500/20 p-3 rounded-lg flex justify-between items-center group cursor-pointer hover:bg-fuchsia-500/10 transition-colors"
                                    onClick={() => handleBet(post.id, 'ai')}>
                                    <div>
                                        <div className="text-fuchsia-400 font-bold">AI</div>
                                        <div className="text-xs text-fuchsia-100/60 mt-1">
                                            Win Prob: {((post.votes.ai / (post.votes.real + post.votes.ai || 1)) * 100).toFixed(0)}%
                                        </div>
                                        <div className="text-xs text-fuchsia-400/60">Odds: {calculateOdds(post.bettingPool, 'ai')}x</div>
                                    </div>
                                    <Button size="sm" variant="ghost" className="text-fuchsia-400 hover:text-fuchsia-300 hover:bg-fuchsia-500/20" disabled={loading}>
                                        Bet 10
                                    </Button>
                                </div>
                            </div>

                            {/* Vote History Chart Area */}
                            <div className="mt-4 pt-4 border-t border-white/5">
                                <p className="text-xs text-zinc-500 mb-2">Histórico de Votos (Semana)</p>
                                <HistoryChart real={post.votes.real} ai={post.votes.ai} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Simple SVG Chart Component to visualize vote history
const HistoryChart = ({ real, ai }: { real: number, ai: number }) => {
    // Generate deterministic "history" points ending at real/ai values
    // This is visual flourish since we don't track full history yet
    const points = 7;
    const height = 40;
    const width = 300;

    // We use a pseudo-random generator based on input to ensure lines don't look identical if values are close
    // but stay deterministic for re-renders.
    const generatePath = (finalValue: number, color: string, isReal: boolean) => {
        if (finalValue === 0) return "";
        let path = `M 0 ${height}`;
        const stepX = width / (points - 1);
        const maxVal = Math.max(real, ai) || 1;

        for (let i = 1; i < points; i++) {
            const progress = i / (points - 1);
            // Differentiation logic: Real trends up linearly, AI trends up quadratically (or vice versa) for visual distinction
            // This is just a visual mock.
            let trend = isReal ? Math.pow(progress, 1.5) : Math.pow(progress, 0.8);

            // Add slight oscillation
            // const noise = Math.sin(i * (isReal ? 1.5 : 2.5)) * 0.05;

            const val = finalValue * trend;
            const normalizedY = height - (val / maxVal) * (height - 5); // minus 5 to keep inside box
            path += ` L ${i * stepX} ${normalizedY}`;
        }
        return <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />;
    };

    return (
        <div className="w-full h-[40px] bg-black/20 rounded relative overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                {/* Grid lines */}
                <line x1="0" y1="30" x2={width} y2="30" stroke="rgba(255,255,255,0.05)" />

                {/* Real Path (Cyan) */}
                {generatePath(real, "#22d3ee", true)}

                {/* AI Path (Pink) */}
                {generatePath(ai, "#e879f9", false)}
            </svg>
        </div>
    );
};
