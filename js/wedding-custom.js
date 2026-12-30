/**
 * Vikas & Kanika Wedding - Custom Interactive Scripts
 * - Welcome screen that asks the guest to open the invitation with the song
 * - "Lagan Banure Malke" background audio (plays only after the guest taps)
 * - Live countdown to 01 Feb 2027
 * - Itinerary tabs
 * - Flower petal shower, Web Share / copy link
 * - Offline service worker registration
 * - Scroll-reveal animations
 */

// Global HTML Escaping Utility
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Global Toast Notification System
function showWeddingToast(message, icon) {
    icon = icon || "✨";
    let toast = document.getElementById("weddingToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "weddingToast";
        toast.className = "wedding-toast";
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<span style="font-size: 16px;">${icon}</span> <span>${escapeHtml(message)}</span>`;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}

// Flower Petal Shower Animation (पुष्प वर्षा)
function triggerPetalShower(count) {
    count = count || 36;
    let container = document.getElementById("petalShowerContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "petalShowerContainer";
        container.className = "petal-shower-canvas";
        document.body.appendChild(container);
    }

    const types = ["petal-rose", "petal-marigold", "petal-white"];
    for (let i = 0; i < count; i++) {
        const petal = document.createElement("div");
        const type = types[Math.floor(Math.random() * types.length)];
        petal.className = `petal-item ${type}`;

        const size = Math.floor(Math.random() * 14) + 12; // 12px to 26px
        petal.style.width = size + "px";
        petal.style.height = (size * 1.35) + "px";
        petal.style.left = (Math.random() * 100) + "vw";

        const duration = (Math.random() * 2.5 + 3.5).toFixed(1); // 3.5s to 6.0s
        const delay = (Math.random() * 1.5).toFixed(1);
        petal.style.animationDuration = duration + "s";
        petal.style.animationDelay = delay + "s";

        container.appendChild(petal);
        setTimeout(() => {
            petal.remove();
        }, (parseFloat(duration) + parseFloat(delay)) * 1000 + 400);
    }
}

// Native Web Share or Copy Link Helper
function shareWeddingWebsite() {
    const shareUrl = window.location.href.split('#')[0];
    const shareData = {
        title: "Vikas & Kanika Wedding | Auspicious Vivah",
        text: "With divine blessings of family and ancestors, cordially inviting you with family to celebrate the sacred marriage of Vikas & Kanika in Hamirpur, H.P. (01-03 Feb 2027).",
        url: shareUrl
    };

    if (navigator.share) {
        navigator.share(shareData).catch(() => {});
    } else {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                showWeddingToast("Wedding invitation link copied to clipboard! 📋", "💍");
            }).catch(() => {
                prompt("Copy wedding website link:", shareUrl);
            });
        } else {
            prompt("Copy wedding website link:", shareUrl);
        }
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // -------------------------------------------------------------
    // 1. "Lagan Banure Malke" Audio Player
    // -------------------------------------------------------------
    const weddingAudio = document.getElementById("weddingAudio");
    const musicBar = document.getElementById("floatingMusicBar");
    const discIcon = document.getElementById("musicDiscIcon");
    const playBtnIcon = document.getElementById("musicPlayBtnIcon");
    const playToggleBtn = document.getElementById("btnMusicPlayToggle");
    const stateText = document.getElementById("musicStateText");

    function updateAudioUI(playing) {
        if (discIcon) discIcon.classList.toggle("playing", playing);
        if (playBtnIcon) playBtnIcon.className = playing ? "fas fa-pause" : "fas fa-play";
        if (playToggleBtn) playToggleBtn.setAttribute("aria-label", playing ? "Pause song" : "Play song");
        if (stateText) stateText.textContent = playing ? "Now playing" : "Tap to play";
        if (musicBar) {
            musicBar.classList.toggle("is-playing", playing);
            musicBar.classList.toggle("pulse-glow", !playing);
        }
    }

    // Direct synchronization with native audio events ensures UI NEVER lies
    if (weddingAudio) {
        weddingAudio.volume = 0.95;

        weddingAudio.addEventListener("play", function () {
            updateAudioUI(true);
        });
        weddingAudio.addEventListener("playing", function () {
            updateAudioUI(true);
        });
        weddingAudio.addEventListener("pause", function () {
            updateAudioUI(false);
        });
        weddingAudio.addEventListener("ended", function () {
            weddingAudio.currentTime = 0;
            weddingAudio.play().catch(function () {});
        });
    }

    function startMusic() {
        if (!weddingAudio) return;
        weddingAudio.volume = 0.95;
        const p = weddingAudio.play();
        if (p !== undefined) {
            p.then(function () {
                updateAudioUI(true);
            }).catch(function () {
                // Browser policy blocked unmuted autoplay pending real user gesture
                updateAudioUI(false);
            });
        }
    }

    function pauseMusic() {
        if (!weddingAudio) return;
        weddingAudio.pause();
        updateAudioUI(false);
    }

    function toggleMusic() {
        if (!weddingAudio) return;
        if (weddingAudio.paused) {
            startMusic();
        } else {
            pauseMusic();
        }
    }

    // Strictly Manual Playback: NEVER auto-play song on load or gesture
    updateAudioUI(false);

    // Toggle on floating music bar click
    if (musicBar) {
        musicBar.addEventListener("click", function (e) {
            if (e.target.closest("#btnCloseMusicBar")) return;
            e.preventDefault();
            toggleMusic();
        });
    }

    if (playToggleBtn) {
        playToggleBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            toggleMusic();
        });
    }

    // Dismiss floating music bar if user closes it
    const btnCloseMusicBar = document.getElementById("btnCloseMusicBar");
    if (btnCloseMusicBar && musicBar) {
        btnCloseMusicBar.addEventListener("click", function (e) {
            e.stopPropagation();
            pauseMusic();
            musicBar.style.display = "none";
        });
    }

    // The song and the video invitation never play over each other
    const heroVideo = document.getElementById("heroWeddingVideo");
    if (heroVideo) {
        heroVideo.addEventListener("play", pauseMusic);
    }

    // -------------------------------------------------------------
    // 1b. Welcome screen: "Open Invitation" starts the song
    //     (browsers only allow sound after a tap, so we ask first)
    // -------------------------------------------------------------
    const gate = document.getElementById("inviteGate");
    const gateMusicBtn = document.getElementById("gateOpenMusic");
    const gateSilentBtn = document.getElementById("gateOpenSilent");
    let gateClosing = false;

    function openInvitation(withMusic) {
        if (gateClosing || !gate) return;
        gateClosing = true;
        if (withMusic) startMusic(); // must run inside the tap
        document.removeEventListener("keydown", onGateKey);
        gate.classList.add("is-opening");
        document.documentElement.classList.add("gate-revealing");
        if (!reduceMotion) setTimeout(function () { triggerPetalShower(26); }, 450);
        setTimeout(function () {
            document.documentElement.classList.remove("gate-on", "gate-revealing");
            gate.remove();
        }, reduceMotion ? 50 : 1300);
    }

    function onGateKey(e) {
        if (e.key === "Escape") openInvitation(false);
        // keep keyboard focus inside the welcome screen
        if (e.key === "Tab" && gateMusicBtn && gateSilentBtn) {
            const first = gateMusicBtn, last = gateSilentBtn;
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    }

    if (gate && document.documentElement.classList.contains("gate-on")) {
        window.weddingGateReady = true;
        // start downloading the song while the guest reads the welcome screen
        if (weddingAudio) weddingAudio.preload = "auto";
        if (gateMusicBtn) {
            gateMusicBtn.addEventListener("click", function () { openInvitation(true); });
            gateMusicBtn.focus({ preventScroll: true });
        }
        if (gateSilentBtn) gateSilentBtn.addEventListener("click", function () { openInvitation(false); });
        document.addEventListener("keydown", onGateKey);
    } else if (gate) {
        gate.remove();
    }

    // -------------------------------------------------------------
    // 2. Live Countdown Timer (Target: 01 Feb 2027, 07:00 PM IST)
    // -------------------------------------------------------------
    const weddingDate = new Date("2027-02-01T19:00:00+05:30").getTime();

    const elDays = document.getElementById("countDays");
    const elHours = document.getElementById("countHours");
    const elMinutes = document.getElementById("countMinutes");
    const elSeconds = document.getElementById("countSeconds");
    const elCountdownLabel = document.getElementById("countdownLabel");
    const elSecondsBox = document.getElementById("countSecondsBox");
    let countdownTimer = null;

    function setCount(el, value) {
        if (el) el.innerText = String(value).padStart(2, '0');
    }

    function updateCountdown() {
        const diff = Math.max(0, weddingDate - Date.now());

        setCount(elDays, Math.floor(diff / (1000 * 60 * 60 * 24)));
        setCount(elHours, Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
        setCount(elMinutes, Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
        setCount(elSeconds, Math.floor((diff % (1000 * 60)) / 1000));

        // Small "tick" on the seconds box
        if (elSecondsBox && !reduceMotion && diff > 0) {
            elSecondsBox.classList.remove("tick");
            void elSecondsBox.offsetWidth;
            elSecondsBox.classList.add("tick");
        }

        if (diff === 0) {
            if (elCountdownLabel) {
                elCountdownLabel.innerHTML = '<i class="fas fa-heart mr-1"></i> The celebrations have begun';
            }
            if (countdownTimer) clearInterval(countdownTimer);
        }
    }

    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 1000);

    // -------------------------------------------------------------
    // 3. Itinerary Tab Switching
    // -------------------------------------------------------------
    const itineraryPills = document.querySelectorAll(".itinerary-pill");
    const itineraryPanels = document.querySelectorAll(".itinerary-tab-panel");

    itineraryPills.forEach(pill => {
        pill.addEventListener("click", function () {
            const targetId = this.getAttribute("data-target");

            itineraryPills.forEach(p => p.classList.remove("active"));
            this.classList.add("active");

            itineraryPanels.forEach(panel => {
                if (panel.id === targetId) {
                    panel.style.display = "block";
                } else {
                    panel.style.display = "none";
                }
            });
        });
    });


    // -------------------------------------------------------------
    // 4. Flower Petal Shower Buttons
    // -------------------------------------------------------------
    const petalBtns = document.querySelectorAll(".btn-trigger-petals");
    petalBtns.forEach(btn => {
        btn.addEventListener("click", function (e) {
            e.preventDefault();
            triggerPetalShower(42);
            showWeddingToast("पुष्प वर्षा • Best blessings to the couple! 🌸", "💐");
        });
    });

    // (The welcome petal shower now falls when the guest opens the invitation.)

    // -------------------------------------------------------------
    // 5. Native Web Share / Share Website Buttons
    // -------------------------------------------------------------
    const shareBtns = document.querySelectorAll(".btn-share-wedding");
    shareBtns.forEach(btn => {
        btn.addEventListener("click", function (e) {
            e.preventDefault();
            shareWeddingWebsite();
        });
    });

    // -------------------------------------------------------------
    // 6. Offline Service Worker Registration
    // -------------------------------------------------------------
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js').catch(function () {});
        });
    }

    // -------------------------------------------------------------
    // 7. Rich Scroll-Reveal Animation Engine (IntersectionObserver)
    // -------------------------------------------------------------
    const animTargets = document.querySelectorAll(
        '.compact-couple-card, .vedic-section-title, .ritual-card, ' +
        '.venue-card, .invitation-scroll-card, ' +
        '.photo-drive-card, ' +
        '.welcome-card, .venue-route-card'
    );

    animTargets.forEach((el, index) => {
        el.classList.add('reveal-on-scroll');
        if (index % 3 === 1) el.classList.add('delay-1');
        else if (index % 3 === 2) el.classList.add('delay-2');
    });

    if ('IntersectionObserver' in window && !reduceMotion) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -30px 0px'
        });

        animTargets.forEach(el => observer.observe(el));
    } else {
        animTargets.forEach(el => el.classList.add('is-visible'));
    }
});
