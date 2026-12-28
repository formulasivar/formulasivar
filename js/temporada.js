/**
 * ============================================================================
 * FORMULA SIVAR - PÁGINA DE TEMPORADAS
 * Píldora de años + renderizado de eventos por temporada.
 * ============================================================================
 */

(() => {
    "use strict";

    const SEASON_DATA = window.SEASON_DATA || {};
    const DEFAULT_YEAR = "2026";
    const SPECIAL_EVENTS = new Set([
        "Cadillac Livery",
        "Aniversario Formula Sivar",
        "The Summer Break Club",
    ]);

    const tabs = Array.from(document.querySelectorAll(".year-tab"));
    const panels = Array.from(document.querySelectorAll(".season-panel"));
    const grid = document.getElementById("calendar-grid");
    const renderedYears = new Set();
    let activeYear = DEFAULT_YEAR;

    const escapeHtml = (value) =>
        String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");

    const formatDate = (dateStr) => {
        const date = new Date(`${dateStr}T00:00:00`);
        if (Number.isNaN(date.getTime())) return dateStr;
        return date
            .toLocaleDateString("es-ES", { day: "2-digit", month: "short" })
            .replace(".", "")
            .toUpperCase();
    };

    const formatTime = (timeStr = "00:00:00") => {
        const [hourStr, minute = "00"] = timeStr.split(":");
        const hourInt = Number.parseInt(hourStr, 10);
        const ampm = hourInt >= 12 ? "PM" : "AM";
        let hour12 = hourInt % 12;
        if (hour12 === 0) hour12 = 12;
        return `${hour12}:${minute} ${ampm}`;
    };

    const getCover = (race) => {
        if (race.customImagePath) return race.customImagePath;
        if (race.folderPath && Array.isArray(race.imageFiles) && race.imageFiles.length > 0) {
            const first = race.imageFiles.find((file) => !file.toLowerCase().includes("coming_soon"));
            if (first) return `${race.folderPath}${first}`;
        }
        return null;
    };

    const getDescription = (year, race) => {
        const season = SEASON_DATA[year] || {};
        const descriptions = season.descriptions || {};
        return (
            race.shortDescription ||
            descriptions[race.name] ||
            `Un evento más de la temporada junto a la comunidad de Formula Sivar.`
        );
    };

    const getCategory = (race) => (SPECIAL_EVENTS.has(race.name) ? "Comunidad" : "Gran Premio");

    const renderCard = (year, race, index) => {
        const cover = getCover(race);
        const date = formatDate(race.date);
        const time = formatTime(race.time);
        const number = String(index + 1).padStart(2, "0");
        const delay = Math.min(index, 12);
        const description = getDescription(year, race);
        const category = getCategory(race);
        const name = escapeHtml(race.name);
        const dateLine = `${date} · ${time} SV`;

        if (race.featured) {
            return `
                <a href="${escapeHtml(race.link || "#")}" class="race-card race-card--featured" style="--i:${delay}" aria-label="${name}: ver crónica">
                    ${cover ? `<div class="race-media"><img src="${escapeHtml(cover)}" alt="${name}" loading="lazy"></div>` : ""}
                    <div class="race-overlay">
                        <div class="race-top">
                            <span class="race-date-chip">${dateLine}</span>
                            <span class="race-number">#${number}</span>
                        </div>
                        <div class="race-body">
                            <span class="photo-tag">Crónica especial</span>
                            <h3 class="race-name">${name}</h3>
                            <p class="race-desc">${escapeHtml(description)}</p>
                            <span class="race-cta">Revive el GP <span aria-hidden="true">→</span></span>
                        </div>
                    </div>
                </a>
            `;
        }

        const hue = (index * 47) % 360;

        return `
            <article class="race-card ${cover ? "" : "race-card--abstract"}" style="--i:${delay};--hue:${hue}deg">
                ${cover
                    ? `<div class="race-media"><img src="${escapeHtml(cover)}" alt="${name}" loading="lazy" decoding="async"></div>`
                    : `<img class="race-default-bg" src="assets/icons/default_race_icon.svg" alt="" aria-hidden="true" loading="lazy">`}
                <div class="race-overlay">
                    <div class="race-top">
                        <span class="race-date-chip">${dateLine}</span>
                        <span class="race-number">#${number}</span>
                    </div>
                    <div class="race-body">
                        <span class="race-cat">${category}</span>
                        <h3 class="race-name">${name}</h3>
                        <p class="race-desc">${escapeHtml(description)}</p>
                    </div>
                </div>
            </article>
        `;
    };

    const updateStats = (year) => {
        const events = SEASON_DATA[year]?.events || [];
        const monthCount = new Set(events.map((event) => event.date?.slice(5, 7))).size;
        const panel = document.getElementById(`panel-${year}`);
        if (!panel) return;

        const count = events.length;
        panel.querySelectorAll('[data-stat="events"]').forEach((el) => {
            el.textContent = String(count);
        });
        panel.querySelectorAll('[data-stat="months"]').forEach((el) => {
            el.textContent = String(monthCount);
        });
        panel.querySelectorAll('[data-stat="events-pill"]').forEach((el) => {
            el.textContent = `${count} ${count === 1 ? "evento" : "eventos"}`;
        });
    };

    const renderEvents = (year) => {
        const events = SEASON_DATA[year]?.events || [];
        if (!grid || events.length === 0 || renderedYears.has(year)) return;

        updateStats(year);
        grid.innerHTML = events.map((race, index) => renderCard(year, race, index)).join("");
        renderedYears.add(year);
    };

    const activateYear = (year, options = {}) => {
        const { updateHash = true, focusTab = false, scroll = false } = options;
        const targetTab = tabs.find((tab) => tab.dataset.year === year);
        if (!targetTab) return;
        activeYear = year;

        tabs.forEach((tab) => {
            const isActive = tab.dataset.year === year;
            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
            tab.tabIndex = isActive ? 0 : -1;
        });

        panels.forEach((panel) => {
            const isActive = panel.dataset.year === year;
            panel.classList.toggle("is-active", isActive);
            panel.hidden = !isActive;
        });

        renderEvents(year);

        if (updateHash && window.location.hash !== `#${year}`) {
            history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${year}`);
        }

        if (focusTab) targetTab.focus();

        if (scroll) {
            const content = document.getElementById("temporada-contenido");
            if (content) content.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => activateYear(tab.dataset.year, { scroll: true }));

        tab.addEventListener("keydown", (event) => {
            const currentIndex = tabs.indexOf(tab);
            let nextIndex = null;

            if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
            if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
            if (event.key === "Home") nextIndex = 0;
            if (event.key === "End") nextIndex = tabs.length - 1;

            if (nextIndex !== null) {
                event.preventDefault();
                const nextTab = tabs[nextIndex];
                activateYear(nextTab.dataset.year, { focusTab: true, scroll: true });
            }
        });
    });

    document.querySelectorAll("[data-goto]").forEach((button) => {
        button.addEventListener("click", () => {
            activateYear(button.dataset.goto, { scroll: true });
        });
    });

    const yearLabel = document.getElementById("year");
    if (yearLabel) yearLabel.textContent = String(new Date().getFullYear());

    const initialHash = window.location.hash.replace("#", "");
    const initialYear = tabs.some((tab) => tab.dataset.year === initialHash) ? initialHash : DEFAULT_YEAR;
    activateYear(initialYear, { updateHash: false });

    window.addEventListener("hashchange", () => {
        const hashYear = window.location.hash.replace("#", "");
        if (hashYear !== activeYear && tabs.some((tab) => tab.dataset.year === hashYear)) {
            activateYear(hashYear, { updateHash: false });
        }
    });
})();
