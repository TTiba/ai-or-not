export type Platform = 'youtube' | 'instagram' | 'facebook' | 'snapchat' | 'unknown';

export function detectPlatform(url: string): Platform {
    try {
        const urlObj = new URL(url);
        const hostname = urlObj.hostname.toLowerCase();

        if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
            return 'youtube';
        }
        if (hostname.includes('instagram.com')) {
            return 'instagram';
        }
        if (hostname.includes('facebook.com') || hostname.includes('fb.watch')) {
            return 'facebook';
        }
        if (hostname.includes('snapchat.com')) {
            return 'snapchat';
        }
        return 'unknown';
    } catch (e) {
        return 'unknown';
    }
}
