const siteHeader = document.querySelector("[data-site-header]");
const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector("#site-menu");
const footerBackToTop = document.querySelector(".footer-back-to-top");

footerBackToTop?.addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

if (siteHeader) {
  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
}

if (menuToggle && siteMenu) {
  const originalBodyOverflow = document.body.style.overflow;

  const setMenuOpen = (isOpen) => {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
    siteMenu.classList.toggle("is-open", isOpen);
    siteHeader?.classList.toggle("menu-overlay-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : originalBodyOverflow;
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const siteLogo = document.querySelector(".site-logo");
  siteLogo?.addEventListener("click", (event) => {
    event.preventDefault();
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  siteMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

const carousel = document.querySelector("[data-carousel]");
const previousButton = document.querySelector("[data-carousel-prev]");
const nextButton = document.querySelector("[data-carousel-next]");
const carouselPagination = document.querySelector("[data-carousel-pagination]");

if (carousel && previousButton && nextButton) {
  const cards = Array.from(carousel.querySelectorAll(".product-card"));
  const paginationDots = [];

  if (carouselPagination) {
    cards.forEach((card, index) => {
      const title = card.querySelector("h3")?.textContent.trim() || `Ürün ${index + 1}`;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `${index + 1}. ürüne git: ${title}`);
      dot.setAttribute("aria-pressed", "false");
      dot.addEventListener("click", () => {
        const offset = card.getBoundingClientRect().left - carousel.getBoundingClientRect().left;
        carousel.scrollTo({
          left: carousel.scrollLeft + offset,
          behavior: "smooth",
        });
      });
      carouselPagination.append(dot);
      paginationDots.push(dot);
    });
  }

  const getStep = () => {
    const track = carousel.querySelector(".product-track");
    const firstCard = cards[0];
    if (!firstCard || !track) return carousel.clientWidth;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateCarouselButtons = () => {
    const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
    previousButton.disabled = carousel.scrollLeft <= 2;
    nextButton.disabled = carousel.scrollLeft >= maxScroll - 2;

    if (paginationDots.length) {
      let activeIndex = 0;
      if (maxScroll > 2 && carousel.scrollLeft >= maxScroll - 2) {
        activeIndex = cards.length - 1;
      } else {
        const viewportLeft = carousel.getBoundingClientRect().left;
        let closestDistance = Infinity;

        cards.forEach((card, index) => {
          const distance = Math.abs(card.getBoundingClientRect().left - viewportLeft);
          if (distance < closestDistance) {
            closestDistance = distance;
            activeIndex = index;
          }
        });
      }

      paginationDots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-pressed", String(isActive));
      });
    }
  };

  previousButton.addEventListener("click", () => {
    carousel.scrollBy({ left: -getStep(), behavior: "smooth" });
  });
  nextButton.addEventListener("click", () => {
    carousel.scrollBy({ left: getStep(), behavior: "smooth" });
  });
  carousel.addEventListener("scroll", updateCarouselButtons, { passive: true });
  window.addEventListener("resize", updateCarouselButtons);

  updateCarouselButtons();
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".photo-frame > img, .brand-logo").forEach((image) => {
  image.addEventListener("error", () => {
    image.classList.add("image-missing");
  }, { once: true });

  if (image.complete && image.naturalWidth === 0) {
    image.classList.add("image-missing");
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const mapEl = document.getElementById('bakery-map');
  if (mapEl && typeof L !== 'undefined') {
    const coords = [38.3948141, 27.0105617];
    const map = L.map(mapEl, {
      scrollWheelZoom: false
    }).setView(coords, 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    L.marker(coords)
      .addTo(map)
      .bindPopup(
        '<strong>Crust Ekşi Maya Fırın</strong><br><a href="https://www.google.com/maps/search/?api=1&query=Şehit+Onur+Akarsu+Cad+21A+Narlıdere+İzmir" target="_blank" rel="noopener">Yol tarifi al</a>'
      );
  }
});
