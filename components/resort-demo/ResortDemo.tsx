"use client";

import { useEffect, useRef } from "react";
import ResortDemoMarkup from "./ResortDemoMarkup";

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (dateString: string, days: number) => {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);
  return formatDate(date);
};

const dateLabel = (dateString: string) =>
  new Date(`${dateString}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function ResortDemo() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const controller = new AbortController();
    const one = <T extends Element = HTMLElement,>(
      selector: string,
      parent: ParentNode = root,
    ) => parent.querySelector<T>(selector);
    const all = <T extends Element = HTMLElement,>(
      selector: string,
      parent: ParentNode = root,
    ) => Array.from(parent.querySelectorAll<T>(selector));
    const listen = (
      target: EventTarget | null,
      eventName: string,
      handler: EventListener,
      eventOptions: AddEventListenerOptions = {},
    ) => target?.addEventListener(eventName, handler, { ...eventOptions, signal: controller.signal });
    const releaseBodyLock = () => {
      if (!one(".modal-backdrop.open, .lightbox.open")) {
        document.body.classList.remove("modal-open");
      }
    };

    const closeModal = (modal: HTMLElement) => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      releaseBodyLock();
    };
    const closeLightbox = () => {
      const lightbox = one<HTMLElement>("#gallery-lightbox");
      if (!lightbox) return;
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      releaseBodyLock();
    };
    const openModal = (modal: HTMLElement) => {
      all<HTMLElement>(".modal-backdrop.open").forEach(closeModal);
      closeLightbox();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      const firstInput = one<HTMLElement>(
        ".modal input:not([type=hidden]), .modal select, .modal textarea, .modal button",
        modal,
      );
      if (firstInput) window.setTimeout(() => firstInput.focus(), 100);
    };
    const showSuccess = (form: HTMLFormElement, resultText?: string) => {
      const modal = form.closest<HTMLElement>(".modal");
      if (!modal) return;
      const formView = one<HTMLElement>(".modal-form-view", modal);
      const modalForm = one<HTMLFormElement>("form", formView ?? modal);
      const success = one<HTMLElement>(".success-state", modal);
      if (!modalForm || !success) return;
      modalForm.hidden = true;
      if (resultText) {
        const result = one<HTMLElement>(".availability-result", modal);
        if (result) result.textContent = resultText;
      }
      success.classList.add("visible");
    };
    const validateDates = (checkin: string, checkout: string) => {
      if (!checkin || !checkout || checkout <= checkin) {
        window.alert("Please choose a check-out date that is after your check-in date.");
        return false;
      }
      return true;
    };

    const currentRoomPrice = { value: 3499 };
    const updateBookingTotal = () => {
      const checkin = one<HTMLInputElement>("#booking-checkin")?.value ?? "";
      const checkout = one<HTMLInputElement>("#booking-checkout")?.value ?? "";
      const nights =
        checkin && checkout && checkout > checkin
          ? Math.max(
              1,
              Math.round(
                (new Date(`${checkout}T12:00:00`).getTime() -
                  new Date(`${checkin}T12:00:00`).getTime()) /
                  86400000,
              ),
            )
          : 1;
      const nightsOutput = one<HTMLElement>("#booking-nights");
      const totalOutput = one<HTMLElement>("#booking-total");
      if (nightsOutput) nightsOutput.textContent = String(nights);
      if (totalOutput) {
        totalOutput.textContent = `₹${(currentRoomPrice.value * nights).toLocaleString("en-IN")}`;
      }
    };

    const today = formatDate(new Date());
    const tomorrow = addDays(today, 1);
    const dayAfter = addDays(today, 2);
    const datePairs = [
      ["#hero-checkin", "#hero-checkout"],
      ["#availability-checkin", "#availability-checkout"],
      ["#booking-checkin", "#booking-checkout"],
    ];

    datePairs.forEach(([checkinSelector, checkoutSelector]) => {
      const checkin = one<HTMLInputElement>(checkinSelector);
      const checkout = one<HTMLInputElement>(checkoutSelector);
      if (!checkin || !checkout) return;
      checkin.min = tomorrow;
      checkout.min = dayAfter;
      listen(checkin, "change", () => {
        const nextDay = addDays(checkin.value || tomorrow, 1);
        checkout.min = nextDay;
        if (!checkout.value || checkout.value < nextDay) checkout.value = nextDay;
        updateBookingTotal();
      });
      listen(checkout, "change", updateBookingTotal);
    });

    const dateDefaults = [
      ["#hero-checkin", tomorrow],
      ["#hero-checkout", dayAfter],
      ["#availability-checkin", tomorrow],
      ["#availability-checkout", dayAfter],
      ["#booking-checkin", tomorrow],
      ["#booking-checkout", dayAfter],
    ];
    dateDefaults.forEach(([selector, value]) => {
      const input = one<HTMLInputElement>(selector);
      if (input) input.value = value;
    });

    const menuToggle = one<HTMLButtonElement>(".menu-toggle");
    const navLinks = one<HTMLElement>(".nav-links");
    listen(menuToggle, "click", () => {
      if (!menuToggle || !navLinks) return;
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      const icon = one<HTMLElement>("i", menuToggle);
      if (icon) icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });
    all<HTMLAnchorElement>(".nav-links a").forEach((link) => {
      listen(link, "click", () => {
        navLinks?.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
        menuToggle?.setAttribute("aria-label", "Open navigation menu");
        const icon = menuToggle && one<HTMLElement>("i", menuToggle);
        if (icon) icon.className = "fa-solid fa-bars";
      });
    });
    const navbar = one<HTMLElement>(".navbar");
    const updateNavbar = () => navbar?.classList.toggle("is-scrolled", window.scrollY > 24);
    listen(window, "scroll", updateNavbar, { passive: true });
    updateNavbar();

    all<HTMLButtonElement>("[data-open-modal]").forEach((button) => {
      listen(button, "click", () => {
        const modalId = button.dataset.openModal;
        const modal = modalId ? one<HTMLElement>(`#${modalId}`) : null;
        if (modal) openModal(modal);
      });
    });
    all<HTMLElement>(".modal-backdrop").forEach((modal) => {
      const closeButton = one<HTMLButtonElement>(".modal-close", modal);
      listen(closeButton, "click", () => closeModal(modal));
      listen(modal, "click", (event) => {
        if (event.target === modal) closeModal(modal);
      });
      all<HTMLButtonElement>(".close-success", modal).forEach((button) => {
        listen(button, "click", () => closeModal(modal));
      });
      listen(modal, "transitionend", (event) => {
        if (event.target !== modal || modal.classList.contains("open")) return;
        const form = one<HTMLFormElement>(".modal-form-view form", modal);
        if (form) form.hidden = false;
        one<HTMLElement>(".success-state", modal)?.classList.remove("visible");
      });
    });
    listen(document, "keydown", (event) => {
      if ((event as KeyboardEvent).key !== "Escape") return;
      all<HTMLElement>(".modal-backdrop.open").forEach(closeModal);
      closeLightbox();
    });

    const availabilityForm = one<HTMLFormElement>("#availability-form");
    const availabilityModalForm = one<HTMLFormElement>("#availability-modal-form");
    listen(availabilityForm, "submit", (event) => {
      event.preventDefault();
      const heroCheckin = one<HTMLInputElement>("#hero-checkin");
      const heroCheckout = one<HTMLInputElement>("#hero-checkout");
      const modalCheckin = one<HTMLInputElement>("#availability-checkin");
      const modalCheckout = one<HTMLInputElement>("#availability-checkout");
      if (heroCheckin && modalCheckin) modalCheckin.value = heroCheckin.value;
      if (heroCheckout && modalCheckout) modalCheckout.value = heroCheckout.value;
      const heroGuests = one<HTMLSelectElement>("#hero-guests");
      const modalGuests = one<HTMLSelectElement>("#availability-guests");
      if (heroGuests && modalGuests) modalGuests.value = heroGuests.value;
      const heroRoom = one<HTMLSelectElement>("#hero-room");
      const modalRoom = one<HTMLSelectElement>("#availability-room");
      if (heroRoom && modalRoom) modalRoom.value = heroRoom.value;
      const modal = one<HTMLElement>("#availability-modal");
      if (!modal || !availabilityModalForm) return;
      openModal(modal);
      availabilityModalForm.requestSubmit();
    });
    listen(availabilityModalForm, "submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget as HTMLFormElement;
      const formData = new FormData(form);
      const checkin = String(formData.get("checkin") ?? "");
      const checkout = String(formData.get("checkout") ?? "");
      if (!validateDates(checkin, checkout)) return;
      const nights = Math.round(
        (new Date(`${checkout}T12:00:00`).getTime() -
          new Date(`${checkin}T12:00:00`).getTime()) /
          86400000,
      );
      const room = String(formData.get("room") ?? "Any room");
      const guestCount = String(formData.get("guests") ?? "").toLowerCase();
      const result = `${nights} night${nights === 1 ? "" : "s"} for ${guestCount}${
        room !== "Any room" ? ` · ${room}` : ""
      }, ${dateLabel(checkin)}–${dateLabel(checkout)}. This demo has no live inventory; send an enquiry to confirm your dates.`;
      showSuccess(form, result);
    });

    all<HTMLButtonElement>(".book-room").forEach((button) => {
      listen(button, "click", () => {
        currentRoomPrice.value = Number(button.dataset.price);
        const roomName = button.dataset.room ?? "";
        const hiddenName = one<HTMLInputElement>("#booking-room-name");
        const hiddenPrice = one<HTMLInputElement>("#booking-room-price");
        const display = one<HTMLInputElement>("#booking-room-display");
        const bookingCheckin = one<HTMLInputElement>("#booking-checkin");
        const bookingCheckout = one<HTMLInputElement>("#booking-checkout");
        if (hiddenName) hiddenName.value = roomName;
        if (hiddenPrice) hiddenPrice.value = String(currentRoomPrice.value);
        if (display) {
          display.value = `${roomName} · ₹${currentRoomPrice.value.toLocaleString("en-IN")} / night`;
        }
        if (bookingCheckin) bookingCheckin.value = tomorrow;
        if (bookingCheckout) bookingCheckout.value = dayAfter;
        updateBookingTotal();
        const modal = one<HTMLElement>("#booking-modal");
        if (modal) openModal(modal);
      });
    });
    listen(one<HTMLFormElement>("#booking-form"), "submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget as HTMLFormElement;
      const checkin = one<HTMLInputElement>("#booking-checkin")?.value ?? "";
      const checkout = one<HTMLInputElement>("#booking-checkout")?.value ?? "";
      if (!validateDates(checkin, checkout)) return;
      const guestName = one<HTMLInputElement>("#booking-name")?.value.trim() ?? "";
      const roomName = one<HTMLInputElement>("#booking-room-name")?.value ?? "";
      const total = one<HTMLElement>("#booking-total")?.textContent ?? "";
      const confirmationName = one<HTMLElement>("#confirmation-name");
      const confirmationCopy = one<HTMLElement>("#booking-confirmation-copy");
      if (confirmationName) confirmationName.textContent = guestName;
      if (confirmationCopy) {
        confirmationCopy.textContent = `Your demo request for ${roomName} is noted for ${dateLabel(
          checkin,
        )}–${dateLabel(checkout)}. Estimated total: ${total}. No real reservation or payment has been made.`;
      }
      showSuccess(form);
    });
    listen(one<HTMLFormElement>("#quote-form"), "submit", (event) => {
      event.preventDefault();
      showSuccess(event.currentTarget as HTMLFormElement);
    });

    all<HTMLButtonElement>(".filter-button").forEach((button) => {
      listen(button, "click", () => {
        all<HTMLButtonElement>(".filter-button").forEach((filter) => {
          const active = filter === button;
          filter.classList.toggle("active", active);
          filter.setAttribute("aria-pressed", String(active));
        });
        const filterName = button.dataset.filter;
        all<HTMLButtonElement>(".gallery-item").forEach((item) => {
          item.hidden = filterName !== "all" && item.dataset.category !== filterName;
        });
      });
    });

    const lightbox = one<HTMLElement>("#gallery-lightbox");
    const lightboxImage = one<HTMLImageElement>("img", lightbox ?? root);
    let visibleGalleryItems: HTMLButtonElement[] = [];
    let lightboxIndex = 0;
    const updateLightbox = () => {
      const item = visibleGalleryItems[lightboxIndex];
      if (!item || !lightboxImage) return;
      const image = one<HTMLImageElement>("img", item);
      if (!image) return;
      lightboxImage.src = image.src.replace(/w=\d+/, "w=1600");
      lightboxImage.alt = image.alt;
      const caption = one<HTMLElement>(".lightbox-caption", lightbox ?? root);
      if (caption) caption.textContent = item.dataset.caption ?? "";
    };
    const openLightbox = (item: HTMLButtonElement) => {
      visibleGalleryItems = all<HTMLButtonElement>(".gallery-item").filter(
        (galleryItem) => !galleryItem.hidden,
      );
      lightboxIndex = visibleGalleryItems.indexOf(item);
      updateLightbox();
      lightbox?.classList.add("open");
      lightbox?.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      one<HTMLButtonElement>(".lightbox-close", lightbox ?? root)?.focus();
    };
    all<HTMLButtonElement>(".gallery-item").forEach((item) => {
      listen(item, "click", () => openLightbox(item));
    });
    listen(one<HTMLButtonElement>(".lightbox-close", lightbox ?? root), "click", closeLightbox);
    listen(lightbox, "click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    listen(one<HTMLButtonElement>(".lightbox-prev", lightbox ?? root), "click", () => {
      if (!visibleGalleryItems.length) return;
      lightboxIndex = (lightboxIndex - 1 + visibleGalleryItems.length) % visibleGalleryItems.length;
      updateLightbox();
    });
    listen(one<HTMLButtonElement>(".lightbox-next", lightbox ?? root), "click", () => {
      if (!visibleGalleryItems.length) return;
      lightboxIndex = (lightboxIndex + 1) % visibleGalleryItems.length;
      updateLightbox();
    });
    listen(document, "keydown", (event) => {
      const keyboardEvent = event as KeyboardEvent;
      if (!lightbox?.classList.contains("open")) return;
      if (keyboardEvent.key === "ArrowLeft") {
        one<HTMLButtonElement>(".lightbox-prev", lightbox)?.click();
      } else if (keyboardEvent.key === "ArrowRight") {
        one<HTMLButtonElement>(".lightbox-next", lightbox)?.click();
      }
    });

    const revealElements = all<HTMLElement>(".reveal");
    let revealObserver: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealObserver = observer;
      revealElements.forEach((element) => observer.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add("is-visible"));
    }

    const year = one<HTMLElement>("#current-year");
    if (year) year.textContent = String(new Date().getFullYear());
    listen(one<HTMLButtonElement>("#whatsapp-button"), "click", () => {
      const message = encodeURIComponent(
        "Hello! I'd like to enquire about a stay at Shree Shyam Resort in Chandlai.",
      );
      window.open(`https://wa.me/919829000000?text=${message}`, "_blank", "noopener,noreferrer");
    });

    return () => {
      revealObserver?.disconnect();
      controller.abort();
      document.body.classList.remove("modal-open");
    };
  }, []);

  return (
    <div ref={rootRef} className="resortDemoPage">
      <ResortDemoMarkup />
    </div>
  );
}
