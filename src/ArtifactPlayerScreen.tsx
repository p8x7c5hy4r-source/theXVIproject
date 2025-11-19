import { useState, useRef, useEffect } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Play,
    Pause,
    Globe,
    Youtube,
    Heart,
    MessageCircle,
    Lock
} from 'lucide-react';

// --- Types ---

type AccessTier = "free" | "supporter" | "collector";
type ViewMode = "player" | "community";
type DetailMode = "lyrics" | "insights" | null;

interface Track {
    id: number;
    title: string;
    duration: number;
    src: string;
    art: string;
    access: AccessTier;
    lyrics: string;
    insights: string;
}

interface CommunityPost {
    id: number;
    author: string;
    handle: string;
    timeAgo: string;
    content: string;
    likes: number;
    comments: number;
    liked: boolean;
}

// --- Data Models ---

const ARTIFACT_APP = {
    title: "The XVI Project",
    subtitle: "XVI Artifact • Direct to fan album",
    artist: "XVI",
    links: {
        home: "https://www.youtube.com/@MisterOneSix",
        store: "https:XVI.WTF",
        community: "https://example.com/xvi/community",
        contact: "mailto:hello@example.com",
    },
    monetization: {
        bundlePrice: "$16",
        supporterPrice: "$5/mo",
        stats: {
            listeners: "12.4k",
            supporters: "318",
            posts: "42",
        },
    },
    tracks: [
        {
            id: 1,
            title: "Intro: The Artifact",
            duration: 124,
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            art: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&h=600&fit=crop",
            access: "free",
            lyrics: "Welcome to the artifact.\nThis is the beginning.",
            insights: "Recorded in a basement in 2023."
        },
        {
            id: 2,
            title: "Love",
            duration: 215,
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
            art: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=600&h=600&fit=crop",
            access: "free",
            lyrics: "Keep ya love locked down.\nDon't let it go.",
            insights: "The title track. Inspired by 90s R&B."
        },
        {
            id: 3,
            title: "Midnight Drive",
            duration: 198,
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
            art: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=600&fit=crop",
            access: "supporter",
            lyrics: "Driving through the city.\nLights passing by.",
            insights: "Supporter exclusive track."
        },
        {
            id: 4,
            title: "Golden Hour",
            duration: 245,
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
            art: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&h=600&fit=crop",
            access: "collector",
            lyrics: "Sun going down.\nEverything is gold.",
            insights: "Collector's edition bonus."
        }
    ] as Track[],
} as const;

const INITIAL_POSTS: CommunityPost[] = [
    {
        id: 1,
        author: "XVI",
        handle: "misteronesix",
        timeAgo: "2h",
        content: "Welcome to the XVI artifact. This space is just for us; no algorithms, no noise.",
        likes: 23,
        comments: 5,
        liked: false,
    },
    {
        id: 2,
        author: "XVI",
        handle: "misteronesix",
        timeAgo: "1d",
        content: "Just dropped a new demo in the supporter vault. Let me know what you think.",
        likes: 45,
        comments: 12,
        liked: true,
    }
];

// --- Component ---

