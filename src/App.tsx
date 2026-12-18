import { BrowserRouter as Router, Routes, Route, useParams, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Hero from "./components/Hero";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import About from "./components/About";
import HowToUse from "./components/HowToUse";
import ToolSection from "./components/ToolSection";
import Benefits from "./components/Benefits";
import FAQs from "./components/FAQs";
import WebpToJpgPage from "./pages/WebpToJpgPage";
import WebpToPngPage from "./pages/WebpToPngPage";
import PngToWebpPage from "./pages/PngToWebpPage";
import PngToJpgPage from "./pages/PngToJpgPage";
import JpgToWebpPage from "./pages/JpgToWebpPage";
import HeicToJpgPage from "./pages/HeicToJpgPage";
import ImageDpiCheckerPage from "./pages/ImageDpiCheckerPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import AboutPage from "./pages/AboutPage";
import Blog from "./pages/Blog";
import GamesPage from "./pages/GamesPage";
import GamePlayerPage from "./pages/GamePlayerPage";
import BlogPost from "./pages/BlogPost";
import JobsPage from "./pages/JobsPage";
import JobDetailPage from "./pages/JobDetailPage";
import Contact from "./pages/Contact";
import JPGCompressPage from "./pages/JPGCompressPage";
import JPGCompress5kbPage from "./pages/JPGCompress5kbPage";
import JPGIncreaseSizePage from "./pages/JPGIncreaseSizePage";
import JPGReducePage from "./pages/JPGReducePage";
import JPGCompress10kbPage from "./pages/JPGCompress10kbPage";
import JPGCompress15kbPage from "./pages/JPGCompress15kbPage";
import JPGCompress20kbPage from "./pages/JPGCompress20kbPage";
import JPGCompress25kbPage from "./pages/JPGCompress25kbPage";
import JPGCompress30kbPage from "./pages/JPGCompress30kbPage";
import JPGCompress35kbPage from "./pages/JPGCompress35kbPage";
import JPGCompress40kbPage from "./pages/JPGCompress40kbPage";
import JPGCompress45kbPage from "./pages/JPGCompress45kbPage";
import JPGCompress50kbPage from "./pages/JPGCompress50kbPage";
import JPGCompress60kbPage from "./pages/JPGCompress60kbPage";
import JPGCompress70kbPage from "./pages/JPGCompress70kbPage";
import JPGCompress80kbPage from "./pages/JPGCompress80kbPage";
import JPGCompress90kbPage from "./pages/JPGCompress90kbPage";
import JPGCompress100kbPage from "./pages/JPGCompress100kbPage";
import JPGCompress150kbPage from "./pages/JPGCompress150kbPage";
import JPGCompress200kbPage from "./pages/JPGCompress200kbPage";
import JPGCompress250kbPage from "./pages/JPGCompress250kbPage";
import JPGCompress300kbPage from "./pages/JPGCompress300kbPage";
import JPGCompress400kbPage from "./pages/JPGCompress400kbPage";
import JPGCompress500kbPage from "./pages/JPGCompress500kbPage";
import JPGCompress1mbPage from "./pages/JPGCompress1mbPage";
import JPGCompress2mbPage from "./pages/JPGCompress2mbPage";
import JPGCompress5mbPage from "./pages/JPGCompress5mbPage";
import ArtPromptGeneratorPage from "./pages/ArtPromptGeneratorPage";
import FacebookReelsHashtagsPage from "./pages/FacebookReelsHashtagsPage";
import InstagramHashtagsPage from "./pages/InstagramHashtagsPage";
import CarSpeedTestPage from "./pages/CarSpeedTestPage";
import ImageMetadataViewerPage from "./pages/ImageMetadataViewerPage";
import YouTubeBannerResizerPage from "./pages/YouTubeBannerResizerPage";
import WallpapersPage from "./pages/WallpapersPage";
import WallpaperDetailPage from "./pages/WallpaperDetailPage";
import WallpaperSection from "./components/WallpaperSection";
import ToolsPage from "./pages/ToolsPage";
import { ThemeProvider } from "@/hooks/use-theme";
import SEOHead from "@/components/SEOHead";
import BottomSlideBanner from "@/components/BottomSlideBanner";

const queryClient = new QueryClient();

const Home = () => (
    <div className="min-h-screen bg-background">
        <SEOHead
            title="Free Online Image Tools & Utilities - FreeImagePrompt"
            description="Free online image tools to compress, resize & optimize JPGs instantly. 100% free, fast & easy to use – no signup required."
            canonicalUrl="https://freeimageprompt.com/"
        />
        <Navigation />
        <Hero />
        <ToolSection />
        <WallpaperSection />
        <About />
        <HowToUse />
        <Benefits />
        <FAQs />
        <Footer />
    </div>
);


function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <TooltipProvider>
                    <Toaster />
                    <Router>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/gallery" element={<Navigate to="/tools" replace />} />
                            <Route path="/packs" element={<Navigate to="/tools" replace />} />
                            <Route path="/tools" element={<ToolsPage />} />
                            <Route path="/tools/webp-to-jpg" element={<WebpToJpgPage />} />
                            <Route path="/tools/webp-to-png" element={<WebpToPngPage />} />
                            <Route path="/tools/png-to-webp" element={<PngToWebpPage />} />
                            <Route path="/tools/png-to-jpg" element={<PngToJpgPage />} />
                            <Route path="/tools/jpg-to-webp" element={<JpgToWebpPage />} />
                            <Route path="/tools/heic-to-jpg" element={<HeicToJpgPage />} />
                            <Route path="/tools/image-dpi-checker" element={<ImageDpiCheckerPage />} />
                            <Route path="/tools/jpg-compress" element={<JPGCompressPage />} />
                            <Route path="/tools/reduce-jpg-size" element={<JPGReducePage />} />
                            <Route path="/tools/increase-jpg-size" element={<JPGIncreaseSizePage />} />
                            <Route path="/tools/compress-jpg-to-5kb" element={<JPGCompress5kbPage />} />
                            <Route path="/tools/compress-jpg-to-10kb" element={<JPGCompress10kbPage />} />
                            <Route path="/tools/compress-jpg-to-15kb" element={<JPGCompress15kbPage />} />
                            <Route path="/tools/compress-jpg-to-20kb" element={<JPGCompress20kbPage />} />
                            <Route path="/tools/compress-jpg-to-25kb" element={<JPGCompress25kbPage />} />
                            <Route path="/tools/compress-jpg-to-30kb" element={<JPGCompress30kbPage />} />
                            <Route path="/tools/compress-jpg-to-35kb" element={<JPGCompress35kbPage />} />
                            <Route path="/tools/compress-jpg-to-40kb" element={<JPGCompress40kbPage />} />
                            <Route path="/tools/compress-jpg-to-45kb" element={<JPGCompress45kbPage />} />
                            <Route path="/tools/compress-jpg-to-50kb" element={<JPGCompress50kbPage />} />
                            <Route path="/tools/compress-jpg-to-50kb/" element={<JPGCompress50kbPage />} />
                            <Route path="/compress-jpg-to-50kb" element={<Navigate to="/tools/compress-jpg-to-50kb" replace />} />
                            <Route path="/compress-jpg-to-50kb/" element={<Navigate to="/tools/compress-jpg-to-50kb" replace />} />
                            <Route path="/tools/compress-jpg-to-60kb" element={<JPGCompress60kbPage />} />
                            <Route path="/tools/compress-jpg-to-70kb" element={<JPGCompress70kbPage />} />
                            <Route path="/tools/compress-jpg-to-80kb" element={<JPGCompress80kbPage />} />
                            <Route path="/tools/compress-jpg-to-90kb" element={<JPGCompress90kbPage />} />
                            <Route path="/tools/compress-jpg-to-100kb" element={<JPGCompress100kbPage />} />
                            <Route path="/tools/compress-jpg-to-100kb/" element={<JPGCompress100kbPage />} />
                            <Route path="/compress-jpg-to-100kb" element={<Navigate to="/tools/compress-jpg-to-100kb" replace />} />
                            <Route path="/tools/compress-jpg-to-150kb" element={<JPGCompress150kbPage />} />
                            <Route path="/tools/compress-jpg-to-200kb" element={<JPGCompress200kbPage />} />
                            <Route path="/tools/compress-jpg-to-250kb" element={<JPGCompress250kbPage />} />
                            <Route path="/tools/compress-jpg-to-300kb" element={<JPGCompress300kbPage />} />
                            <Route path="/tools/compress-jpg-to-400kb" element={<JPGCompress400kbPage />} />
                            <Route path="/tools/compress-jpg-to-500kb" element={<JPGCompress500kbPage />} />
                            <Route path="/tools/compress-jpg-to-1mb" element={<JPGCompress1mbPage />} />
                            <Route path="/tools/compress-jpg-to-2mb" element={<JPGCompress2mbPage />} />
                            <Route path="/tools/compress-jpg-to-5mb" element={<JPGCompress5mbPage />} />
                            <Route path="/tools/art-prompt-generator" element={<ArtPromptGeneratorPage />} />
                            <Route path="/facebook-reels-hashtags" element={<FacebookReelsHashtagsPage />} />
                            <Route path="/facebook-reels-hashtags/" element={<FacebookReelsHashtagsPage />} />
                            <Route path="/best-hashtags-for-instagram" element={<InstagramHashtagsPage />} />
                            <Route path="/best-hashtags-for-instagram/" element={<InstagramHashtagsPage />} />
                            <Route path="/tools/car-speed-test" element={<CarSpeedTestPage />} />
                            <Route path="/tools/car-speed-test/" element={<CarSpeedTestPage />} />
                            <Route path="/car-speed-test" element={<Navigate to="/tools/car-speed-test" replace />} />
                            <Route path="/car-speed-test/" element={<Navigate to="/tools/car-speed-test" replace />} />
                            <Route path="/tools/image-metadata-viewer" element={<ImageMetadataViewerPage />} />
                            <Route path="/tools/image-metadata-viewer/" element={<ImageMetadataViewerPage />} />
                            <Route path="/image-metadata-viewer" element={<Navigate to="/tools/image-metadata-viewer" replace />} />
                            <Route path="/image-metadata-viewer/" element={<Navigate to="/tools/image-metadata-viewer" replace />} />
                            <Route path="/tools/youtube-banner-resizer" element={<YouTubeBannerResizerPage />} />
                            <Route path="/tools/youtube-banner-resizer/" element={<YouTubeBannerResizerPage />} />
                            <Route path="/wallpapers" element={<WallpapersPage />} />
                            <Route path="/wallpapers/" element={<WallpapersPage />} />
                            <Route path="/wallpapers/:slug" element={<WallpaperDetailPage />} />
                            <Route path="/jobs" element={<JobsPage />} />
                            <Route path="/jobs/:slug" element={<JobDetailPage />} />
                            <Route path="/games" element={<GamesPage />} />
                            <Route path="/games/:slug" element={<GamePlayerPage />} />
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:slug" element={<BlogPost />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                            <Route path="/terms-of-services" element={<TermsOfService />} />
                            
                            {/* Fallback Catch-all */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                        <BottomSlideBanner />
                    </Router>
                </TooltipProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

export default App;
