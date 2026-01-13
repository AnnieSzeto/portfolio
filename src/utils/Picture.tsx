import { useRef } from "react";

interface PictureProps {
    src: string;
    smart?: boolean;
    safe?: boolean;
    fit?: string;
    alt?: string;
    width?: number;
    height?: number;
    crop?: boolean;
    imgClasses?: string;
    loading?: "lazy" | "eager";
    wrapperClass?: string;
    pictureClass?: string;
    additionalBreakPoints?: {
        source?: string;
        width?: number;
        height?: number;
        breakpoint: string;
    }[];
    decoding?: "auto" | "async" | "sync";
    fetchpriority?: "auto" | "high" | "low";
    useHighResImages?: boolean;
}

const Picture: React.FC<PictureProps> = ({
    src,
    safe,
    fit = "cover",
    alt = "",
    width: w,
    height: h,
    crop,
    imgClasses,
    loading = "lazy",
    wrapperClass = "overflow-hidden",
    pictureClass,
    additionalBreakPoints = [],
    decoding = "auto",
    fetchpriority = "auto",
    useHighResImages = false,
}) => {
    const imageRef = useRef<HTMLImageElement>(null);

    const handleImageError = () => {
        if (imageRef.current) {
            imageRef.current.src =
                "https://placehold.co/600x400/red/white?text=Image+Error";
            imageRef.current.classList.add("opacity-10");
        }
    };

    const srcSet = (
        source: string,
        width?: number,
        height?: number,
        ipxProperties?: { format: string; auto: string },
        useHighResImages?: boolean
    ): string => {
        if (!source || source.includes("placehold.co") || source.includes("/images?url")) return source;
        
        const properties = [];

        // if (ipxProperties?.auto && ipxProperties.format) {
        //     properties.push(`format=${ipxProperties.format}&auto=${ipxProperties.auto}`);
        // }
        if (crop) {
            if (width && height) {
                properties.push(`crop=${width},${height},${safe ? "safe" : "smart"}`);
            } else if (width || height){
                properties.push(`crop=${width || height},smart`);
            }
        } else {
            if (width && height) {
                properties.push(`width=${width}&height=${height}&fit=${fit}`);
            } else if (width) {
                properties.push(`width=${width}&fit=${fit}`);
            } else if (height) {
                properties.push(`height=${height}&fit=${fit}`);
            }
        }
        
        const baseUrl = `${source}${properties.length > 0 ? '&' + properties.join("&") : ''}`

        return useHighResImages 
        ? `${baseUrl} 1x, ${baseUrl}&dpr=2 2x`
        : baseUrl;
    };

    const generateBreakpoints = () => {
        return additionalBreakPoints
        .map(element => ({
            source: element.source || src,
            width: element.width || w,
            height: element.height || h,
            breakpoint: element.breakpoint,
        }))
        .sort((a, b) => parseInt(a.breakpoint) - parseInt(b.breakpoint));
    };

    return (
        <div className={wrapperClass}>
            <picture className={pictureClass}>
                {generateBreakpoints().map((object, i) => (
                    <source
                        key={i}
                        srcSet={srcSet(
                            object["source"],
                            object["width"],
                            object["height"],
                            {
                                format: "webp",
                                auto: "avif",
                            },
                            useHighResImages
                        )}
                        media={`(max-width: ${object["breakpoint"]}px)`}
                    />
                ))}
                {src && (
                    <img
                        src={srcSet(
                            src,
                            w,
                            h,
                            { format: "webp", auto: "avif" },
                            false
                        )}
                        srcSet={
                            useHighResImages
                                ? srcSet(
                                    src,
                                    w,
                                    h,
                                    { format: "webp", auto: "avif" },
                                    useHighResImages
                                ) : undefined
                        }
                        alt={alt}
                        onError={handleImageError}
                        loading={loading}
                        width={w}
                        height={h}
                        className={`${imgClasses} mx-auto object-cover`}
                        decoding={decoding}
                        fetchPriority={fetchpriority}
                    />
                )}
            </picture>
        </div>
    );
};

export default Picture;
