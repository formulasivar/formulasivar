/**
 * ============================================================================
 * FORMULA SIVAR - LOGIC APP
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", async () => {
    initCountdown();
    await initCardSlider();
    renderCalendar(); // Moved from temp-2026.html
    initStandings(); // Tablas de campeonato (columna central)
});




/* =========================================
   ANIMACIONES LOTTIE (OPTIMIZADAS)
   ========================================= */

// Configuración de las animaciones
const lottieConfigs = [
    {
        id: 'icon-anim-1',
        path: 'assets/animations/plane_fly.json',
        speed: 0.4
    },
    {
        id: 'race-icon-anim',
        path: 'assets/animations/star medal.json',
        speed: 0.3
    },
    {
        id: 'icon-anim-2',
        path: 'assets/animations/2 users ai.json',
        speed: 0.3
    },
    {
        id: 'icon-anim-landyard',
        path: 'assets/animations/Party.json',
        speed: 0.3
    },
    {
        id: 'podcast-anim',
        path: 'assets/animations/Newspaper.json',
        speed: 0.7
    },
    {
        id: 'podcast-anim-2',
        path: 'assets/animations/microphone.json',
        speed: 0.7
    }
];

// Observer para pausar/reproducir según visibilidad
const lottieObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Obtenemos la instancia de animación guardada en el elemento DOM
        const animation = entry.target.lottieInstance;
        if (!animation) return;

        if (entry.isIntersecting) {
            animation.play();
        } else {
            animation.pause();
        }
    });
}, { threshold: 0.1 }); // Se activa cuando al menos el 10% es visible

// Inicializar animaciones
lottieConfigs.forEach(config => {
    const container = document.getElementById(config.id);
    if (!container) return; // Evitar errores si el elemento no existe

    const anim = lottie.loadAnimation({
        container: container,
        renderer: 'svg',
        loop: true,
        autoplay: false, // ¡Importante! No auto-iniciar hasta que el observer lo diga
        path: config.path
    });

    anim.setSpeed(config.speed);

    // Evita repintar micro-frames intermedios (menos CPU por frame, imperceptible a estas velocidades)
    anim.setSubframe(false);

    // Guardamos la referencia de la animación en el propio elemento HTML para acceder luego
    container.lottieInstance = anim;

    // Empezamos a observar
    lottieObserver.observe(container);
});





