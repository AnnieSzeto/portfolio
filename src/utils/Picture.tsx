type Format = 'avif' | 'webp';

interface PictureProps {
	src: string;
	alt?: string;
	width?: number;
	height?: number;
	crop?: boolean;
	imgClasses?: string;
	loading?: 'lazy' | 'eager';
	wrapperClass?: string;
	additionalBreakPoints?: {
		src: string;
		breakpoint: number;
	}[];
	decoding?: 'auto' | 'async' | 'sync';
	fetchpriority?: 'auto' | 'high' | 'low';
	formats?: Format[];
	[key: string]: any;
}

const RASTER_EXT = /\.(png|jpe?g|gif)$/i;
const isLocal = (s: string) => !/^(https?:|data:)/i.test(s);
const swapExt = (s: string, ext: string) => s.replace(RASTER_EXT, '.' + ext);
const isGif = (s: string) => /\.gif$/i.test(s);

const formatSources = (s: string, formats: Format[], media?: string) => {
	if (!isLocal(s) || !RASTER_EXT.test(s)) return [];
	return formats
		.filter((f) => !(isGif(s) && f === 'avif'))
		.map((f) => ({ type: `image/${f}`, srcSet: swapExt(s, f), media }));
};

const Picture: React.FC<PictureProps> = ({
	src,
	alt = '',
	width,
	height,
	crop = false,
	imgClasses = '',
	loading = 'lazy',
	wrapperClass = '',
	additionalBreakPoints = [],
	decoding = 'auto',
	fetchpriority = 'auto',
	formats = ['avif', 'webp'],
	...restProps
}) => {
	const sortedBreakpoints = [...additionalBreakPoints].sort((a, b) => a.breakpoint - b.breakpoint);
	const sources: { type?: string; srcSet: string; media?: string }[] = [];

	for (const bp of sortedBreakpoints) {
		const media = `(max-width: ${bp.breakpoint}px)`;
		for (const s of formatSources(bp.src, formats, media)) sources.push(s);
		sources.push({ srcSet: bp.src, media });
	}
	for (const s of formatSources(src, formats)) sources.push(s);

	return (
		<picture className={wrapperClass} {...restProps}>
			{sources.map((s, i) => (
				<source key={i} type={s.type} media={s.media} srcSet={s.srcSet} />
			))}
			<img
				src={src}
				alt={alt}
				onError={(e) => {
					const target = e.currentTarget;
					target.src = 'https://placehold.co/600x400/b54e4e/ff5e5e?text=Image+Not+Found';
				}}
				loading={loading}
				width={width}
				height={height}
				className={`${imgClasses} ${crop ? 'object-cover' : ''}`}
				decoding={decoding}
				fetchPriority={fetchpriority}
			/>
		</picture>
	);
};

export default Picture;
