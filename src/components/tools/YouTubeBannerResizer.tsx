import { useState, useRef, useCallback } from "react";
import {
  Upload,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  Crop,
  Maximize2,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import SEOHead from "@/components/SEOHead";

// ─── Types ───────────────────────────────────────────────────────────────────

type ResizeMode = "fit" | "fill";

interface Preset {
  label: string;
  tag: string;
  width: number;
  height: number;
}

interface ResizeResult {
  id: string;
  originalName: string;
  originalSize: number;
  width: number;
  height: number;
  previewUrl: string;
  blob: Blob | null;
  status: "processing" | "completed" | "error";
  error?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const PRESETS: Preset[] = [
  { label: "YouTube Banner", tag: "Channel Art", width: 2560, height: 1440 },
  { label: "YouTube Thumbnail", tag: "Video Thumb", width: 1280, height: 720 },
  { label: "YouTube Profile", tag: "Profile Photo", width: 800, height: 800 },
  { label: "YouTube Shorts", tag: "Vertical", width: 1080, height: 1920 },
  { label: "Custom Size", tag: "Custom", width: 0, height: 0 },
];

const MAX_FILES = 10;
const ACCEPTED = "image/jpeg,image/png,image/webp";

const PAGE_URL = "https://freeimageprompt.com/resize-image-for-youtube-banner/";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatSize = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};

const isValidImage = (file: File) =>
  ["image/jpeg", "image/png", "image/webp"].includes(file.type);

/** Resize a single image using Canvas. Returns a Blob. */
async function resizeImage(
  file: File,
  targetW: number,
  targetH: number,
  mode: ResizeMode
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas context unavailable"));

      // Fill background white (important for PNGs with transparency)
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);

      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;

      if (mode === "fit") {
        // Scale to fit entirely inside the target, letterboxing if needed
        const scale = Math.min(targetW / srcW, targetH / srcH);
        const drawW = srcW * scale;
        const drawH = srcH * scale;
        const offsetX = (targetW - drawW) / 2;
        const offsetY = (targetH - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      } else {
        // Fill / crop: scale to cover, then center-crop
        const scale = Math.max(targetW / srcW, targetH / srcH);
        const scaledW = srcW * scale;
        const scaledH = srcH * scale;
        const offsetX = (targetW - scaledW) / 2;
        const offsetY = (targetH - scaledH) / 2;
        ctx.drawImage(img, offsetX, offsetY, scaledW, scaledH);
      }

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Canvas toBlob failed"));
          resolve(blob);
        },
        "image/jpeg",
        0.92
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image failed to load"));
    };

    img.src = url;
  });
}

