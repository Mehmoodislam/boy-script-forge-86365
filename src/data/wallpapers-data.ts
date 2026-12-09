export interface WallpaperItem {
    id: string;
    title: string;
    filename: string;
    src: string;
    alt: string;
    resolution: string;
}

export interface WallpaperPack {
    slug: string;
    title: string;
    category: string;
    date: string;
    featuredImage: string;
    featuredAlt: string;
    description: string;
    seoTitle: string;
    seoDescription: string;
    items: WallpaperItem[];
}

export const wallpaperPacks: WallpaperPack[] = [
    {
        slug: "aesthetic-blue-pastel-iphone-wallpapers",
        title: "Aesthetic Blue & Soft Pastel iPhone Wallpapers",
        category: "iPhone Lockscreen",
        date: "December 2026",
        featuredImage: "/assets/feautured%20image.jpg",
        featuredAlt: "Aesthetic Blue & Soft Pastel iPhone Lockscreen Wallpapers Collection Preview",
        description:
            "Download crisp, high-resolution aesthetic blue and soft pastel wallpapers tailored for iPhone and Android lockscreens. Includes a vintage blue delphinium teacup scene, serene Parisian rooftops overlooking the Eiffel Tower, and bright spring cherry blossoms.",
        seoTitle: "Aesthetic Blue & Soft Pastel iPhone Wallpapers – Free HD Download",
        seoDescription:
            "Download free HD aesthetic blue pastel wallpapers for iPhone and mobile lockscreens. Features floral teacup aesthetic, Paris Eiffel Tower view, and white cherry blossoms.",
        items: [
            {
                id: "01",
                title: "Blue Delphinium Teacup & Vintage Sheet Music Wallpaper",
                filename: "blue-delphinium-teacup-aesthetic-wallpaper.jpg",
                src: "/assets/01.jpg",
                alt: "Pastel blue delphinium flowers arranged in a blue teacup over vintage sheet music and open book",
                resolution: "HD Vertical Lockscreen"
            },
            {
                id: "02",
                title: "Parisian Rooftops & Eiffel Tower Pastel Sky Wallpaper",
                filename: "paris-eiffel-tower-pastel-sky-wallpaper.jpg",
                src: "/assets/02.jpg",
                alt: "Classic Parisian rooftops and architecture overlooking the Eiffel Tower under a soft blue pastel sky",
                resolution: "HD Vertical Lockscreen"
            },
            {
                id: "03",
                title: "White Cherry Blossoms & Clear Blue Sky Wallpaper",
                filename: "white-cherry-blossoms-blue-sky-wallpaper.jpg",
                src: "/assets/03.jpg",
                alt: "Blooming white cherry blossom tree branches against a vibrant clear blue sky",
                resolution: "HD Vertical Lockscreen"
            }
        ]
    }
];
