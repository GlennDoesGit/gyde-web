// Wave text.
function waveText(el) {
    const string = el.textContent;
    el.textContent = "";

    [...string].forEach((char) => {
        const span = document.createElement("span");
        span.textContent = char;
        el.appendChild(span);
    });

    const styles = getComputedStyle(el);
    const duration = parseFloat(styles.getPropertyValue("--wave-duration")) || 1.5;
    const stagger = parseFloat(styles.getPropertyValue("--wave-stagger")) || 0.1;

    el.querySelectorAll("span").forEach((span, i) => {
        span.style.animationDelay = `${i * stagger - duration}s`;
    });
}

document.querySelectorAll(".wave-text").forEach((el) => waveText(el));

// Bounce text.
function bounceText(el) {
    const string = el.textContent;
    el.textContent = "";

    [...string].forEach((char, i) => {
        const span = document.createElement("span");
        span.textContent = char;
        span.style.setProperty("--i", i);
        el.appendChild(span);
    });
}

document.querySelectorAll(".bounce-text").forEach(bounceText);

// Header morphing.
document.addEventListener("DOMContentLoaded", () => {
    const anchors = document.querySelectorAll(".anchor");

    anchors.forEach((anchor, index) => {
        const path = anchor.querySelector("path");
        const textPath = anchor.querySelector("textPath");

        if (!path) return;

        const pathId = `path-${index}`;
        path.setAttribute("id", pathId);
        if (textPath) textPath.setAttribute("href", `#${pathId}`);

        const animateTo = (d, ease, duration = 1) => {
            gsap.killTweensOf(path);
            gsap.to(path, { attr: { d }, ease, duration });
        };

        const OPEN_D = "M 10, 70 Q 100, 40 190, 70";
        const CLOSE_D = "M 10, 70 Q 100, 70 190, 70";

        const li = anchor.closest("li") || anchor.parentElement;
        if (!li) return;

        li.addEventListener("pointerenter", () => animateTo(OPEN_D, "elastic.out(1.3, 0.4)", 0.8));
        li.addEventListener("pointerleave", () => animateTo(CLOSE_D, "elastic.out(1.1, 0.3)", 1.2));

        li.addEventListener("focusin", () => animateTo(OPEN_D, "elastic.out(1.3, 0.4)", 0.8));
        li.addEventListener("focusout", () => animateTo(CLOSE_D, "elastic.out(1.6, 0.2)", 0.8));
    });
});

// Win95 Window Focusing
document.querySelectorAll(".window").forEach((win) => {
    win.addEventListener("mousedown", () => {
        document.querySelectorAll(".window").forEach((w) => w.classList.remove("active"));
        win.classList.add("active");
    });
});

// Activate all windows if clicked outside.
document.addEventListener("mousedown", (e) => {
    if (!e.target.closest(".window")) {
        document.querySelectorAll(".window").forEach((win) => {
            win.classList.add("active");
        });
    }
});

// Win98 window dragging
let topZ = 900;

function makeDraggable(win) {
    const bar = win.querySelector(".winbar");
    if (!bar) return;

    let offsetX = 0;
    let offsetY = 0;

    bar.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".controls")) return;

        const rect = win.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        win.style.zIndex = ++topZ;
        bar.setPointerCapture(e.pointerId);

        const onMove = (ev) => {
            const maxX = window.innerWidth - win.offsetWidth;
            const maxY = window.innerHeight - win.offsetHeight;
            const x = Math.min(Math.max(0, ev.clientX - offsetX), Math.max(0, maxX));
            const y = Math.min(Math.max(0, ev.clientY - offsetY), Math.max(0, maxY));
            win.style.left = `${x}px`;
            win.style.top = `${y}px`;
        };

        const onUp = (ev) => {
            bar.releasePointerCapture(ev.pointerId);
            bar.removeEventListener("pointermove", onMove);
            bar.removeEventListener("pointerup", onUp);
            bar.removeEventListener("pointercancel", onUp);
        };

        bar.addEventListener("pointermove", onMove);
        bar.addEventListener("pointerup", onUp);
        bar.addEventListener("pointercancel", onUp);
    });
}

document.querySelectorAll(".window.draggable").forEach(makeDraggable);
