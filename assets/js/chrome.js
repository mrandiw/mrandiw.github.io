// Shared persistent chrome (Top Nav, Slide-over Red Menu Drawer, Red Footer, Scroll Reveal, Project Lightbox)
import { PROFILE } from "./data.js";

export function mountChrome({ activePage = "home", pageTitle = "", pageSub = "", showFooter = true } = {}) {
  // 1. Top Nav + Slide-over Vivid Red Drawer
  const navRoot = document.getElementById("site-chrome");
  if (navRoot) {
    navRoot.innerHTML = `
      <header class="site-nav">
        <a href="index.html" class="nav-brand" aria-label="${PROFILE.fullName} Home">
          <span class="nav-avatar">
            <img src="${PROFILE.avatarMark}" alt="${PROFILE.fullName}" onerror="this.src='${PROFILE.fallbackPhoto}'" />
          </span>
          ${
            pageTitle
              ? `<span class="nav-page-title">
                  <strong>${pageTitle}</strong>
                  ${pageSub ? `<span>${pageSub}</span>` : ""}
                </span>`
              : ""
          }
        </a>
        <button class="menu-trigger" id="menu-open-btn" aria-label="Open navigation menu" aria-expanded="false">
          <span>MENU</span>
          <span class="bars" aria-hidden="true"><i></i><i></i></span>
        </button>
      </header>

      <div class="menu-backdrop" id="menu-backdrop"></div>
      <aside class="menu-drawer" id="menu-drawer" aria-hidden="true">
        <div class="menu-drawer-top">
          <button class="menu-close" id="menu-close-btn" aria-label="Close navigation menu">
            <span>CLOSE</span>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        <nav class="menu-links" aria-label="Primary">
          <a href="index.html" class="${activePage === "home" ? "is-active" : ""}">Home</a>
          <a href="work.html" class="${activePage === "work" ? "is-active" : ""}">Work</a>
          <a href="about.html" class="${activePage === "about" ? "is-active" : ""}">About</a>
          <a href="contact.html" class="${activePage === "contact" ? "is-active" : ""}">Contact</a>
          <a href="${PROFILE.cvPath}" target="_blank" rel="noopener">Resume CV</a>
          <div class="menu-status-pill">&#10022; ${PROFILE.statusBadge}</div>
        </nav>

        <div class="menu-meta">
          <div>
            <div class="menu-meta-label">Business Enquiry</div>
            <div class="menu-contact-list">
              <a href="mailto:${PROFILE.email}">E. ${PROFILE.email}</a>
              <a href="tel:${PROFILE.phone.replace(/\s+/g, "")}">P. ${PROFILE.phone}</a>
            </div>
          </div>
          <div>
            <div class="menu-meta-label">Social</div>
            <div class="menu-social-grid">
              ${PROFILE.socials
                .map(
                  (s) =>
                    `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </aside>
    `;
  }

  // 2. Full-bleed Vivid Red Footer
  const footerRoot = document.getElementById("site-footer");
  if (footerRoot && showFooter) {
    footerRoot.innerHTML = `
      <footer class="site-footer">
        <div class="footer-grid">
          <div class="footer-col">
            <div class="footer-col-head"><span>SITEMAP</span><span>+</span></div>
            <div class="footer-links-split">
              <div class="footer-links">
                <a href="index.html">Home</a>
                <a href="work.html">Work</a>
                <a href="about.html">About</a>
                <a href="contact.html">Contact</a>
              </div>
              <div class="footer-links">
                <a href="index.html#services">Services</a>
                <a href="index.html#clients">Clients</a>
                <a href="index.html#values">Values</a>
                <a href="${PROFILE.cvPath}" target="_blank" rel="noopener">Download CV</a>
              </div>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-head"><span>DETAILS</span><span>+</span></div>
            <div class="footer-links">
              <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
              <a href="tel:${PROFILE.phone.replace(/\s+/g, "")}">${PROFILE.phone}</a>
              <span>Based in Bogor, working globally</span>
              <span>${PROFILE.statusBadge}</span>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-head"><span>SOCIALS</span><span>+</span></div>
            <div class="footer-links">
              ${PROFILE.socials
                .map(
                  (s) =>
                    `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`
                )
                .join("")}
            </div>
          </div>
        </div>

        <div class="footer-wordmark">${PROFILE.firstName} ${PROFILE.lastName}</div>

        <div class="footer-bottom">
          <span>&copy;2026 ${PROFILE.fullName.toUpperCase()}</span>
          <span>${PROFILE.role.toUpperCase()}</span>
          <span>${PROFILE.statusBadge}</span>
          <span>ARCHIPELAGO INTERNATIONAL &middot; @MRANDIW</span>
        </div>
      </footer>
    `;
  }

  // Menu Interactions
  const openBtn = document.getElementById("menu-open-btn");
  const closeBtn = document.getElementById("menu-close-btn");
  const drawer = document.getElementById("menu-drawer");
  const backdrop = document.getElementById("menu-backdrop");

  const setOpen = (isOpen) => {
    if (!isOpen && drawer?.contains(document.activeElement)) {
      openBtn?.focus();
    }
    drawer?.classList.toggle("is-open", isOpen);
    backdrop?.classList.toggle("is-open", isOpen);
    if (drawer) {
      drawer.inert = !isOpen;
      drawer.setAttribute("aria-hidden", String(!isOpen));
    }
    openBtn?.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) {
      closeBtn?.focus();
    }
  };
  if (drawer) drawer.inert = true;

  openBtn?.addEventListener("click", () => setOpen(true));
  closeBtn?.addEventListener("click", () => setOpen(false));
  backdrop?.addEventListener("click", () => setOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // Scroll Reveal Observer
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
}

// Reusable Project Lightbox Modal
export function createProjectModal() {
  let backdrop = document.getElementById("project-modal-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "project-modal-backdrop";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="project-modal" role="dialog" aria-modal="true" aria-labelledby="pm-title">
        <button class="modal-close-btn" id="pm-close">CLOSE &times;</button>
        <div class="project-modal-media">
          <img id="pm-img" src="" alt="" />
        </div>
        <div class="project-modal-body">
          <div class="project-modal-meta">
            <span class="accent" id="pm-cat"></span>
            <span id="pm-client"></span>
            <span id="pm-role"></span>
            <span id="pm-year"></span>
          </div>
          <h3 id="pm-title"></h3>
          <p id="pm-summary"></p>
          <div class="tag-list" id="pm-stack" style="margin-bottom: 22px;"></div>
          <div class="btn-row" id="pm-actions"></div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const close = () => {
      backdrop.classList.remove("is-open");
      document.body.style.overflow = "";
    };
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector("#pm-close")?.addEventListener("click", close);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("is-open")) close();
    });
  }

  return function openProject(project) {
    if (!project) return;
    const img = backdrop.querySelector("#pm-img");
    img.src = project.full || project.thumb;
    img.alt = project.title;
    img.onerror = () => {
      img.src = project.thumb;
    };
    backdrop.querySelector("#pm-cat").textContent = project.category;
    backdrop.querySelector("#pm-client").textContent = project.client;
    backdrop.querySelector("#pm-role").textContent = project.role;
    backdrop.querySelector("#pm-year").textContent = project.year;
    backdrop.querySelector("#pm-title").textContent = project.title;
    backdrop.querySelector("#pm-summary").textContent = project.summary;
    backdrop.querySelector("#pm-stack").innerHTML = (project.stack || [])
      .map((s) => `<span class="tag">${s}</span>`)
      .join("");
    backdrop.querySelector("#pm-actions").innerHTML = project.link
      ? `<a class="pill-btn is-red" href="${project.link}" target="_blank" rel="noopener">Visit Live Project &nearr;</a>
         <a class="pill-btn" href="contact.html">Discuss Similar System</a>`
      : `<a class="pill-btn is-red" href="contact.html">Discuss Similar System</a>`;

    backdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };
}
