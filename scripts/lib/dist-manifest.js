const { listPresetNames } = require("./presets");

// What a build is required to produce, and therefore exactly what the npm
// tarball is required to contain. Two consumers read this list and must not
// be allowed to disagree about it: check-dist.js, which proves each file
// keeps the promise its name makes, and check-package-surface.js, which
// proves the published tarball holds those files and nothing else.
//
// The class-scoping wrapper.
const scopeClass = "cirth";

// The one cascade layer every built file puts all of its rules in (gh#124,
// specs/cascade-layer.md). src/helpers/_cascade.scss is where the SCSS
// writes it; check-dist.js and smoke-consumer.js hold dist/ and the tarball
// to this name, so the two cannot drift apart unnoticed.
const layerName = "cirth";

const rootBuilds = [
	{ name: "cirth", classless: false, scoped: false },
	{ name: "cirth.classless", classless: true, scoped: false },
	{ name: "cirth.scoped", classless: false, scoped: true },
	{ name: "cirth.classless.scoped", classless: true, scoped: true },
];

/**
 * Opt-in layers, loaded after a screen build and any preset: a class and
 * what it sets (specs/editorial-layer.md).
 */
const layerBuilds = [{ name: "cirth.editorial", className: "editorial" }];
/** Presets are discovered from src/presets/, never listed by hand. */
const presetBuilds = () =>
	listPresetNames().map((name) => ({ name: `presets/${name}` }));

/**
 * The DTCG token export (scripts/build-tokens.js): one complete file per
 * colour scheme.
 *
 * @type {readonly ("light" | "dark")[]}
 */
const tokenSchemes = ["light", "dark"];

/**
 * Every expanded and minified CSS file a complete build writes into dist/.
 *
 * @returns {string[]}
 */
const cssFiles = () =>
	[...rootBuilds, ...layerBuilds, ...presetBuilds()]
		.flatMap(({ name }) => [`dist/${name}.css`, `dist/${name}.min.css`])
		.sort();

/** @returns {string[]} */
const minifiedCssFiles = () =>
	cssFiles().filter((file) => file.endsWith(".min.css"));

/**
 * Every file a complete build writes into dist/: CSS and token exports, as
 * tarball-relative paths.
 *
 * @returns {string[]}
 */
const distFiles = () =>
	[
		...cssFiles(),
		...tokenSchemes.map((scheme) => `dist/tokens/${scheme}.tokens.json`),
	].sort();

module.exports = {
	cssFiles,
	distFiles,
	layerBuilds,
	layerName,
	minifiedCssFiles,
	presetBuilds,
	rootBuilds,
	scopeClass,
	tokenSchemes,
};
