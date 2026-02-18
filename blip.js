(() => {
    const blip = document.getElementById("blip"),
        backgrounds = [
            document.querySelector(".background.idx0"),
            document.querySelector(".background.idx1"),
            document.querySelector(".background.idx2"),
            document.querySelector(".background.idx3")
        ];

    let blipIndex = 0,
        colorIndex = 0,
        background = 0;

    function updateHash() {
        window.location.hash = `${blipIndex}/${colorIndex}${background > 0 ? `/${background}` : ""}`;
    }

    async function renderBlipIcon(index, color) {
        updateHash();

        const url = GetBlipIcon(index),
            rgba = GetHudColor(color);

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

        updateHash()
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

            unselectAll(blips);
            el.classList.add("active");
        });
    });

    colors.forEach(el => {
        el.addEventListener("click", () => {
            const index = el.getAttribute("data-index");

            colorIndex = parseInt(index, 10);

            renderBlipIcon(blipIndex, colorIndex);

            unselectAll(colors);
            el.classList.add("active");
        });
    });

    backgrounds.forEach((el, index) => {
        el.addEventListener("click", () => {
            setBackground(index);
        });
    });

    const hash = window.location.hash.substring(1).split("/");

    if (hash && hash.length >= 2) {
        blipIndex = parseInt(hash[0], 10);
        colorIndex = parseInt(hash[1], 10);

        document.querySelector(`.blip[data-index="${blipIndex}"]`).classList.add("active");
        document.querySelector(`.color[data-index="${colorIndex}"]`).classList.add("active");

        if (hash.length >= 3) {
            const bg = Math.min(Math.max(parseInt(hash[2], 10), 0), 3);

            setBackground(bg);
        }
    } else {
        document.querySelector(`.blip[data-index="0"]`).classList.add("active");
        document.querySelector(`.color[data-index="0"]`).classList.add("active");
    }

    renderBlipIcon(blipIndex, colorIndex);
})();