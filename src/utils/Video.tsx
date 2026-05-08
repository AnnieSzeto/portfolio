interface VideoProps {
	src: string | string[];
	wrapperClass?: string;
	width?: number;
	height?: number;
	controls?: boolean;
	muted?: boolean;
	playsInline?: boolean;
	autoPlay?: boolean;
	loop?: boolean;
	preload?: 'none' | 'metadata' | 'auto';
	poster?: string;
	[key: string]: any;
}

const TYPE_MAP: Record<string, string> = {
	webm: 'video/webm',
	mp4: 'video/mp4',
	mov: 'video/quicktime',
	ogg: 'video/ogg',
	ogv: 'video/ogg'
};

const Video: React.FC<VideoProps> = ({
	src,
	wrapperClass = '',
	width,
	height,
	controls = true,
	muted = true,
	playsInline = true,
	autoPlay,
	loop,
	preload,
	poster,
	...rest
}) => {
	const list = Array.isArray(src) ? src : [src];
	return (
		<video
			className={wrapperClass}
			width={width}
			height={height}
			controls={controls}
			muted={muted}
			playsInline={playsInline}
			autoPlay={autoPlay}
			loop={loop}
			preload={preload}
			poster={poster}
			{...rest}
		>
			{list.map((s, i) => {
				const ext = s.split('.').pop()?.toLowerCase() ?? '';
				return <source key={i} src={s} type={TYPE_MAP[ext]} />;
			})}
		</video>
	);
};

export default Video;
