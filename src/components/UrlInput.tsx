import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Send } from 'lucide-react';
import { motion } from 'framer-motion';

interface UrlInputProps {
    onSubmit: (url: string) => void;
    isLoading?: boolean;
}

export const UrlInput: React.FC<UrlInputProps> = ({ onSubmit, isLoading }) => {
    const [url, setUrl] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url.trim() && !isLoading) {
            onSubmit(url.trim());
            setUrl('');
        }
    };

    return (
        <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSubmit}
            className="w-full max-w-xl mx-auto relative group" // Added relative group for glow effect
        >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500" />

            {/* Input and Button container */}
            <div className="relative flex gap-2">
                <Input
                    type="url"
                    placeholder="Cole o link do YouTube, Instagram, Facebook ou Snapchat..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isLoading}
                    className="h-14 pl-6 pr-4 bg-black/50 border-2 border-primary/30 rounded-2xl text-lg focus-visible:ring-primary focus-visible:border-primary transition-all placeholder:text-foreground/30 text-foreground shadow-[0_0_10px_rgba(255,0,255,0.05)] disabled:opacity-50"
                />
                <Button
                    type="submit"
                    size="icon"
                    disabled={isLoading || !url.trim()}
                    className="h-14 w-14 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-[0_0_15px_rgba(255,0,255,0.4)] hover:shadow-[0_0_25px_rgba(255,0,255,0.6)] transition-all shrink-0 disabled:opacity-50"
                >
                    {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Send className="h-6 w-6" />}
                </Button>
            </div>
        </motion.form>
    );
};