export default function ArtifactPlayerScreen() {
    // State
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [idx, setIdx] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [userTier] = useState<AccessTier>("free"); // Hard-coded for now
    const [upgradeTarget, setUpgradeTarget] = useState<{ title: string; access: AccessTier } | null>(null);
    const [view, setView] = useState<ViewMode>("player");
    const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
    const [activeCommentPostId, setActiveCommentPostId] = useState<number | null>(null);
    const [commentDraft, setCommentDraft] = useState("");
    const [trackDetailMode, setTrackDetailMode] = useState<Record<number, DetailMode>>({});

    const currentTrack = ARTIFACT_APP.tracks[idx];

    // Audio Logic
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.src = currentTrack.src;
            if (playing) {
                audioRef.current.play().catch(() => setPlaying(false));
            }
        }
    }, [idx]);

    useEffect(() => {
        if (playing) {
            audioRef.current?.play();
        } else {
            audioRef.current?.pause();
        }
    }, [playing]);

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setProgress(audioRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleEnded = () => {
        nextTrack();
    };

    const canAccess = (access: AccessTier) => {
        if (access === "free") return true;
        if (access === "supporter" && (userTier === "supporter" || userTier === "collector")) return true;
        if (access === "collector" && userTier === "collector") return true;
        return false;
    };

    const playTrack = (index: number) => {
        const track = ARTIFACT_APP.tracks[index];
        if (canAccess(track.access)) {
            setIdx(index);
            setPlaying(true);
            setUpgradeTarget(null);
        } else {
            setUpgradeTarget({ title: track.title, access: track.access });
        }
    };

    const togglePlay = () => {
        if (canAccess(currentTrack.access)) {
            setPlaying(!playing);
        } else {
            setUpgradeTarget({ title: currentTrack.title, access: currentTrack.access });
        }
    };

    const nextTrack = () => {
        const nextIdx = (idx + 1) % ARTIFACT_APP.tracks.length;
        playTrack(nextIdx);
    };

    const prevTrack = () => {
        const prevIdx = (idx - 1 + ARTIFACT_APP.tracks.length) % ARTIFACT_APP.tracks.length;
        playTrack(prevIdx);
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = Number(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setProgress(time);
        }
    };

    // Community Logic
    const toggleLike = (postId: number) => {
        setPosts(posts.map(p => {
            if (p.id === postId) {
                return {
                    ...p,
                    liked: !p.liked,
                    likes: p.liked ? p.likes - 1 : p.likes + 1
                };
            }
            return p;
        }));
    };

    const handleCommentSubmit = (e: React.FormEvent, postId: number) => {
        e.preventDefault();
        if (!commentDraft.trim()) return;

        setPosts(posts.map(p => {
            if (p.id === postId) {
                return { ...p, comments: p.comments + 1 };
            }
            return p;
        }));
        setCommentDraft("");
        setActiveCommentPostId(null);
    };

    // Helper
    const fmtTime = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = Math.floor(s % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="relative mx-auto h-[844px] w-[390px] overflow-hidden rounded-[40px] border-[8px] border-[#1F1F1F] bg-black shadow-[0_0_0_8px_rgba(0,0,0,0.9)] flex flex-col">
            <audio
                ref={audioRef}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleEnded}
            />

            {/* Top Nav */}
            <header className="flex items-center justify-between px-6 pt-6 pb-2 shrink-0 z-30">
                <div className="flex items-center gap-4">
                    <span className="text-lg font-black tracking-tighter text-white">XVI</span>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-[#1A1A1A] p-1 border border-white/5">
                    <button
                        onClick={() => setView("player")}
                        className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide transition-all ${view === "player"
                            ? "bg-white text-black shadow-lg"
                            : "text-neutral-500 hover:text-white"
                            }`}
                    >
                        Player
                    </button>
                    <button
                        onClick={() => setView("community")}
                        className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide transition-all ${view === "community"
                            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                            : "text-neutral-500 hover:text-white"
                            }`}
                    >
                        Community
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <a href={ARTIFACT_APP.links.home} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-white transition-colors">
                        <Youtube size={20} />
                    </a>
                    <a href={ARTIFACT_APP.links.store} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-white transition-colors">
                        <Globe size={20} />
                    </a>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto touch-scroll no-scrollbar pb-32">
                {view === "player" ? (
                    <div className="px-5 space-y-6">
                        {/* Hero Card */}
                        <section className="mt-1 rounded-3xl border border-[#2A2A2A] bg-gradient-to-b from-[#151515] to-[#050505] p-3 shadow-[0_18px_40px_rgba(0,0,0,0.9)]">
                            <div className="relative aspect-square w-full overflow-hidden rounded-2xl mb-4">
                                <img src={currentTrack.art} alt="Artwork" className="w-full h-full object-cover" />
                            </div>

                            <div className="px-1 mb-4 text-center">
                                <h1 className="text-2xl font-bold text-white mb-1">{ARTIFACT_APP.title}</h1>
                                <p className="text-sm text-neutral-400">{ARTIFACT_APP.subtitle}</p>
                            </div>

                            {/* Lyrics / Insights Controls */}
                            <div className="flex gap-2 px-1 mb-2">
                                <button
                                    onClick={() => setTrackDetailMode({ ...trackDetailMode, [currentTrack.id]: trackDetailMode[currentTrack.id] === 'lyrics' ? null : 'lyrics' })}
                                    className={`btn flex-1 py-2 rounded-full text-xs font-medium transition-colors ${trackDetailMode[currentTrack.id] === 'lyrics' ? 'bg-amber-300 text-black' : 'bg-[#1A1A1A] text-neutral-200'
                                        }`}
                                >
                                    Lyrics
                                </button>
                                <button
                                    onClick={() => setTrackDetailMode({ ...trackDetailMode, [currentTrack.id]: trackDetailMode[currentTrack.id] === 'insights' ? null : 'insights' })}
                                    className={`btn flex-1 py-2 rounded-full text-xs font-medium transition-colors ${trackDetailMode[currentTrack.id] === 'insights' ? 'bg-rose-400 text-black' : 'bg-[#1A1A1A] text-neutral-200'
                                        }`}
                                >
                                    Insights
                                </button>
                            </div>

                            {/* Detail View */}
                            {trackDetailMode[currentTrack.id] && (
                                <div className="mt-2 max-h-40 overflow-y-auto rounded-2xl bg-[#0A0A0A] px-3 py-2 text-[12px] leading-relaxed text-neutral-200 no-scrollbar animate-in fade-in zoom-in-95">
                                    <p className="whitespace-pre-line">
                                        {trackDetailMode[currentTrack.id] === 'lyrics' ? currentTrack.lyrics : currentTrack.insights}
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Upgrade Prompt */}
                        {upgradeTarget && (
                            <div className="rounded-2xl bg-[#111111] border border-rose-500/20 p-4 animate-in fade-in slide-in-from-bottom-4">
                                <div className="flex items-start gap-3 mb-3">
                                    <div className="p-2 rounded-full bg-rose-500/10 text-rose-400">
                                        <Lock size={16} />
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-white">Locked Track</h3>
                                        <p className="text-sm text-neutral-400 mt-1">
                                            "{upgradeTarget.title}" is available for <strong>{upgradeTarget.access}s</strong> only.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button className="btn flex-1 py-2 rounded-full bg-amber-300 text-black text-sm font-medium">
                                        Unlock all tracks {ARTIFACT_APP.monetization.bundlePrice}
                                    </button>
                                    <button
                                        onClick={() => setUpgradeTarget(null)}
                                        className="btn px-4 py-2 rounded-full bg-[#1A1A1A] text-neutral-400 text-sm"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Songs Carousel */}
                        <section>
                            <div className="flex items-center justify-between mb-3 px-1">
                                <h2 className="text-lg font-semibold text-white">Songs</h2>
                                <span className="text-[10px] text-neutral-500">Swipe horizontally</span>
                            </div>

                            <div className="no-scrollbar touch-scroll flex snap-x snap-mandatory overflow-x-auto -mx-5 px-5 gap-3 pb-4">
                                {ARTIFACT_APP.tracks.map((track, i) => {
                                    const isCurrent = idx === i;
                                    const isLocked = !canAccess(track.access);

                                    return (
                                        <article
                                            key={track.id}
                                            className={`snap-center shrink-0 w-[160px] rounded-3xl border px-3 pb-3 pt-3 transition-colors ${isCurrent ? "border-amber-300/60 bg-[#151515]" : "border-[#262626] bg-[#111111]"
                                                }`}
                                        >
                                            <button
                                                onClick={() => playTrack(i)}
                                                className="btn relative block w-full aspect-square overflow-hidden rounded-2xl mb-3 group"
                                            >
                                                <img src={track.art} alt={track.title} className="w-full h-full object-cover" />

                                                {isLocked && (
                                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                        <Lock className="text-white/50" size={32} />
                                                    </div>
                                                )}

                                                {isCurrent && (
                                                    <div className="absolute inset-0 border-4 border-amber-300/50 rounded-2xl pointer-events-none" />
                                                )}
                                            </button>

                                            <div className="text-center">
                                                <div className="text-xs font-medium text-white truncate px-1">{track.title}</div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="px-5 space-y-6">
                        {/* Community Header */}
                        <section className="mt-1 rounded-3xl border border-[#2A2A2A] bg-[#111111] p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="text-xs font-bold tracking-wider text-rose-400 mb-1">COMMUNITY</div>
                                    <h1 className="text-xl font-bold text-white">KEEP YA LOVE feed</h1>
                                </div>
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 rounded-full bg-[#1A1A1A] text-[10px] text-neutral-400 border border-white/5">{ARTIFACT_APP.monetization.stats.posts} posts</span>
                                </div>
                            </div>
                            <p className="text-sm text-neutral-400 mb-4">Posts directly from XVI for listeners of this artifact.</p>
                            <div className="flex gap-2">
                                <span className="px-3 py-1 rounded-full bg-[#1A1A1A] text-[10px] text-neutral-300 border border-white/5">Artist-only posting</span>
                                <span className="px-3 py-1 rounded-full bg-[#1A1A1A] text-[10px] text-neutral-300 border border-white/5">Fans can like & comment</span>
                            </div>
                        </section>

                        {/* Feed */}
                        <div className="space-y-4">
                            {posts.map(post => (
                                <article key={post.id} className="rounded-2xl bg-[#111111] border border-[#202020] p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                                                {post.author[0]}
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-white">{post.author}</div>
                                                <div className="text-xs text-neutral-500">@{post.handle}</div>
                                            </div>
                                        </div>
                                        <span className="text-xs text-neutral-500">{post.timeAgo}</span>
                                    </div>

                                    <p className="text-sm text-neutral-200 leading-relaxed mb-4">
                                        {post.content}
                                    </p>

                                    <div className="flex items-center gap-4 border-t border-white/5 pt-3">
                                        <button
                                            onClick={() => toggleLike(post.id)}
                                            className={`btn flex items-center gap-1.5 text-xs ${post.liked ? 'text-rose-400' : 'text-neutral-400'}`}
                                        >
                                            <Heart size={16} className={post.liked ? 'fill-rose-400' : ''} />
                                            {post.likes}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setActiveCommentPostId(post.id);
                                                setCommentDraft("");
                                            }}
                                            className="btn flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
                                        >
                                            <MessageCircle size={16} />
                                            {post.comments}
                                        </button>
                                    </div>

                                    {activeCommentPostId === post.id && (
                                        <form onSubmit={(e) => handleCommentSubmit(e, post.id)} className="mt-3 flex gap-2">
                                            <input
                                                type="text"
                                                value={commentDraft}
                                                onChange={(e) => setCommentDraft(e.target.value)}
                                                placeholder="Write a comment..."
                                                className="flex-1 bg-[#0A0A0A] rounded-full px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-300/50"
                                                autoFocus
                                            />
                                            <button
                                                type="submit"
                                                disabled={!commentDraft.trim()}
                                                className="btn px-3 py-1 rounded-full bg-amber-300 text-black text-xs font-medium disabled:opacity-50"
                                            >
                                                Post
                                            </button>
                                        </form>
                                    )}
                                </article>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* Mini Player (Persistent) */}
            <section className="shrink-0 border-t border-[#202020] bg-[#050505] px-6 pb-8 pt-4 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-bold text-white truncate">{currentTrack.title}</div>
                        <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-1 font-medium tracking-wide">
                            <span>{fmtTime(progress)}</span>
                            <span>{fmtTime(duration)}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-5">
                        <button onClick={prevTrack} className="text-neutral-400 hover:text-white transition-colors">
                            <ChevronLeft size={26} />
                        </button>
                        <button
                            onClick={togglePlay}
                            className="w-12 h-12 rounded-full bg-amber-300 text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-amber-300/20"
                        >
                            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}
                        </button>
                        <button onClick={nextTrack} className="text-neutral-400 hover:text-white transition-colors">
                            <ChevronRight size={26} />
                        </button>
                    </div>
                </div>

                <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    value={progress}
                    onChange={handleSeek}
                    className="w-full h-1 bg-[#2A2A2A] rounded-full appearance-none cursor-pointer accent-amber-300"
                />
            </section>
        </div>
    );
}
