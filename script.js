
// --- Page Loader Logic ---
window.addEventListener('load', () => {
    const loader = document.getElementById('loader-overlay');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('fade-out');
            document.body.classList.remove('loading');
        }, 1500); // Allow at least 1.5s for the animation
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const cartCount = document.getElementById('cart-count');
    const cartBadge = document.querySelector('.cart-badge');
    const cartTotal = document.getElementById('cart-total');
    const cartItemsContainer = document.getElementById('cart-items');
    const sidebar = document.querySelector('.cart-sidebar');
    const backBtn = document.querySelector('.back-btn');
    const navCartBtn = document.querySelector('.nav-cart-btn');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const closeSidebarBtn = document.querySelector('.close-sidebar');
    const mobileOverlay = document.querySelector('.mobile-overlay');
    const leftSidebar = document.querySelector('.left-sidebar');

    // Cart state
    let cart = {}; // { id: { title, price, img, qty } }
    let currentSlideshow = null;

    function addToCart(id, title, price, img) {
        if (cart[id]) {
            cart[id].qty++;
        } else {
            cart[id] = { title, price, img, qty: 1 };
        }
        renderCart();

        // Force-close all shoe slideshow details for a perfect transition
        document.querySelectorAll('.details-wrap').forEach(el => el.classList.remove('details-wrap--open'));
        document.querySelectorAll('.details').forEach(el => el.classList.remove('details--current'));
        document.querySelectorAll('.slideshow-container').forEach(el => el.classList.remove('slideshow--details'));

        // Show Sidebar with small delay for smoother transition
        setTimeout(() => {
            if (sidebar) sidebar.classList.remove('hidden');
            if (window.innerWidth <= 1200 && mobileOverlay) {
                mobileOverlay.style.display = 'block';
            }
        }, 100);

        // Global Feedback Toast
        showToast(`Added ${title} to cart!`);
    }

    function showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'cart-toast';
        toast.innerText = msg;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 500);
            }, 2500);
        }, 10);
    }

    // Event Delegation for Add to Cart Buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-add-cart');
        if (btn) {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            const title = btn.getAttribute('data-title');
            const price = parseFloat(btn.getAttribute('data-price'));
            const imgSrc = btn.getAttribute('data-img');

            if (id && title && !isNaN(price)) {
                addToCart(id, title, price, imgSrc);

                // Close slideshow details if open
                if (currentSlideshow) {
                    try {
                        currentSlideshow.closeDetailsBoxes();
                    } catch (err) {
                        console.warn("Slideshow close failed:", err);
                    }
                }
            }
        }
    });

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        const itemIds = Object.keys(cart);

        if (itemIds.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            cartCount.innerText = '0';
            if (cartBadge) cartBadge.innerText = '0';
            cartTotal.innerText = '$0.00';
            return;
        }

        let total = 0;
        let count = 0;

        itemIds.forEach(id => {
            const item = cart[id];
            total += item.price * item.qty;
            count += item.qty;

            const card = document.createElement('div');
            card.className = 'cart-card';
            card.innerHTML = `
                <div class="cart-card-img">
                    <img src="${item.img}" alt="${item.title}">
                </div>
                <div class="cart-card-details">
                    <div class="more-options"><i class="fas fa-ellipsis-h"></i></div>
                    <h4>${item.title}</h4>
                    <span class="size">SIZE M</span>
                    <div class="cart-card-footer">
                        <span class="price">$${item.price.toFixed(2)}</span>
                        <div class="quantity-control">
                            <button class="quantity-btn minus" data-id="${id}">-</button>
                            <span class="qty-val">${item.qty}</span>
                            <button class="quantity-btn plus" data-id="${id}">+</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(card);
        });

        cartCount.innerText = count;
        if (cartBadge) cartBadge.innerText = count;
        cartTotal.innerText = `$${total.toFixed(2)}`;

        attachQuantityListeners();
    }

    function attachQuantityListeners() {
        const minusBtns = document.querySelectorAll('.minus');
        const plusBtns = document.querySelectorAll('.plus');

        plusBtns.forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-id');
                cart[id].qty++;
                renderCart();
            };
        });

        minusBtns.forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-id');
                if (cart[id].qty > 1) {
                    cart[id].qty--;
                } else {
                    delete cart[id];
                }
                renderCart();
            };
        });
    }

    // Toggle Sidebar - Safe Implementation
    if (navCartBtn && sidebar) {
        navCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const isHidden = sidebar.classList.toggle('hidden');
            if (window.innerWidth <= 1200 && mobileOverlay) {
                mobileOverlay.style.display = isHidden ? 'none' : 'block';
            }
        });
    }

    if (backBtn && sidebar) {
        backBtn.addEventListener('click', () => {
            sidebar.classList.add('hidden');
            if (window.innerWidth <= 1200 && mobileOverlay) {
                mobileOverlay.style.display = 'none';
            }
        });
    }

    // Navigation and Hamburger - Safe Implementation
    if (mobileMenuBtn && leftSidebar && mobileOverlay) {
        mobileMenuBtn.addEventListener('click', () => {
            leftSidebar.classList.add('active');
            mobileOverlay.classList.add('active');
            mobileOverlay.style.display = 'block';
            if (sidebar) sidebar.classList.add('hidden'); // Close cart if sidebar opens
        });
    }

    if (closeSidebarBtn && leftSidebar && mobileOverlay) {
        closeSidebarBtn.addEventListener('click', () => {
            leftSidebar.classList.remove('active');
            mobileOverlay.classList.remove('active');
        });
    }

    if (mobileOverlay && leftSidebar) {
        mobileOverlay.addEventListener('click', () => {
            leftSidebar.classList.remove('active');
            if (sidebar) sidebar.classList.add('hidden');
            mobileOverlay.classList.remove('active');
        });
    }

    // --- Shoe Slideshow Logic ---
    class ShoeSlide {
        constructor(el, settings) {
            this.DOM = { el: el };
            this.settings = { detailsEl: null, onHideDetails: () => false };
            Object.assign(this.settings, settings);
            this.DOM.wrap = this.DOM.el.querySelector(".slide__wrap");
            this.DOM.img = this.DOM.wrap.querySelector(".slide__img");
            this.DOM.titleWrap = this.DOM.wrap.querySelector(".slide__title-wrap");
            this.DOM.detailsItems = Array.from(this.settings.detailsEl.querySelectorAll(".details__item"));
            this.totalDetailItems = this.DOM.detailsItems.length;
            this.DOM.hideDetailsCtrl = this.DOM.detailsItems.filter((item) => item.classList.contains("details__item--close"))[0];
            if (this.DOM.hideDetailsCtrl) {
                this.DOM.hideDetailsCtrl.addEventListener("click", () => this.settings.onHideDetails());
            }
            this.config = { animation: { duration: 1.2, ease: Expo.easeInOut } };
        }
        setCurrent(isCurrent = true) { this.DOM.el.classList[isCurrent ? "add" : "remove"]("slide--current"); }
        hide(direction) { return this.toggle("hide", direction); }
        show(direction) { this.DOM.el.style.zIndex = 1000; return this.toggle("show", direction); }
        toggle(action, direction) {
            return new Promise((resolve) => {
                if (action === "show") {
                    TweenMax.to(this.DOM.wrap, this.config.animation.duration, {
                        ease: this.config.animation.ease,
                        startAt: { x: direction === "right" ? "100%" : "-100%" },
                        x: "0%"
                    });
                    TweenMax.to(this.DOM.titleWrap, this.config.animation.duration, {
                        ease: this.config.animation.ease,
                        startAt: { x: direction === "right" ? "-100%" : "100%" },
                        x: "0%"
                    });
                }
                TweenMax.to(this.DOM.img, this.config.animation.duration, {
                    ease: this.config.animation.ease,
                    startAt: action === "hide" ? {} : { x: direction === "right" ? "-100%" : "100%", scale: 1.1 },
                    x: "0%",
                    scale: action === "hide" ? 1.1 : 1,
                    onStart: () => {
                        this.DOM.img.style.transformOrigin = action === "hide" ? (direction === "right" ? "100% 50%" : "0% 50%") : (direction === "right" ? "0% 50%" : "100% 50%");
                        this.DOM.el.style.opacity = 1;
                    },
                    onComplete: () => {
                        this.DOM.el.style.zIndex = 999;
                        this.DOM.el.style.opacity = action === "hide" ? 0 : 1;
                        resolve();
                    }
                });
            });
        }
        showDetails() {
            return new Promise((resolve) => {
                if (this.isDetailsOpen) return resolve(false);
                const processItem = (item, pos) => {
                    return new Promise((resolve) => {
                        const duration = pos >= this.totalDetailItems - 3 ? 0.7 : 0.2;
                        const ease = pos >= this.totalDetailItems - 3 ? "Expo.easeOut" : "Power2.easeInOut";
                        const delay = pos * 0.08;
                        const direction = item.dataset.direction || "rtl";
                        let itemAnimOpts = { ease: ease, delay: delay, x: "0%", y: "0%" };
                        let innerAnimOpts = { ease: ease, delay: delay, x: "0%", y: "0%", onComplete: resolve };
                        if (direction === "rtl" || direction === "ltr") {
                            itemAnimOpts.startAt = direction === "rtl" ? { x: "100%", y: "0%" } : { x: "-100%", y: "0%" };
                            innerAnimOpts.startAt = direction === "rtl" ? { x: "-100%", y: "0%" } : { x: "100%", y: "0%" };
                        } else {
                            itemAnimOpts.startAt = direction === "btt" ? { x: "0%", y: "100%" } : { x: "0%", y: "-100%" };
                            innerAnimOpts.startAt = direction === "btt" ? { x: "0%", y: "-100%" } : { x: "0%", y: "100%" };
                        }
                        TweenMax.to(item, duration, itemAnimOpts);
                        TweenMax.to(item.querySelector(".details__inner"), duration, innerAnimOpts);
                    });
                };
                let processing = [];
                this.DOM.detailsItems.forEach((item, pos) => processing.push(processItem(item, pos)));
                Promise.all(processing).then(() => { this.isDetailsOpen = true; resolve(); });
            });
        }
        hideDetails() {
            return new Promise((resolve) => {
                if (!this.isDetailsOpen) return resolve(false);
                const processItem = (item, pos) => {
                    return new Promise((resolve) => {
                        const duration = pos === 0 ? 0.7 : 0.2;
                        const ease = pos === 0 ? "Expo.easeOut" : "Power2.easeInOut";
                        const delay = (this.totalDetailItems - pos - 1) * 0.08;
                        const direction = item.dataset.direction || "rtl";
                        let itemAnimOpts = { ease: ease, delay: delay };
                        let innerAnimOpts = { ease: ease, delay: delay, onComplete: resolve };
                        if (direction === "rtl" || direction === "ltr") {
                            itemAnimOpts.x = direction === "rtl" ? "100%" : "-100%";
                            itemAnimOpts.y = "0%";
                            innerAnimOpts.x = direction === "rtl" ? "-100%" : "100%";
                            innerAnimOpts.y = "0%";
                        } else {
                            itemAnimOpts.y = direction === "btt" ? "100%" : "-100%";
                            itemAnimOpts.x = "0%";
                            innerAnimOpts.y = direction === "btt" ? "-100%" : "100%";
                            innerAnimOpts.x = "0%";
                        }
                        TweenMax.to(item, duration, itemAnimOpts);
                        TweenMax.to(item.querySelector(".details__inner"), duration, innerAnimOpts);
                    });
                };
                let processing = [];
                this.DOM.detailsItems.forEach((item, pos) => processing.push(processItem(item, pos)));
                Promise.all(processing).then(() => { this.isDetailsOpen = false; resolve(); });
            });
        }
    }

    class ShoeNavigation {
        constructor(el, settings) {
            this.DOM = { el: el };
            this.settings = { next: () => false, prev: () => false };
            Object.assign(this.settings, settings);
            this.DOM.prevCtrl = this.DOM.el.querySelector(".boxnav__item--prev");
            this.DOM.nextCtrl = this.DOM.el.querySelector(".boxnav__item--next");
            this.DOM.pagination = {
                current: this.DOM.el.querySelector(".boxnav__label--current"),
                total: this.DOM.el.querySelector(".boxnav__label--total")
            };
            this.initEvents();
        }
        setCurrent(val, direction) {
            TweenMax.to(this.DOM.pagination.current, 0.4, {
                ease: "Back.easeIn",
                y: direction === "right" ? "-100%" : "100%",
                opacity: 0,
                onComplete: () => {
                    this.DOM.pagination.current.innerHTML = val;
                    TweenMax.to(this.DOM.pagination.current, 0.8, {
                        ease: "Expo.easeOut",
                        startAt: { y: direction === "right" ? "50%" : "-50%", opacity: 0 },
                        y: "0%", opacity: 1
                    });
                }
            });
        }
        setTotal(val) { this.DOM.pagination.total.innerHTML = val; }
        initEvents() {
            if (this.DOM.prevCtrl) this.DOM.prevCtrl.addEventListener("click", () => this.settings.prev());
            if (this.DOM.nextCtrl) this.DOM.nextCtrl.addEventListener("click", () => this.settings.next());
        }
    }

    class ShoeSlideshow {
        constructor(el) {
            this.DOM = { el: el };
            this.DOM.container = el.closest(".slideshow-container") || el.parentNode;
            const boxnav = document.querySelector(".boxnav");
            if (!boxnav) return;
            this.navigation = new ShoeNavigation(boxnav, { next: () => this.navigate("right"), prev: () => this.navigate("left") });
            this.DOM.detailsCtrl = document.querySelector(".action--details");
            this.DOM.detailsWrap = document.querySelector(".details-wrap");
            this.DOM.details = Array.from(this.DOM.detailsWrap.querySelectorAll(".details"));
            this.slides = [];
            Array.from(this.DOM.el.querySelectorAll(".slide")).forEach((slideEl, pos) =>
                this.slides.push(new ShoeSlide(slideEl, {
                    detailsEl: this.DOM.details[pos],
                    onHideDetails: () => {
                        if (this.isAnimating) return;
                        this.isAnimating = true;
                        this.closeDetailsBoxes().then(() => (this.isAnimating = false));
                    }
                }))
            );
            this.slidesTotal = this.slides.length;
            this.navigation.setTotal(this.slidesTotal);
            if (this.slidesTotal < 2) return false;
            this.current = 0;
            this.init();
        }
        init() { this.slides[this.current].setCurrent(); this.initEvents(); }
        initEvents() { if (this.DOM.detailsCtrl) this.DOM.detailsCtrl.addEventListener("click", () => this.openDetailsBoxes()); }
        openDetailsBoxes() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.DOM.el.classList.add("slideshow--details");
            if (this.DOM.container) this.DOM.container.classList.add("slideshow--details");
            this.DOM.detailsWrap.classList.add("details-wrap--open");
            this.DOM.details[this.current].classList.add("details--current");
            this.slides[this.current].showDetails().then(() => (this.isAnimating = false));
        }
        closeDetailsBoxes() {
            return new Promise((resolve) => {
                this.DOM.el.classList.remove("slideshow--details");
                if (this.DOM.container) this.DOM.container.classList.remove("slideshow--details");
                this.slides[this.current].hideDetails().then(() => {
                    this.DOM.details[this.current].classList.remove("details--current");
                    this.DOM.detailsWrap.classList.remove("details-wrap--open");
                    resolve();
                });
            });
        }
        navigate(direction) {
            if (this.isAnimating) return;
            this.isAnimating = true;
            const nextSlidePos = direction === "right" ? (this.current < this.slidesTotal - 1 ? this.current + 1 : 0) : (this.current > 0 ? this.current - 1 : this.slidesTotal - 1);
            this.closeDetailsBoxes().then(() => {
                this.navigation.setCurrent(nextSlidePos + 1, direction);
                Promise.all([this.slides[this.current].hide(direction), this.slides[nextSlidePos].show(direction)]).then(() => {
                    this.slides[this.current].setCurrent(false);
                    this.current = nextSlidePos;
                    this.slides[this.current].setCurrent();
                    this.isAnimating = false;
                });
            });
        }
    }

    const slideshowEl = document.querySelector(".slideshow");
    if (slideshowEl) {
        currentSlideshow = new ShoeSlideshow(slideshowEl);
        if (typeof imagesLoaded !== 'undefined') {
            imagesLoaded(document.querySelectorAll(".slide__img"), { background: true }, () => console.log('Slideshow items ready'));
        }
    }

    // --- Chloe Banner Interactivity ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        const chloeTl = gsap.timeline({
            scrollTrigger: {
                trigger: ".chloe-section",
                start: "top 80%",
                toggleActions: "play none none none"
            }
        });

        chloeTl.from(".chloe-left", { x: -100, opacity: 0, duration: 1.2, ease: "power3.out" })
            .from(".chloe-right", { x: 100, opacity: 0, duration: 1.2, ease: "power3.out" }, "-=1")
            .from(".chloe-center > *", { y: 30, opacity: 0, duration: 0.8, stagger: 0.2, ease: "power2.out" }, "-=0.8");
    }

    // --- Chloe Multi-Slide Logic ---
    const chloeSlides = document.querySelectorAll('.chloe-slide');
    const chloeDots = document.querySelectorAll('.chloe-dots .dot');

    if (chloeSlides.length > 0) {
        function showChloeSlide(index) {
            chloeSlides.forEach((slide, i) => {
                slide.classList.toggle('active', i === index);
            });
            chloeDots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        }

        chloeDots.forEach((dot, index) => {
            dot.addEventListener('click', () => showChloeSlide(index));
        });

        // Auto-slide every 6 seconds
        setInterval(() => {
            const activeDot = document.querySelector('.chloe-dots .dot.active');
            if (activeDot) {
                const activeIndex = Array.from(chloeDots).indexOf(activeDot);
                const nextIndex = (activeIndex + 1) % chloeSlides.length;
                showChloeSlide(nextIndex);
            }
        }, 6000);
    }

    // --- Sunglasses Grid Animations ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.from(".sunglass-card", {
            scrollTrigger: {
                trigger: ".sunglasses-grid",
                start: "top 85%",
                toggleActions: "play none none none"
            },
            y: 60,
            opacity: 0,
            duration: 1,
            stagger: 0.15,
            ease: "power3.out"
        });
    }

    // --- Brand Story Parallax ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.to(".parallax-visual", {
            yPercent: 20,
            ease: "none",
            scrollTrigger: {
                trigger: ".brand-story-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

        gsap.to(".parallax-float", {
            yPercent: -30,
            ease: "none",
            scrollTrigger: {
                trigger: ".brand-story-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

        gsap.from(".brand-story-content > *", {
            scrollTrigger: {
                trigger: ".brand-story-content",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 40,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out"
        });
    }

    // --- Men Wear Animations ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.from(".mens-card-v2", {
            scrollTrigger: {
                trigger: ".mens-grid-v2",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out"
        });
    }

    // --- Aura Bloom Animations ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.utils.toArray(".aura-item").forEach(item => {
            gsap.from(item, {
                scrollTrigger: {
                    trigger: item,
                    start: "top 90%",
                    toggleActions: "play none none none"
                },
                y: 40,
                opacity: 0,
                duration: 1,
                ease: "power2.out"
            });
        });

        gsap.utils.toArray(".aura-img").forEach(img => {
            gsap.to(img, {
                yPercent: 10,
                ease: "none",
                scrollTrigger: {
                    trigger: img.parentElement,
                    scrub: true
                }
            });
        });
    }

    // --- Review Slider Animations ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.from(".review-card", {
            scrollTrigger: {
                trigger: ".reviews-slider",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            x: 100,
            opacity: 0,
            duration: 1.5,
            stagger: 0.2,
            ease: "power4.out"
        });
    }
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.from(".social-item", {
            scrollTrigger: {
                trigger: ".social-grid",
                start: "top 90%",
                toggleActions: "play none none none"
            },
            scale: 0.8,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "back.out(1.7)"
        });
    }

    // --- Category Tabs Logic ---
    const tabLinks = document.querySelectorAll('.tab-link');
    tabLinks.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            tabLinks.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Visual feedback for tab switching
            gsap.fromTo(".new-grid", { opacity: 0.5, y: 10 }, { opacity: 1, y: 0, duration: 0.5 });
        });
    });

    // --- Popular Collection ScrollTrigger (v2) ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.from(".popular-card", {
            scrollTrigger: {
                trigger: ".popular-grid",
                start: "top 85%",
                toggleActions: "play none none none"
            },
            y: 60,
            opacity: 0,
            duration: 1.2,
            stagger: 0.2,
            ease: "power4.out"
        });
    }
    // --- Newsletter Form Submission ---
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = form.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : "";
            
            if (!email) {
                showToast("Please fill out the fields.");
            } else {
                // Redirect to 404.html as requested
                window.location.href = "404.html";
            }
        });
    });

    // --- Contact Form Submission ---
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = contactForm.querySelectorAll('input[required], textarea[required], select[required]');
            let allFilled = true;
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    allFilled = false;
                }
            });

            if (!allFilled) {
                showToast("Please fill out the fields.");
            } else {
                // Redirect to 404.html as requested
                window.location.href = "404.html";
            }
        });
    }

});
