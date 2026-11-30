import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import ImageMetadataViewerTool from "@/components/tools/ImageMetadataViewerTool";
import { Badge } from "@/components/ui/badge";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Camera,
    MapPin,
    Calendar,
    FileImage,
    Layers,
    Sliders,
    Search,
    ShieldCheck,
    CheckCircle2,
    Eye,
    HelpCircle,
    ArrowRight,
    Sparkles,
    Check,
    AlertTriangle,
    Lock,
    Cpu,
    Smartphone
} from "lucide-react";

export default function ImageMetadataViewerPage() {
    const pageTitle = "Image Metadata Viewer – Free Online EXIF Viewer";
    const pageDescription = "View image metadata online for free. Check EXIF data, camera details, GPS location, photo date, image dimensions and more. No file upload required.";
    const canonicalUrl = "https://freeimageprompt.com/tools/image-metadata-viewer/";

    const faqs = [
        {
            q: "What is an Image Metadata Viewer?",
            a: "An Image Metadata Viewer is an online tool or software application that reads and displays information stored inside an image file. It can reveal details such as camera information, capture date, image dimensions, file size, and GPS coordinates when available."
        },
        {
            q: "How can I view image metadata online?",
            a: "Open an online image metadata viewer, select a supported image from your device, and allow the tool to analyze it. The available metadata will then be displayed in your browser."
        },
        {
            q: "What is EXIF data in a photo?",
            a: "EXIF stands for Exchangeable Image File Format. It is a metadata standard commonly used in digital photographs to store information such as camera make, camera model, capture date, exposure settings, and GPS coordinates."
        },
        {
            q: "Can I find the location where a photo was taken?",
            a: "Yes, if the image contains GPS metadata. An EXIF viewer can display saved latitude and longitude coordinates. If location information was never recorded or has been removed, the original location generally cannot be recovered from the image metadata alone."
        },
        {
            q: "How do I find the camera model from a picture?",
            a: "Open the picture using an image metadata viewer and check its EXIF information. If the camera information has been preserved, you may find the manufacturer and model listed in the metadata."
        },
        {
            q: "Can I check when a photo was taken?",
            a: "Yes. Some photographs contain an EXIF capture timestamp that indicates when the camera recorded the image. However, timestamps can be modified, so they are not guaranteed to be accurate or authentic."
        },
        {
            q: "Why does my image have no EXIF data?",
            a: "An image may not contain EXIF data because the camera did not record it, an editing application removed it, or the image was exported or converted without preserving the original metadata."
        },
        {
            q: "Do screenshots contain EXIF metadata?",
            a: "Screenshots usually contain less camera-related EXIF information than photographs. They may still have basic file properties, dimensions, timestamps, or other metadata depending on the device and operating system."
        },
        {
            q: "Does WhatsApp remove photo metadata?",
            a: "WhatsApp may remove or alter certain image metadata when photographs are sent as regular images. The exact result can depend on how the image is shared and processed. Sending an image as a document may preserve more of its original file information."
        },
        {
            q: "Can image metadata be edited?",
            a: "Yes. Image metadata can be modified using compatible metadata editing software. Our Image Metadata Viewer is designed for viewing available metadata only; it does not edit or remove metadata."
        },
        {
            q: "Is it safe to use an online EXIF viewer?",
            a: "Safety depends on how the tool processes and handles your files. Our Image Metadata Viewer processes selected images locally in your browser and does not upload them to our servers for inspection."
        },
        {
            q: "Can I view JPG metadata online for free?",
            a: "Yes. You can use our free online Image Metadata Viewer to inspect available metadata in JPG and JPEG files without installing software or registering an account."
        },
        {
            q: "What image formats does this tool support?",
            a: "Our tool supports JPG, JPEG, PNG, WebP, GIF, TIFF, HEIC, and AVIF image formats. The metadata fields displayed depend on the information stored in each image."
        },
        {
            q: "Can I find GPS coordinates from an image?",
            a: "Yes, when GPS information is stored in the image. The metadata may include latitude and longitude coordinates, and sometimes altitude or other location-related details."
        },
        {
            q: "Does image metadata prove that a photo is original?",
            a: "No. Metadata can be edited, removed, or changed by image processing software. Although it can provide useful technical information, it does not independently prove that an image is original or authentic."
        }
    ];

    const schemas = [
        {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "WebApplication",
                    "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#webapp",
                    "name": "Image Metadata Viewer",
                    "url": canonicalUrl,
                    "description": "A free online image metadata viewer that processes images locally in the browser and displays available EXIF data, camera information, date and time, GPS coordinates, image dimensions, and file size.",
                    "applicationCategory": "UtilitiesApplication",
                    "operatingSystem": "Any",
                    "browserRequirements": "Requires a modern web browser with JavaScript enabled.",
                    "offers": {
                        "@type": "Offer",
                        "price": "0",
                        "priceCurrency": "USD"
                    },
                    "isAccessibleForFree": true,
                    "featureList": [
                        "View available EXIF metadata",
                        "Inspect camera make and model",
                        "Check image date and time",
                        "View GPS location and coordinates when available",
                        "Inspect image dimensions and file size",
                        "Local browser-based image processing",
                        "Supports JPG and JPEG formats",
                        "Supports PNG format",
                        "Supports WebP format",
                        "Supports GIF format",
                        "Supports TIFF format",
                        "Supports HEIC and HEIF formats",
                        "Supports AVIF format"
                    ]
                },
                {
                    "@type": "WebPage",
                    "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#webpage",
                    "url": canonicalUrl,
                    "name": "Image Metadata Viewer – View Photo EXIF Data Online",
                    "description": pageDescription,
                    "isPartOf": {
                        "@type": "WebSite",
                        "@id": "https://freeimageprompt.com/#website",
                        "name": "FreeImagePrompt",
                        "url": "https://freeimageprompt.com/"
                    },
                    "mainEntity": {
                        "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#webapp"
                    },
                    "breadcrumb": {
                        "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#breadcrumb"
                    },
                    "inLanguage": "en"
                },
                {
                    "@type": "BreadcrumbList",
                    "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#breadcrumb",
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
                            "name": "Image Metadata Viewer",
                            "item": canonicalUrl
                        }
                    ]
                },
                {
                    "@type": "FAQPage",
                    "@id": "https://freeimageprompt.com/tools/image-metadata-viewer/#faq",
                    "mainEntity": faqs.map(faq => ({
                        "@type": "Question",
                        "name": faq.q,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": faq.a
                        }
                    }))
                }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <SEOHead
                title={pageTitle}
                description={pageDescription}
                canonicalUrl={canonicalUrl}
                keywords="Image Metadata Viewer, EXIF viewer online, view photo EXIF data, check image metadata, read photo metadata, photo GPS coordinates viewer, camera details from photo, free metadata checker"
                schema={schemas}
            />

            <Navigation />

            {/* Breadcrumb Navigation */}
            <div className="border-b border-border/60 bg-muted/20">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/tools" className="hover:text-foreground transition-colors">Tools</Link>
                    <span>/</span>
                    <span className="text-foreground font-medium">Image Metadata Viewer</span>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 md:py-12">
                {/* 1. Header & Intro */}
                <header className="text-center max-w-3xl mx-auto mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
                        <Camera className="w-3.5 h-3.5" />
                        <span>Client-Side Photo EXIF & Metadata Inspector</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                        Image Metadata Viewer – View Photo EXIF Data Online
                    </h1>
                    <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                        Images contain more than just the visual content you see. A photo can also store hidden information about the camera, date and time, image dimensions, file size, and even the GPS location where it was captured. This information is known as image metadata.
                    </p>
                    <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                        With our <strong>free Image Metadata Viewer</strong>, you can inspect hidden photo information directly in your browser. Simply select an image to explore its available EXIF data, camera details, timestamps, GPS coordinates, and other image properties.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        Our online image metadata viewer supports JPG, JPEG, PNG, WebP, GIF, TIFF, HEIC, and AVIF formats. No registration or software installation is required. Your image is processed locally in your browser and is not uploaded to our servers.
                    </p>
                </header>

                {/* 2. Interactive Tool Section */}
                <section className="mb-14">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                            <Sliders className="w-5 h-5 text-primary" />
                            <span>View Image Metadata Online for Free</span>
                        </h2>
                        <Badge variant="secondary" className="text-xs">
                            100% Client-Side
                        </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">
                        Want to know what's stored inside your photos? Use our free online EXIF viewer to inspect image information in just a few steps.
                    </p>

                    {/* The Live Interactive Tool */}
                    <ImageMetadataViewerTool />

                    {/* Features summary bar */}
                    <div className="mt-4 p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground space-y-2">
                        <div className="font-semibold text-foreground">Select an image from your device and let the tool analyze its available metadata:</div>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-[11px] pt-1">
                            <li className="flex items-center gap-1.5">&bull; EXIF metadata stored in the image</li>
                            <li className="flex items-center gap-1.5">&bull; Camera make and model</li>
                            <li className="flex items-center gap-1.5">&bull; Photo date and time</li>
                            <li className="flex items-center gap-1.5">&bull; GPS location & coordinates (when available)</li>
                            <li className="flex items-center gap-1.5">&bull; Image dimensions and file size</li>
                            <li className="flex items-center gap-1.5">&bull; Exposure, ISO, Shutter & Aperture</li>
                        </ul>
                    </div>
                </section>

                {/* 3. What Is Image Metadata? */}
                <section className="mb-14 p-6 md:p-8 rounded-2xl bg-card border border-border shadow-sm">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-primary" />
                        <span>What Is Image Metadata?</span>
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                        Image metadata is information stored within or associated with an image file. It describes details about the image, including how it was created, when it was captured, and which device or camera was used.
                    </p>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        For example, when you take a picture with a smartphone or digital camera, the device may save additional information alongside the image. This information can include the camera model, capture date, exposure settings, and GPS coordinates.
                    </p>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        Metadata is not normally visible when you simply open or view a photograph. However, an image metadata viewer can read supported metadata fields and display them in an understandable format.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-muted/30 border border-border">
                            <h3 className="font-bold text-sm text-foreground mb-1">EXIF (Exchangeable Image File Format)</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Stores photographic technical information such as camera make, model, capture date, exposure settings, shutter speed, and GPS coordinates.
                            </p>
                        </div>

                        <div className="p-4 rounded-xl bg-muted/30 border border-border">
                            <h3 className="font-bold text-sm text-foreground mb-1">IPTC Standard</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Can store journalistic information such as captions, image descriptions, creator details, editorial headlines, and copyright notices.
                            </p>
                        </div>

                        <div className="p-4 rounded-xl bg-muted/30 border border-border">
                            <h3 className="font-bold text-sm text-foreground mb-1">XMP (Extensible Metadata Platform)</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Created by Adobe to contain rich descriptive information, post-processing editing histories, and structured custom metadata.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 4. What Information Can You Find in an Image? */}
                <section className="mb-14">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                        What Information Can You Find in an Image?
                    </h2>
                    <p className="text-muted-foreground mb-8 leading-relaxed">
                        A photo metadata viewer can help you understand the technical information stored in an image. The exact details depend on what was recorded and preserved in the original file.
                    </p>

                    <div className="space-y-6">
                        {/* 1. EXIF Data */}
                        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Sliders className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg md:text-xl font-bold text-foreground">1. EXIF Data</h3>
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3">
                                EXIF data is one of the most common types of metadata found in digital photographs. It records technical information about how an image was captured.
                            </p>
                            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                                Depending on the image, EXIF metadata may include:
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground">
                                <span>&bull; Camera manufacturer</span>
                                <span>&bull; Camera model</span>
                                <span>&bull; Date and time captured</span>
                                <span>&bull; Exposure settings</span>
                                <span>&bull; ISO sensitivity</span>
                                <span>&bull; Lens Aperture (F-Stop)</span>
                                <span>&bull; Shutter speed</span>
                                <span>&bull; Focal length</span>
                                <span>&bull; GPS coordinates</span>
                            </div>
                        </div>

                        {/* 2. Camera Make and Model */}
                        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Camera className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg md:text-xl font-bold text-foreground">2. Camera Make and Model</h3>
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-2">
                                Want to know which camera or smartphone was used to take a picture? Image metadata may contain the camera manufacturer and model. This information can help photographers, editors, and researchers understand the equipment used to capture an image.
                            </p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                For example, a photo may contain information identifying its camera brand (such as Canon, Nikon, Sony, Apple, Samsung, or Google) and specific device model. Use the image metadata checker to inspect the camera information saved inside your photo.
                            </p>
                        </div>

                        {/* 3. Photo Date and Time */}
                        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg md:text-xl font-bold text-foreground">3. Photo Date and Time</h3>
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3">
                                Image metadata can contain timestamps that indicate when a photo was captured or modified. These details can be useful when:
                            </p>
                            <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside mb-3">
                                <li>Organizing personal photo collections</li>
                                <li>Checking the recorded capture date</li>
                                <li>Comparing photographs</li>
                                <li>Reviewing image properties and chronologies</li>
                                <li>Understanding the history of a digital image</li>
                            </ul>
                            <p className="text-[11px] text-muted-foreground/80 italic">
                                Keep in mind that timestamps can sometimes be changed by editing software, file transfers, or device settings. They should not automatically be treated as proof of when an image was originally created.
                            </p>
                        </div>

                        {/* 4. GPS Location and Coordinates */}
                        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg md:text-xl font-bold text-foreground">4. GPS Location and Coordinates</h3>
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3">
                                Some smartphones and digital cameras save GPS coordinates when a photograph is captured with location tagging enabled. These coordinates may help identify the geographical location where a picture was taken.
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground mb-4">
                                <span>&bull; Latitude</span>
                                <span>&bull; Longitude</span>
                                <span>&bull; Altitude</span>
                                <span>&bull; GPS Heading & Direction</span>
                            </div>
                            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
                                <strong>Important Privacy Notice:</strong> Not every photo contains GPS information. Location data may be unavailable if geotagging was disabled, metadata was removed, or the image was processed by another application. Be careful when sharing original photographs publicly because GPS metadata may reveal private home or travel locations.
                            </div>
                        </div>

                        {/* 5. Image Dimensions and File Size */}
                        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <FileImage className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg md:text-xl font-bold text-foreground">5. Image Dimensions and File Size</h3>
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3">
                                Image properties provide useful technical information about a photograph. Our image metadata tool helps you inspect basic image details, including image width, image height, resolution, and total file size.
                            </p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                These properties help you evaluate an image's resolution, print viability, and storage requirements before using a photograph in a website, print brochure, or graphic design project.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 5. Supported Image Formats */}
                <section className="mb-14">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                        Supported Image Formats
                    </h2>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                        Our free online image metadata viewer supports several commonly used image formats. You can select a compatible file from your device and inspect the metadata available inside it:
                    </p>

                    <div className="overflow-x-auto rounded-xl border border-border shadow-sm mb-4">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead>
                                <tr className="bg-muted/60 border-b border-border">
                                    <th className="p-3.5 font-bold text-foreground w-1/3">Image Format</th>
                                    <th className="p-3.5 font-bold text-foreground">Description</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border text-xs md:text-sm">
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">JPG / JPEG</td>
                                    <td className="p-3.5 text-muted-foreground">Standard format for digital photographs; rich in EXIF, IPTC, and GPS data.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">PNG</td>
                                    <td className="p-3.5 text-muted-foreground">Frequently used for digital graphics, screenshots, and transparent artwork with chunk metadata.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">WebP</td>
                                    <td className="p-3.5 text-muted-foreground">Modern Google web format supporting EXIF and XMP headers.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">GIF</td>
                                    <td className="p-3.5 text-muted-foreground">Supports animated and static images with internal comment blocks and frame dimensions.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">TIFF</td>
                                    <td className="p-3.5 text-muted-foreground">Commonly used for high-quality images, RAW photography exports, and professional print workflows.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">HEIC / HEIF</td>
                                    <td className="p-3.5 text-muted-foreground">High Efficiency image formats utilized by modern Apple iPhones, preserving deep EXIF structures.</td>
                                </tr>
                                <tr className="hover:bg-muted/20">
                                    <td className="p-3.5 font-bold text-foreground">AVIF</td>
                                    <td className="p-3.5 text-muted-foreground">Next-generation compressed format supporting embedded EXIF and color profiles.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <p className="text-xs text-muted-foreground italic">
                        * Note: Format support does not guarantee that every file contains EXIF or GPS information. Available metadata depends on the file itself and how it was captured or processed.
                    </p>
                </section>

                {/* 6. How to View Image Metadata Online */}
                <section className="mb-14 p-6 md:p-8 rounded-2xl bg-card border border-border">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                        How to View Image Metadata Online
                    </h2>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                        Checking photo metadata does not have to be complicated. You can use our online EXIF viewer without installing additional software:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-5 rounded-xl bg-muted/30 border border-border">
                            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center mb-2">1</span>
                            <h3 className="font-bold text-sm text-foreground mb-1">Open the Image Metadata Viewer</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Visit the Image Metadata Viewer page on FreeImagePrompt.com using any modern desktop or smartphone browser.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-muted/30 border border-border">
                            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center mb-2">2</span>
                            <h3 className="font-bold text-sm text-foreground mb-1">Select Your Image</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Choose or drag-and-drop an image from your device. Supported formats include JPG, PNG, WebP, GIF, TIFF, HEIC, and AVIF.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-muted/30 border border-border">
                            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center mb-2">3</span>
                            <h3 className="font-bold text-sm text-foreground mb-1">Let the Tool Analyze the File</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                The tool instantly parses your file locally inside your browser using WebAssembly and binary stream parsing.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-muted/30 border border-border">
                            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center mb-2">4</span>
                            <h3 className="font-bold text-sm text-foreground mb-1">Explore Metadata Results</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Review camera details, exposure values, timestamps, dimensions, GPS coordinates, or copy raw JSON data with one click.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 7. Why Is Image Metadata Missing? */}
                <section className="mb-14">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                        Why Is Image Metadata Missing?
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        Sometimes, you may select a photograph and discover that some metadata fields are missing. This does not necessarily mean that the viewer is malfunctioning. Common reasons include:
                    </p>

                    <div className="space-y-3">
                        {[
                            { title: "1. The camera did not record the information", desc: "Certain budget cameras or basic mobile apps simply do not capture detailed technical EXIF parameters." },
                            { title: "2. Location tagging was disabled", desc: "If GPS or location services were turned off in camera settings when the picture was snapped, no geographic coordinates exist in the file." },
                            { title: "3. Metadata was stripped by platforms", desc: "Messaging apps (like WhatsApp, Messenger) and social networks (Instagram, Facebook) strip EXIF tags automatically to protect user privacy and reduce bandwidth." },
                            { title: "4. The image was edited or converted", desc: "Graphic software such as Photoshop, Canva, or online converters often discard EXIF metadata upon 'Save for Web' export." },
                            { title: "5. Format limitations", desc: "Certain formats (such as standard PNGs or GIFs) use different chunk conventions that do not carry traditional photographic EXIF headers." }
                        ].map((reason, idx) => (
                            <div key={idx} className="p-4 rounded-xl border border-border bg-card">
                                <h3 className="font-bold text-sm text-foreground mb-1">{reason.title}</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">{reason.desc}</p>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-muted-foreground mt-4 italic">
                        Remember that an image metadata viewer can only display information that is available and preserved in the selected file. It cannot recreate metadata that has already been erased.
                    </p>
                </section>

                {/* 8. Does Checking Image Metadata Upload Your Photo? */}
                <section className="mb-14 p-6 md:p-8 rounded-2xl bg-card border border-border shadow-sm">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-emerald-500" />
                        <span>Does Checking Image Metadata Upload Your Photo?</span>
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                        <strong>No.</strong> Privacy is paramount when working with personal or sensitive photographs. Our Image Metadata Viewer uses 100% browser-based local processing.
                    </p>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        Your selected image is analyzed entirely on your device using client-side JavaScript, rather than being transmitted across the internet to our servers.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-foreground mb-4">
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>Zero image uploads to external servers</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>No account registration or login required</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>No software or browser plugins to download</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>Complete control and confidentiality for personal files</span>
                        </div>
                    </div>
                </section>

                {/* 9. Why Use Our Free Online Image Metadata Viewer? */}
                <section className="mb-14">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                        Why Use Our Free Online Image Metadata Viewer?
                    </h2>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                        There are different ways to inspect image metadata, but an online tool makes the process effortless:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" />
                                <span>100% Free to Use</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Inspect unlimited images and metadata tags without subscriptions, paywalls, or daily upload restrictions.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <Cpu className="w-4 h-4 text-primary" />
                                <span>No Software Installation</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Works directly on any device—Windows, Mac, iPhone, iPad, Android, or Linux—inside your favorite browser.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <Lock className="w-4 h-4 text-primary" />
                                <span>Private & Local Processing</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Nothing leaves your device. Photos are parsed in-memory, ensuring your private photos remain strictly yours.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <Layers className="w-4 h-4 text-primary" />
                                <span>Broad Format Support</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Compatible with JPG, JPEG, PNG, WebP, GIF, TIFF, Apple HEIC, and modern AVIF image formats.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-primary" />
                                <span>GPS Coordinates & Maps Link</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                View exact latitude, longitude, and altitude, with direct 1-click links to Google Maps and OpenStreetMap.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
                            <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                <span>Export & JSON Copy</span>
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Copy raw tags to clipboard or download a structured JSON report for archiving, forensics, or cataloging.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 10. Frequently Asked Questions (All 15 FAQs) */}
                <section className="mb-14">
                    <div className="flex items-center gap-2 mb-2">
                        <HelpCircle className="w-5 h-5 text-primary" />
                        <h2 className="text-2xl md:text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
                    </div>
                    <p className="text-muted-foreground text-sm mb-6">
                        Answers to commonly asked questions about inspecting image metadata and EXIF data.
                    </p>

                    <Accordion type="single" collapsible className="w-full space-y-3">
                        {faqs.map((faq, index) => (
                            <AccordionItem
                                key={index}
                                value={`faq-${index}`}
                                className="border border-border/80 rounded-xl px-4 py-1 bg-card shadow-sm"
                            >
                                <AccordionTrigger className="text-left font-semibold text-sm md:text-base hover:no-underline py-3">
                                    {index + 1}. {faq.q}
                                </AccordionTrigger>
                                <AccordionContent className="text-xs md:text-sm text-muted-foreground pb-4 leading-relaxed">
                                    {faq.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </section>

                {/* 11. Final CTA */}
                <section className="p-8 md:p-12 rounded-2xl bg-gradient-to-br from-primary/10 via-card to-muted/40 border border-primary/20 text-center">
                    <h2 className="text-2xl md:text-4xl font-extrabold text-foreground mb-3">
                        Check Your Image Metadata Online Today
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base mb-4 leading-relaxed">
                        Every photograph may contain useful information beyond what you see on the screen. From camera details and capture dates to GPS coordinates and image properties, metadata can help you understand your digital images.
                    </p>
                    <p className="text-xs md:text-sm text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
                        Use the free <strong>Image Metadata Viewer by FreeImagePrompt</strong> to inspect available EXIF data and image information directly in your browser. No registration, no installation, and no image upload to our servers required.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <button
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity shadow-md"
                        >
                            <Camera className="w-4 h-4" />
                            <span>Select Your Image & View Metadata</span>
                        </button>
                        <Link
                            to="/tools"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-foreground font-semibold text-sm hover:bg-muted transition-colors"
                        >
                            <span>Explore More Free Tools</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}