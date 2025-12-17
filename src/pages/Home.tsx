import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UrlInput } from '../components/UrlInput';
import { EmbedDisplay } from '../components/EmbedDisplay';
import { VotingSection } from '../components/VotingSection';
import { CommentSection, type Comment } from '../components/CommentSection';
import { Sparkles, Trash2, } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from '../components/LoginModal';
import { Link } from 'react-router-dom';
import type { Post } from '../types';

export function Home() {
    const { user } = useAuth();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'all' | 'mine'>('all');

    const [posts, setPosts] = useState<Post[]>([]);
    const [userVotes, setUserVotes] = useState<Record<string, 'ai' | 'real'>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Subscribe to posts
    useEffect(() => {
        const fromService = import('../services/postService');
        let unsubscribe = () => { };

        fromService.then(({ subscribeToPosts }) => {
            unsubscribe = subscribeToPosts((fetchedPosts) => {
                setPosts(fetchedPosts);
            });
        });

        return () => unsubscribe();
    }, []);

    // Fetch user votes when user logs in
    useEffect(() => {
        if (user) {
            import('../services/voteService').then(({ getUserVotes }) => {
                getUserVotes(user.id).then(setUserVotes);
            });
        } else {
            setUserVotes({});
        }
    }, [user]);

    // Combine posts with user votes
    const postsWithUserVotes = posts.map(post => ({
        ...post,
        userVote: userVotes[post.id]
    }));

    // Reset view mode when user logs out
    useEffect(() => {
        if (!user) {
            setViewMode('all');
        }
    }, [user]);

    const filteredPosts = postsWithUserVotes.filter(post => {
        if (viewMode === 'mine' && user) {
            return post.authorId === user.id;
        }
        return true;
    });


    const handleUrlSubmit = async (url: string) => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        const service = await import('../services/postService');
        const existing = posts.find(p => p.url === url);
        if (existing) {
            alert("Essa URL já foi postada!");
            return;
        }

        setIsSubmitting(true);
        try {
            await service.createPost({
                url,
                timestamp: Date.now(),
                authorId: user.id,
                authorName: user.name
            });
            setViewMode('all');
        } catch (e: any) {
            console.error(e);
            alert(`Erro ao criar post: ${e.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const [votingPostId, setVotingPostId] = useState<string | null>(null);

    const handleVote = async (postId: string, type: 'ai' | 'real') => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        const post = postsWithUserVotes.find(p => p.id === postId);
        if (post?.userVote || votingPostId === postId) return; // Already voted or voting

        setVotingPostId(postId);

        // Optimistic update
        const previousVote = userVotes[postId];
        setUserVotes(prev => ({ ...prev, [postId]: type }));

        try {
            const { castVote } = await import('../services/voteService');
            await castVote(postId, user.id, type);
        } catch (e) {
            console.error(e);
            alert("Erro ao votar. Tente novamente.");
            // Revert optimistic update
            if (previousVote) {
                setUserVotes(prev => ({ ...prev, [postId]: previousVote }));
            } else {
                setUserVotes(prev => {
                    const newState = { ...prev };
                    delete newState[postId];
                    return newState;
                });
            }
        } finally {
            setVotingPostId(null);
        }
    };

    const handleAddComment = async (postId: string, text: string) => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        const { addCommentToPost } = await import('../services/postService');

        const newComment: Comment = {
            id: crypto.randomUUID(),
            text,
            timestamp: Date.now(),
            author: user.name,
            authorId: user.id
        };

        try {
            await addCommentToPost(postId, newComment);
        } catch (e) {
            console.error(e);
            alert("Erro ao comentar");
        }
    };

    const handleDeleteComment = async (postId: string, comment: Comment) => {
        if (!confirm("Tem certeza que deseja excluir este comentário?")) return;
        try {
            const { removeCommentFromPost } = await import('../services/postService');
            await removeCommentFromPost(postId, comment);
        } catch (e) {
            console.error("Erro ao excluir comentário", e);
            alert("Erro ao excluir comentário");
        }
    };

    const handleDelete = async (postId: string) => {
        if (!confirm("Tem certeza que deseja excluir este post?")) return;
        try {
            const { deletePost } = await import('../services/postService');
            await deletePost(postId);
        } catch (e) {
            console.error("Erro ao deletar post", e);
            alert("Erro ao deletar");
        }
    }

    return (
        <>
            <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />

            <div className="flex-1 container mx-auto px-4 py-12 flex flex-col items-center gap-12">

                <div className="text-center space-y-4 max-w-2xl">
                    <Link to="/por-que-funciona">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/50 text-sm font-medium text-primary mb-4 shadow-[0_0_10px_rgba(255,0,255,0.3)] hover:bg-primary/20 transition-colors cursor-pointer"
                        >
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span>Descubra a verdade: Por que funciona?</span>
                        </motion.div>
                    </Link>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-bold tracking-tight text-foreground drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                    >
                        Humano ou <span className="text-primary italic drop-shadow-[0_0_15px_rgba(255,0,255,0.8)]">Inteligência Artificial?</span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-foreground/70 font-light"
                    >
                        Cole o link de um vídeo ou imagem e deixe a comunidade votar.
                    </motion.p>
                </div>

                <div className="w-full max-w-3xl space-y-12 z-10">
                    <div className="bg-card p-8 rounded-3xl border border-primary/50 shadow-[0_0_30px_rgba(255,0,255,0.15)]">
                        <UrlInput onSubmit={handleUrlSubmit} isLoading={isSubmitting} />
                    </div>

                    <div className="space-y-8 pb-20">
                        {user && (
                            <div className="flex justify-center">
                                <div className="bg-card/50 p-1 rounded-xl border border-primary/20 flex gap-1">
                                    <button
                                        onClick={() => setViewMode('all')}
                                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'all'
                                            ? 'bg-primary text-white shadow-[0_0_10px_rgba(255,0,255,0.4)]'
                                            : 'text-foreground/60 hover:text-primary hover:bg-primary/10'
                                            }`}
                                    >
                                        Todos
                                    </button>
                                    <button
                                        onClick={() => setViewMode('mine')}
                                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'mine'
                                            ? 'bg-primary text-white shadow-[0_0_10px_rgba(255,0,255,0.4)]'
                                            : 'text-foreground/60 hover:text-primary hover:bg-primary/10'
                                            }`}
                                    >
                                        Meus Posts
                                    </button>
                                </div>
                            </div>
                        )}

                        <AnimatePresence mode="popLayout">
                            {filteredPosts.map((post) => (
                                <motion.div
                                    key={post.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95, y: 50 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.5 }}
                                    className="relative group bg-card p-6 rounded-3xl border border-primary/30 shadow-[0_0_15px_rgba(255,0,255,0.05)] hover:shadow-[0_0_25px_rgba(255,0,255,0.15)] transition-all duration-300"
                                >

                                    <div className="flex justify-between items-center mb-4">
                                        <div className="text-sm text-foreground/50 font-['Outfit']">
                                            Postado por <span className="font-bold text-primary">{post.authorName}</span>
                                        </div>

                                        {user && user.id === post.authorId && (
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(post.id)} className="text-red-500 hover:text-red-400 hover:bg-red-500/10">
                                                <Trash2 className="h-4 w-4 mr-2" /> Remover
                                            </Button>
                                        )}
                                    </div>

                                    <EmbedDisplay url={post.url} />
                                    <VotingSection
                                        votes={post.votes}
                                        userVote={post.userVote}
                                        onVote={(type) => handleVote(post.id, type)}
                                        isVoting={votingPostId === post.id}
                                    />
                                    <CommentSection
                                        comments={post.comments}
                                        onAddComment={(text) => handleAddComment(post.id, text)}
                                        onDeleteComment={(comment) => handleDeleteComment(post.id, comment)}
                                        currentUserId={user ? user.id : undefined}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {filteredPosts.length === 0 && (
                            <div className="text-center text-foreground/40 py-20 font-medium">
                                {viewMode === 'mine' ? (
                                    <p>Você ainda não fez nenhuma postagem.</p>
                                ) : (
                                    <p>Nenhuma postagem encontrada.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
