const profileMenu = document.querySelector("#profileMenu");
const profileMenuButton = document.querySelector("#profileMenuButton");
const profileDropdown = document.querySelector("#profileDropdown");
const logoutButton = document.querySelector("#logoutButton");
const purposeTriggers = document.querySelectorAll(".purpose-trigger");

if (window.lucide) {
  window.lucide.createIcons({
    attrs: {
      "stroke-width": 3,
    },
  });
}

document.body.insertAdjacentHTML(
  "beforeend",
  `
    <div class="purpose-modal" id="purposeModal" hidden>
      <div class="purpose-backdrop" data-close-purpose></div>
      <section class="purpose-dialog" role="dialog" aria-modal="true" aria-labelledby="purposeTitle">
        <button class="purpose-close" type="button" aria-label="Close BrawlBoard purpose" data-close-purpose></button>
        <p class="eyebrow">About BrawlBoard</p>
        <h2 id="purposeTitle">A fan-made cosmetic showcase.</h2>
        <p>
          BrawlBoard is a personal project born from my love for Brawl Stars and a desire to create a platform for players to showcase their cosmetic collections. The idea is to provide a space where players can share their unique battlecard styles with the community, fostering connection and inspiration among fans of the game.
        </p>
        <p class="modal-disclaimer">
          Not affiliated with, endorsed, sponsored, or approved by Supercell.
        </p>
        <div class="purpose-points">
          <article>
            <h3>MVP scope</h3>
            <p>Discovery feed, profile shelves, saved boards, likes, filters, and manual mock data while cosmetic ownership data is unavailable.</p>
          </article>
          <article>
            <h3>Data reality</h3>
            <p>The public Brawl Stars API can expose player and battle data, but cosmetic ownership and Battle Card loadouts do not appear to be exposed.</p>
          </article>
          <article>
            <h3>Next steps</h3>
            <p>Replace mock cards with a manual builder, add shareable profiles, moderation, and prepare a clear Supercell API/data-access ask.</p>
          </article>
        </div>
      </section>
    </div>
  `,
);

const purposeModal = document.querySelector("#purposeModal");
const purposeCloseTargets = document.querySelectorAll("[data-close-purpose]");

function setProfileMenu(open) {
  if (!profileMenuButton || !profileDropdown) {
    return;
  }
  profileMenuButton.setAttribute("aria-expanded", String(open));
  profileDropdown.hidden = !open;
}

if (profileMenuButton && profileDropdown && profileMenu) {
  profileMenuButton.addEventListener("click", () => {
    setProfileMenu(profileDropdown.hidden);
  });

  profileDropdown.querySelectorAll("a").forEach((item) => {
    item.addEventListener("click", () => setProfileMenu(false));
  });

  document.addEventListener("click", (event) => {
    if (!profileMenu.contains(event.target)) {
      setProfileMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setProfileMenu(false);
    }
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    setProfileMenu(false);
  });
}

function setPurposeModal(open) {
  purposeModal.hidden = !open;
  document.body.classList.toggle("modal-open", open);
}

purposeTriggers.forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    setPurposeModal(true);
  });
});

purposeCloseTargets.forEach((target) => {
  target.addEventListener("click", () => setPurposeModal(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !purposeModal.hidden) {
    setPurposeModal(false);
  }
});
