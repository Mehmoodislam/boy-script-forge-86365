import { useState, useRef, useMemo } from "react";
import exifr from "exifr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Camera,
    MapPin,
    Calendar,
    Clock,
    FileImage,
    Layers,
    Sliders,
    Search,
    Copy,
    Check,
    Download,
    RefreshCw,
    UploadCloud,
    ExternalLink,
    Info,
    AlertCircle,
    Eye,
    Maximize2,
    CheckCircle2
} from "lucide-react";

interface ParsedMetadata {
    fileName: string;
    fileSizeFormatted: string;
    fileSizeBytes: number;
    fileType: string;
    width: number;
    height: number;
    aspectRatio: string;
    megapixels: string;
    previewUrl: string;

    // Camera
    make?: string;
    model?: string;
    lens?: string;
    software?: string;

    // Exposure
    iso?: number | string;
    fNumber?: number | string;
    exposureTime?: string;
    focalLength?: string;
    focalLength35mm?: string;
    shutterSpeed?: string;
    exposureProgram?: string;
    meteringMode?: string;
    flash?: string;
    whiteBalance?: string;

    // Date
    dateTaken?: string;
    dateModified?: string;
    dateDigitized?: string;

    // GPS
    latitude?: number;
    longitude?: number;
    altitude?: number;
    gpsDms?: string;

    // Technical
    colorSpace?: string;
    orientation?: string | number;
    xResolution?: number;
    yResolution?: number;
    resolutionUnit?: string;

    // Raw tags
    rawTags: Record<string, any>;
}

