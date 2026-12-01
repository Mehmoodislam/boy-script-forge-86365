import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Image as ImageIcon,
    Download,
    CheckCircle2,
    X,
    Upload,
    ShieldCheck,
    Smartphone,
    AlertTriangle,
    HelpCircle,
    Sparkles,
    Layers,
    ArrowUp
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

interface JPGCompress50kbProps {
    children?: React.ReactNode;
}

const OTHER_COMPRESSION_SIZES = [
    { label: "Compress JPG to 5KB", to: "/tools/compress-jpg-to-5kb" },
    { label: "Compress JPG to 10KB", to: "/tools/compress-jpg-to-10kb" },
    { label: "Compress JPG to 15KB", to: "/tools/compress-jpg-to-15kb" },
    { label: "Compress JPG to 20KB", to: "/tools/compress-jpg-to-20kb" },
    { label: "Compress JPG to 25KB", to: "/tools/compress-jpg-to-25kb" },
    { label: "Compress JPG to 30KB", to: "/tools/compress-jpg-to-30kb" },
    { label: "Compress JPG to 35KB", to: "/tools/compress-jpg-to-35kb" },
    { label: "Compress JPG to 40KB", to: "/tools/compress-jpg-to-40kb" },
    { label: "Compress JPG to 45KB", to: "/tools/compress-jpg-to-45kb" },
    { label: "Compress JPG to 50KB", to: "/tools/compress-jpg-to-50kb" },
    { label: "Compress JPG to 60KB", to: "/tools/compress-jpg-to-60kb" },
    { label: "Compress JPG to 70KB", to: "/tools/compress-jpg-to-70kb" },
    { label: "Compress JPG to 80KB", to: "/tools/compress-jpg-to-80kb" },
    { label: "Compress JPG to 90KB", to: "/tools/compress-jpg-to-90kb" },
    { label: "Compress JPG to 100KB", to: "/tools/compress-jpg-to-100kb" },
    { label: "Compress JPG to 150KB", to: "/tools/compress-jpg-to-150kb" },
    { label: "Compress JPG to 200KB", to: "/tools/compress-jpg-to-200kb" },
    { label: "Compress JPG to 250KB", to: "/tools/compress-jpg-to-250kb" },
    { label: "Compress JPG to 300KB", to: "/tools/compress-jpg-to-300kb" },
    { label: "Compress JPG to 400KB", to: "/tools/compress-jpg-to-400kb" },
    { label: "Compress JPG to 500KB", to: "/tools/compress-jpg-to-500kb" },
];

const FAQS = [
    {
        q: "1. How can I compress a JPG to 50KB online?",
        a: "Open our JPG to 50KB compressor, select a JPG or JPEG image, start the compression process, and download the optimized result. Review the final file size before uploading it to another website."
    },
    {
        q: "2. Can I compress JPEG to exactly 50KB?",
        a: "The tool is designed to target 50KB. However, the exact output size can depend on the image and compression process. If a website specifies a strict maximum, check that your downloaded file is below the limit rather than relying only on the displayed rounded size."
    },
    {
        q: "3. How do I compress a JPG below 50KB?",
        a: "Select your JPG image and use the 50KB compression tool. After processing, check the downloaded file's actual size. If it is still above your required limit, further optimization or resizing may be necessary."
    },
    {
        q: "4. Can I compress a JPEG without losing quality?",
        a: "JPEG compression can reduce image quality, particularly when a large image is reduced to a very small file size. Our tool aims to balance file size and visual clarity, but some quality reduction may occur."
    },
    {
        q: "5. Can I compress multiple JPG images to 50KB at once?",
        a: "Yes. Our tool supports batch processing, allowing you to select multiple JPG or JPEG images in one session. Processing capacity can depend on your browser and available device memory."
    },
    {
        q: "6. Is this JPG to 50KB compressor free?",
        a: "Yes. You can use the tool without a paid subscription, account registration, or software installation."
    },
    {
        q: "7. Are my images uploaded to a server?",
        a: "No. Our compressor processes selected images locally in your browser. The images are not uploaded to our servers for compression."
    },
    {
        q: "8. Can I compress a passport-size photograph to 50KB?",
        a: "Yes. You can use the tool to reduce the file size of a JPG or JPEG passport-style photograph. Make sure the final image also meets the required dimensions, background, and other photograph instructions."
    },
    {
        q: "9. Can I compress a signature image to 50KB?",
        a: "Yes, if your signature image is in JPG or JPEG format. After compression, check that the signature remains clear and readable."
    },
    {
        q: "10. Why was my image rejected even though it is below 50KB?",
        a: "The website may have additional requirements for image dimensions, file format, photograph background, or visual quality. Check the complete upload instructions rather than relying only on the file-size limit."
    },
    {
        q: "11. Can I compress JPG to 50KB on an Android phone or iPhone?",
        a: "Yes. You can open the tool in a compatible mobile browser, select an image from your phone, process it, and download the compressed result."
    },
    {
        q: "12. What is the difference between JPG and JPEG?",
        a: "JPG and JPEG refer to the same common image format. The different file extensions exist because of historical file-naming conventions. Our tool supports both JPG and JPEG files."
    },
    {
        q: "13. Does compressing an image change its dimensions?",
        a: "File-size compression and image resizing are different operations. The output dimensions depend on how the compression tool is implemented. Always check the final image dimensions if your application requires a specific resolution."
    },
    {
        q: "14. What happens if my image is already below 50KB?",
        a: "If your image already meets the required size, additional compression may not be necessary. Check its dimensions, format, and quality before submitting it."
    },
    {
        q: "15. Is 50KB the same as 50,000 bytes?",
        a: "Not always. In decimal units, 50KB is 50,000 bytes. Some software uses binary units, where 50KiB equals 51,200 bytes. Different upload portals may calculate file-size limits differently, so check the actual file size and the portal's instructions."
    }
];

