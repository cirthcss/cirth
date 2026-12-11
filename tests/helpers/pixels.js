// Read a screenshot's pixels without a PNG library: the page decodes the
// capture it was just given into a canvas. Used where a computed style is
// not proof that something is painted (a focus ring that might be clipped,
// a rule that might stay behind a sticky head).

/**
 * Count the pixels of a capture within `tolerance` of a CSS colour, per row.
 *
 * @param {import("@playwright/test").Page} page
 * @param {Buffer} png
 * @param {[number, number, number]} colour sRGB channels, 0–255 (see roleColour)
 * @param {number} [tolerance] per channel, 0–255
 * @returns {Promise<number[]>} matching pixels in each row, top to bottom
 */
const rowsMatching = (page, png, colour, tolerance = 24) =>
	page.evaluate(
		async ({ data, colour, tolerance }) => {
			const [r, g, b] = colour;
			const canvas = document.createElement("canvas");
			const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			canvas.width = image.width;
			canvas.height = image.height;
			context.drawImage(image, 0, 0);
			const pixels = context.getImageData(0, 0, image.width, image.height).data;
			const rows = [];
			for (let y = 0; y < image.height; y++) {
				let count = 0;
				for (let x = 0; x < image.width; x++) {
					const i = (y * image.width + x) * 4;
					if (Math.abs(pixels[i] - r) <= tolerance && Math.abs(pixels[i + 1] - g) <= tolerance && Math.abs(pixels[i + 2] - b) <= tolerance) count++;
				}
				rows.push(count);
			}
			return rows;
		},
		{ data: png.toString("base64"), colour, tolerance },
	);

/**
 * Resolve a custom property to sRGB channels, 0–255. color-mix() in srgb
 * serialises as color(srgb …) in every engine, whatever space the token is
 * written in; a canvas would not take an oklch() fill in every engine.
 *
 * @param {import("@playwright/test").Page} page
 * @param {string} name
 * @returns {Promise<[number, number, number]>}
 */
const roleColour = (page, name) =>
	page.evaluate((name) => {
		const probe = document.createElement("i");
		probe.style.color = `color-mix(in srgb, ${name.startsWith("--") ? `var(${name})` : name} 100%, transparent)`;
		document.body.append(probe);
		const value = getComputedStyle(probe).color;
		probe.remove();
		const srgb = value.match(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/);
		if (srgb) return /** @type {[number, number, number]} */ (srgb.slice(1, 4).map((channel) => Math.round(Math.min(1, Math.max(0, Number(channel))) * 255)));
		const rgb = value.match(/rgba?\((\d+),? (\d+),? (\d+)/);
		if (!rgb) throw new Error(`roleColour: cannot read ${value}`);
		return /** @type {[number, number, number]} */ (rgb.slice(1, 4).map(Number));
	}, name);

module.exports = { roleColour, rowsMatching };
