import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Image as ImageIcon,
    Upload,
    Download,
    CheckCircle2,
    X,
    HelpCircle,
    Layers,
    ShieldCheck,
    Sparkles
} from "lucide-react";
import imageCompression from "browser-image-compression";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import SEOHead from "@/components/SEOHead";
import OtherCompressionSizes from "@/components/OtherCompressionSizes";

interface CompressedResult {
    id: string;
    originalName: string;
    originalSize: number;
    compressedSize: number;
    compressedFile: File;
    previewUrl: string;
    status: "compressing" | "completed" | "error";
    error?: string;
    progress: number;
}

interface JPGCompress100kbProps {
    children?: React.ReactNode;
}

const EXPLORE_TOOLS = [
    { label: "Compress JPG to 20KB", to: "/tools/compress-jpg-to-20kb" },
    { label: "Compress JPG to 50KB", to: "/tools/compress-jpg-to-50kb" },
    { label: "Compress JPG to 100KB", to: "/tools/compress-jpg-to-100kb" },
    { label: "Compress JPG to 200KB", to: "/tools/compress-jpg-to-200kb" },
    { label: "Compress JPG to 500KB", to: "/tools/compress-jpg-to-500kb" },
    { label: "Compress JPEG to 100KB", to: "/tools/jpg-compress" },
    { label: "Convert JPG to WEBP", to: "/tools/jpg-to-webp" },
];

const FAQS = [
    {
        q: "1. How do I compress JPG to 100KB?",
        a: "Open our JPG compressor, upload your image, select 100KB as your target file size, and start compression. Once processing is complete, preview and download your smaller image."
    },
    {
        q: "2. Can I compress JPEG to 100KB online?",
        a: "Yes. JPG and JPEG are the same image format, so you can use a compatible online JPG compressor to reduce JPEG images to 100KB."
    },
    {
        q: "3. How can I reduce a JPG image from MB to 100KB?",
        a: "Upload your large JPG image to the compressor and choose a target size of 100KB. The tool will optimize the image to reduce its file size. Depending on the original image, some quality reduction may be necessary."
    },
    {
        q: "4. Will image quality decrease after compression?",
        a: "Image quality can decrease when a JPG file is compressed significantly. However, choosing suitable compression settings and dimensions can help preserve more visual details."
    },
    {
        q: "5. Can I compress multiple JPG images?",
        a: "Multiple-image compression depends on the tool's supported upload functionality. With our batch uploader, you can select multiple JPG or JPEG images and compress them together."
    },
    {
        q: "6. Is JPG compression free?",
        a: "You can use our online JPG compression tool for free without installing desktop image editing software."
    },
    {
        q: "7. Can I compress JPG images on mobile?",
        a: "Yes. You can access the online tool using a compatible mobile browser. Upload an image from your phone, choose your target size, and download the compressed result."
    },
    {
        q: "8. What if my image is still larger than 100KB?",
        a: "Try adjusting the compression settings or image dimensions and process the image again. You may need to reduce image dimensions to achieve the required file size while maintaining acceptable visual quality."
    }
];

