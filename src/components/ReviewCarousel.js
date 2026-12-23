
const scrollers = document.querySelectorAll(".scroller");

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addAnimation();
}

function addAnimation() {
    scrollers.forEach(scroller => {
        scroller.setAttribute("data-animated", "true");

        const scrollerInner = scroller.querySelector(".scroller__inner");
        const scrollerContent = Array.from(scrollerInner.children);

        scrollerContent.forEach(item => {
            const duplicatedItem = item.cloneNode(true);
            duplicatedItem.setAttribute("aria-hidden", "true");
            scrollerInner.appendChild(duplicatedItem);
        });

        initCarouselControls(scroller);
    });

    initReviewCards();
}

// =========================================
// MOBILE PAUSE / PLAY CONTROLS
// =========================================

function initCarouselControls(scroller) {
    const button = document.querySelector(".carousel-toggle");

    if (!button) return;

    const icon = button.querySelector(".toggle-icon");
    const text = button.querySelector(".toggle-text");

    button.addEventListener("click", () => {
        const isPaused = scroller.dataset.paused === "true";

        scroller.dataset.paused = String(!isPaused);

        button.setAttribute("aria-pressed", String(!isPaused));

        button.setAttribute(
            "aria-label",
            isPaused ? "Pause Bewertungen" : "Bewertungen fortsetzen"
        );

        if (icon && text) {
            icon.textContent = isPaused ? "Ⅱ" : "▶";
            text.textContent = isPaused ? "Pause" : "Weiter";
        }
    });
}

// =========================================
// REVIEW CARD EXPANSION
// =========================================

function initReviewCards() {
    document.querySelectorAll(".review-card").forEach((card) => {
        if (card.dataset.initialized) return;
        card.dataset.initialized = "true";

        const content = card.querySelector(".content");
        const button = card.querySelector(".read-more");

        if (!content || !button) return;

        const collapsedHeight = content.clientHeight;
        const fullHeight = content.scrollHeight;

        if (fullHeight <= collapsedHeight + 1) return;

        button.style.display = "block";

        content.style.setProperty(
            "--full-height",
            `${fullHeight}px`
        );

        const originalHeight = card.offsetHeight;

        button.addEventListener("click", () => {
            const expanded = card.classList.contains("expanded");

            if (!expanded) {
                const extraHeight = fullHeight - collapsedHeight;

                card.style.setProperty(
                    "--expanded-height",
                    `${originalHeight + extraHeight + 16}px`
                );

                card.classList.add("expanded");
                content.classList.add("expanded");

                button.textContent = "Weniger";
            } else {
                card.classList.remove("expanded");
                content.classList.remove("expanded");

                button.textContent = "Mehr";
            }
        });
    });
}
