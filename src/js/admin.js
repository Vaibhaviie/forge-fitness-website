/**
 * FORGE - Admin Dashboard Controller Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  lucide.createIcons();
  
  // Set up Admin application controller
  initAdminApp();
});

function initAdminApp() {
  const loginContainer = document.getElementById('login-container');
  const dashboardContainer = document.getElementById('dashboard-container');
  const loginForm = document.getElementById('admin-login-form');
  const errorMsg = document.getElementById('login-error-msg');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const seedBtn = document.getElementById('seed-db-btn');

  let activeTab = 'settings';
  let currentUser = null;

  // Initialize view checks
  checkAuthState();

  /**
   * --- 1. SESSION MANAGEMENT & LOGINS ---
   */

  function checkAuthState() {
    if (!window.dbService.isInitialized) {
      // Sandbox Mode: Check session storage for simulated user
      const isLogged = sessionStorage.getItem('admin_logged') === 'true';
      if (isLogged) {
        currentUser = { email: 'admin@forge.wellness' };
        showDashboard();
      } else {
        showLogin();
      }
      return;
    }

    // Firebase Mode: Listen to real auth states
    window.dbService.auth.onAuthStateChanged((user) => {
      if (user) {
        currentUser = user;
        showDashboard();
      } else {
        showLogin();
      }
    });
  }

  function showLogin() {
    loginContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
    sessionStorage.removeItem('admin_logged');
  }

  function showDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    
    // Default load active panel
    switchTab(activeTab);
  }

  // Handle Authentication submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    errorMsg.classList.add('hidden');

    if (!window.dbService.isInitialized) {
      // Sandbox auth rules
      if (email === 'admin@forge.wellness' && password === 'password') {
        sessionStorage.setItem('admin_logged', 'true');
        currentUser = { email };
        showDashboard();
      } else {
        errorMsg.textContent = "Invalid sandbox credentials. Use admin@forge.wellness / password.";
        errorMsg.classList.remove('hidden');
      }
      return;
    }

    // Real Firebase Auth
    try {
      const submitBtn = document.getElementById('login-submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = "Authenticating...";
      
      await window.dbService.auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      console.error(err);
      errorMsg.textContent = err.message || "Failed to authenticate.";
      errorMsg.classList.remove('hidden');
    } finally {
      const submitBtn = document.getElementById('login-submit-btn');
      submitBtn.disabled = false;
      submitBtn.textContent = "Authenticate";
    }
  });

  // End Auth Session
  logoutBtn.addEventListener('click', async () => {
    if (!window.dbService.isInitialized) {
      currentUser = null;
      showLogin();
      return;
    }

    try {
      await window.dbService.auth.signOut();
    } catch (err) {
      console.error("Sign out error:", err);
    }
  });

  // Seed Database button listener
  seedBtn.addEventListener('click', async () => {
    if (!confirm("Are you sure you want to seed the database? This will reset all Firestore collections to brand defaults.")) return;
    
    seedBtn.disabled = true;
    seedBtn.textContent = "Seeding...";
    
    try {
      const success = await window.dbService.seedDatabase();
      if (success) {
        sessionStorage.clear(); // Clear all query caches on seeding
        window.showToast("Firestore database seeded successfully!");
        // Refresh active workspace view
        switchTab(activeTab);
      }
    } catch (err) {
      window.showToast("Failed to seed database.", "error");
    } finally {
      seedBtn.disabled = false;
      seedBtn.textContent = "Seed Database";
    }
  });

  /**
   * --- 2. SIDEBAR TAB BINDINGS ---
   */

  const tabs = document.querySelectorAll('.nav-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Toggle button styling
      tabs.forEach(t => {
        t.classList.remove('bg-forge-primary', 'text-white');
        t.classList.add('text-forge-secondary', 'hover:bg-forge-bg', 'hover:text-forge-primary');
      });
      tab.classList.add('bg-forge-primary', 'text-white');
      tab.classList.remove('text-forge-secondary', 'hover:bg-forge-bg', 'hover:text-forge-primary');

      const targetTab = tab.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  function switchTab(tabName) {
    activeTab = tabName;
    
    // Toggle active panels visible
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.add('hidden'));
    const targetPanel = document.getElementById(`panel-${tabName}`);
    if (targetPanel) targetPanel.classList.remove('hidden');

    // Fetch and load panel records
    loadPanelData(tabName);
  }

  /**
   * --- 3. DYNAMIC CRUD WORKSPACES ---
   */

  async function loadPanelData(panelType) {
    switch (panelType) {
      case 'settings':
        const heroData = await window.dbService.fetchHero();
        document.getElementById('edit-hero-subtitle').value = heroData.subtitle;
        document.getElementById('edit-hero-title').value = heroData.title;
        document.getElementById('edit-hero-image').value = heroData.image;
        break;

      case 'programs':
        const programs = await window.dbService.fetchPrograms();
        renderProgramsDashboard(programs);
        break;

      case 'trainers':
        const trainers = await window.dbService.fetchTrainers();
        renderTrainersDashboard(trainers);
        break;

      case 'gallery':
        const gallery = await window.dbService.fetchGallery();
        renderGalleryDashboard(gallery);
        break;

      case 'inquiries':
        renderInquiriesDashboard();
        break;
    }
    // Update newly rendered icons
    lucide.createIcons();
  }

  // Save Hero settings
  const heroForm = document.getElementById('hero-settings-form');
  heroForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      subtitle: document.getElementById('edit-hero-subtitle').value.trim(),
      title: document.getElementById('edit-hero-title').value.trim(),
      image: document.getElementById('edit-hero-image').value.trim()
    };

    try {
      if (!window.dbService.isInitialized) {
        window.dbService.mockData.hero = data;
        window.showToast("Sandbox: Hero settings saved locally!");
      } else {
        await window.dbService.db.collection('settings').doc('hero').set(data);
        window.showToast("Firestore settings saved successfully!");
      }
      sessionStorage.removeItem('forge_cache_hero'); // Clear specific hero cache
    } catch (err) {
      console.error(err);
      window.showToast("Failed to save settings.", "error");
    }
  });

  /**
   * --- RENDER SUB-METHODS ---
   */

  function renderProgramsDashboard(items) {
    const list = document.getElementById('admin-programs-list');
    list.innerHTML = items.map(p => `
      <div class="bg-white border border-forge-border/40 p-6 rounded-3xl flex justify-between gap-6 shadow-sm">
        <div class="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-forge-border/40">
          <img src="${p.image}" class="w-full h-full object-cover">
        </div>
        <div class="flex-grow">
          <span class="text-[9px] font-bold text-forge-accent uppercase tracking-widest block">${p.tag} // ${p.category}</span>
          <h3 class="text-base font-bold text-forge-primary mt-1">${p.title}</h3>
          <p class="text-forge-secondary text-[11px] leading-relaxed mt-2 line-clamp-2">${p.description}</p>
        </div>
        <button onclick="deleteEntry('programs', '${p.id || p.title}')" class="w-10 h-10 rounded-full bg-red-500/5 hover:bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 transition-colors">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    `).join('');
  }

  function renderTrainersDashboard(items) {
    const list = document.getElementById('admin-trainers-list');
    list.innerHTML = items.map(t => `
      <div class="bg-white border border-forge-border/40 p-6 rounded-3xl flex flex-col justify-between shadow-sm">
        <div class="aspect-[4/3] rounded-2xl overflow-hidden border border-forge-border/30 mb-4">
          <img src="${t.image}" class="w-full h-full object-cover">
        </div>
        <div class="flex-grow mb-4">
          <h3 class="text-base font-bold text-forge-primary">${t.name}</h3>
          <p class="text-xs text-forge-accent uppercase tracking-widest font-bold mt-1">${t.role}</p>
          <div class="flex flex-wrap gap-1 mt-3">
            ${t.skills.map(s => `<span class="text-[9px] bg-forge-bg px-2 py-0.5 rounded-full border border-forge-border/30 text-forge-secondary font-semibold">${s}</span>`).join('')}
          </div>
        </div>
        <button onclick="deleteEntry('trainers', '${t.id || t.name}')" class="w-full py-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-500 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors">
          <i data-lucide="trash-2" class="w-4.5 h-4.5"></i> Delete Expert
        </button>
      </div>
    `).join('');
  }

  function renderGalleryDashboard(items) {
    const list = document.getElementById('admin-gallery-list');
    list.innerHTML = items.map(g => `
      <div class="bg-white border border-forge-border/40 p-4 rounded-3xl flex flex-col justify-between shadow-sm relative group">
        <div class="aspect-square rounded-2xl overflow-hidden border border-forge-border/30 relative">
          <img src="${g.image}" class="w-full h-full object-cover">
          <button onclick="deleteEntry('gallery', '${g.id || g.title}')" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-red-500 hover:text-white text-red-500 flex items-center justify-center shadow transition-all duration-300">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="pt-3">
          <span class="text-[8px] font-bold text-forge-accent uppercase tracking-widest">${g.category}</span>
          <h4 class="text-xs font-bold text-forge-primary mt-0.5 line-clamp-1">${g.title}</h4>
        </div>
      </div>
    `).join('');
  }

  async function renderInquiriesDashboard() {
    const list = document.getElementById('admin-inquiries-list');
    
    if (!window.dbService.isInitialized) {
      const mockInquiries = window.dbService.mockData.inquiries || [];
      if (!mockInquiries.length) {
        list.innerHTML = `
          <div class="bg-white border border-forge-border/40 p-8 rounded-3xl text-center text-forge-secondary shadow-sm">
            <i data-lucide="info" class="w-8 h-8 mx-auto text-forge-accent mb-3"></i>
            <h3 class="text-sm font-bold uppercase tracking-wider text-forge-primary">No inquiries found</h3>
            <p class="text-xs max-w-sm mx-auto leading-relaxed mt-1">Submit the Contact Intake Form on the landing page to see submissions show up here dynamically!</p>
          </div>
        `;
        lucide.createIcons();
        return;
      }

      list.innerHTML = mockInquiries.map(d => {
        const date = new Date(d.timestamp).toLocaleString();
        return `
          <div class="bg-white border border-forge-border/40 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
            <div class="flex justify-between items-start border-b border-forge-border/60 pb-3">
              <div>
                <h3 class="text-base font-bold text-forge-primary">${d.name}</h3>
                <a href="mailto:${d.email}" class="text-xs text-forge-accent font-bold">${d.email}</a>
              </div>
              <span class="text-[10px] text-forge-secondary font-medium">${date}</span>
            </div>
            <div>
              <span class="text-[9px] font-bold text-forge-accent uppercase tracking-widest">Protocol Focus</span>
              <p class="text-xs text-forge-primary uppercase font-bold mt-0.5">${d.protocol}</p>
            </div>
            <div>
              <span class="text-[9px] font-bold text-forge-secondary uppercase tracking-widest">Client Goals Description</span>
              <p class="text-xs text-forge-secondary leading-relaxed mt-1 font-medium">${d.goals}</p>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    try {
      const snap = await window.dbService.db.collection('contact').orderBy('timestamp', 'desc').get();
      if (snap.empty) {
        list.innerHTML = `
          <div class="bg-white border border-forge-border/40 p-8 rounded-3xl text-center text-forge-secondary shadow-sm">
            <h3 class="text-sm font-bold uppercase tracking-wider text-forge-primary">No inquiries found</h3>
          </div>
        `;
        return;
      }

      list.innerHTML = snap.docs.map(doc => {
        const d = doc.data();
        const date = d.timestamp ? new Date(d.timestamp.seconds * 1000).toLocaleString() : 'N/A';
        return `
          <div class="bg-white border border-forge-border/40 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
            <div class="flex justify-between items-start border-b border-forge-border/60 pb-3">
              <div>
                <h3 class="text-base font-bold text-forge-primary">${d.name}</h3>
                <a href="mailto:${d.email}" class="text-xs text-forge-accent font-bold">${d.email}</a>
              </div>
              <span class="text-[10px] text-forge-secondary font-medium">${date}</span>
            </div>
            <div>
              <span class="text-[9px] font-bold text-forge-accent uppercase tracking-widest">Protocol Focus</span>
              <p class="text-xs text-forge-primary uppercase font-bold mt-0.5">${d.protocol}</p>
            </div>
            <div>
              <span class="text-[9px] font-bold text-forge-secondary uppercase tracking-widest">Client Goals Description</span>
              <p class="text-xs text-forge-secondary leading-relaxed mt-1 font-medium">${d.goals}</p>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      console.error(err);
      list.innerHTML = `<p class="text-red-500 text-xs">Failed to load inquiries list.</p>`;
    }
  }

  /**
   * --- 4. CRUD DIALOGS / POP-UP HANDLERS ---
   */

  window.deleteEntry = async function(collectionPath, id) {
    if (!confirm(`Are you sure you want to delete this ${collectionPath.slice(0, -1)}?`)) return;

    try {
      if (!window.dbService.isInitialized) {
        // Sandbox mock deletion
        const idx = window.dbService.mockData[collectionPath].findIndex(x => (x.id === id || x.title === id || x.name === id));
        if (idx !== -1) window.dbService.mockData[collectionPath].splice(idx, 1);
        window.showToast("Sandbox: Deleted successfully!");
      } else {
        await window.dbService.db.collection(collectionPath).doc(id).delete();
        window.showToast("Deleted successfully from Firestore!");
      }
      sessionStorage.removeItem('forge_cache_' + collectionPath); // Clear specific query cache
      // Reload active tab
      switchTab(activeTab);
    } catch (err) {
      console.error(err);
      window.showToast("Deletion failed.", "error");
    }
  };

  const modal = document.getElementById('crud-modal');
  const modalTitle = document.getElementById('modal-title');
  const crudForm = document.getElementById('crud-form');

  window.openAddForm = function(type) {
    modalTitle.textContent = `ADD NEW ${type.toUpperCase()}`;
    modal.classList.remove('hidden');

    let fieldsHTML = '';
    let prefix = '';

    if (type === 'program') {
      prefix = 'p';
      fieldsHTML = `
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Title</label>
          <input type="text" id="add-p-title" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Protocol Tag (e.g. PROTOCOL I)</label>
          <input type="text" id="add-p-tag" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Category Focus</label>
          <input type="text" id="add-p-cat" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Description</label>
          <textarea id="add-p-desc" rows="3" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium resize-none"></textarea>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Image Source</label>
          <div class="flex gap-2">
            <input type="url" id="add-p-img" placeholder="Paste image URL..." class="flex-grow px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
            <label class="px-5 py-3.5 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-2 select-none shrink-0 active:scale-95 focus-within:ring-2 focus-within:ring-forge-accent focus-within:ring-offset-2">
              <i data-lucide="upload" class="w-4 h-4"></i> Upload
              <input type="file" id="add-p-file" accept="image/*" class="hidden">
            </label>
          </div>
          <span id="file-upload-status" class="text-[10px] text-forge-accent font-bold uppercase tracking-wider mt-1 hidden">File attached</span>
        </div>
        <button type="submit" id="crud-submit-btn" class="py-4 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 mt-2 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-forge-accent focus:ring-offset-2">
          Add Protocol
        </button>
      `;
    } else if (type === 'trainer') {
      prefix = 't';
      fieldsHTML = `
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Name</label>
          <input type="text" id="add-t-name" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Role Title</label>
          <input type="text" id="add-t-role" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Specialty Skills (comma separated)</label>
          <input type="text" id="add-t-skills" placeholder="Skill 1, Skill 2" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Image Source</label>
          <div class="flex gap-2">
            <input type="url" id="add-t-img" placeholder="Paste image URL..." class="flex-grow px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
            <label class="px-5 py-3.5 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-2 select-none shrink-0 active:scale-95 focus-within:ring-2 focus-within:ring-forge-accent focus-within:ring-offset-2">
              <i data-lucide="upload" class="w-4 h-4"></i> Upload
              <input type="file" id="add-t-file" accept="image/*" class="hidden">
            </label>
          </div>
          <span id="file-upload-status" class="text-[10px] text-forge-accent font-bold uppercase tracking-wider mt-1 hidden">File attached</span>
        </div>
        <button type="submit" id="crud-submit-btn" class="py-4 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 mt-2 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-forge-accent focus:ring-offset-2">
          Add Trainer
        </button>
      `;
    } else if (type === 'gallery') {
      prefix = 'g';
      fieldsHTML = `
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Title / Tag</label>
          <input type="text" id="add-g-title" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Coordinates/Location</label>
          <input type="text" id="add-g-loc" placeholder="+52.3702° N" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Category</label>
          <select id="add-g-cat" required class="px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium text-forge-secondary">
            <option value="spaces">Spaces</option>
            <option value="training">Training</option>
            <option value="recovery">Recovery</option>
          </select>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-bold uppercase tracking-widest text-forge-secondary">Image Source</label>
          <div class="flex gap-2">
            <input type="url" id="add-g-img" placeholder="Paste image URL..." class="flex-grow px-5 py-3.5 rounded-xl bg-forge-bg/30 border border-forge-border/60 focus:border-forge-accent outline-none text-xs font-medium">
            <label class="px-5 py-3.5 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-2 select-none shrink-0 active:scale-95 focus-within:ring-2 focus-within:ring-forge-accent focus-within:ring-offset-2">
              <i data-lucide="upload" class="w-4 h-4"></i> Upload
              <input type="file" id="add-g-file" accept="image/*" class="hidden">
            </label>
          </div>
          <span id="file-upload-status" class="text-[10px] text-forge-accent font-bold uppercase tracking-wider mt-1 hidden">File attached</span>
        </div>
        <button type="submit" id="crud-submit-btn" class="py-4 bg-forge-primary hover:bg-forge-accent text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 mt-2 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-forge-accent focus:ring-offset-2">
          Add Photo
        </button>
      `;
    }

    crudForm.innerHTML = fieldsHTML;
    lucide.createIcons();

    // File input listener updates
    const fileInput = document.getElementById(`add-${prefix}-file`);
    const urlInput = document.getElementById(`add-${prefix}-img`);
    const statusSpan = document.getElementById('file-upload-status');

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
          statusSpan.textContent = `Attached: ${fileInput.files[0].name}`;
          statusSpan.classList.remove('hidden');
          if (urlInput) {
            urlInput.disabled = true;
            urlInput.placeholder = "File attached, URL disabled";
            urlInput.value = "";
          }
        } else {
          statusSpan.classList.add('hidden');
          if (urlInput) {
            urlInput.disabled = false;
            urlInput.placeholder = "Paste image URL...";
          }
        }
      });
    }

    // Async helper to resolve files or URLs
    async function resolveImageField() {
      if (fileInput && fileInput.files.length) {
        const file = fileInput.files[0];
        
        if (!window.dbService.isInitialized) {
          // Sandbox Mode: Read file as data URL Base64
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        } else {
          // Real Firebase Storage upload
          const storageRef = window.dbService.storage.ref().child(`images/${Date.now()}_${file.name}`);
          const snapshot = await storageRef.put(file);
          return await snapshot.ref.getDownloadURL();
        }
      }
      return urlInput ? urlInput.value.trim() : '';
    }

    // Form submit capture
    crudForm.onsubmit = async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('crud-submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Processing Image...';

      let imageUrl = '';
      try {
        imageUrl = await resolveImageField();
        if (!imageUrl) {
          window.showToast("Please select a file or paste a URL.", "error");
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit';
          return;
        }
      } catch (err) {
        console.error("File processing failed:", err);
        window.showToast("Image upload failed.", "error");
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
        return;
      }

      let item = {};
      let colPath = '';

      if (type === 'program') {
        colPath = 'programs';
        item = {
          title: document.getElementById('add-p-title').value.trim(),
          tag: document.getElementById('add-p-tag').value.trim(),
          category: document.getElementById('add-p-cat').value.trim(),
          description: document.getElementById('add-p-desc').value.trim(),
          image: imageUrl,
          order: 99
        };
      } else if (type === 'trainer') {
        colPath = 'trainers';
        const skillsString = document.getElementById('add-t-skills').value;
        item = {
          name: document.getElementById('add-t-name').value.trim(),
          role: document.getElementById('add-t-role').value.trim(),
          skills: skillsString.split(',').map(s => s.trim()),
          image: imageUrl
        };
      } else if (type === 'gallery') {
        colPath = 'gallery';
        item = {
          title: document.getElementById('add-g-title').value.trim(),
          location: document.getElementById('add-g-loc').value.trim(),
          category: document.getElementById('add-g-cat').value,
          image: imageUrl
        };
      }

        try {
          submitBtn.textContent = 'Creating Entry...';
          if (!window.dbService.isInitialized) {
            window.dbService.mockData[colPath].push(item);
            window.showToast("Sandbox: Entry created locally!");
          } else {
            await window.dbService.db.collection(colPath).add(item);
            window.showToast("Created successfully in Firestore!");
          }
          sessionStorage.removeItem('forge_cache_' + colPath); // Clear specific query cache
          closeCrudModal();
          switchTab(activeTab);
      } catch (err) {
        console.error(err);
        window.showToast("Failed to create entry.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
      }
    };
  };

  window.closeCrudModal = function() {
    modal.classList.add('hidden');
    crudForm.innerHTML = '';
  };
}

/**
 * Premium Luxury Toast Notification system
 */
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-8 right-8 z-[9999] flex flex-col gap-3 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `px-6 py-4 rounded-2xl shadow-lg border border-forge-border bg-white text-forge-primary text-xs font-bold uppercase tracking-wider flex items-center gap-3 translate-y-8 opacity-0 transition-all duration-500 ease-out pointer-events-auto`;
  
  const icon = type === 'success' 
    ? '<i data-lucide="check-circle-2" class="w-4 h-4 text-forge-accent shrink-0"></i>' 
    : '<i data-lucide="alert-circle" class="w-4 h-4 text-red-500 shrink-0"></i>';

  toast.innerHTML = `
    ${icon}
    <span>${message}</span>
  `;
  container.appendChild(toast);
  lucide.createIcons();

  // Anim in
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-8', 'opacity-0');
  });

  // Anim out & remove
  setTimeout(() => {
    toast.classList.add('translate-y-8', 'opacity-0');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 4000);
}
window.showToast = showToast;

