const GAME_API = "https://api.gyde.site/v1/steam/recent/";
const MAX_GAMES = 2;
const COL_ONLINE = "#79beda";
const COL_PLAYING = "#87dd95";
const COL_OFFLINE = "#c66666";
const POSTER_GAP = 12;

function renderProfile(data) {
    if (!data) return;

    const avatar = document.getElementById("avatar");
    const name = document.getElementById("steam-name");
    const state = document.getElementById("steam-state");

    avatar.src = data.avatar;
    name.textContent = data.steamName;

    if (data.currentGame) {
        state.replaceChildren();
        state.style.color = COL_PLAYING;
        avatar.style.outlineColor = COL_PLAYING;

        const link = document.createElement("a");
        link.href = `https://store.steampowered.com/app/${encodeURIComponent(data.currentGameAppid)}`;
        link.textContent = `Playing ${data.currentGame}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "no-style-link";
        state.appendChild(link);

        const poster = createPoster(data.currentGameImage, `${data.currentGame} poster`);
        state.appendChild(poster);

        attachPoster(state, poster);
    } else {
        const s = data.status ?? "";
        state.textContent = s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "No info";

        if (s === "ONLINE" || s === "AWAY" || s === "SNOOZE") {
            state.style.color = COL_ONLINE;
            avatar.style.outlineColor = COL_ONLINE;
            avatar.style.outlineStyle = "solid";

            if (s === "AWAY" || s === "SNOOZE") {
                avatar.style.outlineStyle = "dashed";
            }
        } else if (s === "BUSY") {
            // apparently this is a legacy status but api can still returns it(?)
            state.style.color = COL_OFFLINE;
            avatar.style.outlineColor = COL_OFFLINE;
        } else if (s === "OFFLINE") {
            state.style.color = COL_OFFLINE;
        }
    }
}

function renderGames(games, container) {
    container.replaceChildren();

    if (!games.length) {
        container.textContent = "No information.";
        return;
    }

    for (const game of games) {
        const gameEntry = document.createElement("div");
        gameEntry.className = "game-entry";

        const title = document.createElement("p");
        title.className = "game-title";
        title.textContent = game.gameName;
        gameEntry.appendChild(title);

        const hrsPlayed = document.createElement("p");
        hrsPlayed.className = "hours-played";
        hrsPlayed.textContent = `${formatHours(game.gameHoursTotal)} on record`;
        gameEntry.appendChild(hrsPlayed);

        const poster = createPoster(game.gameImage, `${game.gameName} poster`);
        gameEntry.appendChild(poster);
        attachPoster(gameEntry, poster);

        container.appendChild(gameEntry);
    }
}

function createPoster(src, alt) {
    const poster = document.createElement("div");
    poster.className = "game-poster";

    const img = document.createElement("img");
    img.alt = alt;

    const fallback = document.createElement("p");
    fallback.className = "no-image";
    fallback.textContent = "No image found";
    fallback.style.display = "none";

    const showFallback = () => {
        img.style.display = "none";
        fallback.style.display = "block";
    };

    img.onerror = showFallback;

    if (src) {
        img.src = src;
    } else {
        showFallback();
    }

    poster.append(img, fallback);
    return poster;
}

function formatHours(hours) {
    const totalMinutes = Math.round(Number(hours) * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    if (m == 0) {
        return `${h}h`;
    }
    return `${h}h ${m}m`;
}

function attachPoster(target, banner) {
    target.addEventListener("mousemove", (e) => {
        banner.style.left = `${e.clientX + POSTER_GAP}px`;
        banner.style.top = `${e.clientY - POSTER_GAP}px`;
        banner.style.transform = "translateY(-100%)";
        banner.style.display = "block";
    });

    target.addEventListener("mouseleave", () => {
        banner.style.display = "none";
    });
}

async function loadGames() {
    const container = document.getElementById("latest-games");
    try {
        const res = await fetch(GAME_API);
        if (!res.ok) throw new Error(`Error from steam.js: ${res.status}`);

        const data = await res.json();
        renderProfile(data);

        const games = (data.lastPlayedGames ?? []).filter((g) => String(g.appid) !== String(data.currentGameAppid)).slice(0, MAX_GAMES);

        renderGames(games, container);
    } catch (err) {
        console.error("Failed to load games: ", err);
        container.textContent = "Couldn't load recent games.";
    }
}

loadGames();
