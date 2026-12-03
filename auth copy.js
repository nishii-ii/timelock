

import { supabase } from "./supabaseClient.js";

// ==========================================
// AUTHENTICATION
// ==========================================

export function showAuthScreen() {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <section class="auth-screen">
      <div class="auth-card">
        <div class="auth-logo">✦ TIMELOCK</div>
        <div class="auth-portal">✧</div>
        <p class="auth-eyebrow">YOUR MEMORIES AWAIT</p>
        <h1 id="auth-heading">Welcome back.</h1>
        <p id="auth-subtitle">Enter your universe and revisit your memories.</p>

        <form id="auth-form">
          <div id="name-field" hidden>
            <label>Your name</label>
            <input type="text" id="full-name" placeholder="Enter your name" />
          </div>

          <label>Email address</label>
          <input type="email" id="email" placeholder="you@example.com" required />

          <label>Password</label>
          <input type="password" id="password" placeholder="Enter your password" minlength="6" required />

          <p id="auth-message"></p>
          <button type="submit" id="auth-submit">Enter your universe ✦</button>
        </form>

        <p class="auth-switch">
          <span id="switch-text">New to TIMELOCK?</span>
          <button type="button" id="switch-auth">Create account</button>
        </p>
      </div>
    </section>
  `;

  let isSignup = false;

  const form = document.querySelector("#auth-form");
  const heading = document.querySelector("#auth-heading");
  const subtitle = document.querySelector("#auth-subtitle");
  const nameField = document.querySelector("#name-field");
  const submitButton = document.querySelector("#auth-submit");
  const switchText = document.querySelector("#switch-text");
  const switchButton = document.querySelector("#switch-auth");
  const message = document.querySelector("#auth-message");

  switchButton.addEventListener("click", () => {
    isSignup = !isSignup;

    heading.textContent = isSignup
      ? "Create your universe."
      : "Welcome back.";

    subtitle.textContent = isSignup
      ? "A little space for everything you cherish."
      : "Enter your universe and revisit your memories.";

    nameField.hidden = !isSignup;
    document.querySelector("#full-name").required = isSignup;

    submitButton.textContent = isSignup
      ? "Create my account ✦"
      : "Enter your universe ✦";

    switchText.textContent = isSignup
      ? "Already have an account?"
      : "New to TIMELOCK?";

    switchButton.textContent = isSignup
      ? "Sign in"
      : "Create account";

    message.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "Please wait...";
    submitButton.disabled = true;

    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;
    const fullName = document.querySelector("#full-name").value.trim();

    try {
      let result;

      if (isSignup) {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName }
          }
        });
      } else {
        result = await supabase.auth.signInWithPassword({
          email,
          password
        });
      }

      if (result.error) {
        message.textContent = result.error.message;
        return;
      }

      if (result.data.user && result.data.session) {
        showDashboard(result.data.user);
      } else {
        message.textContent =
          "Please check your email to complete registration.";
      }

    } catch (error) {
      message.textContent = error.message;

    } finally {
      submitButton.disabled = false;
    }
  });
}


// ==========================================
// DASHBOARD
// ==========================================

function showDashboard(user) {
  const app = document.querySelector("#app");

  const name = escapeHTML(
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Stargazer"
  );

  app.innerHTML = `
    <section class="dashboard">

      <aside class="sidebar">
        <div class="sidebar-logo">✦ TIMELOCK</div>
        <p class="sidebar-caption">YOUR PERSONAL UNIVERSE</p>

        <nav class="sidebar-nav">
          <p class="nav-heading">WORKSPACE</p>

          <div class="nav-item active">✧ Overview</div>
          <div class="nav-item" id="my-diaries-link">♡ My Diaries</div>
          <div class="nav-item">⌛ Time Capsules</div>
          <div class="nav-item">✉ Letters</div>
          <div class="nav-item">▧ Photo Memories</div>
          <div class="nav-item">♫ Voice Memories</div>

          <p class="nav-heading">YOUR SPACE</p>

          <div class="nav-item">✦ Memory Timeline</div>
          <div class="nav-item">☼ Shared Memories</div>
        </nav>

        <div class="sidebar-bottom">
          <div class="profile-avatar">✧</div>

          <div class="profile-info">
            <strong>${name}</strong>
            <span>YOUR UNIVERSE</span>
          </div>

          <button id="logout-button" title="Sign out">↗</button>
        </div>
      </aside>

      <main class="dashboard-main">

        <header class="dashboard-header">
          <div>
            <p class="dashboard-date">YOUR LITTLE CORNER OF THE UNIVERSE</p>
            <h1>Welcome back, ${name} <span>✦</span></h1>
            <p class="dashboard-subtitle">
              Every little moment deserves a place in the stars.
            </p>
          </div>

          <div class="header-star">✧</div>
        </header>

        <section class="dashboard-stats">

          <div class="stat-card">
            <span>✧</span>
            <p>YOUR DIARIES</p>
            <h2 id="diary-count">00</h2>
          </div>

          <div class="stat-card">
            <span>⌛</span>
            <p>TIME CAPSULES</p>
            <h2>00</h2>
          </div>

          <div class="stat-card">
            <span>♡</span>
            <p>MEMORIES SAVED</p>
            <h2>00</h2>
          </div>

        </section>

        <section class="dashboard-section">

          <div class="section-heading">
            <div>
              <p class="section-eyebrow">EXPLORE YOUR UNIVERSE</p>
              <h2>Your memory space</h2>
            </div>

            <span class="section-sparkle">✦</span>
          </div>

          <div class="feature-grid">

            <article class="feature-card diary-card" id="my-diaries-card">
              <div class="feature-icon">📖</div>
              <p>YOUR STORIES</p>
              <h3>My Diaries</h3>
              <span>A home for your thoughts, dreams and little moments.</span>
              <div class="feature-decoration">✧</div>
            </article>

            <article class="feature-card capsule-card">
              <div class="feature-icon">⌛</div>
              <p>FOR YOUR FUTURE SELF</p>
              <h3>Time Capsules</h3>
              <span>Save something today. Open it in another tomorrow.</span>
              <div class="feature-decoration">✧</div>
            </article>

            <article class="feature-card letter-card">
              <div class="feature-icon">💌</div>
              <p>WORDS THAT MATTER</p>
              <h3>Letters</h3>
              <span>Keep the words you never want to lose.</span>
              <div class="feature-decoration">✧</div>
            </article>

            <article class="feature-card photo-card">
              <div class="feature-icon">📸</div>
              <p>FROZEN IN TIME</p>
              <h3>Photo Memories</h3>
              <span>Little snapshots of your favourite days.</span>
              <div class="feature-decoration">✧</div>
            </article>

          </div>
        </section>

        <footer class="dashboard-footer">
          MADE OF MEMORIES & STARDUST · EST. 2026
        </footer>

      </main>
    </section>
  `;

  document.querySelector("#logout-button")
    .addEventListener("click", async () => {
      const { error } = await supabase.auth.signOut();

      if (error) {
        alert(error.message);
        return;
      }

      showAuthScreen();
    });

  document.querySelector("#my-diaries-link")
    .addEventListener("click", () => showDiaries(user));

  document.querySelector("#my-diaries-card")
    .addEventListener("click", () => showDiaries(user));

  updateDashboardStats(user);
}


// ==========================================
// DASHBOARD STATS
// ==========================================

async function updateDashboardStats(user) {
  const { count, error } = await supabase
    .from("diaries")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (!error) {
    const countElement = document.querySelector("#diary-count");

    if (countElement) {
      countElement.textContent = String(count).padStart(2, "0");
    }
  }
}


// ==========================================
// MY DIARIES
// ==========================================

async function showDiaries(user) {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <section class="diaries-page">

      <header class="diaries-header">
        <button id="back-dashboard">← Back to Universe</button>

        <p class="diaries-eyebrow">YOUR PERSONAL COLLECTION</p>
        <h1>My Diaries <span>✧</span></h1>
        <p>Every page holds a little piece of you.</p>
      </header>

      <section class="diaries-toolbar">
        <div>
          <h2>Your little libraries</h2>
          <p>Places where your stories live.</p>
        </div>

        <button id="create-diary-button">+ Create a diary</button>
      </section>

      <form id="diary-form" hidden>
        <h2>Create your little diary ✦</h2>

        <label for="diary-title">Give your diary a name</label>

        <input
          type="text"
          id="diary-title"
          placeholder="e.g. Little Things, My 2026..."
          maxlength="60"
          required
        />

        <label for="diary-color">Choose your cover colour</label>

        <select id="diary-color">
          <option value="#d9b8ff">Lavender</option>
          <option value="#ffc1d6">Cotton Candy Pink</option>
          <option value="#b8c9ff">Dreamy Blue</option>
          <option value="#ffe0a8">Soft Peach</option>
          <option value="#c8b6a6">Mocha</option>
          <option value="#e9c6ff">Lilac</option>
        </select>

        <p id="diary-message"></p>

        <div class="diary-form-actions">
          <button type="button" id="cancel-diary">Cancel</button>
          <button type="submit" id="save-diary">Save my diary ✧</button>
        </div>
      </form>

      <div id="diary-list" class="diary-grid">
        <p class="diary-loading">Opening your memories...</p>
      </div>

      <footer class="diaries-footer">
        MADE OF MEMORIES & STARDUST ✦
      </footer>

    </section>
  `;

  document.querySelector("#back-dashboard")
    .addEventListener("click", () => showDashboard(user));

  const createButton = document.querySelector("#create-diary-button");
  const diaryForm = document.querySelector("#diary-form");
  const diaryMessage = document.querySelector("#diary-message");
  const saveButton = document.querySelector("#save-diary");

  createButton.addEventListener("click", () => {
    diaryForm.hidden = false;
    createButton.hidden = true;
    document.querySelector("#diary-title").focus();
  });

  document.querySelector("#cancel-diary")
    .addEventListener("click", () => {
      diaryForm.reset();
      diaryForm.hidden = true;
      createButton.hidden = false;
      diaryMessage.textContent = "";
    });

  diaryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.querySelector("#diary-title").value.trim();
    const coverColor = document.querySelector("#diary-color").value;

    if (!title) return;

    saveButton.disabled = true;
    diaryMessage.textContent = "Saving your diary... ✨";

    try {
      const { error } = await supabase.from("diaries").insert({
        user_id: user.id,
        title,
        cover_color: coverColor
      });

      if (error) throw error;

      diaryForm.reset();
      diaryForm.hidden = true;
      createButton.hidden = false;

      await loadDiaries(user);

    } catch (error) {
      diaryMessage.textContent = error.message;

    } finally {
      saveButton.disabled = false;
    }
  });

  await loadDiaries(user);
}


