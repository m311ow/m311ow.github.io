import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirs = ['src/pages', 'src/components', 'src/layouts'];
const extensions = new Set(['.astro', '.ts', '.js']);
const ignoredLineFragments = [
	'import ',
	'from ',
	'localePath(',
	'mailto:',
	'http://',
	'https://',
	'data-',
	'class=',
	'src=',
	'href=',
	'aria-hidden',
	'loading=',
	'style=',
];
const textAttributes = ['title', 'description', 'copy', 'kicker', 'placeholder', 'aria-label', 'alt'];

async function collectFiles(directory) {
	const entries = await readdir(path.join(root, directory), { withFileTypes: true });
	const files = [];

	for (const entry of entries) {
		const relativePath = path.join(directory, entry.name);
		if (entry.isDirectory()) {
			files.push(...(await collectFiles(relativePath)));
		} else if (extensions.has(path.extname(entry.name))) {
			files.push(relativePath);
		}
	}

	return files;
}

function hasHumanWords(value) {
	return /[A-Za-z]/.test(value) && value.trim().split(/\s+/).length >= 2;
}

function shouldIgnoreLine(line) {
	const trimmed = line.trim();
	return (
		!trimmed ||
		trimmed.startsWith('//') ||
		trimmed.startsWith('*') ||
		ignoredLineFragments.some((fragment) => trimmed.includes(fragment))
	);
}

function findCandidates(line) {
	if (shouldIgnoreLine(line)) return [];

	const candidates = [];
	const textNodeMatches = line.matchAll(/>([^<>{}][^<>{}]*[A-Za-z][^<>{}]*)</g);
	for (const match of textNodeMatches) {
		const value = match[1].trim();
		if (hasHumanWords(value)) candidates.push(value);
	}

	for (const attribute of textAttributes) {
		const attributeMatches = line.matchAll(new RegExp(`${attribute}="([^"]*[A-Za-z][^"]*)"`, 'g'));
		for (const match of attributeMatches) {
			if (hasHumanWords(match[1])) candidates.push(`${attribute}="${match[1]}"`);
		}
	}

	const objectStringMatches = line.matchAll(/(?:title|text|quote|name|role|company|question|answer):\s*'([^']*[A-Za-z][^']*)'/g);
	for (const match of objectStringMatches) {
		if (hasHumanWords(match[1])) candidates.push(match[1]);
	}

	return candidates;
}

const files = (await Promise.all(sourceDirs.map(collectFiles))).flat();
const candidates = [];

for (const file of files) {
	const lines = (await readFile(path.join(root, file), 'utf8')).split(/\r?\n/);
	let inStyle = false;
	let inScript = false;

	lines.forEach((line, index) => {
		if (line.includes('<style')) inStyle = true;
		if (line.includes('<script')) inScript = true;

		if (!inStyle && !inScript) {
			for (const candidate of findCandidates(line)) {
				candidates.push(`${file}:${index + 1}: ${candidate}`);
			}
		}

		if (line.includes('</style>')) inStyle = false;
		if (line.includes('</script>')) inScript = false;
	});
}

if (!candidates.length) {
	console.log('No hardcoded UI copy candidates found.');
} else {
	console.log(`Found ${candidates.length} hardcoded UI copy candidates:\n`);
	console.log(candidates.join('\n'));
}
