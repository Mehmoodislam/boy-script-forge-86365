import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { X, ExternalLink, Sparkles } from "lucide-react";

const DIRECT_LINK_URL = "https://uplcm.com/4/12384030";
const DISMISS_STORAGE_KEY = "fip_bottom_banner_dismissed_at";
const DISMISS_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes after user explicitly closes it

export default function BottomSlideBanner() {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        try {
            const dismissedAt = parseInt(sessionStorage.getItem(DISMISS_STORAGE_KEY) || "0", 10);
            if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
                setIsVisible(false);
                return;
            }
        } catch {
            // Ignore sessionStorage access errors
        }

        // Slide up smoothly shortly after entering/navigating to a page
        setIsVisible(false);
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 1000);

        return () => clearTimeout(timer);
    }, [location.pathname]);

    const handleClose = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsVisible(false);
        try {
            sessionStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
        } catch {
            // Ignore sessionStorage access errors
        }
    };

    return (
        <div
            aria-label="Sponsored Banner"
            className={`fixed bottom-3 left-0 right-0 z-40 px-3 sm:px-4 pointer-events-none transition-all duration-500 ease-out ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
            }`}
        >
            <div className="max-w-2xl mx-auto pointer-events-auto">
                <div className="relative flex items-center justify-between gap-3 rounded-2xl border border-border/90 bg-card/95 backdrop-blur-md text-card-foreground shadow-xl px-3.5 py-2.5 sm:px-4 sm:py-3">
                    <a
                        href={DIRECT_LINK_URL}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="flex flex-1 items-center gap-3 min-w-0 group"
                    >
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                                <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-muted text-muted-foreground border border-border/70">
                                    Sponsored
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                                    Featured Offer &amp; Partner Link
                                </span>
                            </div>
                            <p className="text-[11px] sm:text-xs text-muted-foreground truncate mt-0.5">
                                Tap to explore today&apos;s recommended offer in a new tab
                            </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shrink-0 shadow-sm group-hover:opacity-90 transition-opacity">
                            <span>Open</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                    </a>

                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close banner"
                        title="Close"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