/* ============================================================================
   1. CONFIGURACIÓN DE DATOS (FUENTE ÚNICA DE VERDAD)
   ============================================================================ 
   Aquí defines todo. Si cambia una fecha, solo la tocas aquí.
   Calendario F1 2027: fechas y horas de carrera convertidas a UTC-6 (El Salvador).
   Fuente: formula1.com/en/racing/2027 y horarios oficiales FIA 2027.
*/
window.SEASON_SCHEDULE = [
    // Evento previo para que el contador no muestre "Temporada finalizada".
    // Se programa exactamente 7 días antes de Baréin, la primera carrera de 2027.
    { name: "Nueva temporada", date: "2027-03-07", time: "09:00:00", customTitle: "NUEVA TEMPORADA 2027", customImagePath: null, folderPath: null, imageFiles: [], longDescription: "Nos reunimos una semana antes del arranque del campeonato para dar la bienvenida a la temporada 2027 de Formula Sivar. Una jornada para compartir, recordar los mejores momentos de 2026 y calentar motores para el nuevo año." },
    { name: "Baréin", date: "2027-03-14", time: "09:00:00", customImagePath: null, folderPath: null, imageFiles: [], longDescription: "El Circuito Internacional de Baréin abre el campeonato 2027 con una carrera nocturna en el desierto. Una cita ideal para arrancar la temporada junto a la comunidad." },
    { name: "Arabia Saudita", date: "2027-03-21", time: "12:00:00", customImagePath: null, folderPath: null, imageFiles: [], longDescription: "El rápido trazado urbano de Yeda recibe la segunda cita del año. Velocidad, muros cercanos y una carrera nocturna imperdible." },
    { name: "Australia", date: "2027-04-03", time: "23:00:00", customImagePath: null, folderPath: "assets/images/tracks/australia/", imageFiles: ["GP_AUSTRALIA_2026.jpg", "GP_AUSTRALIA_2026_01.jpg", "GP_AUSTRALIA_2026_02.jpg", "GP_AUSTRALIA_2026_03.jpg", "GP_AUSTRALIA_2026_04.jpg", "GP_AUSTRALIA_2026_05.jpg", "GP_AUSTRALIA_2026_06.jpg", "GP_AUSTRALIA_2026_07.jpg", "GP_AUSTRALIA_2026_08.jpg", "GP_AUSTRALIA_2026_09.jpg", "GP_AUSTRALIA_2026_010.jpg", "GP_AUSTRALIA_2026_011.jpg", "GP_AUSTRALIA_2026_012.jpg", "GP_AUSTRALIA_2026_013.jpg", "GP_AUSTRALIA_2026_014.jpg"], longDescription: "Albert Park nos recibe con sol, lagos y la energía única de Melbourne." },
    { name: "Japón", date: "2027-04-11", time: "00:00:00", customImagePath: "assets/images/tracks/japon/japon-202604.jpeg", folderPath: "assets/images/tracks/japon/", imageFiles: ["japon-202601.jpeg", "japon-202602.jpeg", "japon-202603.jpeg", "japon-202604.jpeg", "japon-202605.jpeg"], longDescription: "Suzuka es la prueba definitiva de habilidad con sus legendarias curvas en 'S'." },
    { name: "China", date: "2027-04-18", time: "01:00:00", customImagePath: null, folderPath: "assets/images/tracks/china/", imageFiles: ["spt_china_01.jpg", "spt_china_02.jpg", "spt_china_03.jpg", "spt_china_04.jpg", "spt_china_05.jpg", "spt_china_06.jpg", "spt_china_07.jpg", "spt_china_08.jpg", "spt_china_09.jpg", "spt_china_010.jpg", "spt_china_011.jpg", "spt_china_012.jpg", "spt_china_013.jpg"], longDescription: "El Circuito de Shanghái regresa con sus largas rectas y estrategia pura." },
    { name: "Miami", date: "2027-05-02", time: "14:00:00", customImagePath: "assets/images/tracks/usa_miami/GP_MIAMI_PORTADA.jpg", folderPath: "assets/images/tracks/usa_miami/", imageFiles: ["GP_MIAMI_PORTADA.jpg", "GP_MIAMI_001.jpg", "GP_MIAMI_002.jpg", "GP_MIAMI_003.jpg", "GP_MIAMI_004.jpg", "GP_MIAMI_005.jpg", "GP_MIAMI_006.jpg", "GP_MIAMI_007.jpg", "GP_MIAMI_008.jpg", "GP_MIAMI_009.jpg", "GP_MIAMI_010.jpg", "GP_MIAMI_011.jpg", "GP_MIAMI_012.jpg", "GP_MIAMI_013.jpg", "GP_MIAMI_014.jpg", "GP_MIAMI_015.jpg", "GP_MIAMI_016.jpg", "GP_MIAMI_017.jpg", "GP_MIAMI_018.jpg", "GP_MIAMI_019.jpg", "GP_MIAMI_020.jpg"], longDescription: "El Autódromo de Miami combina glamour, yates y velocidad alrededor del estadio." },
    { name: "Canadá", date: "2027-05-23", time: "13:00:00", customImagePath: "assets/images/tracks/canada/Gp_Canada_portada.jpg", folderPath: "assets/images/tracks/canada/", imageFiles: ["Gp_Canada_portada.jpg", "Gp_Canada_01.jpg", "Gp_Canada_02.jpg", "Gp_Canada_03.jpg", "Gp_Canada_04.jpg"], longDescription: "El Circuito Gilles Villeneuve nos espera con su mezcla de rectas y frenadas fuertes." },
    { name: "Mónaco", date: "2027-06-06", time: "07:00:00", customImagePath: "assets/images/tracks/monaco/album-gp-monaco.jpg", folderPath: "assets/images/tracks/monaco/", imageFiles: ["album-gp-monaco.jpg"], longDescription: "Las calles de Montecarlo no perdonan errores en la joya de la corona." },
    { name: "Portugal", date: "2027-06-20", time: "08:00:00", customImagePath: null, folderPath: null, imageFiles: [], longDescription: "El Autódromo Internacional del Algarve regresa al calendario con sus desniveles y curvas técnicas." },
    { name: "Gran Bretaña", date: "2027-07-04", time: "08:00:00", customImagePath: "assets/images/tracks/gran_bretana/album_gp_UK.jpg", folderPath: "assets/images/tracks/gran_bretana/", imageFiles: ["album_gp_UK.jpg"], longDescription: "Silverstone, la cuna del deporte, nos recuerda por qué amamos las carreras." },
    { name: "Austria", date: "2027-07-11", time: "07:00:00", customImagePath: "assets/images/tracks/austria/portada_gp_Austria.jpg", folderPath: "assets/images/tracks/austria/", imageFiles: ["portada_gp_Austria.jpg"], longDescription: "El Red Bull Ring es corto, rápido y siempre garantiza adelantamientos." },
    { name: "Bélgica", date: "2027-07-25", time: "07:00:00", customImagePath: "assets/images/tracks/belgica/album_gp_belgica.jpg", folderPath: "assets/images/tracks/belgica/", imageFiles: ["album_gp_belgica.jpg"], longDescription: "Spa-Francorchamps separa a los niños de los adultos en el mítico Eau Rouge." },
    { name: "Hungría", date: "2027-08-01", time: "07:00:00", customImagePath: null, folderPath: "assets/images/tracks/hungria/", imageFiles: [], longDescription: "El Hungaroring es un karting gigante donde la clasificación lo es todo." },
    { name: "Italia (Monza)", date: "2027-09-05", time: "07:00:00", customImagePath: "assets/images/tracks/italia_monza/portada_gp_italia.jpg", folderPath: "assets/images/tracks/italia_monza/", imageFiles: ["portada_gp_italia.jpg"], longDescription: "Monza es el 'Templo de la Velocidad', pura potencia y frenadas al límite." },
    { name: "España (Madrid)", date: "2027-09-12", time: "07:00:00", customImagePath: null, folderPath: "assets/images/tracks/espana_madrid/", imageFiles: [], longDescription: "El circuito urbano de Madrid promete emociones fuertes en el nuevo trazado." },
    { name: "Azerbaiyán", date: "2027-09-26", time: "05:00:00", customImagePath: null, folderPath: "assets/images/tracks/azerbaiyan/", imageFiles: [], longDescription: "Las calles de Bakú mezclan la velocidad extrema con la zona del castillo." },
    { name: "Turquía", date: "2027-10-03", time: "06:00:00", customImagePath: null, folderPath: null, imageFiles: [], longDescription: "Estambul Park vuelve al calendario con su icónica curva 8 y sus desniveles." },
    { name: "Singapur", date: "2027-10-10", time: "06:00:00", customImagePath: null, folderPath: "assets/images/tracks/singapur/", imageFiles: [], longDescription: "Marina Bay brilla en la noche más física y calurosa del año." },
    { name: "EE.UU. (Austin)", date: "2027-10-24", time: "14:00:00", customImagePath: null, folderPath: "assets/images/tracks/usa_austin/", imageFiles: [], longDescription: "El COTA en Texas nos regala desniveles, baches y batallas en la curva 1." },
    { name: "México", date: "2027-10-31", time: "14:00:00", customImagePath: null, folderPath: "assets/images/tracks/mexico/", imageFiles: [], longDescription: "El Autódromo Hermanos Rodríguez vibra con la 'F1ESTA' más grande del mundo." },
    { name: "Brasil", date: "2027-11-07", time: "11:00:00", customImagePath: null, folderPath: "assets/images/tracks/brasil/", imageFiles: [], longDescription: "Interlagos siempre nos regala finales épicos y clima impredecible." },
    { name: "EE.UU. (Las Vegas)", date: "2027-11-20", time: "22:00:00", customImagePath: null, folderPath: "assets/images/tracks/usa_las_vegas/", imageFiles: [], longDescription: "El Strip de Las Vegas convierte la carrera en el mayor espectáculo del planeta." },
    { name: "Catar", date: "2027-12-05", time: "10:00:00", customImagePath: null, folderPath: "assets/images/tracks/catar/", imageFiles: [], longDescription: "El Circuito de Lusail es una montaña rusa nocturna de alta velocidad." },
    { name: "Abu Dabi", date: "2027-12-12", time: "07:00:00", customImagePath: null, folderPath: "assets/images/tracks/abu_dabi/", imageFiles: [], longDescription: "Yas Marina cierra la temporada con fuegos artificiales y el campeón definitivo." },
];