const JPGCompress50kb = ({ children }: JPGCompress50kbProps) => {
    const [results, setResults] = useState<CompressedResult[]>([]);
    const [isOverallProcessing, setIsOverallProcessing] = useState(false);

    const pageTitle = "Compress JPG to 50KB Online Free – Below 50KB";
    const metaDescription = "Compress JPG to below 50KB online for free. Reduce JPEG file size, remove EXIF metadata, and process multiple images in your browser.";
    const canonicalUrl = "https://freeimageprompt.com/tools/compress-jpg-to-50kb";

    const schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${canonicalUrl}#webpage`,
                "url": canonicalUrl,
                "name": "Compress JPG to 50KB Online Free",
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
                "name": "Compress JPG to 50KB",
                "url": canonicalUrl,
                "description": "A free online JPG and JPEG compression tool that reduces image files to below 50KB, removes EXIF metadata, and processes images in the browser.",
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
                    "Compress JPG images to below 50KB",
                    "Supports JPG and JPEG input formats",
                    "EXIF metadata removal",
                    "Batch image processing with no fixed batch-count limit",
                    "Browser-based image processing"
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
                        "name": "Compress JPG to 50KB",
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
        return 50 / 1024; // Target: 50KB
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
                const initialDimensions = 1000;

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
                keywords="Compress JPG to 50KB, reduce JPEG below 50KB, compress JPEG to 50KB online, 50KB photo compressor, SSC photo 50KB, UPSC image compressor"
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
                        <span className="text-[#1C1917] font-medium">Compress JPG to 50KB</span>
                    </nav>

                    {/* 1. H1 + Intro */}
                    <header className="text-left mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="h-[1px] w-6 bg-rose-500"></span>
                            <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-rose-600">
                                FREE TOOL · RUNS IN YOUR BROWSER
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-5 text-[#1C1917] leading-tight">
                            Compress JPG to 50KB Online – Free JPEG Compressor
                        </h1>
                        <div className="space-y-3 text-base md:text-lg text-[#6B645C] leading-relaxed mb-6">
                            <p>
                                Need to compress a JPG image to 50KB for an online form, job application, or document upload? Use our free <strong>Compress JPG to 50KB</strong> tool to reduce your image file size directly in your browser.
                            </p>
                            <p>
                                Select your JPG or JPEG images, let the tool optimize them toward the 50KB target, and download the compressed files to your device. You can process multiple images in one session without creating an account or installing additional software.
                            </p>
                            <p>
                                Our image compressor is designed for people who need smaller JPEG files for online applications, recruitment forms, educational portals, websites, and digital document submissions.
                            </p>
                        </div>

                        <div className="bg-white border border-[#E6E2D8] rounded-xl p-5 mb-6">
                            <p className="text-sm font-bold text-[#1C1917] mb-3">Why use our JPG compressor?</p>
                            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[#6B645C]">
                                {[
                                    "Free online JPG compression",
                                    "Target image size of 50KB",
                                    "Batch image processing",
                                    "100% browser-based processing",
                                    "Images are not uploaded to our servers",
                                    "No registration or installation",
                                    "No watermark",
                                    "Designed for desktop and mobile browsers"
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </header>

                    {/* 2. Tool Section */}
                    <section aria-labelledby="tool-heading" className="mb-12">
                        <h2 id="tool-heading" className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-2">
                            Compress JPG to 50KB Online
                        </h2>
                        <p className="text-sm md:text-base text-[#6B645C] mb-5">
                            Select your JPG or JPEG images to get started. Our browser-based compressor works toward the 50KB file-size target and helps you prepare smaller images for websites and online applications.
                        </p>

                        <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-10 shadow-sm mb-4 text-center">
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
                                    Supports batch upload (JPG/JPEG only)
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

                            <div className="grid sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-[#E6E2D8] text-xs text-[#6B645C] text-left">
                                <div><strong className="text-[#1C1917]">Supported formats:</strong> JPG and JPEG</div>
                                <div><strong className="text-[#1C1917]">Processing:</strong> Locally in your browser</div>
                                <div><strong className="text-[#1C1917]">Registration:</strong> Not required</div>
                            </div>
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

                    {/* Editorial Content */}
                    <article className="space-y-12 border-t border-[#E6E2D8] pt-12 text-left">
                        {/* How to Compress JPG to 50KB */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                How to Compress JPG to 50KB
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-6 leading-relaxed">
                                You can reduce a JPEG image to approximately 50KB by following these simple steps:
                            </p>

                            <div className="grid md:grid-cols-2 gap-4 mb-5">
                                {[
                                    {
                                        step: "Step 1: Select Your JPG Images",
                                        body: "Open the image compressor and click the Choose Photos button. Select one or multiple JPG or JPEG files from your device. You can also drag and drop supported images into the upload area."
                                    },
                                    {
                                        step: "Step 2: Start Compression",
                                        body: "Once your images are selected, start the compression process. The tool analyzes the selected files and works to reduce their size toward the 50KB target."
                                    },
                                    {
                                        step: "Step 3: Check the Compressed Images",
                                        body: "Review the compressed image results. Check the final file size and preview the image to make sure important details remain visible."
                                    },
                                    {
                                        step: "Step 4: Download Your Images",
                                        body: "Download the optimized JPG files to your device. Keep your original images separately in case you need them again."
                                    }
                                ].map((s) => (
                                    <div key={s.step} className="p-5 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8]">
                                        <h3 className="font-bold text-base text-[#1C1917] mb-1.5">{s.step}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{s.body}</p>
                                    </div>
                                ))}
                            </div>

                            <p className="text-sm text-[#6B645C]">
                                That&apos;s it! You can now use your smaller images for compatible online forms, applications, and other upload requirements.
                            </p>
                        </section>

                        {/* Why Compress an Image to 50KB? */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                Why Compress an Image to 50KB?
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-3 leading-relaxed">
                                Many online platforms set file-size limits for photographs, signatures, scanned documents, and other uploaded images. If your original photograph is several hundred kilobytes or a few megabytes, it may exceed the maximum size accepted by an application form.
                            </p>
                            <p className="text-sm md:text-base text-[#6B645C] mb-4 leading-relaxed">
                                Compressing an image to 50KB can help you:
                            </p>
                            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#6B645C] mb-4">
                                {[
                                    "Meet a specified image-size limit",
                                    "Prepare photographs for online application forms",
                                    "Reduce the size of digital signatures",
                                    "Make image uploads easier on slower connections",
                                    "Save storage space",
                                    "Share smaller image files more conveniently"
                                ].map((benefit) => (
                                    <li key={benefit} className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-rose-500 shrink-0" />
                                        <span>{benefit}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-xs md:text-sm text-[#78716C] italic">
                                However, 50KB is not a universal requirement. Always check the instructions of the website or organization where you plan to upload your image.
                            </p>
                        </section>

                        {/* Compress JPEG to 50KB for Government Forms and Job Applications */}
                        <section className="space-y-6">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                    Compress JPEG to 50KB for Government Forms and Job Applications
                                </h2>
                                <p className="text-sm md:text-base text-[#6B645C] leading-relaxed">
                                    Some government recruitment websites, educational institutions, examination portals, and employment platforms specify maximum file sizes for uploaded photographs and signatures. When an application requires an image below 50KB, a larger photograph may need to be compressed before submission. Our JPG to 50KB compressor can help prepare JPEG images for these requirements.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                {[
                                    {
                                        title: "Staff Selection Commission (SSC) Applications",
                                        body: "Applicants using SSC recruitment portals should check the latest official application instructions for photograph and signature requirements. If the portal specifies a maximum image size of 50KB, you can use this tool to reduce a compatible JPG or JPEG image toward that limit."
                                    },
                                    {
                                        title: "Banking Recruitment Forms",
                                        body: "Banking recruitment applications may have separate file-size and dimension requirements for photographs, signatures, and other documents. Before uploading your compressed image, verify the accepted format, maximum size, and required dimensions in the relevant application notification."
                                    },
                                    {
                                        title: "UPSC and Civil Services Applications",
                                        body: "UPSC application requirements can vary depending on the application and current instructions. If your required photograph or signature has a 50KB limit, compress the JPG image and check the final output before submitting it."
                                    },
                                    {
                                        title: "State Public Service Commission Applications",
                                        body: "Different state recruitment portals may specify different image requirements. Applicants should check the relevant instructions for their application rather than assuming that every state portal uses the same 50KB limit."
                                    },
                                    {
                                        title: "Educational and Entrance Examination Forms",
                                        body: "Some admission and entrance examination portals require applicants to upload smaller photographs or signatures. A 50KB image can be useful when it matches the portal's specified maximum file size. Always check the required image dimensions and format as well."
                                    }
                                ].map((portal) => (
                                    <div key={portal.title} className="p-5 rounded-xl bg-white border border-[#E6E2D8]">
                                        <h3 className="font-bold text-base text-[#1C1917] mb-2">{portal.title}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{portal.body}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs md:text-sm text-amber-900 flex items-start gap-3">
                                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                    <strong>Important:</strong> A compressed image is not automatically guaranteed to be accepted by an application portal. File size, image dimensions, format, background, photograph clarity, and other submission rules may also matter.
                                </div>
                            </div>
                        </section>

                        {/* Compress JPG to 50KB Without Losing Too Much Quality */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                    Compress JPG to 50KB Without Losing Too Much Quality
                                </h2>
                                <p className="text-sm md:text-base text-[#6B645C] leading-relaxed mb-3">
                                    Reducing a large image to 50KB can be challenging, especially when the original file contains a lot of detail. JPEG compression reduces file size by optimizing image data, and at more aggressive compression levels, some visual quality may be lost.
                                </p>
                                <p className="text-sm text-[#6B645C] mb-3">
                                    The amount of visible quality reduction depends on several factors: original image dimensions, original file size, image complexity, lighting and background, compression settings, and the amount of detail in the photograph. For example, a simple portrait with a plain background may compress more efficiently than a detailed outdoor photograph.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-[#1C1917] mb-4">Tips for Better Image Quality</h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {[
                                        {
                                            title: "1. Start With a Clear Original Image",
                                            body: "Use the original photograph whenever possible. A blurry or low-resolution image may become less clear after compression."
                                        },
                                        {
                                            title: "2. Crop Unnecessary Background Areas",
                                            body: "If the application permits cropping, remove unnecessary background space before compression. This can help retain more detail in the important part of the photograph."
                                        },
                                        {
                                            title: "3. Use Suitable Image Dimensions",
                                            body: "Extremely large images may require stronger compression. If the application specifies dimensions, resize the image appropriately before reducing its file size."
                                        },
                                        {
                                            title: "4. Avoid Repeated Compression",
                                            body: "Repeatedly compressing an already compressed JPEG can reduce image quality. Keep your original file and create a separate optimized copy."
                                        },
                                        {
                                            title: "5. Preview Before Downloading",
                                            body: "Always inspect the compressed result. Check faces, signatures, text, and other important details before using the image."
                                        }
                                    ].map((tip) => (
                                        <div key={tip.title} className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8]">
                                            <h4 className="font-bold text-sm text-[#1C1917] mb-1">{tip.title}</h4>
                                            <p className="text-xs md:text-sm text-[#6B645C] leading-relaxed">{tip.body}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* JPG File Size vs Image Dimensions */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3">
                                JPG File Size vs Image Dimensions
                            </h2>
                            <div className="space-y-3 text-sm md:text-base text-[#6B645C] leading-relaxed">
                                <p>
                                    File size and image dimensions are two different properties. <strong>File size</strong> measures how much storage space an image uses and is commonly displayed in KB or MB. <strong>Image dimensions</strong> describe the width and height of an image in pixels, such as 200 &times; 230 pixels or 600 &times; 800 pixels.
                                </p>
                                <p>
                                    An image can have small dimensions but still have a relatively large file size. Similarly, a large image can sometimes have a smaller file size because of its compression level and visual complexity.
                                </p>
                                <p>
                                    If an application requires both a maximum file size and specific dimensions, you must satisfy both conditions. For example, if a form requires an image of 200 &times; 230 pixels with a maximum size of 50KB, simply reducing the file size does not automatically make the image dimensions correct. Check the portal&apos;s complete image requirements before uploading.
                                </p>
                            </div>
                        </section>

                        {/* Why Choose Our Free JPG to 50KB Compressor? */}
                        <section className="space-y-6">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-2">
                                    Why Choose Our Free JPG to 50KB Compressor?
                                </h2>
                                <p className="text-sm md:text-base text-[#6B645C]">
                                    Our online image compressor is designed to make image-size reduction simple and convenient.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                {[
                                    {
                                        title: "100% Free to Use",
                                        body: "Compress compatible JPG and JPEG images without paying for a subscription or creating an account."
                                    },
                                    {
                                        title: "Browser-Based Processing",
                                        body: "Your selected images are processed locally in your browser. They are not uploaded to our servers for compression."
                                    },
                                    {
                                        title: "Batch Image Processing",
                                        body: "Save time by selecting multiple JPG or JPEG images and processing them in a batch. Processing capacity depends on your device memory and browser performance."
                                    },
                                    {
                                        title: "Targeted 50KB Compression",
                                        body: "The tool is designed specifically for the 50KB target, helping you prepare images for platforms with file-size restrictions."
                                    },
                                    {
                                        title: "No Watermark",
                                        body: "Download your compressed images without an added tool watermark."
                                    },
                                    {
                                        title: "No Software Installation",
                                        body: "Use the compressor directly in a supported web browser on your desktop, laptop, or mobile device."
                                    }
                                ].map((feat) => (
                                    <div key={feat.title} className="p-5 rounded-xl bg-white border border-[#E6E2D8]">
                                        <h3 className="font-bold text-base text-[#1C1917] mb-1.5">{feat.title}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{feat.body}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Is It Safe to Compress JPG Images Online? */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3 flex items-center gap-2">
                                <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0" />
                                <span>Is It Safe to Compress JPG Images Online?</span>
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-4 leading-relaxed">
                                Privacy matters when compressing personal photographs, identity-related images, and application documents. Our JPG compressor uses local browser processing. The selected image files are processed on your device instead of being uploaded to our servers for compression.
                            </p>
                            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#6B645C] mb-4">
                                {[
                                    "Your selected images are not sent to our servers for processing.",
                                    "You do not need to create an account.",
                                    "You do not need to install desktop software.",
                                    "You can download the compressed results directly to your device."
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-xs text-[#78716C]">
                                For additional privacy, use a trusted device and browser, and avoid sharing personal photographs unnecessarily.
                            </p>
                        </section>

                        {/* How to Compress JPG to 50KB on Mobile */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-3 flex items-center gap-2">
                                <Smartphone className="h-6 w-6 text-rose-500 shrink-0" />
                                <span>How to Compress JPG to 50KB on Mobile</span>
                            </h2>
                            <p className="text-sm md:text-base text-[#6B645C] mb-5 leading-relaxed">
                                You can use an online JPG compressor from a compatible mobile browser without installing a separate application. Follow these steps:
                            </p>
                            <ol className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm text-[#6B645C] mb-4">
                                {[
                                    "1. Open the Compress JPG to 50KB page on your phone.",
                                    "2. Tap Choose Photos.",
                                    "3. Select a JPG or JPEG image from your device.",
                                    "4. Start the compression process.",
                                    "5. Review the compressed result.",
                                    "6. Download the optimized image to your phone."
                                ].map((step) => (
                                    <li key={step} className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] font-medium text-[#1C1917]">
                                        {step}
                                    </li>
                                ))}
                            </ol>
                            <p className="text-sm text-[#6B645C]">
                                The process is suitable for users who need to prepare smaller photographs or signatures directly from their mobile devices.
                            </p>
                        </section>

                        {/* Common Reasons an Image Is Rejected Even Below 50KB */}
                        <section className="space-y-5">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917] mb-2">
                                    Common Reasons an Image Is Rejected Even Below 50KB
                                </h2>
                                <p className="text-sm md:text-base text-[#6B645C]">
                                    Reducing an image to the required file size does not guarantee that every application portal will accept it. Here are some common reasons an upload may still fail:
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                {[
                                    {
                                        title: "Incorrect Image Dimensions",
                                        body: "Some portals require a specific width and height. An image below 50KB may still be rejected if its dimensions do not match the instructions."
                                    },
                                    {
                                        title: "Unsupported File Format",
                                        body: "A website may accept JPG and JPEG files only. Other formats may not be accepted even when their file size is below 50KB."
                                    },
                                    {
                                        title: "File Size Is Still Above the Limit",
                                        body: "Some websites use a strict maximum file size. If the requirement is less than 50KB, a file slightly above that limit may be rejected."
                                    },
                                    {
                                        title: "Poor Image Quality",
                                        body: "Aggressive compression can make faces, signatures, or text difficult to recognize. Always inspect the final image before submitting it."
                                    },
                                    {
                                        title: "Incorrect Photograph Requirements",
                                        body: "Certain application portals specify background colors, photograph orientation, signature dimensions, or other image requirements. Check all instructions before submitting your file."
                                    }
                                ].map((reason) => (
                                    <div key={reason.title} className="p-5 rounded-xl bg-white border border-[#E6E2D8]">
                                        <h3 className="font-bold text-base text-[#1C1917] mb-1.5">{reason.title}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{reason.body}</p>
                                    </div>
                                ))}
                            </div>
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
                                Common questions about compressing JPG and JPEG images to 50KB online.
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

                        {/* Compress JPG to Other File Sizes */}
                        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <Layers className="h-5 w-5 text-rose-500" />
                                <h2 className="text-2xl md:text-3xl font-bold text-[#1C1917]">
                                    Compress JPG to Other File Sizes
                                </h2>
                            </div>
                            <p className="text-sm md:text-base text-[#6B645C] mb-5">
                                Need a different image-size limit? You can also explore other compression targets on FreeImagePrompt when preparing an image for a different upload requirement:
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {OTHER_COMPRESSION_SIZES.map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E6E2D8] bg-[#FAF9F5] text-[#1C1917] hover:border-rose-400 hover:text-rose-600 transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </section>

                        {/* Final CTA */}
                        <section className="p-8 md:p-12 rounded-2xl bg-[#1C1917] text-white text-center space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-mono uppercase tracking-wider">
                                <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                                <span>Fast &amp; Private</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-extrabold">
                                Compress Your JPG to 50KB Now
                            </h2>
                            <p className="text-sm md:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
                                Preparing a photograph for an online application or trying to reduce a large JPEG file? Our free JPG to 50KB compressor makes the process straightforward. Select your JPG or JPEG images, process them directly in your browser, review the results, and download your optimized files.
                            </p>
                            <p className="text-xs text-gray-400">
                                No registration. No installation. No image upload to our servers.
                            </p>
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition-colors shadow-lg"
                                >
                                    <ArrowUp className="h-4 w-4" />
                                    <span>Start compressing your JPG images to 50KB today</span>
                                </button>
                            </div>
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

export default JPGCompress50kb;
