import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { wallpaperPacks } from "@/data/wallpapers-data";
import { Image as ImageIcon, ArrowRight, Download, Calendar, Layers } from "lucide-react";

export default function WallpapersPage() {
    const canonicalUrl = "https://freeimageprompt.com/wallpapers";
    const pageTitle = "Free Aesthetic HD Wallpapers Collection – FreeImagePrompt";
    const pageDescription =
        "Browse and download free aesthetic HD wallpapers for iPhone, Android, and desktop lockscreens. Click any wallpaper collection box to view and download individual images.";

    const schema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Wallpapers Gallery – FreeImagePrompt",
        url: canonicalUrl,
        description: pageDescription,
        breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://freeimageprompt.com/"
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "Wallpapers",
                    item: canonicalUrl
                }
            ]
        }
    };

    return (
        <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans flex flex-col">
            <SEOHead
                title={pageTitle}
                description={pageDescription}
                canonicalUrl={canonicalUrl}
                keywords="aesthetic wallpapers, iPhone wallpapers free download, pastel blue wallpapers, lockscreen wallpapers HD, free mobile wallpapers"
                schema={schema}
            />
            <Navigation />

            <main className="flex-1 pt-28 pb-20">
                <div className="container mx-auto px-4 max-w-6xl">
                    {/* Breadcrumb */}
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#78716C] mb-6">
                        <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
                        <span>/</span>
                        <span className="text-[#1C1917] font-medium">Wallpapers</span>
                    </nav>

                    {/* Page Header */}
                    <header className="mb-12 text-left">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="h-[1px] w-6 bg-rose-500"></span>
                            <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-rose-600">
                                CURATED HD COLLECTIONS
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#1C1917] mb-4">
                            Free HD Wallpapers
                        </h1>
                        <p className="text-base md:text-lg text-[#6B645C] max-w-3xl leading-relaxed">
                            Choose any wallpaper collection box below to open its detailed gallery page, inspect every wallpaper individually, and download full-quality images free to your device.
                        </p>
                    </header>

                    {/* Collections Grid (Box Format) */}
                    <section aria-label="Wallpaper Collections" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                        {wallpaperPacks.map((pack) => (
                            <Link
                                key={pack.slug}
                                to={`/wallpapers/${pack.slug}`}
                                className="group bg-white border border-[#E6E2D8] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-rose-300 transition-all duration-300 flex flex-col"
                            >
                                {/* Box Featured Image */}
                                <div className="relative aspect-[4/3] overflow-hidden bg-[#EFECE6]">
                                    <img
                                        src={pack.featuredImage}
                                        alt={pack.featuredAlt}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <div className="absolute top-3 left-3 flex items-center gap-2">
                                        <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E6E2D8] text-[10px] font-mono font-bold uppercase text-[#1C1917] shadow-sm">
                                            {pack.category}
                                        </span>
                                    </div>
                                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1917]/85 backdrop-blur-sm text-white text-[11px] font-mono font-semibold">
                                        <Layers className="w-3 h-3 text-rose-400" />
                                        <span>{pack.items.length} Wallpapers</span>
                                    </div>
                                </div>

                                {/* Box Content */}
                                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                    <div>
                                        <div className="flex items-center gap-1.5 text-xs text-[#78716C] mb-2">
                                            <Calendar className="w-3.5 h-3.5" />
                                            <span>{pack.date}</span>
                                        </div>
                                        <h2 className="text-xl font-bold text-[#1C1917] group-hover:text-rose-600 transition-colors leading-snug mb-2">
                                            {pack.title}
                                        </h2>
                                        <p className="text-sm text-[#6B645C] line-clamp-3 leading-relaxed">
                                            {pack.description}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-[#E6E2D8] flex items-center justify-between text-xs font-bold text-[#1C1917]">
                                        <span className="inline-flex items-center gap-1.5 text-[#6B645C]">
                                            <Download className="w-3.5 h-3.5 text-rose-500" />
                                            Free HD Download
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-rose-600 group-hover:translate-x-1 transition-transform">
                                            <span>Open Collection</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </section>

                    {/* Note for Users */}
                    <div className="mt-16 p-6 md:p-8 rounded-2xl bg-white border border-[#E6E2D8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h3 className="font-bold text-base text-[#1C1917] flex items-center gap-2">
                                <ImageIcon className="w-4 h-4 text-rose-500" />
                                <span>Want to resize or compress a wallpaper?</span>
                            </h3>
                            <p className="text-xs sm:text-sm text-[#6B645C]">
                                Use our free browser-based image compressor and converter tools to fit any screen size or portal limit.
                            </p>
                        </div>
                        <Link
                            to="/tools"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] hover:bg-rose-600 text-white text-xs font-bold transition-colors shrink-0"
                        >
                            <span>Explore Free Tools</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
