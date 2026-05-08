#!/usr/bin/env node
/*
 * Resize oversized images in public/images/** in-place and emit AVIF + WebP
 * siblings next to each. Animated GIFs are re-encoded to animated WebP siblings
 * (the GIF itself is left alone — Picture.astro can pick the WebP up).
 *
 * Usage:
 *   node scripts/optimize-images.mjs                # process whole tree
 *   node scripts/optimize-images.mjs path/to/file   # process one file
 *   node scripts/optimize-images.mjs --dry          # preview only
 *
 * Originals committed to git act as the backup.
 */

import { readdir, stat, readFile, writeFile } from 'node:fs/promises';
import { join, extname, basename, dirname, resolve } from 'node:path';
import sharp from 'sharp';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const DEFAULT_DIR = join(ROOT, 'public/images');

const MAX_WIDTH = 1600;
const JPEG_QUALITY = 80;
const WEBP_QUALITY = 80;
const AVIF_QUALITY = 55;
const ANIMATED_WEBP_QUALITY = 50;
const MIN_SIZE_TO_PROCESS = 50 * 1024;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry');
const target = args.find((a) => !a.startsWith('--'));
const startPath = target ? resolve(process.cwd(), target) : DEFAULT_DIR;

const fmt = (n) => (n / 1024).toFixed(0) + 'KB';

async function* walk(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const p = join(dir, entry.name);
		if (entry.isDirectory()) yield* walk(p);
		else yield p;
	}
}

async function processFile(file) {
	const ext = extname(file);
	const lowerExt = ext.toLowerCase();
	const raster = ['.png', '.jpg', '.jpeg'].includes(lowerExt);
	const animated = lowerExt === '.gif';
	if (!raster && !animated) return;

	const { size } = await stat(file);
	if (size < MIN_SIZE_TO_PROCESS && !animated) return;

	const buf = await readFile(file);
	const dir = dirname(file);
	const stem = basename(file, ext);

	if (animated) {
		const webpOut = join(dir, stem + '.webp');
		try {
			const webp = await sharp(buf, { animated: true })
				.webp({ quality: ANIMATED_WEBP_QUALITY, effort: 6 })
				.toBuffer();
			if (webp.length >= size) {
				console.log(`  ${basename(file)} skip webp (${fmt(webp.length)} ≥ ${fmt(size)})`);
				return;
			}
			console.log(`  ${basename(file)} → ${stem}.webp  ${fmt(size)} → ${fmt(webp.length)}`);
			if (!dryRun) await writeFile(webpOut, webp);
		} catch (err) {
			console.warn(`  skip animated ${basename(file)}: ${err.message}`);
		}
		return;
	}

	const meta = await sharp(buf).metadata();
	const oversized = (meta.width ?? 0) > MAX_WIDTH;
	const pipeline = () => {
		const s = sharp(buf);
		return oversized ? s.resize({ width: MAX_WIDTH, withoutEnlargement: true }) : s;
	};

	if (oversized) {
		const out =
			ext === '.png'
				? await pipeline().png({ compressionLevel: 9 }).toBuffer()
				: await pipeline().jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
		if (out.length < size) {
			console.log(
				`  ${basename(file)} resize ${meta.width}px → ${MAX_WIDTH}px  ${fmt(size)} → ${fmt(out.length)}`
			);
			if (!dryRun) await writeFile(file, out);
		} else {
			console.log(
				`  ${basename(file)} keep original (resized would be ${fmt(out.length)} ≥ ${fmt(size)})`
			);
		}
	}

	const avifOut = join(dir, stem + '.avif');
	const webpOut = join(dir, stem + '.webp');
	const avif = await pipeline().avif({ quality: AVIF_QUALITY, effort: 4 }).toBuffer();
	const webp = await pipeline().webp({ quality: WEBP_QUALITY, effort: 4 }).toBuffer();
	console.log(
		`  ${basename(file)} → .avif ${fmt(avif.length)}, .webp ${fmt(webp.length)}`
	);
	if (!dryRun) {
		await writeFile(avifOut, avif);
		await writeFile(webpOut, webp);
	}
}

async function main() {
	const s = await stat(startPath);
	console.log(`${dryRun ? '[dry] ' : ''}optimizing ${startPath}`);
	if (s.isFile()) {
		await processFile(startPath);
	} else {
		for await (const f of walk(startPath)) {
			await processFile(f);
		}
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