/* ============================================================================
   2. MÓDULO DEL CONTADOR
   ============================================================================ */
function initCountdown() {
    // Verificamos si los elementos existen (para no dar error en podcast.html)
    const countdownEl = document.getElementById("countdown");
    const titleEl = document.getElementById("next-race-title");

    if (!countdownEl || !titleEl) return;

    // Guarda el último título mostrado para evitar reescrituras innecesarias
    let lastTitle = "";

    // Función interna de actualización
    const update = () => {
        const now = new Date();
        let nextRace = null;
        let raceName = "PRÓXIMO GRAN PREMIO";
        let customTitle = null;

        // Buscamos la próxima carrera
        for (const race of SEASON_SCHEDULE) {
            if (race.skipCountdown) continue;

            // Creamos la fecha combinando día y hora + zona horaria SV (UTC-6)
            const raceDate = new Date(`${race.date}T${race.time}-06:00`);

            if (raceDate >= now) {
                nextRace = raceDate;
                raceName = race.name;
                customTitle = race.customTitle;
                break;
            }
        }

        if (!nextRace) {
            countdownEl.innerHTML = "<p>¡Temporada finalizada!</p>";
            titleEl.textContent = "TEMPORADA FINALIZADA";
            return;
        }

        const diff = nextRace - now;

        // Si estamos en medio de la carrera (diferencia negativa pequeña) o justo empieza
        if (diff <= 0) {
            titleEl.textContent = raceName.toLowerCase().includes("nueva temporada")
                ? "¡NUEVA TEMPORADA 2027!"
                : "¡CARRERA EN CURSO!";
            updateDOM("00", "00", "00", "00");
            return;
        }

        // Cálculos matemáticos
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        updateDOM(days, hours, minutes, seconds);

        // Lógica personalizada para el título del contador
        // Solo escribimos en el DOM si el texto realmente cambió (evita repaints innecesarios cada segundo)
        let newTitle;
        if (customTitle) {
            newTitle = customTitle;
        } else if (raceName.toLowerCase().includes("aniversario")) {
            newTitle = `${raceName.toUpperCase()}`;
        } else if (raceName.toLowerCase().includes("livery")) {
            newTitle = `PRESENTACIÓN: ${raceName.toUpperCase()}`;
        } else {
            newTitle = `GRAN PREMIO DE ${raceName.toUpperCase()}`;
        }

        if (newTitle !== lastTitle) {
            titleEl.textContent = newTitle;
            lastTitle = newTitle;
        }
    };

    // Helper para actualizar el HTML
    const updateDOM = (d, h, m, s) => {
        document.getElementById("days").textContent = d.toString().padStart(2, "0");
        document.getElementById("hours").textContent = h.toString().padStart(2, "0");
        document.getElementById("minutes").textContent = m.toString().padStart(2, "0");
        document.getElementById("seconds").textContent = s.toString().padStart(2, "0");
    };

    // Sincronización inicial precisa
    update();
    const now = new Date();
    const delay = 1000 - now.getMilliseconds();

    setTimeout(() => {
        setInterval(update, 1000);
        update();
    }, delay);
}

