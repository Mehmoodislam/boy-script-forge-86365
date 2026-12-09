import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { wallpaperPacks, WallpaperItem } from "@/data/wallpapers-data";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    Download,
    ArrowLeft,
    Image as ImageIcon,
    Calendar,
    Layers,
    CheckCircle2,
    Sparkles
} from "lucide-react";

export default function WallpaperDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    const pack = wallpaperPacks.find((p) => p.slug === slug);

    const handleDownload = async (item: WallpaperItem) => {
        setDownloadingId(item.id);
        try {
            const response = await fetch(item.src);
            if (!response.ok) throw new Error("Download failed");
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = item.filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            toast.success(`Downloading "${item.title}"`);
        } catch {
            // Fallback to native download attribute if fetch fails
            const link = document.createElement("a");
            link.href = item.src;
            link.download = item.filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success(`Download started for "${item.title}"`);
        } finally {
            setDownloadingId(null);
        }
    };

    if (!pack) {
        return (
            <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans flex flex-col">
                <Navigation />
                <main className="flex-1 pt-32 pb-20 px-4">
                    <div className="max-w-xl mx-auto text-center bg-white border border-[#E6E2D8] rounded-2xl p-10 shadow-sm">
                        <h1 className="text-2xl font-bold mb-3">Wallpaper Collection Not Found</h1>
                        <p className="text-sm text-[#6B645C] mb-6">
                            The wallpaper pack you are looking for does not exist or may have moved.
                        </p>
                        <Link
                            to="/wallpapers"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-xs font-bold hover:bg-rose-600 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to All Wallpapers</span>
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const canonicalUrl = `https://freeimageprompt.com/wallpapers/${pack.slug}`;

    const schema = [
        {
            "@context": "https://schema.org",
            "@type": "ImageGallery",
            name: pack.title,
            description: pack.seoDescription,
            url: canonicalUrl,
            image: `https://freeimageprompt.com${pack.featuredImage}`,
            associatedMedia: pack.items.map((item) => ({
                "@type": "ImageObject",
                name: item.title,
                contentUrl: `https://freeimageprompt.com${item.src}`,
                description: item.alt,
                encodingFormat: "image/jpeg"
            }))
        },
        {
            "@context": "https://schema.org",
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
                    item: "https://freeimageprompt.com/wallpapers"
                },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: pack.title,
                    item: canonicalUrl
                }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans flex flex-col">
            <SEOHead
                title={pack.seoTitle}
                description={pack.seoDescription}
                canonicalUrl={canonicalUrl}
                image={`https://freeimageprompt.com${pack.featuredImage}`}
                schema={schema}
            />
            <Navigation />

            <main className="flex-1 pt-28 pb-20">
                <div className="container mx-auto px-4 max-w-4xl">
                    {/* Breadcrumb & Back */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#78716C]">
                            <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
                            <span>/</span>
                            <Link to="/wallpapers" className="hover:text-[#1C1917] transition-colors">Wallpapers</Link>
                            <span>/</span>
                            <span className="text-[#1C1917] font-medium truncate max-w-[200px] sm:max-w-none">{pack.title}</span>
                        </nav>

                        <Link
                            to="/wallpapers"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B645C] hover:text-[#1C1917] transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>All Wallpapers</span>
                        </Link>
                    </div>

                    {/* Top Header & Featured Image */}
                    <header className="mb-12">
                        <div className="flex flex-wrap items-center gap-2.5 mb-3">
                            <span className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-mono font-bold uppercase text-rose-600">
                                {pack.category}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
                                <Layers className="w-3.5 h-3.5 text-rose-500" />
                                {pack.items.length} Wallpapers Included
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
                                <Calendar className="w-3.5 h-3.5" />
                                {pack.date}
                            </span>
                        </div>

                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#1C1917] mb-4 leading-tight">
                            {pack.title}
                        </h1>
                        <p className="text-base md:text-lg text-[#6B645C] leading-relaxed mb-8">
                            {pack.description}
                        </p>

                        {/* Featured Image Showcase at Top */}
                        <div className="bg-white border border-[#E6E2D8] rounded-3xl p-3 sm:p-4 shadow-md overflow-hidden">
                            <div className="relative rounded-2xl overflow-hidden bg-[#EFECE6]">
                                <img
                                    src={pack.featuredImage}
                                    alt={pack.featuredAlt}
                                    className="w-full h-auto object-cover max-h-[680px] mx-auto"
                                />
                                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E6E2D8] text-[10px] font-mono font-bold uppercase text-[#1C1917] shadow-sm">
                                    <Sparkles className="w-3 h-3 text-rose-500" />
                                    <span>Featured Collection Preview</span>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Individual Wallpapers Shown One by One Below */}
                    <section aria-label="Individual Wallpapers" className="space-y-12">
                        <div className="border-b border-[#E6E2D8] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                    Download Individual Wallpapers
                                </h2>
                                <p className="text-sm text-[#6B645C] mt-1">
                                    Scroll down to view each wallpaper one by one and click the download button below any image to save it in full quality.
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                100% Free HD JPG
                            </span>
                        </div>

                        {pack.items.map((item, index) => (
                            <article
                                key={item.id}
                                className="bg-white border border-[#E6E2D8] rounded-3xl p-5 sm:p-8 shadow-sm space-y-6"
                            >
                                {/* Wallpaper Title & Meta */}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 rounded-xl bg-[#1C1917] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <h3 className="text-lg md:text-2xl font-bold text-[#1C1917]">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E6E2D8] text-[11px] font-mono font-semibold text-[#6B645C]">
                                        <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
                                        {item.resolution}
                                    </span>
                                </div>

                                {/* Wallpaper Full Image Preview (One by One) */}
                                <div className="flex justify-center bg-[#FAF9F5] border border-[#E6E2D8] rounded-2xl p-4 sm:p-6">
                                    <img
                                        src={item.src}
                                        alt={item.alt}
                                        className="w-full max-w-sm rounded-2xl shadow-xl border border-[#E6E2D8] object-cover"
                                        loading="lazy"
                                    />
                                </div>

                                {/* Download Button Directly Below Image */}
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                                    <p className="text-xs text-[#78716C] text-center sm:text-left">
                                        File: <span className="font-mono text-[#1C1917] font-medium">{item.filename}</span>
                                    </p>

                                    <Button
                                        size="lg"
                                        onClick={() => handleDownload(item)}
                                        disabled={downloadingId === item.id}
                                        className="w-full sm:w-auto px-8 h-12 rounded-xl bg-[#1C1917] hover:bg-rose-600 text-white font-bold text-sm gap-2 shadow-md transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span>
                                            {downloadingId === item.id ? "Downloading..." : `Download Wallpaper #${index + 1}`}
                                        </span>
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}