// ==========================================
// LOAD DIARIES
// ==========================================

async function loadDiaries(user) {
  const diaryList = document.querySelector("#diary-list");

  if (!diaryList) return;

  diaryList.innerHTML = `
    <p class="diary-loading">Finding your memories...</p>
  `;

  try {
    const { data, error } = await supabase
      .from("diaries")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      diaryList.innerHTML = `
        <div class="diary-empty">
          <div>📖</div>
          <h2>Your story starts here.</h2>
          <p>Create your first little memory space!</p>
        </div>
      `;

      return;
    }

    diaryList.innerHTML = data.map(diary => {
      const title = escapeHTML(diary.title);
      const color = escapeHTML(diary.cover_color || "#d9b8ff");

      const date = new Date(diary.created_at).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "short",
          year: "numeric"
        }
      );

      return `
        <article
          class="diary-book"
          data-diary-id="${escapeHTML(diary.id)}"
          role="button"
          tabindex="0"
        >
          <div
            class="diary-cover"
            style="background-color: ${color};"
          >
            <span class="diary-cover-icon">✧</span>
            <h3>${title}</h3>
            <span class="diary-cover-caption">
              A LITTLE BOOK OF MEMORIES
            </span>
          </div>

          <div class="diary-book-info">
            <h3>${title}</h3>
            <p>Created on ${date}</p>
            <span class="diary-open-hint">OPEN YOUR DIARY →</span>
          </div>
        </article>
      `;
    }).join("");

    diaryList.querySelectorAll(".diary-book").forEach(card => {
      const openDiary = () => {
        const diary = data.find(
          item => item.id === card.dataset.diaryId
        );

        if (diary) {
          showDiaryEditor(user, diary);
        }
      };

      card.addEventListener("click", openDiary);

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDiary();
        }
      });
    });

  } catch (error) {
    diaryList.innerHTML = `
      <p class="diary-error">${escapeHTML(error.message)}</p>
    `;
  }
}