/* ============================================================================
   3. MÓDULO DEL SLIDER (CINEMATIC FADE)
   ============================================================================ */
async function initCardSlider() {
    const sliderContainer = document.getElementById('cinematic-slider');
    if (!sliderContainer) return;

    // 0. VIDEO DE APERTURA (primer slide, igual de perfecto que las imágenes)
    const videoEl = document.createElement('video');
    videoEl.src = "assets/images/gallery/video_lider.mp4?v=1";
    videoEl.className = 'cinematic-slide active'; // Primer slide activo
    videoEl.muted = true;      // Obligatorio para autoplay en móvil
    videoEl.loop = true;
    videoEl.autoplay = true;
    videoEl.playsInline = true;
    videoEl.preload = 'auto';
    sliderContainer.appendChild(videoEl);

    // 1. ESCANEO DINÁMICO DE CARPETA
    // Intentamos obtener las imágenes de la carpeta automáticamente como en temp-2026
    const galleryPath = "assets/images/gallery/";
    let imagesToLoad = [];

    try {
        const folderImages = await window.getImagesFromFolder(galleryPath);
        if (folderImages && folderImages.length > 0) {
            imagesToLoad = folderImages;
        }
    } catch (error) {
        console.warn("No se pudo escanear la carpeta de galería automáticamente:", error);
    }

    // 2. FALLBACK: Si falla el escaneo dinámico (común en producción), usamos las rutas manuales
    if (imagesToLoad.length === 0) {
        imagesToLoad = Array.from({ length: 15 }, (_, i) =>
            `assets/images/gallery/img_${i}.webp`
        );
    }

    // Ordenar por nombre para que img_0, img_1, ..., img_14 se reproduzcan en orden
    imagesToLoad.sort((a, b) => {
        const numA = parseInt(a.match(/(\d+)/)?.[1] || 0, 10);
        const numB = parseInt(b.match(/(\d+)/)?.[1] || 0, 10);
        return numA - numB;
    });

    // 3. Generar elementos DOM (las imágenes NO llevan 'active', el video ya lo tiene)
    imagesToLoad.forEach((src) => {
        const img = document.createElement('img');
        img.src = `${src}?v=3`;
        img.className = 'cinematic-slide';
        sliderContainer.appendChild(img);
    });

    // 4. Lógica de Rotación
    const slides = Array.from(sliderContainer.querySelectorAll('.cinematic-slide'));
    if (slides.length === 0) return;

    let currentIndex = 0;
    let rotationTimer = null;

    // Reproducir el video inicial (slide 0) apenas arranca
    const playSlide = (el) => {
        if (typeof el.play === 'function') el.play().catch(() => { });
    };
    const pauseSlide = (el) => {
        if (typeof el.pause === 'function') el.pause();
    };
    const isVideo = (el) => el.tagName === 'VIDEO';

    const advanceSlide = () => {
        // Pausar el slide actual si es video
        pauseSlide(slides[currentIndex]);
        slides[currentIndex].classList.remove('active');

        // Calcular siguiente índice
        currentIndex = (currentIndex + 1) % slides.length;

        // Activar siguiente (el CSS maneja el fade y zoom)
        slides[currentIndex].classList.add('active');
        // Si es video, reproducirlo al volverse visible
        playSlide(slides[currentIndex]);

        scheduleNext();
    };

    const scheduleNext = () => {
        // El video dura 5s (duración nativa), las imágenes 4s
        const duration = isVideo(slides[currentIndex]) ? 5000 : 4000;
        rotationTimer = setTimeout(advanceSlide, duration);
    };

    playSlide(slides[currentIndex]);
    scheduleNext();
}




