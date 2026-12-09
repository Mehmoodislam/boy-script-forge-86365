import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { ArrowRight, Image as ImageIcon, Download, Sparkles } from "lucide-react";
import { wallpaperPacks } from "@/data/wallpapers-data";

const WallpaperSection = () => {
    const latestPack = wallpaperPacks[0];

    return (
        <section id="wallpapers" className="py-24 bg-[#F9F8F3] border-y border-[#E6E2D8] relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
                        {/* Preview Card Side */}
                        <div className="flex-1 w-full max-w-lg lg:max-w-none">
                            <Link to="/wallpapers" className="block group relative">
                                <div className="relative rounded-3xl overflow-hidden border border-[#E6E2D8] bg-white shadow-xl transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-1">
                                    {latestPack && (
                                        <img
                                            src={latestPack.featuredImage}
                                            alt={latestPack.featuredAlt}
                                            className="w-full h-auto max-h-[440px] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                            loading="lazy"
                                        />
                                    )}
                                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E6E2D8] text-[11px] font-mono font-bold text-[#1C1917] shadow-sm">
                                        <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
                                        <span>HD COLLECTION</span>
                                    </div>
                                </div>
                            </Link>
                        </div>

                        {/* Content Side */}
                        <div className="flex-1 space-y-6 text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200">
                                <Sparkles className="h-4 w-4 text-rose-600" />
                                <span className="text-xs font-mono font-bold text-rose-600 uppercase tracking-wider">
                                    Free HD Wallpapers
                                </span>
                            </div>

                            <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-[#1C1917]">
                                Wallpapers
                            </h2>

                            <p className="text-base md:text-lg text-[#6B645C] leading-relaxed">
                                Explore our curated collection of aesthetic mobile, lockscreen, and HD wallpapers. Browse wallpaper packs in clean gallery boxes, preview every wallpaper in full size, and download your favorite backgrounds for free in one click.
                            </p>

                            <div className="grid sm:grid-cols-2 gap-4 pt-1">
                                <div className="p-4 rounded-2xl bg-white border border-[#E6E2D8]">
                                    <div className="flex items-center gap-2 font-bold text-sm text-[#1C1917] mb-1">
                                        <ImageIcon className="w-4 h-4 text-rose-500" />
                                        <span>Full-Size Preview</span>
                                    </div>
                                    <p className="text-xs text-[#6B645C]">
                                        Every wallpaper pack features a clean gallery view and individual full-height previews.
                                    </p>
                                </div>
                                <div className="p-4 rounded-2xl bg-white border border-[#E6E2D8]">
                                    <div className="flex items-center gap-2 font-bold text-sm text-[#1C1917] mb-1">
                                        <Download className="w-4 h-4 text-rose-500" />
                                        <span>1-Click Free Download</span>
                                    </div>
                                    <p className="text-xs text-[#6B645C]">
                                        Download original crisp JPG/HD images directly to your phone or desktop—no signup needed.
                                    </p>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Link to="/wallpapers">
                                    <Button
                                        size="lg"
                                        className="h-13 px-8 text-base font-bold bg-[#1C1917] hover:bg-rose-600 text-white transition-all shadow-lg group"
                                    >
                                        <span>Explore Wallpapers</span>
                                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WallpaperSection;