// ==========================================
// DIARY EDITOR - ORIGINAL WORKING VERSION
// ==========================================

async function showDiaryEditor(user, diary) {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <section class="diaries-page">

      <header class="diaries-header">
        <button id="back-to-diaries">← Back to My Diaries</button>

        <p class="diaries-eyebrow">YOUR PRIVATE LITTLE SPACE</p>

        <h1>${escapeHTML(diary.title)} <span>✧</span></h1>

        <p>Write freely. These pages belong to you.</p>
      </header>

      <section class="diary-editor">

        <div class="editor-heading">
          <h2>Dear Diary,</h2>
          <span>✦ A NEW MEMORY</span>
        </div>

        <form id="entry-form">

          <input
            type="text"
            id="entry-title"
            placeholder="Give this memory a title..."
            maxlength="100"
            required
          />

          <textarea
            id="entry-content"
            required
            placeholder="Start writing your story here...

What happened today?
What made you smile?
What do you never want to forget?"
          ></textarea>

          <p id="entry-message"></p>

          <div class="editor-actions">
            <button type="button" id="clear-entry">Clear</button>

            <button type="submit" id="save-entry">
              Save this memory ✧
            </button>
          </div>

        </form>
      </section>

      <section class="saved-entries-section">

        <div class="section-heading">
          <div>
            <p class="section-eyebrow">YOUR LITTLE MOMENTS</p>
            <h2>Saved memories</h2>
          </div>
        </div>

        <div id="saved-entries">
          <p class="diary-loading">Loading your memories...</p>
        </div>

      </section>

    </section>
  `;

  const form = document.querySelector("#entry-form");
  const titleInput = document.querySelector("#entry-title");
  const contentInput = document.querySelector("#entry-content");
  const message = document.querySelector("#entry-message");
  const saveButton = document.querySelector("#save-entry");

  let editingEntryId = null;

  document.querySelector("#back-to-diaries")
    .addEventListener("click", () => showDiaries(user));

  document.querySelector("#clear-entry")
    .addEventListener("click", () => {
      form.reset();
      editingEntryId = null;
      saveButton.textContent = "Save this memory ✧";
      message.textContent = "";
    });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
      message.textContent = "Write a title and some memories first.";
      return;
    }

    saveButton.disabled = true;
    message.textContent = "Saving your memories... ✨";

    try {
      let result;

      if (editingEntryId) {
        result = await supabase
          .from("diary_entries")
          .update({
            title,
            content,
            updated_at: new Date().toISOString()
          })
          .eq("id", editingEntryId)
          .eq("diary_id", diary.id);

      } else {
        result = await supabase
          .from("diary_entries")
          .insert({
            diary_id: diary.id,
            title,
            content
          });
      }

      if (result.error) throw result.error;

      form.reset();
      editingEntryId = null;

      saveButton.textContent = "Save this memory ✧";
      message.textContent = "Your memory has been saved! ♡";

      await loadEntries(diary);

    } catch (error) {
      message.textContent = error.message;

    } finally {
      saveButton.disabled = false;
    }
  });

  await loadEntries(diary);

  document.querySelector("#saved-entries")
    .addEventListener("click", async event => {

      const editButton = event.target.closest(".edit-entry-button");
      const deleteButton = event.target.closest(".delete-entry-button");

      if (editButton) {
        const entry = await getEntry(
          editButton.dataset.entryId,
          diary.id
        );

        if (!entry) return;

        editingEntryId = entry.id;

        titleInput.value = entry.title;
        contentInput.value = entry.content;

        saveButton.textContent = "Update memory ✧";
        message.textContent = "Editing your memory ✨";

        titleInput.focus();
      }

      if (deleteButton) {
        const confirmed = confirm(
          "Are you sure you want to delete this memory?"
        );

        if (!confirmed) return;

        const { error } = await supabase
          .from("diary_entries")
          .delete()
          .eq("id", deleteButton.dataset.entryId)
          .eq("diary_id", diary.id);

        if (error) {
          alert(error.message);
          return;
        }

        if (editingEntryId === deleteButton.dataset.entryId) {
          form.reset();
          editingEntryId = null;
          saveButton.textContent = "Save this memory ✧";
        }

        await loadEntries(diary);
      }
    });
}


// ==========================================
// GET SINGLE ENTRY
// ==========================================

async function getEntry(entryId, diaryId) {
  const { data, error } = await supabase
    .from("diary_entries")
    .select("*")
    .eq("id", entryId)
    .eq("diary_id", diaryId)
    .single();

  if (error) {
    alert(error.message);
    return null;
  }

  return data;
}


// ==========================================
// LOAD SAVED ENTRIES
// ==========================================

async function loadEntries(diary) {
  const container = document.querySelector("#saved-entries");

  if (!container) return;

  try {
    const { data, error } = await supabase
      .from("diary_entries")
      .select("*")
      .eq("diary_id", diary.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      container.innerHTML = `
        <div class="diary-empty">
          <div>💌</div>
          <h2>No memories written yet.</h2>
          <p>Your first little story is waiting to be written.</p>
        </div>
      `;

      return;
    }

    container.innerHTML = data.map(entry => `
      <article class="saved-entry">

        <div>
          <h3>${escapeHTML(entry.title)}</h3>

          <p>
            ${new Date(entry.created_at).toLocaleDateString("en-IN")}
          </p>
        </div>

        <div class="saved-entry-actions">

          <button
            type="button"
            class="edit-entry-button"
            data-entry-id="${escapeHTML(entry.id)}"
          >
            Edit ✎
          </button>

          <button
            type="button"
            class="delete-entry-button"
            data-entry-id="${escapeHTML(entry.id)}"
          >
            Delete
          </button>

        </div>

      </article>
    `).join("");

  } catch (error) {
    container.innerHTML = `
      <p class="diary-error">${escapeHTML(error.message)}</p>
    `;
  }
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}