export default function ImageMetadataViewerTool() {
    const [isLoading, setIsLoading] = useState(false);
    const [metadata, setMetadata] = useState<ParsedMetadata | null>(null);
    const [activeTab, setActiveTab] = useState<"summary" | "camera" | "gps" | "dates" | "raw">("summary");
    const [searchQuery, setSearchQuery] = useState("");
    const [isCopied, setIsCopied] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatBytes = (bytes: number): string => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const toDMS = (deg: number, isLat: boolean): string => {
        const absolute = Math.abs(deg);
        const degrees = Math.floor(absolute);
        const minutesNotTruncated = (absolute - degrees) * 60;
        const minutes = Math.floor(minutesNotTruncated);
        const seconds = Math.floor((minutesNotTruncated - minutes) * 60);
        const direction = isLat ? (deg >= 0 ? "N" : "S") : (deg >= 0 ? "E" : "W");
        return `${degrees}° ${minutes}' ${seconds}" ${direction}`;
    };

    const formatFraction = (val: any): string => {
        if (typeof val === "number") {
            if (val < 1 && val > 0) {
                const denom = Math.round(1 / val);
                return `1/${denom} s`;
            }
            return `${val} s`;
        }
        return val ? String(val) : "";
    };

    const processImageFile = async (file: File) => {
        setIsLoading(true);
        setMetadata(null);
        setSearchQuery("");

        try {
            // Create object URL for preview and intrinsic dimension inspection
            const previewUrl = URL.createObjectURL(file);

            // Get dimensions via Image
            const img = new Image();
            img.src = previewUrl;
            await new Promise((resolve) => {
                img.onload = () => resolve(true);
                img.onerror = () => resolve(false);
            });

            const width = img.naturalWidth || 0;
            const height = img.naturalHeight || 0;
            const megapixels = width && height ? ((width * height) / 1000000).toFixed(2) + " MP" : "N/A";

            // Aspect ratio calculation
            const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
            let aspectRatio = "N/A";
            if (width && height) {
                const divisor = gcd(width, height);
                aspectRatio = `${width / divisor}:${height / divisor}`;
            }

            // Parse EXIF via exifr
            let rawData: Record<string, any> = {};
            try {
                rawData = (await exifr.parse(file, {
                    tiff: true,
                    xmp: true,
                    icc: true,
                    iptc: true,
                    jfif: true,
                    gps: true,
                    mergeOutput: true,
                })) || {};
            } catch (err) {
                console.warn("EXIF parsing notice:", err);
            }

            // Extract camera details
            const make = rawData.Make || rawData.make;
            const model = rawData.Model || rawData.model;
            const lens = rawData.LensModel || rawData.Lens || rawData.lens;
            const software = rawData.Software || rawData.software;

            // Extract exposure
            const iso = rawData.ISO || rawData.PhotographicSensitivity || rawData.iso;
            const fNumber = rawData.FNumber || rawData.ApertureValue;
            const exposureTime = rawData.ExposureTime ? formatFraction(rawData.ExposureTime) : undefined;
            const focalLength = rawData.FocalLength ? `${rawData.FocalLength} mm` : undefined;
            const focalLength35mm = rawData.FocalLengthIn35mmFormat ? `${rawData.FocalLengthIn35mmFormat} mm (35mm equiv)` : undefined;
            const shutterSpeed = rawData.ShutterSpeedValue ? formatFraction(Math.pow(2, -rawData.ShutterSpeedValue)) : undefined;

            // Extract dates
            const dateTaken = rawData.DateTimeOriginal ? new Date(rawData.DateTimeOriginal).toLocaleString() : undefined;
            const dateDigitized = rawData.CreateDate ? new Date(rawData.CreateDate).toLocaleString() : undefined;
            const dateModified = rawData.ModifyDate ? new Date(rawData.ModifyDate).toLocaleString() : new Date(file.lastModified).toLocaleString();

            // Extract GPS
            let lat: number | undefined = rawData.latitude || rawData.GPSLatitude;
            let lon: number | undefined = rawData.longitude || rawData.GPSLongitude;
            let alt: number | undefined = rawData.altitude || rawData.GPSAltitude;

            let gpsDms: string | undefined;
            if (typeof lat === "number" && typeof lon === "number") {
                gpsDms = `${toDMS(lat, true)}, ${toDMS(lon, false)}`;
            }

            setMetadata({
                fileName: file.name,
                fileSizeFormatted: formatBytes(file.size),
                fileSizeBytes: file.size,
                fileType: file.type || "image/" + file.name.split(".").pop()?.toLowerCase(),
                width,
                height,
                aspectRatio,
                megapixels,
                previewUrl,
                make,
                model,
                lens,
                software,
                iso,
                fNumber: fNumber ? `f/${fNumber}` : undefined,
                exposureTime,
                focalLength,
                focalLength35mm,
                shutterSpeed,
                exposureProgram: rawData.ExposureProgram ? String(rawData.ExposureProgram) : undefined,
                meteringMode: rawData.MeteringMode ? String(rawData.MeteringMode) : undefined,
                flash: rawData.Flash ? String(rawData.Flash) : undefined,
                whiteBalance: rawData.WhiteBalance ? String(rawData.WhiteBalance) : undefined,
                dateTaken,
                dateDigitized,
                dateModified,
                latitude: lat,
                longitude: lon,
                altitude: alt ? Math.round(alt) : undefined,
                gpsDms,
                colorSpace: rawData.ColorSpace ? String(rawData.ColorSpace) : undefined,
                orientation: rawData.Orientation,
                xResolution: rawData.XResolution,
                yResolution: rawData.YResolution,
                resolutionUnit: rawData.ResolutionUnit ? String(rawData.ResolutionUnit) : undefined,
                rawTags: rawData,
            });

            toast.success("Image metadata analyzed successfully!");
        } catch (error) {
            console.error("Error analyzing metadata:", error);
            toast.error("Failed to read image metadata. The file may be corrupted.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processImageFile(e.target.files[0]);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processImageFile(e.dataTransfer.files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleCopyJson = () => {
        if (!metadata) return;
        navigator.clipboard.writeText(JSON.stringify(metadata.rawTags, null, 2));
        setIsCopied(true);
        toast.success("All raw metadata copied to clipboard as JSON!");
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleDownloadReport = () => {
        if (!metadata) return;
        const report = {
            fileName: metadata.fileName,
            fileSize: metadata.fileSizeFormatted,
            fileType: metadata.fileType,
            dimensions: `${metadata.width} x ${metadata.height}`,
            megapixels: metadata.megapixels,
            camera: {
                make: metadata.make || "N/A",
                model: metadata.model || "N/A",
                lens: metadata.lens || "N/A",
                software: metadata.software || "N/A",
            },
            exposure: {
                iso: metadata.iso || "N/A",
                aperture: metadata.fNumber || "N/A",
                exposureTime: metadata.exposureTime || "N/A",
                focalLength: metadata.focalLength || "N/A",
            },
            date: {
                taken: metadata.dateTaken || "N/A",
                modified: metadata.dateModified || "N/A",
            },
            gps: metadata.latitude && metadata.longitude ? {
                latitude: metadata.latitude,
                longitude: metadata.longitude,
                dms: metadata.gpsDms,
                googleMapsUrl: `https://www.google.com/maps?q=${metadata.latitude},${metadata.longitude}`
            } : "No GPS data found",
            allRawExif: metadata.rawTags,
        };

        const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${metadata.fileName.replace(/\.[^/.]+$/, "")}_metadata_report.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Metadata report downloaded.");
    };

    // Filter raw tags for search
    const filteredRawTags = useMemo(() => {
        if (!metadata) return [];
        const entries = Object.entries(metadata.rawTags);
        if (!searchQuery.trim()) return entries;
        const q = searchQuery.toLowerCase();
        return entries.filter(
            ([key, val]) =>
                key.toLowerCase().includes(q) ||
                (val !== null && val !== undefined && String(val).toLowerCase().includes(q))
        );
    }, [metadata, searchQuery]);

    const hasCameraData = !!(metadata?.make || metadata?.model || metadata?.iso || metadata?.fNumber || metadata?.exposureTime);
    const hasGpsData = typeof metadata?.latitude === "number" && typeof metadata?.longitude === "number";

    return (
        <div className="w-full bg-card rounded-2xl border border-border shadow-sm p-4 md:p-8">
            {/* Upload Area */}
            {!metadata ? (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-border hover:border-primary/60 rounded-2xl p-8 md:p-14 text-center cursor-pointer transition-all bg-muted/20 hover:bg-muted/40 group flex flex-col items-center justify-center min-h-[280px]"
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileInput}
                        accept="image/jpeg,image/png,image/webp,image/gif,image/tiff,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.tiff,.tif,.heic,.heif,.avif"
                        className="hidden"
                    />
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                        {isLoading ? (
                            <RefreshCw className="w-8 h-8 animate-spin" />
                        ) : (
                            <UploadCloud className="w-8 h-8" />
                        )}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-foreground mb-1">
                        {isLoading ? "Analyzing Photo Metadata..." : "Select or Drop Image to View Metadata"}
                    </h3>
                    <p className="text-xs md:text-sm text-muted-foreground max-w-md mb-4">
                        Inspect hidden EXIF data, camera settings, timestamps, GPS coordinates, and file properties directly in your browser.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {["JPG", "PNG", "WebP", "GIF", "TIFF", "HEIC", "AVIF"].map((fmt) => (
                            <span key={fmt} className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground border border-border/80">
                                {fmt}
                            </span>
                        ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground/80 mt-4 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>100% Client-Side. No images are uploaded to any server.</span>
                    </p>
                </div>
            ) : (
                /* Metadata Analysis Display */
                <div className="space-y-6">
                    {/* Top Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-border shrink-0 bg-muted">
                                <img
                                    src={metadata.previewUrl}
                                    alt={metadata.fileName}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm md:text-base text-foreground truncate max-w-xs md:max-w-md" title={metadata.fileName}>
                                    {metadata.fileName}
                                </h3>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                    <span>{metadata.fileSizeFormatted}</span>
                                    <span>&bull;</span>
                                    <span>{metadata.width} &times; {metadata.height} ({metadata.megapixels})</span>
                                </div>
                            </div>
                        </div>

                        {/* Top Controls */}
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCopyJson}
                                className="text-xs gap-1.5"
                                title="Copy all raw metadata tags as JSON"
                            >
                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{isCopied ? "Copied" : "Copy JSON"}</span>
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleDownloadReport}
                                className="text-xs gap-1.5"
                                title="Download structured metadata report"
                            >
                                <Download className="w-3.5 h-3.5" />
                                <span>Export Report</span>
                            </Button>

                            <Button
                                variant="default"
                                size="sm"
                                onClick={() => {
                                    setMetadata(null);
                                    if (fileInputRef.current) fileInputRef.current.value = "";
                                }}
                                className="text-xs gap-1.5"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Check Another Image</span>
                            </Button>
                        </div>
                    </div>

                    {/* Quick Metric Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {/* Camera */}
                        <div className="p-3.5 rounded-xl bg-muted/30 border border-border">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                                <Camera className="w-3.5 h-3.5 text-primary" />
                                <span>Camera / Device</span>
                            </div>
                            <div className="text-sm font-bold text-foreground truncate" title={metadata.model || "Not recorded"}>
                                {metadata.model || metadata.make || "Not recorded"}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                                {metadata.make ? metadata.make : "No brand tag"}
                            </div>
                        </div>

                        {/* Dimensions */}
                        <div className="p-3.5 rounded-xl bg-muted/30 border border-border">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                                <Maximize2 className="w-3.5 h-3.5 text-primary" />
                                <span>Dimensions</span>
                            </div>
                            <div className="text-sm font-bold text-foreground">
                                {metadata.width} &times; {metadata.height}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                                {metadata.megapixels} &bull; {metadata.aspectRatio}
                            </div>
                        </div>

                        {/* Date Taken */}
                        <div className="p-3.5 rounded-xl bg-muted/30 border border-border">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                                <Calendar className="w-3.5 h-3.5 text-primary" />
                                <span>Capture Date</span>
                            </div>
                            <div className="text-sm font-bold text-foreground truncate" title={metadata.dateTaken || "Not recorded"}>
                                {metadata.dateTaken ? metadata.dateTaken.split(",")[0] : "Not recorded"}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                                {metadata.dateTaken ? (metadata.dateTaken.split(",")[1] || "Preserved") : "No EXIF date"}
                            </div>
                        </div>

                        {/* GPS Location */}
                        <div className="p-3.5 rounded-xl bg-muted/30 border border-border">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                                <MapPin className="w-3.5 h-3.5 text-primary" />
                                <span>GPS Geotag</span>
                            </div>
                            <div className="text-sm font-bold truncate">
                                {hasGpsData ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>GPS Found</span>
                                    </span>
                                ) : (
                                    <span className="text-muted-foreground font-normal">No Geotag</span>
                                )}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                                {hasGpsData ? `${metadata.latitude?.toFixed(4)}, ${metadata.longitude?.toFixed(4)}` : "Location disabled"}
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-border pb-2">
                        {[
                            { id: "summary", label: "Overview & File Info", icon: FileImage },
                            { id: "camera", label: "Camera & Exposure", icon: Camera },
                            { id: "gps", label: "GPS & Location", icon: MapPin },
                            { id: "dates", label: "Timestamps", icon: Clock },
                            { id: "raw", label: `All Metadata Tags (${Object.keys(metadata.rawTags).length})`, icon: Sliders },
                        ].map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                                        activeTab === tab.id
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* TAB CONTENT: Summary & File Info */}
                    {activeTab === "summary" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                                <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                                    <FileImage className="w-4 h-4 text-primary" />
                                    <span>File Specifications</span>
                                </h4>
                                <div className="divide-y divide-border/60 text-xs">
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">File Name:</span>
                                        <span className="font-medium text-foreground text-right truncate max-w-[200px]" title={metadata.fileName}>{metadata.fileName}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">File Size:</span>
                                        <span className="font-medium text-foreground">{metadata.fileSizeFormatted} ({metadata.fileSizeBytes.toLocaleString()} bytes)</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">MIME Format:</span>
                                        <span className="font-medium text-foreground">{metadata.fileType}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Image Dimensions:</span>
                                        <span className="font-medium text-foreground">{metadata.width} &times; {metadata.height} px</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Aspect Ratio:</span>
                                        <span className="font-medium text-foreground">{metadata.aspectRatio}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Megapixels:</span>
                                        <span className="font-medium text-foreground">{metadata.megapixels}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                                <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                                    <Sliders className="w-4 h-4 text-primary" />
                                    <span>Color & Resolution</span>
                                </h4>
                                <div className="divide-y divide-border/60 text-xs">
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Color Space:</span>
                                        <span className="font-medium text-foreground">{metadata.colorSpace || "sRGB (Standard)"}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Orientation:</span>
                                        <span className="font-medium text-foreground">{metadata.orientation || "Horizontal (normal)"}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Horizontal Resolution:</span>
                                        <span className="font-medium text-foreground">{metadata.xResolution ? `${metadata.xResolution} DPI` : "Not recorded"}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Vertical Resolution:</span>
                                        <span className="font-medium text-foreground">{metadata.yResolution ? `${metadata.yResolution} DPI` : "Not recorded"}</span>
                                    </div>
                                    <div className="py-2 flex justify-between">
                                        <span className="text-muted-foreground">Metadata Standard:</span>
                                        <span className="font-medium text-foreground">{Object.keys(metadata.rawTags).length > 0 ? "EXIF / TIFF / XMP Preserved" : "Basic File Properties"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: Camera & Exposure */}
                    {activeTab === "camera" && (
                        <div className="space-y-4">
                            {!hasCameraData && (
                                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <div>
                                        <strong>Camera EXIF Not Detected:</strong> This file does not contain camera hardware or exposure metadata. This is typical for images saved from social media, messaging apps, or graphic software where camera tags are automatically stripped.
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                                    <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                                        <Camera className="w-4 h-4 text-primary" />
                                        <span>Camera Equipment</span>
                                    </h4>
                                    <div className="divide-y divide-border/60 text-xs">
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Manufacturer:</span>
                                            <span className="font-medium text-foreground">{metadata.make || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Camera Model:</span>
                                            <span className="font-medium text-foreground">{metadata.model || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Lens Model:</span>
                                            <span className="font-medium text-foreground">{metadata.lens || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Software / Firmware:</span>
                                            <span className="font-medium text-foreground">{metadata.software || "Not recorded"}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                                    <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                                        <Eye className="w-4 h-4 text-primary" />
                                        <span>Shooting & Exposure Settings</span>
                                    </h4>
                                    <div className="divide-y divide-border/60 text-xs">
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Aperture (F-Stop):</span>
                                            <span className="font-medium text-foreground">{metadata.fNumber || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Shutter Speed:</span>
                                            <span className="font-medium text-foreground">{metadata.exposureTime || metadata.shutterSpeed || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">ISO Sensitivity:</span>
                                            <span className="font-medium text-foreground">{metadata.iso ? `ISO ${metadata.iso}` : "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Focal Length:</span>
                                            <span className="font-medium text-foreground">{metadata.focalLength || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">35mm Equivalent:</span>
                                            <span className="font-medium text-foreground">{metadata.focalLength35mm || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">Flash:</span>
                                            <span className="font-medium text-foreground">{metadata.flash || "Not recorded"}</span>
                                        </div>
                                        <div className="py-2 flex justify-between">
                                            <span className="text-muted-foreground">White Balance:</span>
                                            <span className="font-medium text-foreground">{metadata.whiteBalance || "Auto / Not recorded"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: GPS & Location */}
                    {activeTab === "gps" && (
                        <div className="space-y-4">
                            {hasGpsData ? (
                                <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                                            <MapPin className="w-4 h-4" />
                                            <span>GPS Coordinates Found in Photo</span>
                                        </div>
                                        <Badge variant="outline" className="border-emerald-500 text-emerald-500 text-xs">
                                            Geotagged
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        <div className="p-3 rounded-lg bg-background border border-border">
                                            <span className="text-muted-foreground block text-[11px] mb-0.5">Latitude (Decimal)</span>
                                            <strong className="text-foreground text-sm font-mono">{metadata.latitude}</strong>
                                        </div>
                                        <div className="p-3 rounded-lg bg-background border border-border">
                                            <span className="text-muted-foreground block text-[11px] mb-0.5">Longitude (Decimal)</span>
                                            <strong className="text-foreground text-sm font-mono">{metadata.longitude}</strong>
                                        </div>
                                        <div className="p-3 rounded-lg bg-background border border-border sm:col-span-2">
                                            <span className="text-muted-foreground block text-[11px] mb-0.5">DMS Coordinates</span>
                                            <strong className="text-foreground text-sm font-mono">{metadata.gpsDms}</strong>
                                        </div>
                                        {metadata.altitude !== undefined && (
                                            <div className="p-3 rounded-lg bg-background border border-border sm:col-span-2">
                                                <span className="text-muted-foreground block text-[11px] mb-0.5">Altitude</span>
                                                <strong className="text-foreground text-sm font-mono">{metadata.altitude} meters above sea level</strong>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <a
                                            href={`https://www.google.com/maps?q=${metadata.latitude},${metadata.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-colors"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>Open Location in Google Maps</span>
                                        </a>

                                        <a
                                            href={`https://www.openstreetmap.org/?mlat=${metadata.latitude}&mlon=${metadata.longitude}#map=16/${metadata.latitude}/${metadata.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-muted font-medium text-xs text-foreground transition-colors"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>Open in OpenStreetMap</span>
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 rounded-xl border border-border bg-muted/20 text-center space-y-3">
                                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                                        <MapPin className="w-6 h-6" />
                                    </div>
                                    <h4 className="font-bold text-base text-foreground">No GPS Information Found</h4>
                                    <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                                        This image does not contain geographic coordinates. Location data is only recorded if location tagging was enabled on the camera or smartphone when the photo was taken, and the metadata has not been removed.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB CONTENT: Dates */}
                    {activeTab === "dates" && (
                        <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                            <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                                <Clock className="w-4 h-4 text-primary" />
                                <span>Recorded Timestamps</span>
                            </h4>
                            <div className="divide-y divide-border/60 text-xs">
                                <div className="py-2.5 flex justify-between">
                                    <div>
                                        <strong className="text-foreground block">Date & Time Captured (Original)</strong>
                                        <span className="text-muted-foreground text-[11px]">When the photo was initially snapped by the camera.</span>
                                    </div>
                                    <span className="font-medium text-foreground">{metadata.dateTaken || "Not recorded in EXIF"}</span>
                                </div>
                                <div className="py-2.5 flex justify-between">
                                    <div>
                                        <strong className="text-foreground block">Digitized Date</strong>
                                        <span className="text-muted-foreground text-[11px]">When the image was converted to digital format.</span>
                                    </div>
                                    <span className="font-medium text-foreground">{metadata.dateDigitized || "Not recorded"}</span>
                                </div>
                                <div className="py-2.5 flex justify-between">
                                    <div>
                                        <strong className="text-foreground block">File Modified Date</strong>
                                        <span className="text-muted-foreground text-[11px]">Last time the file container was modified.</span>
                                    </div>
                                    <span className="font-medium text-foreground">{metadata.dateModified || "N/A"}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: All Raw Tags */}
                    {activeTab === "raw" && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="relative flex-1">
                                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search any tag name or value (e.g. ISO, Lens, Model, GPS)..."
                                        className="pl-9 text-xs"
                                    />
                                </div>
                                {searchQuery && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSearchQuery("")}
                                        className="text-xs"
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>

                            <div className="rounded-xl border border-border overflow-hidden">
                                <div className="max-h-96 overflow-y-auto">
                                    <table className="w-full text-left text-xs border-collapse">
                                        <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm border-b border-border font-bold">
                                            <tr>
                                                <th className="p-3 w-1/3">Tag Name</th>
                                                <th className="p-3">Extracted Value</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredRawTags.length > 0 ? (
                                                filteredRawTags.map(([tagKey, tagVal]) => (
                                                    <tr key={tagKey} className="hover:bg-muted/30">
                                                        <td className="p-3 font-mono font-medium text-foreground break-all">{tagKey}</td>
                                                        <td className="p-3 text-muted-foreground break-all">
                                                            {typeof tagVal === "object" && tagVal !== null
                                                                ? JSON.stringify(tagVal)
                                                                : String(tagVal)}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={2} className="p-6 text-center text-muted-foreground">
                                                        No matching metadata tags found for "{searchQuery}".
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}