/* ============================================================================
   FUNCIÓN GLOBAL DE UTILIDAD: ESCANEO DE CARPETAS
   ============================================================================ */
window.getImagesFromFolder = async function(folderPath) {
    try {
        const response = await fetch(folderPath);
        if (!response.ok) return [];
        
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        const links = Array.from(doc.querySelectorAll('a'));
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];
        
        let images = links
            .map(link => link.getAttribute('href'))
            .filter(href => {
                if (!href) return false;
                const lowHref = href.toLowerCase();
                return imageExtensions.some(ext => lowHref.endsWith(ext)) && 
                       !lowHref.includes('../') && 
                       !lowHref.includes('?');
            })
            .map(href => {
                if (href.startsWith('http') || href.startsWith('/')) return href;
                return folderPath + href;
            });

        return [...new Set(images)];
    } catch (error) {
        console.error("Error cargando imágenes de la carpeta:", error);
        return [];
    }
};

async function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    if (!grid) return;

    // Diccionario de descripciones (el que ya tienes)
    window.raceDescriptions = {
        "Nueva temporada": "Damos la bienvenida a la temporada 2027 de Formula Sivar. Una semana antes del arranque, nos reunimos para calentar motores y compartir la pasión por la F1.",
        "Baréin": "El Circuito Internacional de Baréin abre el campeonato 2027 con una carrera nocturna en el desierto.",
        "Arabia Saudita": "El rápido trazado urbano de Yeda recibe la segunda cita del año con velocidad y muros cercanos.",
        "Australia": "Albert Park nos recibe con sol, lagos y la energía única de Melbourne.",
        "Japón": "Suzuka es la prueba definitiva de habilidad con sus legendarias curvas en 'S'.",
        "China": "El Circuito de Shanghái regresa con sus largas rectas y estrategia pura.",
        "Miami": "El Autódromo de Miami combina glamour, yates y velocidad alrededor del estadio.",
        "Canadá": "El Circuito Gilles Villeneuve nos espera con su mezcla de rectas y frenadas fuertes.",
        "Mónaco": "Las calles de Montecarlo no perdonan errores en la joya de la corona.",
        "Portugal": "El Autódromo Internacional del Algarve regresa al calendario con sus desniveles y curvas técnicas.",
        "Gran Bretaña": "Silverstone, la cuna del deporte, nos recuerda por qué amamos las carreras.",
        "Austria": "El Red Bull Ring es corto, rápido y siempre garantiza adelantamientos.",
        "Bélgica": "Spa-Francorchamps separa a los niños de los adultos en el mítico Eau Rouge.",
        "Hungría": "El Hungaroring es un karting gigante donde la clasificación lo es todo.",
        "Italia (Monza)": "Monza es el 'Templo de la Velocidad', pura potencia y frenadas al límite.",
        "España (Madrid)": "El circuito urbano de Madrid promete emociones fuertes en el nuevo trazado.",
        "Azerbaiyán": "Las calles de Bakú mezclan la velocidad extrema con la zona del castillo.",
        "Turquía": "Estambul Park vuelve al calendario con su icónica curva 8 y sus desniveles.",
        "Singapur": "Marina Bay brilla en la noche más física y calurosa del año.",
        "EE.UU. (Austin)": "El COTA en Texas nos regala desniveles, baches y batallas en la curva 1.",
        "México": "El Autódromo Hermanos Rodríguez vibra con la 'F1ESTA' más grande del mundo.",
        "Brasil": "Interlagos siempre nos regala finales épicos y clima impredecible.",
        "EE.UU. (Las Vegas)": "El Strip de Las Vegas convierte la carrera en el mayor espectáculo del planeta.",
        "Catar": "El Circuito de Lusail es una montaña rusa nocturna de alta velocidad.",
        "Abu Dabi": "Yas Marina cierra la temporada con fuegos artificiales y el campeón definitivo."
    };

    grid.innerHTML = "";

    // Usamos un bucle for...of para poder usar await
    for (let index = 0; index < SEASON_SCHEDULE.length; index++) {
        const race = SEASON_SCHEDULE[index];
        const raceCard = document.createElement("div");
        raceCard.className = "race-card";
        raceCard.dataset.raceIndex = index;

        // The default SVG background image (always present)
        const defaultSvgBackgroundSrc = "assets/icons/default_race_icon.svg";

        // Lógica de portada dinámica
        let mainImageSrc = ""; 

        // 1. Si hay una ruta personalizada definida en el código, la usamos.
        if (race.customImagePath && race.customImagePath !== 'null') {
            mainImageSrc = race.customImagePath;
        } 
        // 2. Si NO hay ruta personalizada, escaneamos la carpeta buscando la primera imagen real.
        else if (race.folderPath) {
            const folderImages = await window.getImagesFromFolder(race.folderPath);
            // Filtramos para ignorar el 'coming_soon' si hay otras fotos
            const realImages = folderImages.filter(img => !img.toLowerCase().includes('coming_soon.webp'));
            
            if (realImages.length > 0) {
                mainImageSrc = realImages[0]; // Tomamos la primera imagen encontrada como portada
            }
            // 3. Fallback: Si el escaneo falló (común en producción), usamos el primer archivo declarado en imageFiles
            else if (race.imageFiles && race.imageFiles.length > 0) {
                mainImageSrc = race.folderPath + race.imageFiles[0];
            }
        }

        const desc = raceDescriptions[race.name] || `Prepárate para el Gran Premio de ${race.name}. Una cita imperdible de la temporada 2027.`;

        raceCard.innerHTML = `
            <div class="race-card-images">
                <img src="${defaultSvgBackgroundSrc}" alt="Default Background" class="race-default-background-image">
                ${mainImageSrc ? `<img src="${mainImageSrc}" alt="${race.name}" class="race-main-image" onerror="this.style.display='none'">` : ''}
            </div>
            <div class="race-number">#${index + 1}</div>
            <div class="race-overlay">
                <span class="race-date">${formatDate(race.date)} | ${formatTime(race.time)} SV</span>
                <h3 class="race-name">${race.name.toUpperCase()}</h3>
                <p class="race-desc">${desc}</p>
            </div>
        `;

        grid.appendChild(raceCard);
    }
}

