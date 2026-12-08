(() => {
  const DATA = window.FREQ404_DATA;
  if (!DATA) {
    console.error("FREQ404_DATA not found.");
    return;
  }

  const MEMBER_LABELS = {
    qx: "秋雪",
    dy: "冬月",
    ch: "春花",
    xf: "夏風",
  };

  /* ---------- Hero ---------- */
  let currentHeroIdx = -1;
  function getHeroPhotos() {
    const list = DATA.band.hero_photos;
    if (Array.isArray(list) && list.length) return list;
    return [{ src: DATA.band.hero_image, label: "頻率404 合照", pos: "center 30%" }];
  }

  function applyHeroPhoto(forceNext = false) {
    const heroImg = document.getElementById("heroBgImg");
    if (!heroImg) return;
    const photos = getHeroPhotos();
    if (forceNext && photos.length > 1) {
      currentHeroIdx = (currentHeroIdx + 1) % photos.length;
    } else {
      currentHeroIdx = Math.floor(Math.random() * photos.length);
    }
    const chosen = photos[currentHeroIdx];
    heroImg.src = chosen.src;
    heroImg.alt = `頻率404｜${chosen.label}`;
    heroImg.style.objectPosition = chosen.pos || "center 32%";
    const labelEl = document.getElementById("heroPhotoLabel");
    if (labelEl) labelEl.textContent = `📷 ${chosen.label}`;
  }

  function renderHero() {
    const heroImg = document.getElementById("heroBgImg");
    if (!heroImg) return;
    applyHeroPhoto(false);
    document.getElementById("heroPhotoSwitch")?.addEventListener("click", () => {
      applyHeroPhoto(true);
    });
    const tagEl = document.getElementById("heroTagline");
    if (tagEl) tagEl.textContent = DATA.band.tagline;
    const subEl = document.getElementById("heroSubtitle");
    if (subEl) subEl.textContent = DATA.band.subtitle;

    const statsEl = document.getElementById("heroStats");
    if (statsEl) {
      const totalDailyPages = DATA.daily.reduce((sum, e) => sum + e.page_count, 0);
      const stats = [
        { num: `001–00${DATA.hyakumonogatari.published_count}`, label: `百物語已顯字（共 ${DATA.hyakumonogatari.total_chapter_count} 篇）` },
        { num: `${DATA.hyakumonogatari.total_story_count} 則`, label: "神秘事件簿完整順序檔案" },
        { num: `${DATA.daily.length} 話`, label: `404 日常篇（共 ${totalDailyPages} 頁群聊）` },
        { num: `${DATA.music.tracks.length} 首`, label: "SUNO 原創樂曲串流" },
      ];
      statsEl.innerHTML = stats
        .map(
          (s) => `
          <div class="stat-card">
            <div class="stat-num">${s.num}</div>
            <div class="stat-label">${s.label}</div>
          </div>`
        )
        .join("");
    }

    initHeroWave();
  }

  /* ---------- Home Page: Latest Hyakumonogatari + Latest Daily ---------- */
  function renderHomeLatest() {
    const grid = document.getElementById("latestGrid");
    if (!grid) return;

    const H = DATA.hyakumonogatari;
    const latestHyakuIdx = H.ordered_chapters.length - 1;
    const latestHyaku = H.ordered_chapters[latestHyakuIdx];
    const latestStory = H.stories.find((s) => s.number === latestHyaku.story_number);

    const latestDailyIdx = DATA.daily.length - 1;
    const latestDaily = DATA.daily[latestDailyIdx];

    grid.innerHTML = `
      <article class="latest-card latest-hyaku">
        <div class="latest-cover" id="openLatestHyakuCover">
          <img src="${latestHyaku.cover}" alt="${latestHyaku.story_code} ${latestStory ? latestStory.title : ""}" />
          <span class="latest-pill crimson">最新百物語 · ${latestHyaku.stage_label}</span>
        </div>
        <div class="latest-content">
          <div class="latest-code">${latestHyaku.story_code} · 共 ${latestHyaku.page_count} 頁群聊 · ${latestHyaku.photos.length} 張異常照</div>
          <h3 class="latest-title">${latestStory ? latestStory.title : latestHyaku.story_code}</h3>
          <p class="latest-summary">${latestHyaku.summary || (latestStory ? latestStory.summary : "")}</p>
          <div class="latest-actions">
            <button type="button" class="btn btn-crimson btn-sm" id="openLatestHyakuBtn">立即閱讀最新篇 →</button>
            <a href="hyakumonogatari.html" class="btn btn-secondary btn-sm">全部百物語（001→100）</a>
          </div>
        </div>
      </article>

      <article class="latest-card latest-daily">
        <div class="latest-cover" id="openLatestDailyCover">
          <img src="${latestDaily.cover}" alt="日常 ${latestDaily.number} ${latestDaily.title}" />
          <span class="latest-pill amber">最新日常 · DAILY #${latestDaily.number}</span>
        </div>
        <div class="latest-content">
          <div class="latest-code">DAILY #${latestDaily.number}${latestDaily.is_prologue ? "（百物語序章）" : ""} · 共 ${latestDaily.page_count} 頁群聊</div>
          <h3 class="latest-title">${latestDaily.title}</h3>
          <p class="latest-summary">${latestDaily.premise}</p>
          <div class="latest-actions">
            <button type="button" class="btn btn-primary btn-sm" id="openLatestDailyBtn">立即閱讀最新日常 →</button>
            <a href="daily.html" class="btn btn-secondary btn-sm">全部日常（001–009）</a>
          </div>
        </div>
      </article>
    `;

    const openHyaku = () => openHyakuReader(latestHyakuIdx);
    const openDaily = () => openDailyReader(latestDailyIdx);
    document.getElementById("openLatestHyakuCover")?.addEventListener("click", openHyaku);
    document.getElementById("openLatestHyakuBtn")?.addEventListener("click", openHyaku);
    document.getElementById("openLatestDailyCover")?.addEventListener("click", openDaily);
    document.getElementById("openLatestDailyBtn")?.addEventListener("click", openDaily);
  }

  /* ---------- Home Page: Random SUNO Track Spotlight ---------- */
  let currentSunoIdx = -1;
  function renderRandomSuno(forceDifferent = false) {
    const box = document.getElementById("randomSunoCard");
    if (!box) return;
    const tracks = DATA.music.tracks || [];
    if (!tracks.length) return;

    let nextIdx = Math.floor(Math.random() * tracks.length);
    if (forceDifferent && tracks.length > 1) {
      while (nextIdx === currentSunoIdx) {
        nextIdx = Math.floor(Math.random() * tracks.length);
      }
    }
    currentSunoIdx = nextIdx;
    const t = tracks[currentSunoIdx];

    box.innerHTML = `
      <a class="suno-cover-box" href="${t.song_url || DATA.music.profile_url}" target="_blank" rel="noopener noreferrer">
        <img src="${t.cover}" alt="《${t.title}》歌曲封面" />
        <span class="suno-cover-badge">TRACK ${t.no} / ${tracks.length}</span>
      </a>
      <div class="suno-player-panel">
        <div class="suno-song-header">
          <div>
            <span class="mono-badge">SUNO · @robin640411</span>
            <h3 class="suno-song-title">《${t.title}》</h3>
            <p class="suno-song-tags">${t.mood}</p>
          </div>
        </div>
        <div class="suno-embed-wrap">
          <iframe src="${t.embed_url}" title="SUNO 播放：${t.title}" loading="lazy" allow="autoplay; encrypted-media"></iframe>
        </div>
        <div class="suno-card-actions">
          <button type="button" class="btn btn-suno btn-sm" id="btnShuffleSuno">🎲 換一首隨機歌曲</button>
          <a class="btn btn-secondary btn-sm" href="${t.song_url || DATA.music.playlist_url || DATA.music.profile_url}" target="_blank" rel="noopener noreferrer">在 SUNO 開啟此曲 ↗</a>
          <a class="btn btn-secondary btn-sm" href="${DATA.music.playlist_url || DATA.music.profile_url}" target="_blank" rel="noopener noreferrer">完整 404 歌單（${tracks.length} 首）↗</a>
        </div>
      </div>
    `;

    document.getElementById("btnShuffleSuno")?.addEventListener("click", () => {
      renderRandomSuno(true);
    });
  }

  /* ---------- Home Page: Clean 4-Member Showcase ---------- */
  function renderHomeMembers() {
    const grid = document.getElementById("homeMemberGrid");
    if (!grid) return;

    grid.innerHTML = DATA.members
      .map(
        (m) => `
      <a class="home-member-card" href="members.html#${m.id}" style="--m-accent:${m.accent}">
        <div class="home-member-photo">
          <img src="${m.images.portrait}" alt="${m.name}（${m.real_name}）" loading="lazy" />
        </div>
        <div class="home-member-body">
          <div class="home-member-name">
            <span>${m.name}</span>
            <span class="home-member-real">${m.real_name}</span>
          </div>
          <div class="home-member-role">${m.roles.slice(0, 2).join(" / ")} · ${m.grade}</div>
          <p class="home-member-quote">${m.quote}</p>
        </div>
      </a>`
      )
      .join("");
  }

  function initHeroWave() {
    const canvas = document.getElementById("heroWave");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let phase = 0;

    function resize() {
      canvas.width = canvas.offsetWidth * (window.devicePixelRatio || 1);
      canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1);
    }
    resize();
    window.addEventListener("resize", resize);

    function draw() {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const lines = [
        { amp: 16, freq: 0.008, speed: 0.018, color: "rgba(245, 244, 240, 0.45)" },
        { amp: 11, freq: 0.013, speed: -0.014, color: "rgba(182, 204, 218, 0.35)" },
        { amp: 8, freq: 0.018, speed: 0.022, color: "rgba(176, 201, 190, 0.3)" },
      ];
      lines.forEach((l) => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 6) {
          const y =
            height * 0.55 +
            Math.sin(x * l.freq + phase * (l.speed * 50)) * l.amp * (window.devicePixelRatio || 1);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = l.color;
        ctx.lineWidth = 1.6 * (window.devicePixelRatio || 1);
        ctx.stroke();
      });
      phase += 0.02;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Members ---------- */
  const hashMember = (window.location.hash || "").replace("#", "");
  let activeMemberId = DATA.members.some((m) => m.id === hashMember) ? hashMember : DATA.members[0].id;
  let activeVisualKey = "portrait";

  const VISUAL_LABELS = [
    ["portrait", "肖像"],
    ["fullbody", "全身立繪"],
    ["turnaround_front", "三視圖・正"],
    ["turnaround_side", "三視圖・側"],
    ["turnaround_back", "三視圖・背"],
  ];

  function renderMembers() {
    const selector = document.getElementById("memberSelector");
    if (!selector) return;
    selector.innerHTML = DATA.members
      .map(
        (m) => `
      <button type="button" class="member-tab ${m.id === activeMemberId ? "active" : ""}"
              style="--m-accent:${m.accent}" data-member="${m.id}">
        <img class="member-tab-avatar" src="${m.images.avatar}" alt="${m.name}" />
        <div>
          <div class="member-tab-name">${m.name} <span class="member-tab-real">${m.real_name}</span></div>
          <div class="member-tab-role">${m.roles.slice(0, 2).join(" / ")} · ${m.grade}</div>
        </div>
      </button>`
      )
      .join("");

    selector.querySelectorAll(".member-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMemberId = btn.dataset.member;
        activeVisualKey = "portrait";
        renderMembers();
      });
    });

    const m = DATA.members.find((x) => x.id === activeMemberId);
    const currentImg = m.images[activeVisualKey] || m.images.portrait;
    const isContain = activeVisualKey !== "portrait";

    const dossier = document.getElementById("memberDossier");
    dossier.style.setProperty("--m-accent", m.accent);
    dossier.innerHTML = `
      <div class="dossier-visual">
        <div class="dossier-img-frame ${isContain ? "contain-mode" : ""}" id="dossierMainFrame">
          <img src="${currentImg}" alt="${m.name} ${activeVisualKey}" />
        </div>
        <div class="visual-switcher">
          ${VISUAL_LABELS.map(
            ([key, label]) => `
            <button type="button" class="pill ${key === activeVisualKey ? "active" : ""}" data-vkey="${key}">
              ${label}
            </button>`
          ).join("")}
        </div>
        <div class="dossier-stickers">
          <span>專屬貼圖：</span>
          ${m.stickers
            .map(
              (s, i) => `
            <img class="sticker-thumb" src="${s}" alt="${m.name} 貼圖 ${m.sticker_ids[i]}"
                 data-lightbox="${s}" data-caption="${m.name} 專屬貼圖（${m.sticker_ids[i]}）" />`
            )
            .join("")}
        </div>
      </div>

      <div class="dossier-info">
        <div class="dossier-header">
          <h3 class="dossier-name">${m.name} <span class="dossier-realname">本名｜${m.real_name}（${m.nickname}）</span></h3>
          <span class="mono-badge" style="color:${m.accent};border-color:${m.accent};background:rgba(255,255,255,0.04)">
            ${m.core_keyword}
          </span>
        </div>

        <blockquote class="dossier-quote">${m.quote}</blockquote>

        <div class="dossier-meta-grid">
          <div class="meta-pill"><span class="meta-pill-k">樂團定位</span><span class="meta-pill-v">${m.roles.join("・")}</span></div>
          <div class="meta-pill"><span class="meta-pill-k">年級／身高</span><span class="meta-pill-v">${m.grade} · ${m.height_cm} cm</span></div>
          <div class="meta-pill"><span class="meta-pill-k">生日／星座</span><span class="meta-pill-v">${m.birthday} ${m.zodiac}</span></div>
          <div class="meta-pill"><span class="meta-pill-k">代表色</span><span class="meta-pill-v">${m.color_name}</span></div>
        </div>

        <div class="dossier-sections">
          <div class="dossier-card">
            <h4>角色核心與個性</h4>
            <p>${m.personality}</p>
          </div>
          <div class="dossier-card">
            <h4>舞台聲音與器材</h4>
            <p>${m.stage_voice}<br/><strong>樂器：</strong>${m.instrument}</p>
          </div>
        </div>

        <button type="button" class="dossier-expand-btn" id="dossierExpandBtn" aria-expanded="false">
          展開完整人設檔案（創作・代表意象・喜好・聊天口癖）▾
        </button>

        <div class="dossier-sections dossier-extra-mobile" id="dossierExtraMobile">
          <div class="dossier-card">
            <h4>創作性格與日常習慣</h4>
            <p>${m.music_personality}<br/>${m.daily_habit}</p>
          </div>
          <div class="dossier-card">
            <h4>代表意象</h4>
            <div class="motif-tags">${m.motifs.map((t) => `<span class="motif-tag">#${t}</span>`).join("")}</div>
          </div>
          <div class="dossier-card">
            <h4>飲食與喜好</h4>
            <p><strong>喜歡：</strong>${m.favorite_food}<br/><strong>苦手：</strong>${m.disliked_food}</p>
          </div>
          <div class="dossier-card">
            <h4>音樂・閱讀・電影</h4>
            <p><strong>音樂：</strong>${m.favorite_music}<br/><strong>電影：</strong>${m.favorite_movies}</p>
          </div>
          <div class="dossier-card" style="grid-column: 1 / -1;">
            <h4>群組聊天風格（${m.chat_signature}）</h4>
            <div class="chat-sample-list">
              ${m.chat_examples.map((ex) => `<span class="chat-bubble-mini">${ex}</span>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    dossier.querySelectorAll("[data-vkey]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeVisualKey = btn.dataset.vkey;
        renderMembers();
      });
    });

    dossier.querySelector("#dossierMainFrame").addEventListener("click", () => {
      const label = VISUAL_LABELS.find(([k]) => k === activeVisualKey)?.[1] || "";
      openLightbox(currentImg, `${m.name}（${m.real_name}）— ${label}`);
    });

    const expandBtn = dossier.querySelector("#dossierExpandBtn");
    const extraBox = dossier.querySelector("#dossierExtraMobile");
    if (expandBtn && extraBox) {
      expandBtn.addEventListener("click", () => {
        const opened = extraBox.classList.toggle("open");
        expandBtn.setAttribute("aria-expanded", String(opened));
        expandBtn.textContent = opened
          ? "收合詳細人設檔案 ▴"
          : "展開完整人設檔案（創作・代表意象・喜好・聊天口癖）▾";
      });
    }
  }

  function renderRelationshipsAndRoutine() {
    const relGrid = document.getElementById("relationshipGrid");
    const routineGrid = document.getElementById("routineGrid");
    if (!relGrid || !routineGrid) return;
    relGrid.innerHTML = DATA.relationships
      .map(
        (r) => `
      <article class="rel-card">
        <div class="rel-pair">${r.pair}</div>
        <span class="rel-tag">${r.tag}</span>
        <p>${r.desc}</p>
      </article>`
      )
      .join("");

    routineGrid.innerHTML = DATA.band.offstage_routine
      .map(
        (r) => `
      <article class="routine-card">
        <div class="routine-phase">${r.phase}</div>
        <p>${r.text}</p>
      </article>`
      )
      .join("");
  }

  /* ---------- Daily ---------- */
  function renderDaily() {
    const grid = document.getElementById("dailyGrid");
    if (!grid) return;
    grid.innerHTML = DATA.daily
      .map(
        (ep, idx) => `
      <article class="daily-card ${ep.is_prologue ? "is-prologue" : ""}">
        <div class="daily-thumb" data-daily-idx="${idx}">
          <img src="${ep.cover}" alt="日常 ${ep.number} ${ep.title}" loading="lazy" />
          <span class="ep-badge">DAILY #${ep.number}</span>
          ${ep.is_prologue ? `<span class="prologue-tag">百物語序章</span>` : ""}
        </div>
        <div class="daily-body">
          <h3 class="daily-title">${ep.title}</h3>
          <p class="daily-premise">${ep.premise}</p>
          <div class="daily-foot">
            <span class="daily-meta">${ep.page_count} 頁群聊 · ${ep.photos.length} 張現場照</span>
            <button type="button" class="btn ${ep.is_prologue ? "btn-crimson" : "btn-secondary"} btn-sm" data-daily-idx="${idx}">
              閱讀漫畫 →
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll("[data-daily-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        openDailyReader(Number(el.dataset.dailyIdx));
      });
    });
  }

  let activeGalleryTab = "christmas";
  function renderGallery() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;
    const items = DATA.gallery[activeGalleryTab] || [];
    grid.innerHTML = items
      .map((item) => {
        const label = item.label || `404 官方貼圖 ${item.id}`;
        const isSquare = activeGalleryTab === "stickers";
        return `
          <div class="gallery-item ${isSquare ? "square" : ""}" data-lightbox="${item.src}" data-caption="${label}">
            <img src="${item.src}" alt="${label}" loading="lazy" />
            <div class="gallery-caption">${label}</div>
          </div>`;
      })
      .join("");

    document.querySelectorAll("#galleryTabs .pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.gallery === activeGalleryTab);
    });
  }

  /* ---------- Hyakumonogatari ---------- */
  let activeCategory = "ALL";
  let revealAllIndex = false;
  let searchQuery = "";

  function renderHyakuSection() {
    const coverImg = document.getElementById("casebookCoverImg");
    if (!coverImg) return;
    const H = DATA.hyakumonogatari;
    coverImg.src = H.cover_image;
    coverImg.parentElement.addEventListener("click", () => {
      openLightbox(H.cover_image, "神木高中《神秘事件簿》封面（怪談研究社）");
    });

    document.getElementById("hyakuProgressBadge").textContent =
      `已顯字 001–00${H.published_count} · 共 ${H.total_chapter_count} 篇`;
    document.getElementById("hyakuWorldDesc").textContent =
      `${H.world.background} ${H.world.town_future_background}`;

    document.getElementById("btnReadPrologue").addEventListener("click", () => {
      const idx = DATA.daily.findIndex((d) => d.is_prologue);
      if (idx >= 0) openDailyReader(idx);
    });

    document.getElementById("btnStartHyaku001").addEventListener("click", () => {
      openHyakuReader(0);
    });

    // Published stories in strict numerical order 001 -> 009
    const published = H.stories.filter((s) => s.is_published);
    const listEl = document.getElementById("hyakuPublishedList");
    listEl.innerHTML = published
      .map((s) => {
        const isResolved = s.status === "resolved";
        const cat = H.categories.find((c) => c.id === s.category_id);
        const chapterButtons = s.chapters
          .map((ch, i) => {
            const arrow = i < s.chapters.length - 1 ? `<span class="chapter-arrow">→</span>` : "";
            return `
              <button type="button" class="chapter-btn" data-hyaku-seq="${ch.seq - 1}">
                <span>${ch.stage_label}</span>
                <span class="ch-pages">${ch.page_count}頁</span>
              </button>${arrow}`;
          })
          .join("");

        return `
          <article class="hyaku-story-card" id="story-${s.num_str}">
            <div class="hyaku-thumb" data-hyaku-seq="${s.chapters[0].seq - 1}">
              <img src="${s.cover}" alt="${s.code} ${s.title}" loading="lazy" />
              <span class="hyaku-num-ribbon">${s.code}</span>
            </div>
            <div>
              <div class="hyaku-story-top">
                <h4 class="hyaku-story-title">${s.num_str}｜${s.title}</h4>
                <span class="status-pill ${isResolved ? "status-resolved" : "status-progress"}">
                  ${isResolved ? "已解決" : "進行中"} · ${cat ? cat.name : s.category_id}
                </span>
              </div>
              <p class="hyaku-story-summary">${s.summary}</p>
              <div class="chapter-flow">${chapterButtons}</div>
            </div>
          </article>`;
      })
      .join("");

    listEl.querySelectorAll("[data-hyaku-seq]").forEach((el) => {
      el.addEventListener("click", () => {
        openHyakuReader(Number(el.dataset.hyakuSeq));
      });
    });

    // Category pills for 001-100 index
    const catEl = document.getElementById("categoryPills");
    const catHtml = [
      `<button type="button" class="pill active" data-cat="ALL">全部 (001–100)</button>`,
      ...H.categories.map(
        (c) =>
          `<button type="button" class="pill" data-cat="${c.id}">${String(c.number_start).padStart(3, "0")}–${String(c.number_end).padStart(3, "0")} ${c.name}</button>`
      ),
    ].join("");
    catEl.innerHTML = catHtml;

    catEl.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        catEl.querySelectorAll(".pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderHyakuIndex();
      });
    });

    document.getElementById("revealAllToggle").addEventListener("change", (e) => {
      revealAllIndex = e.target.checked;
      renderHyakuIndex();
    });

    document.getElementById("hyakuSearch").addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderHyakuIndex();
    });

    renderHyakuIndex();
  }

  function renderHyakuIndex() {
    const H = DATA.hyakumonogatari;
    const grid = document.getElementById("hyakuIndexGrid");

    const filtered = H.stories.filter((s) => {
      if (activeCategory !== "ALL" && s.category_id !== activeCategory) return false;
      if (!searchQuery) return true;
      const searchable = `${s.num_str} ${s.code} ${s.is_published || revealAllIndex ? s.title + " " + s.summary : ""}`.toLowerCase();
      return searchable.includes(searchQuery);
    });

    grid.innerHTML = filtered
      .map((s) => {
        const showText = s.is_published || revealAllIndex;
        const statusText = s.is_published
          ? s.status === "resolved"
            ? "已解決・可閱讀"
            : "連載中・可閱讀"
          : revealAllIndex
            ? "候選檔案"
            : "未顯字";
        return `
          <div class="index-card ${s.is_published ? "published" : "sealed"}"
               ${s.is_published ? `data-open-story="${s.chapters[0].seq - 1}"` : ""}>
            <div class="index-card-top">
              <span class="index-num">${s.code}</span>
              <span class="index-cat">${statusText}</span>
            </div>
            <div class="index-title">${showText ? s.title : "〔頁面上僅有編號，尚未顯字〕"}</div>
            <div class="index-summary">
              ${showText ? s.summary : "等待前序神秘事件解決後，此頁文字才會自動浮現。"}
            </div>
          </div>`;
      })
      .join("");

    grid.querySelectorAll("[data-open-story]").forEach((card) => {
      card.addEventListener("click", () => {
        openHyakuReader(Number(card.dataset.openStory));
      });
    });
  }

  /* ---------- SUNO Music ---------- */
  function renderMusic() {
    const coreEl = document.getElementById("musicSoundCore");
    if (!coreEl) return;
    const M = DATA.music;
    coreEl.textContent = M.sound_core;
    document.getElementById("sunoMainLink").href = M.profile_url;

    document.getElementById("trackGrid").innerHTML = M.tracks
      .map(
        (t) => `
      <a class="track-card" href="${M.profile_url}" target="_blank" rel="noopener noreferrer">
        <div class="track-no">${t.no}</div>
        <div class="track-info">
          <div class="track-title">《${t.title}》</div>
          <div class="track-mood">${t.mood}</div>
          <div class="track-note">${t.note}</div>
        </div>
        <div class="track-play" aria-hidden="true">▶</div>
      </a>`
      )
      .join("");
  }

  /* ---------- Interactive Reader Modal ---------- */
  const isMobileViewport = () => window.matchMedia("(max-width: 768px)").matches;

  const readerState = {
    type: null, // 'daily' | 'hyaku'
    index: 0,
    page: 0,
    tab: "comic", // 'comic' | 'photos'
    mode: isMobileViewport() ? "scroll" : "page", // 'page' | 'scroll'
  };

  const readerModal = document.getElementById("readerModal");
  const readerBody = document.getElementById("readerBody");
  const summaryModal = document.getElementById("summaryModal");

  function openDailyReader(idx) {
    readerState.type = "daily";
    readerState.index = idx;
    readerState.page = 0;
    readerState.tab = "comic";
    readerState.mode = isMobileViewport() ? "scroll" : "page";
    readerModal.hidden = false;
    document.body.style.overflow = "hidden";
    renderReader();
  }

  function openHyakuReader(seqIdx) {
    readerState.type = "hyaku";
    readerState.index = seqIdx;
    readerState.page = 0;
    readerState.tab = "comic";
    readerState.mode = isMobileViewport() ? "scroll" : "page";
    readerModal.hidden = false;
    document.body.style.overflow = "hidden";
    renderReader();
  }

  function closeReader() {
    if (summaryModal) summaryModal.hidden = true;
    readerModal.hidden = true;
    document.body.style.overflow = "";
  }

  function openSummaryModal() {
    if (!summaryModal) return;
    const item = getActiveReaderItem();
    document.getElementById("summaryModalBadge").textContent = item.badge;
    document.getElementById("summaryModalTitle").textContent = `${item.title} — 章節簡介`;
    document.getElementById("summaryModalBody").innerHTML = formatSummaryHtml(item);
    summaryModal.hidden = false;
  }

  function closeSummaryModal() {
    if (summaryModal) summaryModal.hidden = true;
  }

  function formatSummaryHtml(item) {
    const chips = [];
    if (item.onSite) {
      chips.push(`<span class="summary-chip"><span class="summary-chip-label">現場成員</span>${item.onSite}</span>`);
    }
    if (item.remote) {
      chips.push(`<span class="summary-chip"><span class="summary-chip-label">遠端群聊</span>${item.remote}</span>`);
    }
    if (item.pages?.length) {
      chips.push(`<span class="summary-chip"><span class="summary-chip-label">篇幅</span>${item.pages.length} 頁群聊・${item.photos?.length || 0} 張照片</span>`);
    }

    const raw = (item.summary || "")
      .replace(/[（(](?:brief_interruption|stay_on_topic|side_thread_takeover|外縣市輕量暗線自然帶過)[）)]/g, "")
      .trim();

    // Split by semicolons or sentence breaks into clean readable paragraphs/timeline items
    const parts = raw
      ? raw
          .split(/[；;\n]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : ["本章暫無文字摘要，可直接閱讀群聊漫畫與現場照片。"];

    const timelineItems = parts
      .map((seg) => {
        const m = seg.match(/^(\d{1,2}:\d{2})\s*(.+)$/);
        if (m) {
          return `<li><span class="summary-time-tag">${m[1]}</span>${m[2]}</li>`;
        }
        return `<li>${seg}</li>`;
      })
      .join("");

    const threadsHtml =
      item.openThreads && item.openThreads.length
        ? `<div>
             <p class="summary-section-title">OPEN THREADS · 留白與線索</p>
             <ul class="summary-threads">${item.openThreads.map((t) => `<li>${t}</li>`).join("")}</ul>
           </div>`
        : "";

    return `
      ${chips.length ? `<div class="summary-chips-row">${chips.join("")}</div>` : ""}
      <div>
        <p class="summary-section-title">STORY BRIEF · 劇情摘要</p>
        <ul class="summary-timeline">${timelineItems}</ul>
      </div>
      ${threadsHtml}
    `;
  }

  function getActiveReaderItem() {
    if (readerState.type === "daily") {
      const ep = DATA.daily[readerState.index];
      return {
        badge: `DAILY #${ep.number}`,
        title: ep.is_prologue ? `${ep.title}（百物語序章）` : ep.title,
        summary: ep.premise,
        onSite: "",
        remote: "",
        openThreads: [],
        pages: ep.pages,
        photos: ep.photos,
        totalItems: DATA.daily.length,
      };
    }
    const ch = DATA.hyakumonogatari.ordered_chapters[readerState.index];
    const story = DATA.hyakumonogatari.stories.find((s) => s.number === ch.story_number);
    const onSite = (ch.participants?.on_site || []).map((k) => MEMBER_LABELS[k] || k).join("、");
    const remote = (ch.participants?.remote_chat || []).map((k) => MEMBER_LABELS[k] || k).join("、");
    return {
      badge: `${ch.story_code} · ${ch.stage_label}`,
      title: `${story ? story.title : ch.story_code}`,
      summary: ch.summary || "",
      onSite,
      remote,
      openThreads: ch.open_threads || [],
      pages: ch.pages,
      photos: ch.photos,
      totalItems: DATA.hyakumonogatari.ordered_chapters.length,
    };
  }

  function renderReader() {
    const item = getActiveReaderItem();
    document.getElementById("readerBadge").textContent = item.badge;
    document.getElementById("readerTitle").textContent = item.title;

    document.querySelectorAll("#readerViewTabs .pill[data-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === readerState.tab);
    });
    document.querySelectorAll("#readerModeToggle .pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === readerState.mode);
    });

    const isComic = readerState.tab === "comic";
    document.getElementById("readerModeToggle").style.display = isComic ? "inline-flex" : "none";
    document.getElementById("readerPageNav").style.visibility =
      isComic && readerState.mode === "page" ? "visible" : "hidden";

    if (isComic) {
      if (readerState.mode === "page") {
        const src = item.pages[readerState.page] || "";
        readerBody.innerHTML = `<img class="reader-single-page" src="${src}" alt="${item.title} 第 ${readerState.page + 1} 頁" />`;
        readerBody.querySelector("img")?.addEventListener("click", () => {
          openLightbox(src, `${item.badge} ${item.title} — 第 ${readerState.page + 1} / ${item.pages.length} 頁`);
        });
      } else {
        const hasNext = readerState.index < item.totalItems - 1;
        const endBanner = hasNext
          ? `<div class="reader-end-banner">
               <p>本章閱讀完畢（共 ${item.pages.length} 頁）</p>
               <button type="button" class="btn btn-primary btn-sm" id="inlineNextChapterBtn">繼續閱讀下一章 →</button>
             </div>`
          : `<div class="reader-end-banner">
               <p>已閱讀至目前最新章節！敬請期待下一次顯字。</p>
             </div>`;
        readerBody.innerHTML =
          item.pages
            .map(
              (src, i) =>
                `<img class="reader-scroll-page" src="${src}" alt="${item.title} 第 ${i + 1} 頁" loading="lazy" />`
            )
            .join("") + endBanner;
        readerBody.querySelector("#inlineNextChapterBtn")?.addEventListener("click", () => {
          readerState.index += 1;
          readerState.page = 0;
          renderReader();
        });
      }
      document.getElementById("pageCounter").textContent = `${readerState.page + 1} / ${item.pages.length}`;
      document.getElementById("btnPrevPage").disabled = readerState.page <= 0;
      document.getElementById("btnNextPage").disabled = readerState.page >= item.pages.length - 1;
      const pct = readerState.mode === "page" ? ((readerState.page + 1) / Math.max(1, item.pages.length)) * 100 : 8;
      const progFill = document.getElementById("readerProgressFill");
      if (progFill) progFill.style.width = `${pct}%`;
    } else {
      if (!item.photos.length) {
        readerBody.innerHTML = `<p style="color:var(--text-muted)">本章無獨立現場原圖。</p>`;
      } else {
        readerBody.innerHTML = `
          <div class="reader-photos-grid">
            ${item.photos
              .map(
                (p, i) => `
              <div class="reader-photo-card" data-lightbox="${p.src}" data-caption="${item.badge} 現場照片 #${i + 1}（${p.id}）">
                <img src="${p.src}" alt="${p.id}" loading="lazy" />
                <div class="reader-photo-label">PHOTO ${String(i + 1).padStart(2, "0")} · ${p.id}</div>
              </div>`
              )
              .join("")}
          </div>`;
      }
    }

    document.getElementById("btnPrevChapter").disabled = readerState.index <= 0;
    document.getElementById("btnNextChapter").disabled = readerState.index >= item.totalItems - 1;
    readerBody.scrollTop = 0;
  }

  /* ---------- Lightbox ---------- */
  const lightboxModal = document.getElementById("lightboxModal");
  function openLightbox(src, caption = "") {
    document.getElementById("lightboxImg").src = src;
    document.getElementById("lightboxCaption").textContent = caption;
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
  }

  /* ---------- Global Events ---------- */
  function bindEvents() {
    document.querySelectorAll("#galleryTabs .pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGalleryTab = btn.dataset.gallery;
        renderGallery();
      });
    });

    if (readerModal && readerBody) {
      document.getElementById("readerClose")?.addEventListener("click", closeReader);
      readerModal.addEventListener("click", (e) => {
        if (e.target === readerModal) closeReader();
      });

      document.querySelectorAll("#readerViewTabs .pill[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          readerState.tab = btn.dataset.tab;
          renderReader();
        });
      });

      document.getElementById("btnOpenSummary")?.addEventListener("click", openSummaryModal);
      document.getElementById("summaryClose")?.addEventListener("click", closeSummaryModal);
      summaryModal?.addEventListener("click", (e) => {
        if (e.target === summaryModal) closeSummaryModal();
      });

      document.querySelectorAll("#readerModeToggle .pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          readerState.mode = btn.dataset.mode;
          renderReader();
        });
      });

      document.getElementById("btnPrevPage")?.addEventListener("click", () => {
        if (readerState.page > 0) {
          readerState.page -= 1;
          renderReader();
        }
      });

      document.getElementById("btnNextPage")?.addEventListener("click", () => {
        const item = getActiveReaderItem();
        if (readerState.page < item.pages.length - 1) {
          readerState.page += 1;
          renderReader();
        }
      });

      document.getElementById("btnPrevChapter")?.addEventListener("click", () => {
        if (readerState.index > 0) {
          readerState.index -= 1;
          readerState.page = 0;
          renderReader();
        }
      });

      document.getElementById("btnNextChapter")?.addEventListener("click", () => {
        const item = getActiveReaderItem();
        if (readerState.index < item.totalItems - 1) {
          readerState.index += 1;
          readerState.page = 0;
          renderReader();
        }
      });

      // Touch swipe left/right to turn pages in single-page mode
      let touchStartX = 0;
      let touchStartY = 0;
      readerBody.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length !== 1) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      readerBody.addEventListener(
        "touchend",
        (e) => {
          if (readerState.tab !== "comic" || readerState.mode !== "page") return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            const item = getActiveReaderItem();
            if (dx < 0 && readerState.page < item.pages.length - 1) {
              readerState.page += 1;
              renderReader();
            } else if (dx > 0 && readerState.page > 0) {
              readerState.page -= 1;
              renderReader();
            }
          }
        },
        { passive: true }
      );

      // Reader vertical scroll progress bar
      readerBody.addEventListener(
        "scroll",
        () => {
          if (readerState.tab !== "comic" || readerState.mode !== "scroll") return;
          const maxScroll = readerBody.scrollHeight - readerBody.clientHeight;
          const pct = maxScroll > 0 ? Math.min(100, Math.max(5, (readerBody.scrollTop / maxScroll) * 100)) : 100;
          const progFill = document.getElementById("readerProgressFill");
          if (progFill) progFill.style.width = `${pct}%`;
        },
        { passive: true }
      );
    }

    document.getElementById("lightboxClose")?.addEventListener("click", closeLightbox);
    lightboxModal?.addEventListener("click", (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    document.body.addEventListener("click", (e) => {
      const target = e.target.closest("[data-lightbox]");
      if (target) {
        openLightbox(target.dataset.lightbox, target.dataset.caption || "");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (summaryModal && !summaryModal.hidden && e.key === "Escape") {
        closeSummaryModal();
        return;
      }
      if (lightboxModal && !lightboxModal.hidden && e.key === "Escape") {
        closeLightbox();
        return;
      }
      if (readerModal && !readerModal.hidden) {
        if (e.key === "Escape") closeReader();
        if (readerState.tab === "comic" && readerState.mode === "page") {
          const item = getActiveReaderItem();
          if (e.key === "ArrowLeft" && readerState.page > 0) {
            readerState.page -= 1;
            renderReader();
          } else if (e.key === "ArrowRight" && readerState.page < item.pages.length - 1) {
            readerState.page += 1;
            renderReader();
          }
        }
      }
    });

    // Mobile bottom nav active-section scroll spy (home page only)
    const mobileNavItems = document.querySelectorAll("#mobileBottomNav .mnav-item");
    if (document.body.dataset.page === "home" && mobileNavItems.length && "IntersectionObserver" in window) {
      const sectionIds = ["hero", "hyakumonogatari", "daily", "music"];
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              mobileNavItems.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    // Daily mobile carousel vs list toggle
    const dailyToggle = document.getElementById("dailyLayoutToggle");
    const dailyGrid = document.getElementById("dailyGrid");
    if (dailyToggle && dailyGrid) {
      dailyToggle.addEventListener("click", () => {
        const expanded = dailyGrid.classList.toggle("expanded-list");
        dailyToggle.classList.toggle("active", expanded);
        dailyToggle.textContent = expanded ? "橫向滑動" : "展開清單";
      });
    }

    // Top reading progress bar + Back to top button
    const scrollBar = document.getElementById("scrollProgressBar");
    const backBtn = document.getElementById("backToTop");
    window.addEventListener(
      "scroll",
      () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
        if (scrollBar) scrollBar.style.width = `${ratio}%`;
        if (backBtn) backBtn.hidden = window.scrollY < 480;
      },
      { passive: true }
    );
    backBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Subtle scroll reveal on cards
    if ("IntersectionObserver" in window) {
      const revealEls = document.querySelectorAll(".daily-card, .hyaku-story-card, .rel-card, .routine-card, .track-card");
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("revealed");
              revObs.unobserve(en.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach((el) => {
        el.classList.add("reveal-ready");
        revObs.observe(el);
      });
    }
  }

  renderHero();
  renderHomeLatest();
  renderRandomSuno(false);
  renderHomeMembers();
  renderMembers();
  renderRelationshipsAndRoutine();
  renderDaily();
  renderGallery();
  renderHyakuSection();
  renderMusic();
  bindEvents();
})();
