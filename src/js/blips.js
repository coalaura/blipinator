import "../css/blip.css";

import { getBlipIcon, getHudColor } from "./colors.js";

const blip = document.getElementById("blip"),
	codeOutput = document.getElementById("code-output"),
	copyBtn = document.getElementById("copy-btn"),
	backgrounds = [
		document.querySelector(".background.idx0"),
		document.querySelector(".background.idx1"),
		document.querySelector(".background.idx2"),
		document.querySelector(".background.idx3"),
	];

let blipIndex = 0,
	colorIndex = 0,
	background = 0;

function updateHash() {
	window.location.hash = `${blipIndex}/${colorIndex}${background > 0 ? `/${background}` : ""}`;
}

function updateCode(index, color) {
	if (codeOutput && document.activeElement !== codeOutput) {
		codeOutput.value = `{\n    spriteId = ${index},\n    color = ${color}\n}`;
	}
}

function setActive(type, index) {
	const elements = type === "blip" ? blips : colors;

	unselectAll(elements);

	const el = document.querySelector(`.${type}[data-index="${index}"]`);

	if (el) {
		el.classList.add("active");
	}
}

async function renderBlipIcon(index, color) {
	updateHash();
	updateCode(index, color);

	const url = getBlipIcon(index),
		rgba = getHudColor(color);

	blip.classList.add("hidden");

	if (!url || !rgba) {
		console.log("Invalid Blip Icon or Color", url, rgba);

		return false;
	}

	let image;

	try {
		image = await loadImage(url);
	} catch (error) {
		console.error(error);

		return false;
	}

	const canvas = new OffscreenCanvas(image.width, image.height),
		ctx = canvas.getContext("2d");

	ctx.drawImage(image, 0, 0);

	const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height),
		data = imageData.data;

	for (let i = 0; i < data.length; i += 4) {
		const grayscaleValue = data[i],
			intensity = grayscaleValue / 255;

		data[i] = Math.round(rgba.r * intensity);
		data[i + 1] = Math.round(rgba.g * intensity);
		data[i + 2] = Math.round(rgba.b * intensity);
	}

	ctx.putImageData(imageData, 0, 0);

	canvas.convertToBlob().then(blob => {
		blip.src = URL.createObjectURL(blob);

		blip.classList.remove("hidden");
	});
}

function loadImage(url) {
	return new Promise((resolve, reject) => {
		const img = new Image();

		img.onload = () => resolve(img);
		img.onerror = () => reject();

		img.src = url;
	});
}

function setBackground(idx) {
	unselectAll(backgrounds);

	backgrounds[idx].classList.add("active");

	background = idx;

	updateHash();
}

function unselectAll(elements) {
	elements.forEach(el => {
		el.classList.remove("active");
	});
}

const blips = Array.from(document.querySelectorAll(".blip")),
	colors = Array.from(document.querySelectorAll(".color"));

blips.forEach(el => {
	el.addEventListener("click", () => {
		const index = el.getAttribute("data-index");

		blipIndex = parseInt(index, 10);

		renderBlipIcon(blipIndex, colorIndex);

		setActive("blip", blipIndex);
	});
});

colors.forEach(el => {
	el.addEventListener("click", () => {
		const index = el.getAttribute("data-index");

		colorIndex = parseInt(index, 10);

		renderBlipIcon(blipIndex, colorIndex);

		setActive("color", colorIndex);
	});
});

backgrounds.forEach((el, index) => {
	el.addEventListener("click", () => {
		setBackground(index);
	});
});

if (copyBtn) {
	const originalIcon = copyBtn.innerHTML;

	copyBtn.addEventListener("click", () => {
		if (codeOutput) {
			navigator.clipboard.writeText(codeOutput.value).then(() => {
				copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/></svg>`;

				setTimeout(() => {
					copyBtn.innerHTML = originalIcon;
				}, 1000);
			});
		}
	});
}

if (codeOutput) {
	codeOutput.addEventListener("input", () => {
		const text = codeOutput.value,
			codeBlock = codeOutput.parentElement;

		const spriteMatch = text.match(/spriteId\s*=\s*(\d+)/),
			colorMatch = text.match(/color\s*=\s*(\d+)/),
			fullMatch = text.match(/^\s*\{\s*spriteId\s*=\s*\d+\s*,\s*color\s*=\s*\d+\s*\}\s*$/);

		let updated = false,
			valid = true;

		if (!fullMatch) {
			valid = false;
		}

		if (spriteMatch) {
			const newSprite = parseInt(spriteMatch[1], 10);

			if (!getBlipIcon(newSprite)) {
				valid = false;
			} else if (newSprite !== blipIndex) {
				blipIndex = newSprite;

				setActive("blip", blipIndex);

				updated = true;
			}
		} else {
			valid = false;
		}

		if (colorMatch) {
			const newColor = parseInt(colorMatch[1], 10);

			if (!getHudColor(newColor)) {
				valid = false;
			} else if (newColor !== colorIndex) {
				colorIndex = newColor;

				setActive("color", colorIndex);

				updated = true;
			}
		} else {
			valid = false;
		}

		if (valid) {
			codeBlock.classList.remove("error");
		} else {
			codeBlock.classList.add("error");
		}

		if (updated && valid) {
			renderBlipIcon(blipIndex, colorIndex);
		}
	});
}

const hash = window.location.hash.substring(1).split("/");

if (hash && hash.length >= 2) {
	blipIndex = parseInt(hash[0], 10);
	colorIndex = parseInt(hash[1], 10);

	setActive("blip", blipIndex);
	setActive("color", colorIndex);

	if (hash.length >= 3) {
		const bg = Math.min(Math.max(parseInt(hash[2], 10), 0), 3);

		setBackground(bg);
	}
} else {
	setActive("blip", 0);
	setActive("color", 0);
}

renderBlipIcon(blipIndex, colorIndex);