// Helper para formato de hora (12h AM/PM)
function formatTime(timeStr) {
    const [hour, minute] = timeStr.split(':');
    const hourInt = parseInt(hour, 10);
    const ampm = hourInt >= 12 ? 'PM' : 'AM';
    let hour12 = hourInt % 12;
    if (hour12 === 0) {
        hour12 = 12; // Las 00h son las 12 AM, las 12h son las 12 PM
    }
    return `${hour12}:${minute} ${ampm}`;
}


// Helper para poner la fecha bonita
function formatDate(dateStr) {
    const options = { day: '2-digit', month: 'short' };
    return new Date(dateStr + "T00:00:00").toLocaleDateString('es-ES', options).toUpperCase();
}

/* ============================================================================
   STANDINGS / CAMPEONATO (API jolpi + caché localStorage TTL 1h)
   ============================================================================ */
const STANDINGS_ENDPOINTS = {
    driver: "https://api.jolpi.ca/ergast/f1/current/driverStandings.json",
    constructor: "https://api.jolpi.ca/ergast/f1/current/constructorStandings.json",
};

const STANDINGS_TTL = 6 * 60 * 60 * 1000; // 6 horas

// Mapa de nombres de escudería (API) → logo local
const TEAM_LOGOS = {
    "Alpine": "assets/Escuderias/2026alpinelogowhite.avif",
    "Alpine F1 Team": "assets/Escuderias/2026alpinelogowhite.avif",
    "Aston Martin": "assets/Escuderias/2026astonmartinlogowhite.avif",
    "Audi": "assets/Escuderias/2026audilogowhite.avif",
    "Cadillac": "assets/Escuderias/2026cadillaclogowhite.avif",
    "Cadillac F1 Team": "assets/Escuderias/2026cadillaclogowhite.avif",
    "Ferrari": "assets/Escuderias/2026ferrarilogowhite.avif",
    "Haas": "assets/Escuderias/2026haasf1teamlogowhite.avif",
    "Haas F1 Team": "assets/Escuderias/2026haasf1teamlogowhite.avif",
    "McLaren": "assets/Escuderias/2026mclarenlogowhite.avif",
    "Mercedes": "assets/Escuderias/2026mercedeslogowhite.avif",
    "RB F1 Team": "assets/Escuderias/2026racingbullslogowhite.avif",
    "Racing Bulls": "assets/Escuderias/2026racingbullslogowhite.avif",
    "Red Bull": "assets/Escuderias/2026redbullracinglogowhite.avif",
    "Williams": "assets/Escuderias/2026williamslogowhite.avif",
};

