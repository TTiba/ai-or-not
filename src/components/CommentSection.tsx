import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, ChevronDown, ChevronUp, UserCircle2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
// import { cn } from '../lib/utils';

export interface Comment {
    id: string;
    text: string;
    timestamp: number;
    author: string;
    authorId: string;
}

interface CommentSectionProps {
    comments: Comment[];
    onAddComment: (text: string) => void;
    onDeleteComment: (comment: Comment) => void;
    currentUserId?: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ comments, onAddComment, onDeleteComment, currentUserId }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [newComment, setNewComment] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            onAddComment(newComment.trim());
            setNewComment('');
        }
    };

    return (
        <div className="w-full max-w-md mx-auto mt-4">
            <Button
                variant="ghost"
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between text-foreground/60 hover:text-primary hover:bg-secondary/20 group rounded-xl"
            >
                <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    <span className="font-['Outfit'] font-medium">{comments.length} Comentários</span>
                </div>
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <div className="pt-4 space-y-4">
                            {/* Comment List */}
                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {comments.length === 0 ? (
                                    <p className="text-center text-sm text-foreground/40 py-4 font-['Outfit']">
                                        Ninguém comentou ainda. Seja o primeiro!
                                    </p>
                                ) : (
                                    comments.map((comment) => (
                                        <div key={comment.id} className="flex gap-3 bg-secondary/30 p-4 rounded-2xl border border-secondary/50 group/comment">
                                            <UserCircle2 className="h-8 w-8 text-primary shrink-0" />
                                            <div className="flex-1 space-y-1">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-bold text-foreground font-['Outfit']">{comment.author}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-foreground/40 font-['Outfit']">
                                                            {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        {currentUserId === comment.authorId && (
                                                            <button
                                                                onClick={() => onDeleteComment(comment)}
                                                                className="opacity-0 group-hover/comment:opacity-100 transition-opacity text-red-500 hover:text-red-400"
                                                                title="Excluir comentário"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="text-sm text-foreground/80 break-words font-['Outfit']">{comment.text}</p>
                                            </div>
                                        </div>
                                    ))

                                )}
                            </div>

                            {/* Input Form */}
                            <form onSubmit={handleSubmit} className="flex gap-2 pt-2 border-t border-foreground/10">
                                <Input
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Escreva um comentário..."
                                    className="bg-black/50 border-primary/30 focus-visible:ring-primary text-white placeholder:text-white/40 rounded-xl font-['Outfit']"
                                />
                                <Button type="submit" size="icon" disabled={!newComment.trim()} className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