const JPGCompress100kb = ({ children }: JPGCompress100kbProps) => {
    const [results, setResults] = useState<CompressedResult[]>([]);
    const [isOverallProcessing, setIsOverallProcessing] = useState(false);

    const pageTitle = "Compress JPG to 100KB Online Free – Fast & Private";
    const metaDescription = "Compress JPG to 100KB online for free. Reduce JPG and JPEG image sizes quickly while maintaining quality. No software installation required.";
    const h1Title = "Compress JPG to 100KB Online for Free";
    const canonicalUrl = "https://freeimageprompt.com/tools/compress-jpg-to-100kb";

    const schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${canonicalUrl}#webpage`,
                "url": canonicalUrl,
                "name": pageTitle,
                "description": metaDescription,
                "isPartOf": {
                    "@id": "https://freeimageprompt.com/#website"
                },
                "mainEntity": {
                    "@id": `${canonicalUrl}#tool`
                },
                "breadcrumb": {
                    "@id": `${canonicalUrl}#breadcrumb`
                },
                "inLanguage": "en"
            },
            {
                "@type": "WebApplication",
                "@id": `${canonicalUrl}#tool`,
                "name": "Compress JPG to 100KB Online for Free",
                "url": canonicalUrl,
                "description": metaDescription,
                "applicationCategory": "UtilitiesApplication",
                "operatingSystem": "Any",
                "browserRequirements": "A modern web browser with JavaScript enabled",
                "offers": {
                    "@type": "Offer",
                    "price": "0",
                    "priceCurrency": "USD"
                },
                "isAccessibleForFree": true,
                "featureList": [
                    "Compress JPG and JPEG images to 100KB target",
                    "Batch image processing in browser",
                    "100% client-side private processing with no server uploads",
                    "No software installation or registration required"
                ]
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${canonicalUrl}#breadcrumb`,
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://freeimageprompt.com/"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "Tools",
                        "item": "https://freeimageprompt.com/tools"
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": "Compress JPG to 100KB",
                        "item": canonicalUrl
                    }
                ]
            },
            {
                "@type": "FAQPage",
                "@id": `${canonicalUrl}#faq`,
                "mainEntity": FAQS.map((faq) => ({
                    "@type": "Question",
                    "name": faq.q.replace(/^\d+\.\s*/, ""),
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": faq.a
                    }
                }))
            }
        ]
    };

    const getTargetSizeMB = () => {
        return 100 / 1024; // Target: 100KB
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const processFiles = async (filesList: FileList | File[]) => {
        const newFiles = Array.from(filesList);
        if (newFiles.length === 0) return;

        const validFiles = newFiles.filter(file => file.type.match(/image\/jpe?g/) || /\.(jpe?g)$/i.test(file.name));

        if (validFiles.length < newFiles.length) {
            toast.error(`${newFiles.length - validFiles.length} file(s) skipped (not JPG/JPEG).`);
        }

        if (validFiles.length === 0) return;

        setIsOverallProcessing(true);

        const initialResults: CompressedResult[] = validFiles.map(file => ({
            id: Math.random().toString(36).substring(7),
            originalName: file.name,
            originalSize: file.size,
            compressedSize: 0,
            compressedFile: file,
            previewUrl: "",
            status: "compressing",
            progress: 0,
        }));

        setResults(prev => [...prev, ...initialResults]);

        for (let idx = 0; idx < initialResults.length; idx++) {
            const item = initialResults[idx];
            const fileToProcess = validFiles[idx];
            if (!fileToProcess) continue;

            try {
                const targetSizeMB = getTargetSizeMB();
                const initialDimensions = 1200;

                const options = {
                    maxSizeMB: targetSizeMB,
                    maxWidthOrHeight: initialDimensions,
                    useWebWorker: true,
                    onProgress: (percent: number) => {
                        setResults(prev => prev.map(r => r.id === item.id ? { ...r, progress: percent } : r));
                    },
                };

                let compressedFile = await imageCompression(fileToProcess, options);

                const targetSizeBytes = targetSizeMB * 1024 * 1024;
                let attempts = 0;

                while (compressedFile.size > targetSizeBytes * 1.02 && attempts < 3) {
                    attempts++;
                    const reductionFactor = 0.9 - (attempts * 0.1);

                    try {
                        compressedFile = await imageCompression(compressedFile as File, {
                            ...options,
                            maxSizeMB: targetSizeMB * reductionFactor,
                            maxWidthOrHeight: Math.max(160, initialDimensions * reductionFactor),
                        });
                    } catch (retryErr) {
                        console.warn(`Compression attempt ${attempts} failed, sticking with current result`, retryErr);
                        break;
                    }
                }

                const previewUrl = URL.createObjectURL(compressedFile);

                setResults(prev => prev.map(r => r.id === item.id ? {
                    ...r,
                    compressedSize: compressedFile.size,
                    compressedFile: new File([compressedFile], item.originalName, { type: "image/jpeg" }),
                    previewUrl,
                    status: "completed",
                    progress: 100,
                } : r));
            } catch (err: any) {
                console.error("Compression Error Details:", err);
                const errorMessage = err?.message || (err instanceof Event ? "Browser event error" : String(err));

                setResults(prev => prev.map(r => r.id === item.id ? {
                    ...r,
                    status: "error",
                    error: errorMessage
                } : r));
                toast.error(`Failed: ${item.originalName} - ${errorMessage}`);
            }
        }

        setIsOverallProcessing(false);
        toast.success("Batch compression complete!");
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            processFiles(e.target.files);
            e.target.value = "";
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
    };

    const downloadImage = (result: CompressedResult) => {
        const link = document.createElement("a");
        link.href = result.previewUrl;
        link.download = `compressed_${result.originalName}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadAll = () => {
        const completed = results.filter(r => r.status === "completed");
        if (completed.length === 0) return;

        completed.forEach((result, index) => {
            setTimeout(() => {
                downloadImage(result);
            }, index * 300);
        });
        toast.info("Downloading all images...");
    };

    const removeResult = (id: string) => {
        setResults(prev => {
            const item = prev.find(r => r.id === id);
            if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
            return prev.filter(r => r.id !== id);
        });
    };

    const clearAll = () => {
        results.forEach(r => {
            if (r.previewUrl) URL.revokeObjectURL(r.previewUrl);
        });
        setResults([]);
    };

    return (
        <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans">
            <SEOHead
                title={pageTitle}
                description={metaDescription}
                canonicalUrl={canonicalUrl}
                keywords="Compress JPG to 100KB, reduce JPG to 100KB online, JPEG compressor 100KB, compress JPEG to 100KB free, government form 100KB photo"
                schema={schema}
            />
            <Navigation />

            <main className="pt-28 pb-20">
                <div className="container mx-auto px-4 max-w-4xl">
                    {/* Breadcrumb */}
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#78716C] mb-6">
                        <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
                        <span>/</span>
                        <Link to="/tools" className="hover:text-[#1C1917] transition-colors">Tools</Link>
                        <span>/</span>
                        <span className="text-[#1C1917] font-medium">Compress JPG to 100KB</span>
                    </nav>

                    {/* Hero Header */}
                    <header className="text-left mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="h-[1px] w-6 bg-rose-500"></span>
                            <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-rose-600">
                                FREE TOOL · FAST &amp; PRIVATE · RUNS IN YOUR BROWSER
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-5 text-[#1C1917] leading-tight">
                            {h1Title}
                        </h1>
                        <div className="space-y-3 text-base md:text-lg text-[#6B645C] max-w-3xl leading-relaxed mb-6">
                            <p>
                                Need to compress a JPG image to 100KB? Our free online JPG compressor helps you reduce image file sizes quickly and easily. Whether you need to upload a photo for a government job application, college admission form, passport application, or website, you can use our tool to make your JPG images smaller.
                            </p>
                            <p>
                                Simply upload your JPG or JPEG image, select your desired file size, and compress it to 100KB. You can reduce large images while maintaining the best possible visual quality. No complicated software or technical knowledge is required.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {["100% FREE", "TARGET 100KB", "NO SIGNUP", "NO WATERMARK", "FILES NEVER UPLOADED"].map((b) => (
                                <span key={b} className="text-[10px] font-mono font-semibold tracking-wider px-3 py-1.5 rounded-full bg-[#EFECE6] text-[#6B645C]">
                                    {b}
                                </span>
                            ))}
                        </div>
                    </header>

                    {/* Compression Tool Upload Card */}
                    <section aria-label="JPG to 100KB Compressor Tool" className="mb-12">
                        <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-10 shadow-sm text-center">
                            <label
                                htmlFor="file-upload"
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                className="flex flex-col items-center justify-center w-full py-10 border border-dashed border-[#DDD9CE] rounded-xl cursor-pointer hover:bg-[#FAF9F5] transition-all group"
                            >
                                <div className="mb-4 text-rose-500">
                                    <Upload className="w-10 h-10 mx-auto stroke-[1.5]" />
                                </div>
                                <p className="text-lg font-bold text-[#1C1917] mb-1">
                                    Drop your JPG images here
                                </p>
                                <p className="text-sm text-[#78716C] mb-6 font-mono">
                                    Supports batch upload (JPG/JPEG only · Target: 100KB)
                                </p>
                                <span className="px-6 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors shadow-sm">
                                    Choose Photos
                                </span>
                                <input
                                    id="file-upload"
                                    type="file"
                                    className="hidden"
                                    accept=".jpg,.jpeg,image/jpeg"
                                    multiple
                                    onChange={handleFileUpload}
                                />
                            </label>
                        </div>

                        {results.length > 0 && (
                            <div className="space-y-6 mt-6">
                                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#F5F3ED] p-4 rounded-xl border border-[#E6E2D8]">
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-mono font-bold px-3 py-1 bg-white text-[#1C1917] rounded-full border border-[#E6E2D8]">
                                            {results.length} {results.length === 1 ? "File" : "Files"} Selected
                                        </span>
                                    </div>
                                    <div className="flex gap-3 w-full sm:w-auto">
                                        <Button
                                            variant="outline"
                                            onClick={clearAll}
                                            disabled={isOverallProcessing}
                                            className="flex-1 sm:flex-none border-destructive/20 hover:bg-destructive/5 hover:text-destructive"
                                        >
                                            Clear All
                                        </Button>
                                        <Button
                                            onClick={downloadAll}
                                            disabled={isOverallProcessing || results.filter(r => r.status === "completed").length === 0}
                                            className="flex-1 sm:flex-none gap-2 shadow-sm"
                                        >
                                            <Download className="h-4 w-4" />
                                            Download All
                                        </Button>
                                    </div>
                                </div>

                                <div className="bg-white border border-[#E6E2D8] rounded-xl overflow-hidden shadow-sm">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead className="bg-[#FAF9F5] border-b border-[#E6E2D8]">
                                                <tr>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Preview</th>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">File Info</th>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C] hidden md:table-cell">Size (Before)</th>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Size (After)</th>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Status</th>
                                                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C] text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#E6E2D8]">
                                                {results.map((result) => (
                                                    <tr key={result.id} className="group hover:bg-[#FAF9F5] transition-colors">
                                                        <td className="p-4">
                                                            <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#E6E2D8] bg-[#F5F3ED] flex items-center justify-center">
                                                                {result.status === "completed" ? (
                                                                    <img src={result.previewUrl} alt={`Compressed preview of ${result.originalName}`} className="w-full h-full object-cover" loading="lazy" />
                                                                ) : (
                                                                    <ImageIcon className="h-6 w-6 text-[#78716C]" />
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <p className="text-sm font-bold truncate max-w-[140px] md:max-w-xs text-[#1C1917]">{result.originalName}</p>
                                                            <p className="text-xs text-[#78716C] md:hidden mt-0.5">{formatSize(result.originalSize)}</p>
                                                        </td>
                                                        <td className="p-4 hidden md:table-cell">
                                                            <span className="text-sm text-[#6B645C]">{formatSize(result.originalSize)}</span>
                                                        </td>
                                                        <td className="p-4">
                                                            {result.status === "completed" ? (
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-bold text-[#1C1917]">{formatSize(result.compressedSize)}</span>
                                                                    <span className="text-[10px] font-bold text-emerald-600 uppercase">
                                                                        Saved {Math.max(0, Math.round(((result.originalSize - result.compressedSize) / result.originalSize) * 100))}%
                                                                    </span>
                                                                </div>
                                                            ) : result.status === "error" ? (
                                                                <span className="text-xs text-rose-600 font-medium">Error</span>
                                                            ) : (
                                                                <span className="text-sm text-[#6B645C] italic">Processing...</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4">
                                                            {result.status === "compressing" && (
                                                                <div className="w-24 space-y-2">
                                                                    <Progress value={result.progress} className="h-1.5" />
                                                                </div>
                                                            )}
                                                            {result.status === "completed" && (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-mono font-bold uppercase border border-emerald-200">
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                    Ready
                                                                </span>
                                                            )}
                                                            {result.status === "error" && (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[10px] font-mono font-bold uppercase border border-rose-200">
                                                                    Failed
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <div className="inline-flex items-center gap-1">
                                                                {result.status === "completed" && (
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        onClick={() => downloadImage(result)}
                                                                        className="h-8 px-2.5 text-xs gap-1"
                                                                        title="Download compressed image"
                                                                    >
                                                                        <Download className="h-3.5 w-3.5" />
                                                                        <span className="hidden sm:inline">Download</span>
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => removeResult(result.id)}
                                                                    className="h-8 w-8 p-0 rounded-lg text-[#78716C] hover:text-rose-600"
                                                                    title="Remove"
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Editorial Guide Sections */}
                    <article className="space-y-12 border-t border-[#E6E2D8] pt-12 text-left">
                        {/* How to Compress JPG to 100KB Online */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                How to Compress JPG to 100KB Online
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-6 leading-relaxed">
                                Reducing a JPG image to 100KB is simple with our online image compression tool. Follow these steps:
                            </p>
                            <ol className="space-y-3 text-sm md:text-base text-[#6B645C] mb-5">
                                {[
                                    { label: "Upload Your JPG Image:", text: "Open the JPG compressor and select the image you want to reduce from your device." },
                                    { label: "Choose the Target Size:", text: "Set your desired image size to 100KB." },
                                    { label: "Compress the Image:", text: "Start the compression process and let the tool optimize your JPG file." },
                                    { label: "Preview Your Image:", text: "Check the compressed image to make sure it looks clear and meets your requirements." },
                                    { label: "Download Your Image:", text: "Save the compressed JPG image to your device." }
                                ].map((step, i) => (
                                    <li key={step.label} className="flex gap-3 p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8]">
                                        <span className="w-6 h-6 rounded-full bg-[#1C1917] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                            {i + 1}
                                        </span>
                                        <div>
                                            <strong className="text-[#1C1917]">{step.label}</strong>{" "}
                                            <span>{step.text}</span>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                            <p className="text-sm text-[#6B645C]">
                                Your image is now ready for uploading, sharing, or submitting wherever a 100KB file size limit is required.
                            </p>
                        </section>

                        {/* Why Compress JPG Images to 100KB? */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                Why Compress JPG Images to 100KB?
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-4 leading-relaxed">
                                Many websites and online application platforms have strict image upload requirements. Large images can exceed these limits and prevent successful uploads. Compressing JPG images to 100KB can help in several situations:
                            </p>
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                {[
                                    { title: "Government Job Applications", desc: "Reduce profile pictures and other images to meet online application size requirements." },
                                    { title: "College and University Admissions", desc: "Prepare photographs and documents for admission portals with image size restrictions." },
                                    { title: "Passport and ID Applications", desc: "Optimize photos when an application platform requires smaller image files." },
                                    { title: "Online Forms", desc: "Make images suitable for websites that accept JPG files up to 100KB." },
                                    { title: "Email Attachments", desc: "Reduce image sizes to make attachments easier to send." },
                                    { title: "Website Optimization", desc: "Smaller images can help reduce page weight and improve loading performance." }
                                ].map((item) => (
                                    <div key={item.title} className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8]">
                                        <h3 className="font-bold text-sm text-[#1C1917] mb-1">{item.title}</h3>
                                        <p className="text-xs md:text-sm text-[#6B645C] leading-relaxed">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs md:text-sm text-[#78716C] italic">
                                Always check the exact image dimensions, format, and file size requirements of the website where you plan to upload your image.
                            </p>
                        </section>

                        {/* How Does JPG Compression to 100KB Work? */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-3">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                How Does JPG Compression to 100KB Work?
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                JPG compression reduces the amount of data needed to store an image. It works by optimizing image information and adjusting compression levels to produce a smaller file.
                            </p>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                When you compress a large JPG image to 100KB, the tool attempts to balance file size and visual quality. The amount of compression required depends on the original image size, dimensions, colors, and details.
                            </p>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                For example, a 2MB photograph may require more compression than a 300KB image to reach the same 100KB target. The goal is to create a smaller image that remains clear enough for its intended use.
                            </p>
                        </section>

                        {/* Compress JPG Without Losing Quality */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                Compress JPG Without Losing Quality
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                Reducing an image file to 100KB while preserving its original quality can be challenging. The result depends on the original image and how much compression is required. Here are some useful tips for getting better results:
                            </p>
                            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#6B645C]">
                                {[
                                    "Start with a high-quality original JPG image.",
                                    "Avoid repeatedly compressing the same image.",
                                    "Keep the original image dimensions when they are required.",
                                    "Use an appropriate compression level to balance quality and file size.",
                                    "Preview the compressed image before downloading.",
                                    "Avoid unnecessary resizing if the website requires specific image dimensions."
                                ].map((tip) => (
                                    <li key={tip} className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{tip}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-xs md:text-sm text-[#78716C]">
                                If the image looks blurry after compression, try using a higher target size if the upload requirements allow it.
                            </p>
                        </section>

                        {/* Features of Our JPG to 100KB Compressor */}
                        <section className="space-y-5">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-2">
                                    Features of Our JPG to 100KB Compressor
                                </h2>
                                <p className="text-sm md:text-base text-[#6B645C]">
                                    Our online JPG compression tool is designed to make image optimization straightforward.
                                </p>
                            </div>
                            <div className="grid md:grid-cols-3 gap-4">
                                {[
                                    { title: "Easy Online Compression", desc: "Compress JPG images through a simple interface without complicated editing steps." },
                                    { title: "Target File Size", desc: "Choose a 100KB target when preparing images for websites and online forms with file size restrictions." },
                                    { title: "Maintain Visual Quality", desc: "Optimize image size while trying to preserve important visual details and colors." },
                                    { title: "Quick Image Processing", desc: "Reduce image file sizes without manually adjusting multiple image editing settings." },
                                    { title: "Simple Image Downloads", desc: "Preview your compressed result and download the optimized image when it is ready." },
                                    { title: "Convenient on Different Devices", desc: "Use the online tool from a compatible desktop, laptop, tablet, or mobile browser." }
                                ].map((feat) => (
                                    <div key={feat.title} className="p-5 rounded-xl bg-white border border-[#E6E2D8]">
                                        <h3 className="font-bold text-base text-[#1C1917] mb-1.5">{feat.title}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{feat.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* JPG vs JPEG – What's the Difference? */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-3">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                JPG vs JPEG – What&apos;s the Difference?
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                JPG and JPEG refer to the same image format. Both use the Joint Photographic Experts Group image compression standard. The difference is mainly in their file extensions:
                            </p>
                            <ul className="space-y-2 text-sm text-[#6B645C] list-disc list-inside">
                                <li><strong>JPG</strong> uses the shorter three-letter extension.</li>
                                <li><strong>JPEG</strong> uses the four-letter extension.</li>
                            </ul>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                Both formats work with the same type of image compression. Therefore, whether your file ends in <code>.jpg</code> or <code>.jpeg</code>, you can use a compatible JPG compressor to reduce its size to 100KB.
                            </p>
                        </section>

                        {/* Tips to Get Better Image Quality at 100KB */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] flex items-center gap-2">
                                <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0" />
                                <span>Tips to Get Better Image Quality at 100KB</span>
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                If you need to reduce a large photograph to exactly 100KB or less, follow these recommendations:
                            </p>
                            <ul className="space-y-2 text-sm text-[#6B645C]">
                                {[
                                    "Use the original image instead of an already compressed copy.",
                                    "Choose suitable image dimensions for your intended use.",
                                    "Avoid excessive compression that removes important details.",
                                    "Check the final image size before uploading.",
                                    "Compare the original and compressed images to identify visible quality changes."
                                ].map((rec) => (
                                    <li key={rec} className="flex items-start gap-2">
                                        <Sparkles className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                                        <span>{rec}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-xs md:text-sm text-[#78716C] italic">
                                Remember that an image with complex backgrounds and many details may require more compression than a simple photograph.
                            </p>
                        </section>

                        {/* Frequently Asked Questions */}
                        <section>
                            <div className="flex items-center gap-2 mb-2">
                                <HelpCircle className="h-5 w-5 text-rose-500" />
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                    Frequently Asked Questions
                                </h2>
                            </div>
                            <p className="text-sm text-[#6B645C] mb-6">
                                Common questions about compressing JPG and JPEG files to 100KB online.
                            </p>
                            <Accordion type="single" collapsible className="w-full space-y-3">
                                {FAQS.map((faq, idx) => (
                                    <AccordionItem
                                        key={idx}
                                        value={`faq-${idx}`}
                                        className="border border-[#E6E2D8] rounded-xl px-4 py-1 bg-white shadow-sm"
                                    >
                                        <AccordionTrigger className="text-left font-semibold text-sm md:text-base text-[#1C1917] hover:no-underline py-3">
                                            {faq.q}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-xs md:text-sm text-[#6B645C] pb-4 leading-relaxed">
                                            {faq.a}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </section>

                        {/* Explore More Image Compression Tools */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                            <div className="flex items-center gap-2">
                                <Layers className="h-5 w-5 text-rose-500" />
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                    Explore More Image Compression Tools
                                </h2>
                            </div>
                            <p className="text-sm md:text-base text-[#6B645C]">
                                Need a different image size? Explore our other image compression tools to prepare images for different upload requirements.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {EXPLORE_TOOLS.map((tool) => (
                                    <Link
                                        key={tool.label}
                                        to={tool.to}
                                        className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E6E2D8] bg-[#FAF9F5] text-[#1C1917] hover:border-rose-400 hover:text-rose-600 transition-colors"
                                    >
                                        {tool.label}
                                    </Link>
                                ))}
                            </div>
                            <p className="text-xs text-[#78716C]">
                                Choose the appropriate tool for your image requirements and make your images easier to upload, share, and store.
                            </p>
                        </section>
                    </article>

                    <OtherCompressionSizes />

                    {children}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default JPGCompress100kb;