function getTeamLogo(teamName) {
    if (!teamName) return null;
    if (TEAM_LOGOS[teamName]) return TEAM_LOGOS[teamName];
    const match = Object.keys(TEAM_LOGOS).find(key =>
        teamName.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(teamName.toLowerCase())
    );
    return match ? TEAM_LOGOS[match] : null;
}

async function fetchStandingsFromAPI(type) {
    const response = await fetch(STANDINGS_ENDPOINTS[type]);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const list = json.MRData.StandingsTable.StandingsLists[0];
    return type === "driver" ? list.DriverStandings : list.ConstructorStandings;
}

async function getStandings(type) {
    const cacheKey = `f1_standings_${type}`;
    const now = Date.now();

    let cached = null;
    try {
        cached = JSON.parse(localStorage.getItem(cacheKey));
    } catch (e) {
        cached = null;
    }

    if (cached && cached.data) {
        if (now - cached.timestamp < STANDINGS_TTL) {
            return cached.data;
        }
        try {
            const fresh = await fetchStandingsFromAPI(type);
            localStorage.setItem(cacheKey, JSON.stringify({ data: fresh, timestamp: now }));
            return fresh;
        } catch (error) {
            return cached.data;
        }
    }

    const fresh = await fetchStandingsFromAPI(type);
    localStorage.setItem(cacheKey, JSON.stringify({ data: fresh, timestamp: now }));
    return fresh;
}

