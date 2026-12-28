const tracks = [
  {
    id: 1,
    title: "Midnight Drive",
    artist: "Synthwave Collective",
    category: "Music",
    playlist: "Late Night Vibes",
    duration: "3:45",
    gradient: "linear-gradient(135deg, #1db954, #0f766e)"
  },
  {
    id: 2,
    title: "Lo-Fi Study Beats",
    artist: "Chillhop Lab",
    category: "Music",
    playlist: "Focus Flow",
    duration: "2:58",
    gradient: "linear-gradient(135deg, #6366f1, #a855f7)"
  },
  {
    id: 3,
    title: "Design Systems Ep. 14",
    artist: "Frontend FM",
    category: "Podcasts",
    playlist: "Tech Talks",
    duration: "42:10",
    gradient: "linear-gradient(135deg, #f97316, #ef4444)"
  },
  {
    id: 4,
    title: "Neon Horizon",
    artist: "Solaris",
    category: "Music",
    playlist: "Late Night Vibes",
    duration: "4:12",
    gradient: "linear-gradient(135deg, #06b6d4, #2563eb)"
  },
  {
    id: 5,
    title: "Morning Espresso",
    artist: "Acoustic Room",
    category: "Music",
    playlist: "Focus Flow",
    duration: "3:19",
    gradient: "linear-gradient(135deg, #eab308, #ca8a04)"
  },
  {
    id: 6,
    title: "Security in 2026",
    artist: "ByteSized Pod",
    category: "Podcasts",
    playlist: "Tech Talks",
    duration: "35:04",
    gradient: "linear-gradient(135deg, #ec4899, #8b5cf6)"
  }
];

let playlists = ["All Tracks", "Late Night Vibes", "Focus Flow", "Tech Talks"];
let activePlaylist = "All Tracks";
let activeCategory = "all";
let searchQuery = "";
let currentTrackIndex = 0;
let isPlaying = false;
let shuffleOn = false;
let repeatOn = false;
let simTimer = null;

// DOM refs
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const menuToggle = document.getElementById("menuToggle");
const playlistList = document.getElementById("playlistList");
const newPlaylistBtn = document.getElementById("newPlaylistBtn");
const searchInput = document.getElementById("searchInput");
const chips = document.querySelectorAll(".chip");
const navBtns = document.querySelectorAll(".nav-btn");
const cardGrid = document.getElementById("cardGrid");
const sectionTitle = document.getElementById("sectionTitle");
const resultCount = document.getElementById("resultCount");

const playerCover = document.getElementById("playerCover");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");
const progressBar = document.getElementById("progressBar");
const currentTimeEl = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");

function renderPlaylists() {
  playlistList.innerHTML = "";
  playlists.forEach((name) => {
    const li = document.createElement("li");
    li.className = `playlist-item ${name === activePlaylist ? "active" : ""}`;
    li.textContent = name;
    li.addEventListener("click", () => {
      activePlaylist = name;
      sectionTitle.textContent = name;
      renderPlaylists();
      renderCards();
      closeSidebar();
    });
    playlistList.appendChild(li);
  });
}

function getFilteredTracks() {
  return tracks.filter((t) => {
    const matchesPlaylist = activePlaylist === "All Tracks" || t.playlist === activePlaylist;
    const matchesCategory = activeCategory === "all" || t.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.playlist.toLowerCase().includes(q);
    return matchesPlaylist && matchesCategory && matchesSearch;
  });
}

function renderCards() {
  const list = getFilteredTracks();
  cardGrid.innerHTML = "";
  resultCount.textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;

  if (list.length === 0) {
    cardGrid.innerHTML = `<p class="muted">No matching tracks or episodes found.</p>`;
    return;
  }

  list.forEach((track) => {
    const card = document.createElement("article");
    card.className = "media-card";
    card.innerHTML = `
      <div class="card-art" style="background: ${track.gradient}"></div>
      <div class="card-title">${track.title}</div>
      <div class="card-sub">${track.artist} • ${track.category}</div>
    `;
    card.addEventListener("click", () => {
      currentTrackIndex = tracks.findIndex((item) => item.id === track.id);
      isPlaying = true;
      progressBar.value = 0;
      syncPlayer();
      startTimer();
    });
    cardGrid.appendChild(card);
  });
}

function formatProgress(pct) {
  const totalSec = 225;
  const cur = Math.floor((pct / 100) * totalSec);
  const mins = Math.floor(cur / 60);
  const secs = String(cur % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function syncPlayer() {
  const track = tracks[currentTrackIndex];
  playerCover.style.background = track.gradient;
  playerTitle.textContent = track.title;
  playerArtist.textContent = track.artist;
  durationTimeEl.textContent = track.duration;
  currentTimeEl.textContent = formatProgress(Number(progressBar.value));
  playBtn.textContent = isPlaying ? "❚❚" : "▶";
}

function startTimer() {
  clearInterval(simTimer);
  if (!isPlaying) return;
  simTimer = setInterval(() => {
    let val = Number(progressBar.value) + 1;
    if (val > 100) {
      if (repeatOn) {
        val = 0;
      } else {
        nextTrack();
        return;
      }
    }
    progressBar.value = val;
    currentTimeEl.textContent = formatProgress(val);
  }, 1000);
}

function nextTrack() {
  if (shuffleOn) {
    currentTrackIndex = Math.floor(Math.random() * tracks.length);
  } else {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
  }
  progressBar.value = 0;
  syncPlayer();
}

function prevTrack() {
  currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
  progressBar.value = 0;
  syncPlayer();
}

// Events
playBtn.addEventListener("click", () => {
  isPlaying = !isPlaying;
  syncPlayer();
  startTimer();
});

nextBtn.addEventListener("click", () => {
  nextTrack();
  startTimer();
});

prevBtn.addEventListener("click", () => {
  prevTrack();
  startTimer();
});

shuffleBtn.addEventListener("click", () => {
  shuffleOn = !shuffleOn;
  shuffleBtn.classList.toggle("active", shuffleOn);
});

repeatBtn.addEventListener("click", () => {
  repeatOn = !repeatOn;
  repeatBtn.classList.toggle("active", repeatOn);
});

progressBar.addEventListener("input", () => {
  currentTimeEl.textContent = formatProgress(Number(progressBar.value));
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderCards();
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderCards();
  });
});

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    navBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const view = btn.dataset.view;
    if (view === "search") {
      searchInput.focus();
      sectionTitle.textContent = "Search Catalog";
    } else if (view === "library") {
      sectionTitle.textContent = "Your Library";
    } else {
      activePlaylist = "All Tracks";
      sectionTitle.textContent = "Featured Mixes";
      renderPlaylists();
    }
    renderCards();
    closeSidebar();
  });
});

newPlaylistBtn.addEventListener("click", () => {
  const name = `My Playlist #${playlists.length}`;
  playlists.push(name);
  activePlaylist = name;
  renderPlaylists();
  renderCards();
});

function openSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("open");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("open");
}

menuToggle.addEventListener("click", openSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);

// Init
renderPlaylists();
renderCards();
syncPlayer();
