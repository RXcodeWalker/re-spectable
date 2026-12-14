/* ==========================================================================
   PROJECT RE-SPECTABLE — INTERACTIVE LOGIC & CONFIG HYDRATION
   ========================================================================== */

(function () {
  const cfg = window.DRIVE_CONFIG || {};

  // --- 1. Hydrate Collection Meter & Config-Driven Sections ---
  const currentCount = Number(cfg.currentGlassesCount) || 0;
  const goalCount = Math.max(1, Number(cfg.goalGlassesCount) || 300);
  const pct = Math.min(100, Math.round((currentCount / goalCount) * 100));

  const currentEl = document.getElementById("meter-current");
  const goalEl = document.getElementById("meter-goal");
  const pctEl = document.getElementById("meter-percent");
  const fillEl = document.getElementById("meter-progress-fill");
  const barEl = document.getElementById("meter-progressbar");
  const scaleMaxEl = document.getElementById("meter-scale-max");
  const encouragementEl = document.getElementById("progress-encouragement");
  const statusEl = document.getElementById("drive-status-text");
  const updatedEl = document.getElementById("last-updated-text");
  const driveDatesEl = document.getElementById("drive-dates-text");
  const boxGridEl = document.getElementById("box-locations-grid");

  if (currentEl) currentEl.textContent = currentCount.toLocaleString("en-IN");
  if (goalEl) goalEl.textContent = goalCount.toLocaleString("en-IN");
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (scaleMaxEl) scaleMaxEl.textContent = `${goalCount} pairs`;
  if (barEl) {
    barEl.setAttribute("aria-valuemax", String(goalCount));
    barEl.setAttribute("aria-valuenow", String(currentCount));
  }

  if (fillEl) {
    // Animate progress bar smoothly after first paint
    requestAnimationFrame(() => {
      fillEl.style.width = `${pct}%`;
    });
  }

  if (encouragementEl) {
    if (currentCount === 0) {
      encouragementEl.textContent = "Drive just launched — be among the first to drop a pair!";
    } else if (currentCount < goalCount) {
      const remaining = goalCount - currentCount;
      encouragementEl.textContent = `${remaining} more pairs to hit our 25% school goal!`;
    } else {
      encouragementEl.textContent = "School goal reached! Pushing toward 480+ community pairs.";
    }
  }

  if (statusEl && cfg.driveStatus) statusEl.textContent = cfg.driveStatus;
  if (updatedEl && cfg.lastUpdated) updatedEl.textContent = cfg.lastUpdated;
  if (driveDatesEl && cfg.driveDates) driveDatesEl.textContent = cfg.driveDates;

  // Render box locations safely via DOM nodes
  if (boxGridEl && Array.isArray(cfg.boxLocations)) {
    boxGridEl.textContent = "";
    cfg.boxLocations.forEach((item) => {
      const card = document.createElement("article");
      card.className = "box-card";

      const tag = document.createElement("span");
      tag.className = "box-tag";
      tag.textContent = item.boxLabel || "Box";

      const title = document.createElement("h3");
      title.textContent = item.location || "";

      const desc = document.createElement("p");
      desc.textContent = item.detail || "";

      card.append(tag, title, desc);
      boxGridEl.appendChild(card);
    });
  }

  // Hydrate organizer details
  const org = cfg.organizer || {};
  const orgNameEl = document.getElementById("organizer-name");
  const orgRoleEl = document.getElementById("organizer-role");
  const orgPhoneLink = document.getElementById("organizer-phone-link");
  const orgPhoneText = document.getElementById("organizer-phone-text");
  const orgWaChat = document.getElementById("organizer-wa-chat");
  const orgEmailLink = document.getElementById("organizer-email-link");
  const orgEmailText = document.getElementById("organizer-email-text");
  const orgIgRow = document.getElementById("organizer-ig-row");
  const orgIgText = document.getElementById("organizer-ig-text");

  if (orgNameEl && org.name) orgNameEl.textContent = org.name;
  if (orgRoleEl && org.role) orgRoleEl.textContent = org.role;
  if (orgPhoneLink && org.phoneHref) orgPhoneLink.href = `tel:${org.phoneHref}`;
  if (orgPhoneText && org.phoneDisplay) orgPhoneText.textContent = org.phoneDisplay;
  if (orgWaChat && org.whatsappNumber) {
    const waText = encodeURIComponent("Hi Om, I have a question about Project Re-Spectable at Podar International School.");
    orgWaChat.href = `https://wa.me/${org.whatsappNumber}?text=${waText}`;
  }
  if (org.email && orgEmailLink && orgEmailText) {
    orgEmailLink.href = `mailto:${org.email}`;
    orgEmailText.textContent = org.email;
    orgEmailLink.hidden = false;
  }
  if (org.instagramHandle && orgIgRow && orgIgText) {
    orgIgText.textContent = org.instagramHandle;
    orgIgRow.hidden = false;
  }

  // --- 2. Interactive Blurry vs. Clear Vision Slider ---
  const slider = document.getElementById("vision-slider");
  const clearLayer = document.getElementById("vision-clear-layer");
  const divider = document.getElementById("vision-divider");
  const modeButtons = document.querySelectorAll(".mode-pill");

  function setVisionSplit(percent) {
    const clamped = Math.max(0, Math.min(100, Number(percent)));
    if (clearLayer) {
      clearLayer.style.clipPath = `inset(0 0 0 ${clamped}%)`;
    }
    if (divider) {
      divider.style.left = `${clamped}%`;
    }
    if (slider) {
      slider.value = String(clamped);
    }
    modeButtons.forEach((btn) => {
      const target = Number(btn.getAttribute("data-vision"));
      btn.classList.toggle("is-active", Math.abs(target - clamped) <= 12);
    });
  }

  if (slider) {
    setVisionSplit(slider.value || 38);
    slider.addEventListener("input", (e) => {
      setVisionSplit(e.target.value);
    });
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-vision");
      if (val !== null) setVisionSplit(val);
    });
  });

  // --- 3. Interactive "Check Your Drawer" Micro-Interaction ---
  const pledgeBtn = document.getElementById("pledge-btn");
  const drawerFeedback = document.getElementById("drawer-feedback");
  const pledgeStatusTag = document.getElementById("pledge-status-tag");
  const STORAGE_KEY = "respectable_podar_pledged";

  function activatePledgeUI(fromStorage) {
    if (!drawerFeedback || !pledgeBtn) return;
    drawerFeedback.hidden = false;
    pledgeBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>Count Me In!</span>
    `;
    if (pledgeStatusTag && fromStorage) {
      pledgeStatusTag.textContent = "Saved on this device";
    }
  }

  try {
    if (localStorage.getItem(STORAGE_KEY) === "yes") {
      activatePledgeUI(true);
    }
  } catch (_) {
    // Ignore storage access errors in private browsing
  }

  if (pledgeBtn) {
    pledgeBtn.addEventListener("click", () => {
      try {
        localStorage.setItem(STORAGE_KEY, "yes");
      } catch (_) {}
      activatePledgeUI(false);
      showToast("Thank you! Drop your old glasses in Box 1, 2, or 3 tomorrow.");
    });
  }

  // --- 4. WhatsApp Share, Reminder & Web Share ---
  const siteUrl = cfg.siteDomain ? `https://${cfg.siteDomain}` : window.location.href;
  const shareText = `Turn your hindsight into someone else's foresight! Donate your old, unused glasses at Podar International School for Project Re-Spectable (medically matched by VHS Chennai). Drop-off locations & details: ${siteUrl}`;
  const reminderText = `Reminder for tomorrow: Check home drawers for unused eyeglasses or sunglasses and drop them in a Project Re-Spectable box at Podar International School! (${siteUrl})`;

  const waShareBtn = document.getElementById("whatsapp-share-btn");
  const waRemindBtn = document.getElementById("whatsapp-remind-btn");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const copyLinkLabel = document.getElementById("copy-link-label");
  const headerShareBtn = document.getElementById("header-share-btn");

  if (waShareBtn) {
    waShareBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  if (waRemindBtn) {
    waRemindBtn.href = `https://wa.me/?text=${encodeURIComponent(reminderText)}`;
  }

  async function copySiteUrl() {
    try {
      await navigator.clipboard.writeText(siteUrl);
      if (copyLinkLabel) {
        copyLinkLabel.textContent = "Link Copied!";
        setTimeout(() => {
          copyLinkLabel.textContent = "Copy Page Link";
        }, 2500);
      }
      showToast("Page link copied! Paste it in your WhatsApp group.");
    } catch (_) {
      showToast(`Share link: ${siteUrl}`);
    }
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", copySiteUrl);
  }

  if (headerShareBtn) {
    headerShareBtn.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Project Re-Spectable • Podar International School",
            text: "Your old glasses can change a life. Donate unused frames at school!",
            url: siteUrl
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      copySiteUrl();
    });
  }

  // --- 5. Mobile Menu Drawer ---
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // --- 6. Toast Helper ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }
})();
