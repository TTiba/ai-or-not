import React from 'react';
import { InstagramEmbed, FacebookEmbed, YouTubeEmbed } from 'react-social-media-embed';
import { detectPlatform } from '../lib/platform-utils';

interface EmbedDisplayProps {
    url: string;
}

export const EmbedDisplay: React.FC<EmbedDisplayProps> = ({ url }) => {
    const platform = detectPlatform(url);

    if (!url) return null;

    switch (platform) {
        case 'youtube':
            return (
                <div className="w-full max-w-[800px] mx-auto overflow-hidden rounded-xl shadow-2xl border border-white/10">
                    <YouTubeEmbed url={url} width="100%" />
                </div>
            );
        case 'instagram':
            return (
                <div className="flex justify-center w-full">
                    <div className="max-w-[400px] w-full overflow-hidden rounded-xl shadow-2xl border border-white/10">
                        <InstagramEmbed url={url} width="100%" />
                    </div>
                </div>
            );
        case 'facebook':
            return (
                <div className="flex justify-center w-full">
                    <div className="max-w-[550px] w-full overflow-hidden rounded-xl shadow-2xl border border-white/10 bg-white">
                        <FacebookEmbed url={url} width="100%" />
                    </div>
                </div>
            );
        case 'snapchat':
            // Snapchat embeds usually work via iframe if it's a spotlight or story
            // Example: https://www.snapchat.com/embed/CONTENT_ID
            // We might need to transform the URL or just try an iframe
            return (
                <div className="w-full max-w-[400px] mx-auto h-[600px] overflow-hidden rounded-xl shadow-2xl border border-white/10 bg-black">
                    <iframe
                        src={url.replace('snapchat.com/s', 'snapchat.com/embed/s').replace('snapchat.com/t', 'snapchat.com/embed/t')}
                        title="Snapchat Embed"
                        width="100%"
                        height="100%"
                        frameBorder="0"
                    />
                    <p className="text-center text-xs text-muted-foreground mt-2">
                        Se o vídeo não carregar, pode ser privado ou não suportado.
                    </p>
                </div>
            );
        default:
            return (
                <div className="p-8 text-center border border-dashed border-white/20 rounded-xl bg-white/5">
                    <p className="text-muted-foreground">Plataforma não suportada ou URL inválida.</p>
                </div>
            );
    }
};