function renderStandingsRows(standings, tbody, rowBuilder) {
    if (!standings || standings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="standings-msg">Datos no disponibles</td></tr>';
        return;
    }
    tbody.innerHTML = standings.map((item, index) => rowBuilder(item, index)).join("");
}

function renderDriverStandings(standings, tbody) {
    renderStandingsRows(standings, tbody, (item, index) => {
        const name = `${item.Driver.givenName} ${item.Driver.familyName}`;
        const team = item.Constructors && item.Constructors[0] ? item.Constructors[0].name : "";
        const logo = getTeamLogo(team);
        const top = index < 3 ? ` pos-top-${index + 1}` : "";
        return `<tr class="standings-row${top}">
            <td class="td-pos">${item.position}</td>
            <td class="td-name"><span class="td-name-inner">${logo ? `<img class="td-logo" src="${logo}" alt="" />` : ""}<span class="td-driver-name">${name}</span></span></td>
            <td class="td-pts">${item.points}</td>
        </tr>`;
    });
}

function renderConstructorStandings(standings, tbody) {
    renderStandingsRows(standings, tbody, (item, index) => {
        const ctor = item.Constructor;
        const logo = getTeamLogo(ctor.name);
        const top = index < 3 ? ` pos-top-${index + 1}` : "";
        return `<tr class="standings-row${top}">
            <td class="td-pos">${item.position}</td>
            <td class="td-name"><span class="td-name-inner">${logo ? `<img class="td-logo" src="${logo}" alt="${ctor.name}" />` : ""}<span class="td-driver-name">${ctor.name}</span></span></td>
            <td class="td-pts">${item.points}</td>
        </tr>`;
    });
}

async function initStandings() {
    const driverTbody = document.getElementById("driver-standings-body");
    const constructorTbody = document.getElementById("constructor-standings-body");
    if (!driverTbody && !constructorTbody) return;

    try {
        const [drivers, constructors] = await Promise.all([
            getStandings("driver"),
            getStandings("constructor"),
        ]);
        if (driverTbody) renderDriverStandings(drivers, driverTbody);
        if (constructorTbody) renderConstructorStandings(constructors, constructorTbody);
    } catch (error) {
        const msg = '<tr><td colspan="3" class="standings-msg">Datos no disponibles</td></tr>';
        if (driverTbody) driverTbody.innerHTML = msg;
        if (constructorTbody) constructorTbody.innerHTML = msg;
        console.error("Error cargando standings:", error);
    }
}