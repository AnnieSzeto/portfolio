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
	[key: string]: any;
}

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
	...restProps
}) => {
	const sortedBreakpoints = [...additionalBreakPoints].sort((a, b) => b.breakpoint - a.breakpoint);

	return (
		<picture className={wrapperClass} {...restProps}>
			{sortedBreakpoints.map((bp, i) => (
				<source
					key={i}
					srcSet={bp.src}
					media={`(max-width: ${bp.breakpoint}px)`}
				/>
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
