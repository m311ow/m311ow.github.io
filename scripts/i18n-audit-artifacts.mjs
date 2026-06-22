import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { locales } from '../src/i18n/config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = path.join(root, 'src', 'i18n');
const legalDir = path.join(root, 'src', 'content', 'legal');

const artifactPattern = /[�ÃÅÄÂ\u0003~]/u;
const suspiciousQuestionPattern =
	/[A-Za-zÀ-ž]\?[A-Za-zÀ-ž]|[A-Za-zÀ-ž]\?(?!["'.,;:!)]*$)|\?\?|^\?/u;

function inspect(value, keyPath = []) {
	if (typeof value === 'string') {
		const issues = [];
		if (artifactPattern.test(value)) issues.push('mojibake/replacement character');
		if (suspiciousQuestionPattern.test(value)) issues.push('suspicious question mark');
		return issues.length ? [{ key: keyPath.join('.'), issues, value }] : [];
	}

	if (Array.isArray(value)) {
		return value.flatMap((item, index) => inspect(item, [...keyPath, index]));
	}

	if (value && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, child]) => inspect(child, [...keyPath, key]));
	}

	return [];
}

async function collectMarkdownFiles(dir) {
	const entries = await readdir(dir, { withFileTypes: true });
	const nested = await Promise.all(
		entries.map(async (entry) => {
			const entryPath = path.join(dir, entry.name);
			if (entry.isDirectory()) return collectMarkdownFiles(entryPath);
			return entry.isFile() && entry.name.endsWith('.md') ? [entryPath] : [];
		}),
	);
	return nested.flat();
}

let hasIssues = false;

for (const locale of locales) {
	const filePath = path.join(i18nDir, `${locale}.json`);
	const dictionary = JSON.parse(await readFile(filePath, 'utf8'));
	const issues = inspect(dictionary);

	if (!issues.length) continue;

	hasIssues = true;
	console.error(`\n${locale}: ${issues.length} suspicious translation artifact(s)`);
	for (const issue of issues) {
		console.error(`  - ${issue.key} [${issue.issues.join(', ')}]`);
		console.error(`    ${issue.value}`);
	}
}

for (const filePath of await collectMarkdownFiles(legalDir)) {
	const content = await readFile(filePath, 'utf8');
	const issues = inspect(content, [path.relative(root, filePath)]);

	if (!issues.length) continue;

	hasIssues = true;
	console.error(`\n${path.relative(root, filePath)}: suspicious translation artifact(s)`);
	for (const issue of issues) {
		console.error(`  - ${issue.issues.join(', ')}`);
		console.error(`    ${issue.value}`);
	}
}

if (hasIssues) {
	process.exitCode = 1;
} else {
	console.log('i18n artifact audit passed.');
}
