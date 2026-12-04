import { useState } from "react";
import { Link } from "react-router-dom";
import { Image as ImageIcon, Upload, Download, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import SEOHead from "@/components/SEOHead";
import OtherConverters from "@/components/OtherConverters";

interface ConvertedResult {
    id: string;
    originalName: string;
    originalSize: number;
    convertedSize: number;
    previewUrl: string;
    blob?: Blob;
    status: "converting" | "completed" | "error";
    error?: string;
    progress: number;
}

const PAGE_URL = "https://freeimageprompt.com/tools/heic-to-jpg";

const schema = [
    {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "HEIC to JPG Converter",
        url: PAGE_URL,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any (runs in browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description:
            "A free, browser-based tool that converts HEIC and HEIF photos to JPG without uploading files to a server.",
        featureList: [
            "Batch HEIC to JPG conversion",
            "No file upload — 100% browser-side",
            "No signup required",
            "No watermark",
            "ZIP download for multiple files",
        ],
    },
    {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Convert HEIC to JPG Online",
        step: [
            { "@type": "HowToStep", name: "Upload your image", text: "Select a HEIC or HEIF file from your device or drag it into the upload area." },
            { "@type": "HowToStep", name: "Start conversion", text: "The tool converts your image to JPG directly in your browser, usually in under two seconds." },
            { "@type": "HowToStep", name: "Download the result", text: "Save the converted JPG file to your computer or smartphone. Download all files as a ZIP for batch conversions." },
        ],
    },
    {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
            {
                "@type": "Question",
                name: "Can I convert HEIC to JPG online for free?",
                acceptedAnswer: { "@type": "Answer", text: "Yes. You can upload a supported HEIC image, process it, and download the resulting JPG file. There is no limit on the number of files, no watermark added, and no account required." },
            },
            {
                "@type": "Question",
                name: "Is HEIC the same as HEIF?",
                acceptedAnswer: { "@type": "Answer", text: "HEIF is the name of the image file format standard, while HEIC is a commonly used filename extension for images stored in that format." },
            },
            {
                "@type": "Question",
                name: "Why should I convert HEIC files to JPEG?",
                acceptedAnswer: { "@type": "Answer", text: "JPEG offers wider compatibility with websites, applications, computers, and smartphones. It is useful when you need to share photographs with devices that do not support HEIC." },
            },
            {
                "@type": "Question",
                name: "Can I convert multiple HEIC photos together?",
                acceptedAnswer: { "@type": "Answer", text: "Yes. You can drag in as many files as you like, convert them together, and download them all at once as a ZIP file." },
            },
            {
                "@type": "Question",
                name: "Does converting HEIC to JPG change image dimensions?",
                acceptedAnswer: { "@type": "Answer", text: "Not necessarily. Image dimensions remain the same unless the conversion tool resizes the original photograph." },
            },
            {
                "@type": "Question",
                name: "Can I open HEIC files on Windows?",
                acceptedAnswer: { "@type": "Answer", text: "Some Windows versions support HEIC images natively, while others may require additional image extensions or compatible applications. Converting the image into JPG is another convenient option." },
            },
            {
                "@type": "Question",
                name: "Which format is better for photographs, HEIC or JPG?",
                acceptedAnswer: { "@type": "Answer", text: "HEIC offers efficient compression, while JPG provides broader compatibility. Your choice depends on whether storage efficiency or easy sharing is more important." },
            },
            {
                "@type": "Question",
                name: "Can I convert HEIC to PNG?",
                acceptedAnswer: { "@type": "Answer", text: "Yes, if the converter supports PNG as an output format. PNG is particularly useful for images that require lossless compression or transparency." },
            },
            {
                "@type": "Question",
                name: "Does this tool work on Windows and Android, not just iPhone?",
                acceptedAnswer: { "@type": "Answer", text: "Yes. The converter runs in any modern browser, so you can convert HEIC files on Windows, Mac, Android, or iPhone." },
            },
        ],
    },
];

const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const isHeic = (file: File) => {
    const name = file.name.toLowerCase();
    return (
        name.endsWith(".heic") ||
        name.endsWith(".heif") ||
        file.type === "image/heic" ||
        file.type === "image/heif"
    );
};

const HeicToJpg = () => {
    const [results, setResults] = useState<ConvertedResult[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const convertFiles = async (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        const all = Array.from(fileList);
        const valid = all.filter(isHeic);

        if (valid.length < all.length) {
            toast.error(`${all.length - valid.length} file(s) skipped — only HEIC/HEIF files are supported.`);
        }
        if (valid.length === 0) return;

        setIsProcessing(true);

        const initial: ConvertedResult[] = valid.map((file) => ({
            id: Math.random().toString(36).substring(7),
            originalName: file.name,
            originalSize: file.size,
            convertedSize: 0,
            previewUrl: "",
            status: "converting",
            progress: 20,
        }));
        setResults((prev) => [...prev, ...initial]);

        const { default: heic2any } = await import("heic2any");

        for (let i = 0; i < valid.length; i++) {
            const file = valid[i];
            const item = initial[i];
            try {
                const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
                const blob = (Array.isArray(out) ? out[0] : out) as Blob;
                const previewUrl = URL.createObjectURL(blob);
                setResults((prev) =>
                    prev.map((r) =>
                        r.id === item.id
                            ? { ...r, blob, previewUrl, convertedSize: blob.size, status: "completed", progress: 100 }
                            : r
                    )
                );
            } catch (err: any) {
                setResults((prev) =>
                    prev.map((r) =>
                        r.id === item.id
                            ? { ...r, status: "error", error: err?.message || "Conversion failed" }
                            : r
                    )
                );
                toast.error(`Failed: ${file.name}`);
            }
        }

        setIsProcessing(false);
        toast.success("Conversion complete!");
    };

    const downloadImage = (result: ConvertedResult) => {
        if (!result.previewUrl) return;
        const link = document.createElement("a");
        link.href = result.previewUrl;
        link.download = result.originalName.replace(/\.[^/.]+$/, "") + ".jpg";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadAllZip = async () => {
        const completed = results.filter((r) => r.status === "completed" && r.blob);
        if (completed.length === 0) return;
        const { default: JSZip } = await import("jszip");
        const zip = new JSZip();
        completed.forEach((r) => {
            zip.file(r.originalName.replace(/\.[^/.]+$/, "") + ".jpg", r.blob as Blob);
        });
        const content = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(content);
        const link = document.createElement("a");
        link.href = url;
        link.download = "heic-to-jpg.zip";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const removeResult = (id: string) => {
        setResults((prev) => {
            const item = prev.find((r) => r.id === id);
            if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
            return prev.filter((r) => r.id !== id);
        });
    };

    const clearAll = () => {
        results.forEach((r) => r.previewUrl && URL.revokeObjectURL(r.previewUrl));
        setResults([]);
    };

    return (
        <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans">
            <SEOHead
                title="HEIC to JPG Converter Online Free – Free HEIC to JPEG Converter"
                description="Convert HEIC to JPG online free with our fast and easy HEIC to JPEG converter. Convert HEIC images to JPG or PNG without installing software while maintaining high image quality."
                canonicalUrl={PAGE_URL}
                schema={schema as unknown as object}
            />
            <Navigation />

            <main className="pt-28 pb-20">
                <div className="container mx-auto px-4 max-w-4xl">

                    {/* ── Header ── */}
                    <div className="text-left mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="h-[1px] w-6 bg-rose-500"></span>
                            <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-rose-600">
                                FREE TOOL · RUNS IN YOUR BROWSER
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5 text-[#1C1917] leading-tight">
                            Free HEIC to JPG Converter Online
                        </h1>
                        <p className="text-lg md:text-xl text-[#6B645C] max-w-3xl leading-relaxed mb-6">
                            Convert your HEIC photos into JPG format quickly and easily with our free online tool. Upload your images, start the conversion, and download your files in a widely supported format. No software installation required.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {["100% FREE", "NO SIGNUP", "NO WATERMARK", "FILES NEVER UPLOADED", "UNLIMITED CONVERSIONS"].map((b) => (
                                <span key={b} className="text-[10px] font-mono font-semibold tracking-wider px-3 py-1.5 rounded-full bg-[#EFECE6] text-[#6B645C]">
                                    {b}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* ── Upload Zone ── */}
                    <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-10 shadow-sm mb-12 text-center">
                        <label
                            htmlFor="heic-upload"
                            className="flex flex-col items-center justify-center w-full py-10 border border-dashed border-[#DDD9CE] rounded-xl cursor-pointer hover:bg-[#FAF9F5] transition-all group"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                convertFiles(e.dataTransfer.files);
                            }}
                        >
                            <div className="mb-4 text-rose-500">
                                <svg className="w-10 h-10 mx-auto stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                                </svg>
                            </div>
                            <p className="text-lg font-bold text-[#1C1917] mb-1">
                                Drop HEIC or HEIF files here
                            </p>
                            <p className="text-sm text-[#78716C] mb-6 font-mono">
                                or click to browse — accepts <span className="font-bold text-[#1C1917]">.heic</span> and <span className="font-bold text-[#1C1917]">.heif</span>
                            </p>
                            <span className="px-6 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors shadow-sm">
                                Choose Photos
                            </span>
                            <input
                                id="heic-upload"
                                type="file"
                                className="hidden"
                                accept=".heic,.heif,image/heic,image/heif"
                                multiple
                                onChange={(e) => convertFiles(e.target.files)}
                            />
                        </label>
                    </div>

                    {/* ── Results ── */}
                    {results.length > 0 && (
                        <div className="space-y-6 mb-16">
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-[#E6E2D8]">
                                <span className="text-xs font-mono font-bold px-3 py-1 bg-[#F5F3ED] text-[#1C1917] rounded-full">
                                    {results.length} Files Selected
                                </span>
                                <div className="flex gap-3 w-full sm:w-auto">
                                    <Button variant="outline" onClick={clearAll} disabled={isProcessing} className="flex-1 sm:flex-none text-xs">
                                        Clear All
                                    </Button>
                                    <Button
                                        onClick={downloadAllZip}
                                        disabled={isProcessing || results.filter((r) => r.status === "completed").length === 0}
                                        className="flex-1 sm:flex-none gap-2 bg-rose-600 hover:bg-rose-700 text-white text-xs"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        Download All (ZIP)
                                    </Button>
                                </div>
                            </div>

                            <div className="bg-white border border-[#E6E2D8] rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-[#FAF9F5] border-b border-[#E6E2D8]">
                                            <tr>
                                                <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Preview</th>
                                                <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Output File</th>
                                                <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C] hidden md:table-cell">Size</th>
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
                                                                <img src={result.previewUrl} alt={`Converted JPG preview of ${result.originalName}`} className="w-full h-full object-cover" loading="lazy" />
                                                            ) : (
                                                                <ImageIcon className="h-5 w-5 text-muted-foreground/40" />
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="text-sm font-bold truncate max-w-[150px] md:max-w-xs text-[#1C1917]">
                                                            {result.originalName.replace(/\.(heic|heif)$/i, ".jpg")}
                                                        </p>
                                                        <p className="text-xs text-[#78716C]">{formatSize(result.originalSize)} original</p>
                                                    </td>
                                                    <td className="p-4 hidden md:table-cell">
                                                        {result.status === "completed" ? (
                                                            <span className="text-sm font-semibold text-emerald-700">{formatSize(result.convertedSize)}</span>
                                                        ) : (
                                                            <span className="text-xs text-[#78716C] italic">Converting...</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4">
                                                        {result.status === "converting" && (
                                                            <div className="w-24"><Progress value={result.progress} className="h-1.5" /></div>
                                                        )}
                                                        {result.status === "completed" && (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-mono font-bold uppercase border border-emerald-200">
                                                                <CheckCircle2 className="h-3 w-3" /> Done
                                                            </span>
                                                        )}
                                                        {result.status === "error" && (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-mono font-bold uppercase border border-rose-200">
                                                                <AlertCircle className="h-3 w-3" /> Failed
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="p-4 text-right space-x-1">
                                                        {result.status === "completed" && (
                                                            <Button size="sm" variant="ghost" onClick={() => downloadImage(result)} className="h-8 w-8 p-0 rounded-lg text-[#78716C] hover:text-[#1C1917]" title="Download JPG">
                                                                <Download className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        <Button size="sm" variant="ghost" onClick={() => removeResult(result.id)} className="h-8 w-8 p-0 rounded-lg text-[#78716C] hover:text-rose-600" title="Remove">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Editorial Content ── */}
                    <div className="text-left space-y-10 border-t border-[#E6E2D8] pt-12">

                        {/* Intro */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Free Online HEIC to JPG Converter</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                Our online image converter makes it easy to transform HEIC and HEIF photographs into JPG files. Whether you are using an iPhone, iPad, Windows computer, Mac, or Android device, you can convert supported images directly through your browser.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                The conversion process is simple and convenient. Select your photographs, process them, and download the converted images for sharing, uploading, or editing.
                            </p>
                        </div>

                        {/* Why convert */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Convert HEIC Files to JPG Online</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                HEIC is commonly used on Apple devices because of its efficient image compression. However, some websites, applications, and older operating systems may not support this format. Changing HEIC images into JPEG makes them easier to access across different platforms.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                JPEG is a widely supported image format used for digital photographs, websites, social media, and email attachments. Converting HEIC files into JPEG helps make your pictures compatible with applications and devices that may not recognize the original format. If you have already converted your photos and want to reduce their file size further, you can use our <Link to="/tools/jpg-compress" className="text-rose-600 hover:underline font-medium">JPG Compressor</Link> to batch compress your JPEG images without losing visible quality.
                            </p>
                        </div>

                        {/* No software */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Convert HEIC to JPG Online Without Software</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                You don't need specialized software to change supported image files online. A browser-based converter allows you to upload photographs and process them without installing an additional program.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                This approach is convenient when you are working on a shared computer, using a mobile device, or transferring pictures between different operating systems. An online conversion tool works through your web browser, making it accessible from compatible devices. Simply open the converter, select your HEIC image, and download the converted result after processing.
                            </p>
                        </div>

                        {/* How to steps */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-5">How to Convert HEIC to JPG Online</h2>
                            <div className="space-y-4">
                                {[
                                    { n: "1", title: "Upload your image", desc: "Select a HEIC or HEIF file from your device or drag it into the upload area above." },
                                    { n: "2", title: "Start conversion", desc: "Click the convert option to process your image. The tool converts each file directly in your browser." },
                                    { n: "3", title: "Download the result", desc: "Save the converted JPG file to your computer or smartphone. For multiple files, download everything at once as a ZIP." },
                                ].map((step) => (
                                    <div key={step.n} className="flex gap-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1C1917] text-white text-sm font-bold flex items-center justify-center">
                                            {step.n}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#1C1917] mb-0.5">{step.title}</p>
                                            <p className="text-sm text-[#6B645C] leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Batch conversion */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Convert Multiple HEIC Files to JPG at Once</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                Batch conversion is useful when you have several photographs to process. You can select multiple HEIC images and convert them together instead of repeating the process for each file.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                This saves time when transferring photo collections or preparing images for online use. Once converted, the resulting JPG files are often larger than their HEIC originals. If file size matters — for example when uploading to a form or portal — you can <Link to="/tools/reduce-jpg-size" className="text-rose-600 hover:underline font-medium">reduce the JPG file size</Link> after conversion using our dedicated tool.
                            </p>
                        </div>

                        {/* iPhone section */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Convert iPhone HEIC Photos to JPG</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                iPhones commonly save photographs in HEIC format when the High Efficiency camera setting is enabled. Although this format helps save storage space, some websites and older devices may not support it.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                Converting iPhone pictures into JPG makes them easier to share with Windows users, upload to websites, and open in common image applications. After converting your iPhone photos, you may also want to check whether your images contain EXIF metadata such as GPS location or camera settings — our <Link to="/tools/image-metadata-viewer" className="text-rose-600 hover:underline font-medium">Image Metadata Viewer</Link> lets you inspect that information directly in your browser.
                            </p>
                        </div>

                        {/* What is HEIC */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">What Is HEIC File Format?</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                HEIC stands for High Efficiency Image Container. It is a format based on the High Efficiency Image File Format (HEIF) standard and commonly uses High Efficiency Video Coding (HEVC) compression technology.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                Apple introduced HEIC support with iOS 11 and macOS High Sierra. It allows compatible devices to store photographs efficiently while maintaining good visual quality. HEIC images can contain image data and additional information, including metadata, making the format useful for modern smartphone photography.
                            </p>
                        </div>

                        {/* What is JPG */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">What Is JPG or JPEG Image Format?</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                JPG and JPEG refer to the same widely used image format. JPEG stands for Joint Photographic Experts Group and is designed to compress digital photographs into relatively small files.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                It uses lossy compression, which reduces file size by discarding some image information. JPG is supported by most browsers, smartphones, computers, websites, and image editing applications. If you need to convert images from other formats into JPG — for example from WebP — you can use our <Link to="/tools/webp-to-jpg" className="text-rose-600 hover:underline font-medium">WebP to JPG converter</Link> for the same fast, browser-based experience.
                            </p>
                        </div>

                        {/* HEIC vs JPG table */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">HEIC vs JPG: Which Image Format Is Better?</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-5">
                                Both formats are useful for storing digital photographs, but they have different characteristics. The right format depends on your requirements — HEIC is useful for efficient photo storage, whereas JPG is a practical option for sharing and compatibility.
                            </p>
                            <div className="overflow-x-auto rounded-xl border border-[#E6E2D8]">
                                <table className="w-full text-sm border-collapse text-left bg-white overflow-hidden">
                                    <thead>
                                        <tr className="bg-[#FAF9F5] border-b border-[#E6E2D8]">
                                            <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Feature</th>
                                            <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">HEIC</th>
                                            <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">JPG</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E6E2D8]">
                                        {[
                                            { feature: "Compression", heic: "Better efficiency, smaller files", jpg: "Established lossy compression" },
                                            { feature: "Compatibility", heic: "Apple devices, newer software", jpg: "Universal — works everywhere" },
                                            { feature: "Editing support", heic: "Limited outside Apple apps", jpg: "Supported by all editors" },
                                            { feature: "Web uploads", heic: "Often rejected", jpg: "Accepted everywhere" },
                                            { feature: "Storage", heic: "Smaller than comparable JPG", jpg: "Larger for equal quality" },
                                        ].map((row) => (
                                            <tr key={row.feature} className="hover:bg-[#FAF9F5] transition-colors">
                                                <td className="p-4 font-semibold text-[#1C1917]">{row.feature}</td>
                                                <td className="p-4 text-[#6B645C]">{row.heic}</td>
                                                <td className="p-4 text-[#6B645C]">{row.jpg}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Quality note */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">HEIC to JPG Without Losing Quality</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                Converting an image from HEIC to JPG involves lossy compression, so an exact preservation of every original image detail cannot be guaranteed. However, using a high-quality JPEG setting can help minimize visible differences.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                The final result depends on image resolution, compression level, and the original photograph. Our tool converts at 92% JPEG quality, which is visually indistinguishable from the original for the vast majority of photographs.
                            </p>
                        </div>

                        {/* PNG option */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">HEIC to PNG Converter Online</h2>
                            <p className="text-[#6B645C] leading-relaxed mb-4">
                                PNG is another popular image format used for graphics, screenshots, logos, and pictures that require transparency. Unlike JPEG, PNG uses lossless compression and supports transparent backgrounds.
                            </p>
                            <p className="text-[#6B645C] leading-relaxed">
                                <strong className="text-[#1C1917]">JPG vs PNG:</strong> JPG is generally suitable for photographs because it creates smaller files through lossy compression. PNG is useful for graphics and images requiring transparency because it preserves image data through lossless compression. If you need to go in the other direction and convert PNG files to JPG, our <Link to="/tools/png-to-jpg" className="text-rose-600 hover:underline font-medium">PNG to JPG converter</Link> handles that in the same browser-based way.
                            </p>
                        </div>

                        {/* Features list */}
                        <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8">
                            <h2 className="text-xl font-bold text-[#1C1917] mb-5">Features of Our Online HEIC Converter</h2>
                            <ul className="space-y-3">
                                {[
                                    { title: "Easy-to-use interface", desc: "Upload and convert supported images with a few clicks." },
                                    { title: "Browser-based access", desc: "Use the converter through any compatible web browser." },
                                    { title: "No software installation", desc: "Process images without downloading a separate application." },
                                    { title: "Multiple device support", desc: "Access the tool from compatible computers and mobile devices." },
                                    { title: "Convenient downloads", desc: "Save individual files or download everything as a single ZIP." },
                                ].map((item) => (
                                    <li key={item.title} className="flex items-start gap-3">
                                        <CheckCircle2 className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                                        <span className="text-sm text-[#6B645C]">
                                            <span className="font-semibold text-[#1C1917]">{item.title}: </span>
                                            {item.desc}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* FAQ */}
                        <div>
                            <h2 className="text-2xl font-bold text-[#1C1917] mb-6">Frequently Asked Questions</h2>
                            <div className="space-y-4">
                                {[
                                    {
                                        q: "Can I convert HEIC to JPG online for free?",
                                        a: "Yes. You can upload a supported HEIC image, process it, and download the resulting JPG file. There is no limit on the number of files, no watermark added, and no account required.",
                                    },
                                    {
                                        q: "Is HEIC the same as HEIF?",
                                        a: "HEIF is the name of the image file format standard, while HEIC is a commonly used filename extension for images stored in that format.",
                                    },
                                    {
                                        q: "Why should I convert HEIC files to JPEG?",
                                        a: "JPEG offers wider compatibility with websites, applications, computers, and smartphones. It is useful when you need to share photographs with devices that do not support HEIC.",
                                    },
                                    {
                                        q: "Can I convert multiple HEIC photos together?",
                                        a: "Yes. You can drag in as many files as you like, convert them together, and download them all at once as a ZIP file.",
                                    },
                                    {
                                        q: "Does converting HEIC to JPG change image dimensions?",
                                        a: "Not necessarily. Image dimensions remain the same unless the conversion tool resizes the original photograph.",
                                    },
                                    {
                                        q: "Can I open HEIC files on Windows?",
                                        a: "Some Windows versions support HEIC images natively, while others may require additional image extensions or compatible applications. Converting the image into JPG is another convenient option.",
                                    },
                                    {
                                        q: "Which format is better for photographs, HEIC or JPG?",
                                        a: "HEIC offers efficient compression, while JPG provides broader compatibility. Your choice depends on whether storage efficiency or easy sharing is more important.",
                                    },
                                    {
                                        q: "Can I convert HEIC to PNG?",
                                        a: "Yes, if the converter supports PNG as an output format. PNG is particularly useful for images that require lossless compression or transparency.",
                                    },
                                    {
                                        q: "Does this tool work on Windows and Android, not just iPhone?",
                                        a: "Yes. The converter runs in any modern browser, so you can convert HEIC files on Windows, Mac, Android, or iPhone.",
                                    },
                                ].map(({ q, a }) => (
                                    <div key={q} className="border border-[#E6E2D8] rounded-xl p-5 bg-white">
                                        <h3 className="text-sm font-bold text-[#1C1917] mb-2">{q}</h3>
                                        <p className="text-sm text-[#6B645C] leading-relaxed">{a}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Other converters */}
                        <OtherConverters />

                        {/* Further reading */}
                        <div className="pt-4">
                            <h2 className="text-xl font-bold text-[#1C1917] mb-4">Further Reading</h2>
                            <ul className="space-y-2 list-disc pl-5 text-sm">
                                <li>
                                    <a href="https://support.apple.com/en-us/HT207022" target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:underline">
                                        Apple Support: About HEIF and HEVC media formats
                                    </a>
                                </li>
                                <li>
                                    <a href="https://en.wikipedia.org/wiki/High_Efficiency_Image_File_Format" target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:underline">
                                        Wikipedia: High Efficiency Image File Format
                                    </a>
                                </li>
                            </ul>
                        </div>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default HeicToJpg;
