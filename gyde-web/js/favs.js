const VOLUME = 10;

const players = new Map();
let activeUrl = null;
let pendingUrl = null;

function setPlaybackState(url, playing) {
    document.body.classList.toggle("sc-playing", playing);

    document.querySelectorAll("[data-sc]").forEach((trigger) => {
        const item = trigger.closest(".showcase-item");
        item.classList.toggle("is-active", playing && trigger.dataset.sc === url);
    });
}

function getPlayer(url) {
    if (players.has(url)) return players.get(url);

    const iframe = document.createElement("iframe");
    iframe.className = "sc-hidden";
    iframe.allow = "autoplay";
    iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}`;
    document.body.appendChild(iframe);

    const widget = SC.Widget(iframe);
    const entry = { widget, ready: false };
    players.set(url, entry);

    widget.bind(SC.Widget.Events.READY, () => {
        entry.ready = true;
        widget.setVolume(VOLUME);

        if (pendingUrl === url) {
            pendingUrl = null;
            startTrack(url);
        }
    });

    widget.bind(SC.Widget.Events.PLAY, () => {
        if (url === activeUrl) setPlaybackState(url, true);
    });

    widget.bind(SC.Widget.Events.PAUSE, () => {
        if (url === activeUrl) setPlaybackState(url, false);
    });

    widget.bind(SC.Widget.Events.FINISH, () => {
        if (url === activeUrl) {
            activeUrl = null;
            setPlaybackState(url, false);
        }
    });

    return entry;
}

function startTrack(url) {
    const previousUrl = activeUrl;
    activeUrl = url;

    if (previousUrl && previousUrl !== url) {
        players.get(previousUrl).widget.pause();
    }

    setPlaybackState(url, false);
    players.get(url).widget.play();
}

document.querySelectorAll("[data-sc]").forEach((trigger) => {
    const url = trigger.dataset.sc;

    trigger.addEventListener("pointerenter", () => getPlayer(url), { once: true });

    trigger.addEventListener("click", () => {
        const entry = getPlayer(url);

        if (!entry.ready) {
            pendingUrl = url;
            return;
        }

        if (activeUrl === url) {
            entry.widget.toggle();
        } else {
            startTrack(url);
        }
    });
});