// ─── Schema ──────────────────────────────────────────────────────────────────

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${PAGE_URL}#application`,
      "name": "YouTube Banner Resizer",
      "url": PAGE_URL,
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "Any",
      "description":
        "Free online YouTube Banner Resizer to resize images to 2560x1440 pixels using Fit and Fill modes. Process up to 10 images directly in your browser without uploading them to a server.",
      "browserRequirements": "Requires a modern web browser with Canvas API support.",
      "featureList": [
        "YouTube Banner Resize 2560x1440",
        "YouTube Thumbnail Resize 1280x720",
        "YouTube Profile Picture Resize 800x800",
        "Custom Width and Height",
        "Fit Mode with Letterboxing",
        "Fill Mode with Center Cropping",
        "Batch Processing up to 10 Images",
        "JPG, JPEG, PNG and WebP Support",
        "100% Browser-Side Image Processing",
      ],
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
    },
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      "url": PAGE_URL,
      "name": "Resize Image for YouTube Banner (2560x1440) Free",
      "description": "Resize images for YouTube banners to 2560x1440 pixels online with Fit and Fill modes.",
      "isPartOf": { "@id": "https://freeimageprompt.com/#website" },
      "mainEntity": { "@id": `${PAGE_URL}#application` },
      "breadcrumb": { "@id": `${PAGE_URL}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://freeimageprompt.com/" },
        { "@type": "ListItem", "position": 2, "name": "YouTube Banner Resizer", "item": PAGE_URL },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is the correct YouTube banner size?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The recommended YouTube banner size is 2560 × 1440 pixels with a 16:9 aspect ratio. The minimum upload dimensions are 2048 × 1152 pixels.",
          },
        },
        {
          "@type": "Question",
          "name": "How do I resize an image to 2560 × 1440 for YouTube?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Upload your image to the YouTube Banner Resizer, select the 2560 × 1440 banner preset, choose Fit or Fill mode, and start resizing. Download the resulting image when processing is complete.",
          },
        },
        {
          "@type": "Question",
          "name": "What is the difference between Fit and Fill?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Fit keeps the entire original image visible within the output canvas, potentially leaving empty space (letterboxing). Fill covers the complete output canvas by cropping excess image content from the center.",
          },
        },
        {
          "@type": "Question",
          "name": "Are my images uploaded to a server?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Image processing happens locally in your browser using the Canvas API. Your selected images are not uploaded to our server.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I resize multiple images at once?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. You can select and process up to 10 images in one operation.",
          },
        },
        {
          "@type": "Question",
          "name": "Which image formats are supported?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The tool supports JPG, JPEG, PNG, and WebP image formats.",
          },
        },
        {
          "@type": "Question",
          "name": "What is the YouTube banner safe area?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The safe area is the centered region where important text and logos should be placed to remain visible across different devices. YouTube specifies 1235 × 338 pixels at the minimum banner dimensions of 2048 × 1152 pixels, which scales to approximately 1544 × 423 pixels at 2560 × 1440.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I resize images to custom dimensions?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. In addition to the available YouTube presets, you can enter your own custom width and height values.",
          },
        },
      ],
    },
  ],
};

// ─── Component ────────────────────────────────────────────────────────────────

const YouTubeBannerResizer = () => {
  const [results, setResults] = useState<ResizeResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<Preset>(PRESETS[0]);
  const [mode, setMode] = useState<ResizeMode>("fit");
  const [customW, setCustomW] = useState<string>("1920");
  const [customH, setCustomH] = useState<string>("1080");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getTargetDimensions = useCallback((): { w: number; h: number } => {
    if (selectedPreset.width === 0) {
      const w = parseInt(customW, 10);
      const h = parseInt(customH, 10);
      return { w: isNaN(w) || w < 1 ? 1920 : w, h: isNaN(h) || h < 1 ? 1080 : h };
    }
    return { w: selectedPreset.width, h: selectedPreset.height };
  }, [selectedPreset, customW, customH]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter(isValidImage);
      const skipped = Array.from(fileList).length - files.length;

      if (skipped > 0) {
        toast.error(`${skipped} file(s) skipped — only JPG, PNG, and WebP are supported.`);
      }
      if (files.length === 0) return;

      const remaining = MAX_FILES - results.length;
      if (remaining <= 0) {
        toast.error(`Maximum ${MAX_FILES} images at a time. Clear some results first.`);
        return;
      }

      const toProcess = files.slice(0, remaining);
      if (files.length > remaining) {
        toast.warning(`Only ${remaining} slots remaining — processing first ${remaining} files.`);
      }

      const { w, h } = getTargetDimensions();
      setIsProcessing(true);

      const initial: ResizeResult[] = toProcess.map((file) => ({
        id: Math.random().toString(36).substring(7),
        originalName: file.name,
        originalSize: file.size,
        width: w,
        height: h,
        previewUrl: "",
        blob: null,
        status: "processing",
      }));

      setResults((prev) => [...prev, ...initial]);

      for (let i = 0; i < toProcess.length; i++) {
        const file = toProcess[i];
        const item = initial[i];
        try {
          const blob = await resizeImage(file, w, h, mode);
          const previewUrl = URL.createObjectURL(blob);
          setResults((prev) =>
            prev.map((r) =>
              r.id === item.id
                ? { ...r, blob, previewUrl, status: "completed" }
                : r
            )
          );
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Unknown error";
          setResults((prev) =>
            prev.map((r) =>
              r.id === item.id ? { ...r, status: "error", error: msg } : r
            )
          );
          toast.error(`Failed: ${file.name}`);
        }
      }

      setIsProcessing(false);
      toast.success("Resize complete!");
    },
    [results.length, mode, getTargetDimensions]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const downloadSingle = (result: ResizeResult) => {
    if (!result.previewUrl) return;
    const a = document.createElement("a");
    a.href = result.previewUrl;
    const baseName = result.originalName.replace(/\.[^/.]+$/, "");
    a.download = `${baseName}_${result.width}x${result.height}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAllZip = async () => {
    const completed = results.filter((r) => r.status === "completed" && r.blob);
    if (completed.length === 0) return;
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    completed.forEach((r) => {
      const baseName = r.originalName.replace(/\.[^/.]+$/, "");
      zip.file(`${baseName}_${r.width}x${r.height}.jpg`, r.blob as Blob);
    });
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resized-images.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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

  const completedCount = results.filter((r) => r.status === "completed").length;

  return (
    <div className="min-h-screen bg-[#F9F8F3] text-[#1C1917] font-sans">
      <SEOHead
        title="Resize Image for YouTube Banner (2560x1440) Free"
        description="Resize image for YouTube banner to 2560x1440 pixels online. Use Fit or Fill mode, resize 10 images at once, and process images privately in your browser."
        canonicalUrl={PAGE_URL}
        schema={schema as unknown as object}
      />
      <Navigation />

      <main className="pt-28 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">

          {/* ── Header ── */}
          <div className="text-left mb-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="h-[1px] w-6 bg-rose-500" />
              <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-rose-600">
                FREE TOOL · RUNS IN YOUR BROWSER
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5 text-[#1C1917] leading-tight">
              Resize Image for YouTube Banner (2560×1440)
            </h1>
            <p className="text-lg md:text-xl text-[#6B645C] max-w-3xl leading-relaxed mb-6">
              Resize your images to the recommended YouTube banner size of 2560 × 1440 pixels. Upload JPG, JPEG, PNG, or WebP images, choose Fit or Fill mode, and download your resized images in seconds. Process up to 10 images at once directly in your browser — no server upload required.
            </p>
            <div className="flex flex-wrap gap-2">
              {["100% FREE", "NO SIGNUP", "NO WATERMARK", "FILES NEVER UPLOADED", "UP TO 10 IMAGES"].map((b) => (
                <span
                  key={b}
                  className="text-[10px] font-mono font-semibold tracking-wider px-3 py-1.5 rounded-full bg-[#EFECE6] text-[#6B645C]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          {/* ── Settings Panel ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-6">
            <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-[#1C1917] mb-5">
              1 · Choose Output Size
            </h2>

            {/* Preset buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 mb-6">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setSelectedPreset(preset)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    selectedPreset.label === preset.label
                      ? "border-[#1C1917] bg-[#1C1917] text-white"
                      : "border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#1C1917] text-[#1C1917]"
                  }`}
                >
                  <div className={`text-[9px] font-mono uppercase tracking-widest mb-0.5 ${selectedPreset.label === preset.label ? "text-rose-300" : "text-rose-500"}`}>
                    {preset.tag}
                  </div>
                  <div className="text-xs font-bold leading-tight">{preset.label}</div>
                  {preset.width > 0 && (
                    <div className={`text-[10px] mt-0.5 font-mono ${selectedPreset.label === preset.label ? "text-white/60" : "text-[#78716C]"}`}>
                      {preset.width}×{preset.height}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Custom size inputs */}
            {selectedPreset.width === 0 && (
              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#78716C] block mb-1">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={customW}
                    onChange={(e) => setCustomW(e.target.value)}
                    className="w-full border border-[#E6E2D8] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#1C1917] bg-[#FAF9F5]"
                  />
                </div>
                <span className="text-[#78716C] mt-5 font-bold">×</span>
                <div className="flex-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#78716C] block mb-1">
                    Height (px)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={customH}
                    onChange={(e) => setCustomH(e.target.value)}
                    className="w-full border border-[#E6E2D8] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#1C1917] bg-[#FAF9F5]"
                  />
                </div>
              </div>
            )}

            {/* Resize mode */}
            <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-[#1C1917] mb-3">
              2 · Resize Mode
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setMode("fit")}
                className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                  mode === "fit"
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#1C1917] text-[#1C1917]"
                }`}
              >
                <Maximize2 className={`w-5 h-5 mt-0.5 flex-shrink-0 ${mode === "fit" ? "text-rose-300" : "text-rose-500"}`} />
                <div>
                  <div className="text-sm font-bold">Fit</div>
                  <div className={`text-xs mt-0.5 leading-snug ${mode === "fit" ? "text-white/60" : "text-[#78716C]"}`}>
                    Scales to fit entirely — white bars added if aspect ratio differs. No cropping.
                  </div>
                </div>
              </button>
              <button
                onClick={() => setMode("fill")}
                className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                  mode === "fill"
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#1C1917] text-[#1C1917]"
                }`}
              >
                <Crop className={`w-5 h-5 mt-0.5 flex-shrink-0 ${mode === "fill" ? "text-rose-300" : "text-rose-500"}`} />
                <div>
                  <div className="text-sm font-bold">Fill / Crop</div>
                  <div className={`text-xs mt-0.5 leading-snug ${mode === "fill" ? "text-white/60" : "text-[#78716C]"}`}>
                    Scales to cover the full canvas, center-cropping the excess. No white bars.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ── Upload Zone ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-8">
            <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-[#1C1917] mb-5">
              3 · Upload Images
            </h2>

            <label
              htmlFor="banner-upload"
              className={`flex flex-col items-center justify-center w-full py-10 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                isDragging
                  ? "border-rose-400 bg-rose-50"
                  : "border-[#DDD9CE] hover:bg-[#FAF9F5] hover:border-[#BFBDB6]"
              }`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <Upload className="w-10 h-10 text-rose-400 mb-4" strokeWidth={1.5} />
              <p className="text-base font-bold text-[#1C1917] mb-1">
                Drop images here
              </p>
              <p className="text-sm text-[#78716C] mb-5 font-mono">
                or click to browse — <span className="font-bold text-[#1C1917]">JPG, PNG, WebP</span> · max {MAX_FILES} images
              </p>
              <span className="px-6 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors shadow-sm">
                Choose Images
              </span>
              <input
                id="banner-upload"
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept={ACCEPTED}
                multiple
                onChange={handleFileChange}
              />
            </label>

            {results.length > 0 && (
              <p className="text-xs text-[#78716C] mt-3 font-mono text-center">
                {results.length}/{MAX_FILES} slots used
              </p>
            )}
          </div>

          {/* ── Results ── */}
          {results.length > 0 && (
            <div className="space-y-6 mb-16">
              {/* Batch actions bar */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-[#E6E2D8]">
                <span className="text-xs font-mono font-bold px-3 py-1 bg-[#F5F3ED] text-[#1C1917] rounded-full">
                  {completedCount} of {results.length} done
                </span>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    onClick={clearAll}
                    disabled={isProcessing}
                    className="flex-1 sm:flex-none text-xs"
                  >
                    Clear All
                  </Button>
                  <Button
                    onClick={downloadAllZip}
                    disabled={isProcessing || completedCount === 0}
                    className="flex-1 sm:flex-none gap-2 bg-rose-600 hover:bg-rose-700 text-white text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download All (ZIP)
                  </Button>
                </div>
              </div>

              {/* Results grid */}
              <div className="bg-white border border-[#E6E2D8] rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#FAF9F5] border-b border-[#E6E2D8]">
                      <tr>
                        <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Preview</th>
                        <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">File</th>
                        <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C] hidden sm:table-cell">Output</th>
                        <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Status</th>
                        <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EDE7]">
                      {results.map((r) => (
                        <tr key={r.id} className="hover:bg-[#FAF9F5] transition-colors">
                          {/* Preview */}
                          <td className="p-4">
                            {r.previewUrl ? (
                              <img
                                src={r.previewUrl}
                                alt={r.originalName}
                                className="w-16 h-10 object-cover rounded border border-[#E6E2D8]"
                              />
                            ) : (
                              <div className="w-16 h-10 rounded border border-[#E6E2D8] bg-[#F5F3ED] flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-[#B8B5AE]" />
                              </div>
                            )}
                          </td>

                          {/* File name + original size */}
                          <td className="p-4">
                            <div className="text-xs font-semibold text-[#1C1917] truncate max-w-[140px]">
                              {r.originalName}
                            </div>
                            <div className="text-[11px] text-[#78716C] font-mono">
                              {formatSize(r.originalSize)}
                            </div>
                          </td>

                          {/* Output dimensions */}
                          <td className="p-4 hidden sm:table-cell">
                            <span className="text-[11px] font-mono text-[#1C1917] bg-[#EFECE6] px-2 py-0.5 rounded">
                              {r.width} × {r.height} px
                            </span>
                          </td>

                          {/* Status */}
                          <td className="p-4">
                            {r.status === "processing" && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-600">
                                <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                </svg>
                                Resizing…
                              </span>
                            )}
                            {r.status === "completed" && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-600">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Done
                              </span>
                            )}
                            {r.status === "error" && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-red-500">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Error
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {r.status === "completed" && (
                                <button
                                  onClick={() => downloadSingle(r)}
                                  className="p-1.5 rounded-lg border border-[#E6E2D8] hover:bg-[#EFECE6] transition-colors"
                                  title="Download"
                                >
                                  <Download className="w-3.5 h-3.5 text-[#1C1917]" />
                                </button>
                              )}
                              <button
                                onClick={() => removeResult(r.id)}
                                disabled={isProcessing}
                                className="p-1.5 rounded-lg border border-[#E6E2D8] hover:bg-red-50 hover:border-red-200 transition-colors"
                                title="Remove"
                              >
                                <X className="w-3.5 h-3.5 text-[#78716C]" />
                              </button>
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

          {/* ── About this tool ── */}
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Free YouTube Banner Resizer</h2>
            <p className="text-[#6B645C] leading-relaxed mb-4">
              Need to resize an image for your YouTube channel banner? This tool makes it easy to convert your existing images into the recommended 2560 × 1440 pixel dimensions.
            </p>
            <p className="text-[#6B645C] leading-relaxed mb-4">
              Select or drag and drop your images, choose your preferred resizing mode, and download the results. You can resize multiple images together or enter custom dimensions for other image requirements.
            </p>
            <p className="text-[#6B645C] leading-relaxed mb-6">
              The tool processes images locally in your browser using the Canvas API. Your selected images are not uploaded to our server.
            </p>
            <h3 className="text-lg font-bold text-[#1C1917] mb-3">Key Features</h3>
            <ul className="space-y-2">
              {[
                "Resize images to 2560 × 1440 pixels for YouTube banners.",
                "Supports JPG, JPEG, PNG, and WebP formats.",
                "Choose Fit or Fill/Crop resizing modes.",
                "Resize up to 10 images at once.",
                "Use preset dimensions for YouTube banners, thumbnails, and profile pictures.",
                "Enter custom width and height values.",
                "Process images directly in your browser without server uploads.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-[#6B645C]">
                  <CheckCircle2 className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Banner dimensions table ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-2">YouTube Banner Size: Recommended Dimensions</h2>
            <p className="text-sm text-[#6B645C] leading-relaxed mb-6">
              The recommended YouTube channel banner size is 2560 × 1440 pixels, with a 16:9 aspect ratio. Keep important elements such as channel names, logos, and text inside the centered safe area so they are not cut off on smaller displays.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[#E6E2D8]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#FAF9F5] border-b border-[#E6E2D8]">
                  <tr>
                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Requirement</th>
                    <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-[#78716C]">Dimensions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE7]">
                  {[
                    { requirement: "Recommended banner size", dimensions: "2560 × 1440 px" },
                    { requirement: "Minimum upload size", dimensions: "2048 × 1152 px" },
                    { requirement: "Aspect ratio", dimensions: "16:9" },
                    { requirement: "Safe area at minimum size", dimensions: "1235 × 338 px" },
                    { requirement: "Scaled safe area at 2560 × 1440", dimensions: "~1544 × 423 px" },
                    { requirement: "Maximum file size", dimensions: "6 MB" },
                  ].map((row) => (
                    <tr key={row.requirement} className="hover:bg-[#FAF9F5] transition-colors">
                      <td className="p-4 text-sm text-[#1C1917]">{row.requirement}</td>
                      <td className="p-4 text-sm font-mono font-semibold text-[#1C1917]">{row.dimensions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#78716C] mt-4">
              Always check your finished banner before uploading it to YouTube. Keep important text and logos within the centered safe area.
            </p>
          </div>

          {/* ── How to use ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-6">How to Resize an Image for a YouTube Banner</h2>
            <div className="space-y-5">
              {[
                {
                  step: "1",
                  title: "Select Your Image",
                  desc: "Click the Select Images button or drag and drop your JPG, JPEG, PNG, or WebP image into the upload area. You can select up to 10 images at once.",
                },
                {
                  step: "2",
                  title: "Choose the YouTube Banner Preset",
                  desc: "Select the YouTube Banner preset to automatically set the output dimensions to 2560 × 1440 pixels. You can also enter custom width and height values if you need a different size.",
                },
                {
                  step: "3",
                  title: "Select a Resize Mode",
                  desc: "Choose Fit to keep the complete image visible inside the output canvas, or select Fill/Crop to fill the exact dimensions by cropping the image from the center.",
                },
                {
                  step: "4",
                  title: "Resize Your Images",
                  desc: "Start the resizing process. Your images are processed directly in your browser using the Canvas API, so they do not need to be uploaded to an external server.",
                },
                {
                  step: "5",
                  title: "Download Your Resized Images",
                  desc: "Download your resized images and check their dimensions before uploading your channel banner to YouTube.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1C1917] text-white text-sm font-bold flex items-center justify-center">
                    {item.step}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#1C1917] mb-1">{item.title}</div>
                    <p className="text-sm text-[#6B645C] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Fit vs Fill ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-2">Fit vs Fill: Which Resizing Mode Should You Choose?</h2>
            <p className="text-sm text-[#6B645C] mb-6">
              Our YouTube Banner Resizer provides two resizing modes to help you prepare images for different requirements.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#E6E2D8] rounded-xl p-5 bg-[#FAF9F5]">
                <div className="flex items-center gap-2 mb-3">
                  <Maximize2 className="w-5 h-5 text-rose-500" />
                  <h3 className="text-sm font-bold text-[#1C1917]">Fit Mode (No Crop)</h3>
                </div>
                <p className="text-sm text-[#6B645C] leading-relaxed mb-3">
                  Fit mode scales your entire image to fit within the selected output dimensions. It preserves the complete image without cutting off any part of the original content. If your image has a different aspect ratio from the YouTube banner canvas, empty space (letterboxing) may appear around it.
                </p>
                <p className="text-xs font-semibold text-rose-600">
                  Choose Fit when you want to keep the entire photograph, logo, or design visible.
                </p>
              </div>
              <div className="border border-[#E6E2D8] rounded-xl p-5 bg-[#FAF9F5]">
                <div className="flex items-center gap-2 mb-3">
                  <Crop className="w-5 h-5 text-rose-500" />
                  <h3 className="text-sm font-bold text-[#1C1917]">Fill Mode (Center Crop)</h3>
                </div>
                <p className="text-sm text-[#6B645C] leading-relaxed mb-3">
                  Fill mode scales your image until the entire output canvas is covered, then crops the excess from the center to produce the exact requested dimensions. This works well when your original image has a different aspect ratio and you want a full-bleed banner without empty spaces.
                </p>
                <p className="text-xs font-semibold text-rose-600">
                  Choose Fill when you prefer a completely filled canvas and do not mind cropping some edges.
                </p>
              </div>
            </div>
          </div>

          {/* ── Safe Area ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-2">YouTube Banner Safe Area Explained</h2>
            <p className="text-sm text-[#6B645C] leading-relaxed mb-4">
              YouTube displays channel banners differently across TVs, computers, tablets, and mobile devices. Although you upload one banner image, not every screen displays the entire canvas.
            </p>
            <p className="text-sm text-[#6B645C] leading-relaxed mb-4">
              The safe area is the centered region where you should place important design elements. Keep the following inside the safe area:
            </p>
            <ul className="space-y-1.5 mb-4">
              {["Channel name", "Brand logo", "Tagline", "Social media information", "Other essential text"].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-[#6B645C]">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-sm text-[#6B645C] leading-relaxed">
              At the minimum banner dimensions of 2048 × 1152 pixels, YouTube specifies a safe area of 1235 × 338 pixels. At the recommended 2560 × 1440 resolution, this scales to approximately 1544 × 423 pixels. Use the remaining canvas for background images, colors, and decorative elements.
            </p>
          </div>

          {/* ── Other presets ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-6">Other YouTube Image Size Presets</h2>
            <div className="space-y-5">
              {[
                {
                  title: "YouTube Banner — 2560 × 1440 Pixels",
                  desc: "Use this preset to resize channel artwork to the recommended YouTube banner dimensions. It is designed for channel backgrounds and branding.",
                },
                {
                  title: "YouTube Thumbnail — 1280 × 720 Pixels",
                  desc: "Use this preset to resize images to a standard 16:9 thumbnail canvas. You can use Fit or Fill mode depending on your design.",
                },
                {
                  title: "YouTube Profile Picture — 800 × 800 Pixels",
                  desc: "Use this square preset to resize channel profile pictures, logos, and other square images.",
                },
                {
                  title: "Custom Image Dimensions",
                  desc: "Need a different image size? Enter your preferred width and height to resize images for other platforms, websites, and design projects.",
                },
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="text-sm font-bold text-[#1C1917] mb-1">{item.title}</h3>
                  <p className="text-sm text-[#6B645C] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Batch + Privacy ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
            <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1C1917] mb-3">Resize Multiple YouTube Images at Once</h2>
              <p className="text-sm text-[#6B645C] leading-relaxed mb-3">
                Our batch resizing feature lets you process up to 10 images in one operation. Select your images, choose your preferred dimensions and resizing mode, and process them together.
              </p>
              <p className="text-xs font-semibold text-[#1C1917] mb-2">Useful for:</p>
              <ul className="space-y-1">
                {[
                  "Multiple banner designs",
                  "Different channel artwork versions",
                  "Consistent dimensions across projects",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-[#6B645C]">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1C1917] mb-3">Your Images Stay on Your Device</h2>
              <p className="text-sm text-[#6B645C] leading-relaxed">
                This tool uses the browser's Canvas API to process images locally on your device. Selected images are not uploaded to our server for resizing. Your browser handles the image processing, allowing you to resize images without sending the original files to an external processing server.
              </p>
            </div>
          </div>

          {/* ── Tips ── */}
          <div className="bg-white border border-[#E6E2D8] rounded-2xl p-6 md:p-8 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1C1917] mb-6">Tips for a YouTube Banner That Looks Good on Every Device</h2>
            <div className="space-y-3">
              {[
                { n: "1", tip: "Use the recommended resolution", detail: "Start with a 2560 × 1440 pixel canvas for your channel artwork." },
                { n: "2", tip: "Keep important elements centered", detail: "Place your channel name and logo inside the safe area." },
                { n: "3", tip: "Choose a suitable background", detail: "Use a clean image or design that represents your channel." },
                { n: "4", tip: "Avoid excessive text", detail: "Keep your channel branding simple and readable." },
                { n: "5", tip: "Check the crop", detail: "Make sure important parts of your design are not cut off on smaller screens." },
                { n: "6", tip: "Check the final file size", detail: "YouTube requires banner images to be 6 MB or smaller." },
              ].map((item) => (
                <div key={item.n} className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center">
                    {item.n}
                  </span>
                  <p className="text-sm text-[#6B645C]">
                    <span className="font-semibold text-[#1C1917]">{item.tip}: </span>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Full FAQ ── */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-[#1C1917] mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                {
                  q: "What is the correct YouTube banner size?",
                  a: "The recommended YouTube banner size is 2560 × 1440 pixels with a 16:9 aspect ratio. The minimum upload dimensions are 2048 × 1152 pixels.",
                },
                {
                  q: "How do I resize an image to 2560 × 1440 for YouTube?",
                  a: "Upload your image, select the YouTube Banner preset, choose Fit or Fill mode, and start resizing. Download the resulting image when processing is complete.",
                },
                {
                  q: "Is this YouTube banner resizer free to use?",
                  a: "Yes, this tool is completely free. There are no usage limits, no signup required, and no watermarks added to your resized images.",
                },
                {
                  q: "Will resizing my image crop it?",
                  a: "It depends on the selected mode. Fit mode keeps the complete image visible and adds letterboxing when necessary. Fill mode crops excess image content from the center to cover the exact output dimensions.",
                },
                {
                  q: "Can I resize multiple images at once?",
                  a: "Yes. You can select and process up to 10 images in one operation.",
                },
                {
                  q: "Are my images uploaded to a server?",
                  a: "No. Image processing happens locally in your browser using the Canvas API. Your selected images are not uploaded to our server.",
                },
                {
                  q: "Which image formats are supported?",
                  a: "The tool supports JPG, JPEG, PNG, and WebP image formats.",
                },
                {
                  q: "What is the YouTube banner safe area?",
                  a: "The safe area is the centered region where important text and logos should be placed to remain visible across different devices. YouTube specifies 1235 × 338 pixels at the minimum banner dimensions of 2048 × 1152 pixels, which scales to approximately 1544 × 423 pixels at the recommended 2560 × 1440 resolution.",
                },
                {
                  q: "Can I resize images to custom dimensions?",
                  a: "Yes. In addition to the available YouTube presets, you can enter your own custom width and height values.",
                },
                {
                  q: "What is the difference between Fit and Fill?",
                  a: "Fit keeps the entire original image visible within the output canvas, potentially leaving empty space. Fill covers the complete output canvas by cropping excess image content from the center.",
                },
                {
                  q: "Can I use this tool to resize YouTube thumbnails and profile pictures?",
                  a: "Yes. The tool includes dedicated presets for YouTube thumbnails (1280 × 720) and profile pictures (800 × 800), as well as custom dimensions for other image resizing requirements.",
                },
                {
                  q: "Does resizing change the original image?",
                  a: "The tool processes the selected image in your browser and generates a resized output. Your original image file is not modified on your device.",
                },
              ].map(({ q, a }) => (
                <div key={q} className="border border-[#E6E2D8] rounded-xl p-5 bg-white">
                  <h3 className="text-sm font-bold text-[#1C1917] mb-2">{q}</h3>
                  <p className="text-sm text-[#6B645C] leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Related Tools ── */}
          <div className="pt-10 border-t border-[#E6E2D8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#1C1917] tracking-tight">More Image Tools</h2>
                <p className="text-xs text-[#78716C] mt-0.5">Free, browser-based utilities — no signup needed.</p>
              </div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
              >
                View All Tools <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { to: "/tools/jpg-compress", label: "JPG Compressor", desc: "Batch optimize" },
                { to: "/tools/webp-to-jpg", label: "WebP to JPG", desc: "Fast & secure" },
                { to: "/tools/png-to-jpg", label: "PNG to JPG", desc: "Universal export" },
                { to: "/tools/heic-to-jpg", label: "HEIC to JPG", desc: "iPhone photos" },
              ].map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="p-4 rounded-xl border border-[#E6E2D8] bg-white hover:border-[#1C1917] transition-all group block text-left shadow-sm"
                >
                  <span className="text-[9px] font-mono uppercase tracking-widest text-rose-500 block mb-1">
                    {tool.desc}
                  </span>
                  <h3 className="text-xs font-bold text-[#1C1917] group-hover:text-rose-600 transition-colors">
                    {tool.label}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default YouTubeBannerResizer;
