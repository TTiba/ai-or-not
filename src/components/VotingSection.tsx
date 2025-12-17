import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { Bot, User, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface VotingSectionProps {
    votes: { ai: number; real: number };
    userVote?: 'ai' | 'real';
    onVote: (type: 'ai' | 'real') => void;
    isVoting?: boolean;
}

export const VotingSection: React.FC<VotingSectionProps> = ({ votes, userVote, onVote, isVoting }) => {

    const handleVote = (type: 'ai' | 'real') => {
        if (userVote || isVoting) return;
        onVote(type);
    };

    const totalVotes = votes.ai + votes.real;
    // Avoid division by zero
    const aiPercentage = totalVotes === 0 ? 50 : Math.round((votes.ai / totalVotes) * 100);
    const realPercentage = 100 - aiPercentage;

    return (
        <div className="w-full max-w-md mx-auto mt-8 space-y-6">
            {!userVote ? (
                <div className="flex gap-4 justify-center">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                            onClick={() => handleVote('ai')}
                            disabled={isVoting}
                            className="h-16 px-8 text-lg bg-primary text-white hover:bg-primary/90 border-b-4 border-primary/50 active:border-b-0 active:translate-y-1 transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Bot className="mr-2 h-6 w-6" />
                            {isVoting ? 'Votando...' : 'É IA'}
                        </Button>
                    </motion.div>

                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                            onClick={() => handleVote('real')}
                            disabled={isVoting}
                            className="h-16 px-8 text-lg bg-accent text-white hover:bg-accent/90 border-b-4 border-accent/50 active:border-b-0 active:translate-y-1 transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <User className="mr-2 h-6 w-6" />
                            {isVoting ? 'Votando...' : 'É Real'}
                        </Button>
                    </motion.div>
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 bg-secondary/20 p-6 rounded-2xl border border-secondary/30"
                >
                    <h3 className="text-center text-xl font-bold mb-4 text-foreground font-['Fraunces']">Resultados da Comunidade</h3>

                    {/* AI Bar */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm font-medium text-foreground/80">
                            <span className="flex items-center">
                                <Bot className="mr-1 h-4 w-4" /> IA
                            </span>
                            <span>{aiPercentage}%</span>
                        </div>
                        <div className="h-4 bg-white rounded-full overflow-hidden border border-foreground/5">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${aiPercentage}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className={cn(
                                    "h-full bg-primary",
                                    userVote === 'ai' && "opacity-100"
                                )}
                            />
                        </div>
                    </div>

                    {/* Real Bar */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm font-medium text-foreground/80">
                            <span className="flex items-center">
                                <User className="mr-1 h-4 w-4" /> Real
                            </span>
                            <span>{realPercentage}%</span>
                        </div>
                        <div className="h-4 bg-white rounded-full overflow-hidden border border-foreground/5">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${realPercentage}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className={cn(
                                    "h-full bg-accent",
                                    userVote === 'real' && "opacity-100"
                                )}
                            />
                        </div>
                    </div>

                    <div className="text-center mt-4 text-sm font-medium">
                        {userVote === 'ai' ? (
                            <p className="text-primary flex items-center justify-center gap-2">
                                <Check className="h-4 w-4" /> Você votou que é IA
                            </p>
                        ) : (
                            <p className="text-accent flex items-center justify-center gap-2">
                                <Check className="h-4 w-4" /> Você votou que é Real
                            </p>
                        )}
                    </div>
                </motion.div>
            )}
        </div>
    );
};
