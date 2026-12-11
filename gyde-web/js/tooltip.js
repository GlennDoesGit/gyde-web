const tooltip = document.getElementById("tooltip");
const offset = 18; // distance from the cursor
const margin = 8; // minimum distance from the window edge
let tooltipTarget = null;

function getTooltipTarget(el) {
    const target = el.closest("[data-tooltip]");
    if (target && target.matches("nav a.anchor")) return null;
    return target;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
}

function positionTooltip(e) {
    const viewportW = document.documentElement.clientWidth;
    const viewportH = document.documentElement.clientHeight;
    const { width, height } = tooltip.getBoundingClientRect();

    let x = e.clientX + offset;
    let y = e.clientY + offset;
    if (x + width + margin > viewportW) x = e.clientX - width - offset;
    if (y + height + margin > viewportH) y = e.clientY - height - offset;

    x = clamp(x, margin, viewportW - width - margin);
    y = clamp(y, margin, viewportH - height - margin);

    tooltip.style.transform = `translate(${x}px, ${y}px)`;
}

function hideTooltip() {
    tooltipTarget = null;
    tooltip.style.display = "none";
}

document.addEventListener("mouseover", (e) => {
    const target = getTooltipTarget(e.target);
    if (!target || target === tooltipTarget) return;

    tooltipTarget = target;
    tooltip.innerHTML = target.dataset.tooltip;
    tooltip.style.display = "block";
    positionTooltip(e);
});

document.addEventListener("mouseout", (e) => {
    if (!tooltipTarget) return;
    // ignore moves between children of the same tooltip target
    if (tooltipTarget.contains(e.relatedTarget)) return;
    hideTooltip();
});

document.addEventListener("mousemove", (e) => {
    if (!tooltipTarget) return;
    if (!document.contains(tooltipTarget)) {
        hideTooltip();
        return;
    }
    positionTooltip(e);
});
