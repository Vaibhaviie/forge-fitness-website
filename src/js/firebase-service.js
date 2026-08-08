/**
 * FORGE - Firebase Services & Data Adapter Layer
 */

// Global database controller reference
window.dbService = {
  db: null,
  storage: null,
  auth: null,
  isInitialized: false,

  // Initialize service connections
  init() {
    // Keep a deep copy of original mock data for sandbox seeding resets
    this.mockDefaultData = JSON.parse(JSON.stringify(this.mockData));

    if (window.isFirebasePlaceholder()) {
      console.warn("FORGE: Operating in Sandbox mode with local mock database. Update config.js to connect actual Firebase services.");
      this.isInitialized = false;
      return;
    }

    try {
      firebase.initializeApp(window.firebaseConfig);
      this.db = firebase.firestore();
      this.storage = firebase.storage();
      this.auth = firebase.auth();
      this.isInitialized = true;
      console.log("FORGE: Firebase service layer initialized successfully.");
    } catch (err) {
      console.error("FORGE: Failed to connect Firebase SDK. Falling back to local sandbox:", err);
      this.isInitialized = false;
    }
  },

  /**
   * --- FIRESTORE READ QUERIES (Hero, Programs, Trainers, Gallery, etc.) ---
   */

  async fetchHero() {
    const cacheKey = 'forge_cache_hero';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.hero;
    try {
      const doc = await this.db.collection('settings').doc('hero').get();
      const data = doc.exists ? doc.data() : this.mockData.hero;
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Hero settings from Firestore:", err);
      return this.mockData.hero;
    }
  },

  async fetchPrograms() {
    const cacheKey = 'forge_cache_programs';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.programs;
    try {
      const snapshot = await this.db.collection('programs').orderBy('order', 'asc').get();
      const data = snapshot.empty ? this.mockData.programs : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Programs from Firestore:", err);
      return this.mockData.programs;
    }
  },

  async fetchTrainers() {
    const cacheKey = 'forge_cache_trainers';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.trainers;
    try {
      const snapshot = await this.db.collection('trainers').get();
      const data = snapshot.empty ? this.mockData.trainers : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Trainers from Firestore:", err);
      return this.mockData.trainers;
    }
  },

  async fetchGallery() {
    const cacheKey = 'forge_cache_gallery';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.gallery;
    try {
      const snapshot = await this.db.collection('gallery').get();
      const data = snapshot.empty ? this.mockData.gallery : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Gallery from Firestore:", err);
      return this.mockData.gallery;
    }
  },

  async fetchTestimonials() {
    const cacheKey = 'forge_cache_testimonials';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.testimonials;
    try {
      const snapshot = await this.db.collection('testimonials').get();
      const data = snapshot.empty ? this.mockData.testimonials : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Testimonials from Firestore:", err);
      return this.mockData.testimonials;
    }
  },

  async fetchMemberships() {
    const cacheKey = 'forge_cache_memberships';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.memberships;
    try {
      const snapshot = await this.db.collection('membership').orderBy('order', 'asc').get();
      const data = snapshot.empty ? this.mockData.memberships : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching Memberships from Firestore:", err);
      return this.mockData.memberships;
    }
  },

  async fetchFaqs() {
    const cacheKey = 'forge_cache_faqs';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.isInitialized) return this.mockData.faqs;
    try {
      const snapshot = await this.db.collection('faq').get();
      const data = snapshot.empty ? this.mockData.faqs : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (err) {
      console.error("Error fetching FAQs from Firestore:", err);
      return this.mockData.faqs;
    }
  },

  /**
   * --- FIRESTORE WRITE ACTIONS (Contact and Newsletter registrations) ---
   */

  async saveNewsletter(email) {
    if (!this.isInitialized) {
      if (!this.mockData.newsletter) this.mockData.newsletter = [];
      this.mockData.newsletter.push({
        id: 'mock_' + Date.now(),
        email,
        timestamp: new Date().toISOString()
      });
      console.log(`Sandbox: Saved newsletter subscription for ${email}`);
      return;
    }
    await this.db.collection('newsletter').add({
      email,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  },

  async saveContactInquiry(data) {
    if (!this.isInitialized) {
      if (!this.mockData.inquiries) this.mockData.inquiries = [];
      this.mockData.inquiries.push({
        id: 'mock_' + Date.now(),
        ...data,
        timestamp: new Date().toISOString()
      });
      console.log("Sandbox: Saved contact inquiry details:", data);
      return;
    }
    await this.db.collection('contact').add({
      ...data,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  },

  /**
   * --- DATABASE SEEDING UTILITY ---
   * Automatically populates the connected Firestore with complete defaults
   */
  async seedDatabase() {
    if (!this.isInitialized) {
      this.mockData = JSON.parse(JSON.stringify(this.mockDefaultData));
      console.log("FORGE: Sandbox local database reset to defaults.");
      return true;
    }

    try {
      // 1. Seed Hero settings
      await this.db.collection('settings').doc('hero').set(this.mockData.hero);

      // Helper to clear existing entries
      const clearCollection = async (colPath) => {
        const snap = await this.db.collection(colPath).get();
        const batch = this.db.batch();
        snap.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
      };

      // 2. Seed Programs
      await clearCollection('programs');
      for (const p of this.mockData.programs) {
        await this.db.collection('programs').add(p);
      }

      // 3. Seed Trainers
      await clearCollection('trainers');
      for (const t of this.mockData.trainers) {
        await this.db.collection('trainers').add(t);
      }

      // 4. Seed Gallery
      await clearCollection('gallery');
      for (const g of this.mockData.gallery) {
        await this.db.collection('gallery').add(g);
      }

      // 5. Seed Testimonials
      await clearCollection('testimonials');
      for (const t of this.mockData.testimonials) {
        await this.db.collection('testimonials').add(t);
      }

      // 6. Seed Memberships
      await clearCollection('membership');
      for (const m of this.mockData.memberships) {
        await this.db.collection('membership').add(m);
      }

      // 7. Seed FAQs
      await clearCollection('faq');
      for (const f of this.mockData.faqs) {
        await this.db.collection('faq').add(f);
      }

      console.log("FORGE: Firestore seeded successfully with premium defaults.");
      return true;
    } catch (err) {
      console.error("FORGE: Seeding failed:", err);
      throw err;
    }
  },

  /**
   * --- SANDBOX MOCK DATASET ---
   */
  mockData: {
    hero: {
      subtitle: "Built for Strength. Designed for Life.",
      title: "REDEFINE YOUR POTENTIAL.",
      image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2070&auto=format&fit=crop"
    },
    programs: [
      {
        order: 1,
        category: "METABOLIC + STRENGTH",
        tag: "PROTOCOL I",
        title: "ATHLETIC CONDITIONING",
        description: "High-output energy system development combining explosive lifting structures and multi-planar conditioning to maximize VO2 thresholds.",
        image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2070&auto=format&fit=crop"
      },
      {
        order: 2,
        category: "NEUROLOGICAL + MOBILITY",
        tag: "PROTOCOL II",
        title: "ATHLETIC YOGA",
        description: "Precision myofascial release, joint articulation, and deep somatic breathing to release chronic neurological tone.",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2020&auto=format&fit=crop"
      },
      {
        order: 3,
        category: "STRENGTH + PHYSIQUE",
        tag: "PROTOCOL III",
        title: "STRENGTH LAB",
        description: "Focused progressive resistance loading aiming at myofibrillar hypertrophy, mechanical tension, and lifting mechanics.",
        image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2070&auto=format&fit=crop"
      },
      {
        order: 4,
        category: "RESTORATION + PHYSIOLOGY",
        tag: "PROTOCOL IV",
        title: "RECOVERY SANCTUARY",
        description: "Contrast therapy, infrared heat sessions, hyperbaric oxygen chambers, and compression wear sequences to rapidly clear fatigue.",
        image: "https://images.unsplash.com/photo-1600881333168-2ef49b341f30?q=80&w=2070&auto=format&fit=crop"
      }
    ],
    trainers: [
      {
        name: "Marcus Thorne",
        role: "Director of Biomechanics",
        skills: ["Kinetic Profiling", "Olympic Lifting"],
        image: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=2070&auto=format&fit=crop"
      },
      {
        name: "Sophia Vance",
        role: "Somatic Movement Lead",
        skills: ["Myofascial Release", "Vinyasa Mechanics"],
        image: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=2070&auto=format&fit=crop"
      },
      {
        name: "David Chen",
        role: "Metabolic Dietetics",
        skills: ["Metabolic Rate Analysis", "Hypertrophy Dietetics"],
        image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop"
      }
    ],
    gallery: [
      { category: "spaces", title: "THE ATHLETIC GRID BASE", location: "+52.3702° N", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop" },
      { category: "training", title: "KINETIC CALIBRATION", location: "+31.9505° W", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop" },
      { category: "recovery", title: "INFRARED CONTRAST PLUNGE", location: "+23.1204° N", image: "https://images.unsplash.com/photo-1600881333168-2ef49b341f30?q=80&w=800&auto=format&fit=crop" },
      { category: "training", title: "SOMATIC MOBILITY FLOW", location: "+14.2801° S", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop" },
      { category: "spaces", title: "THE REFORM PILATES BAY", location: "+52.3702° N", image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1200&auto=format&fit=crop" },
      { category: "recovery", title: "COMPRESSION RESTORATION", location: "+40.7128° N", image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?q=80&w=800&auto=format&fit=crop" }
    ],
    testimonials: [
      { name: "Dr. Elena Rostova", title: "Cognitive Neuro-scientist", body: "The contrast therapy sequences combined with Thorne's biomechanical lifting protocols completely changed how I manage daily executive stress. It is a clinical approach to absolute luxury.", duration: "Member since '23" },
      { name: "Alexander Cole", title: "Venture Partner", body: "Bespoke is an understatement. The bi-weekly body fat DEXA scans and direct biometric tracking align my nutrition and load metrics perfectly. Unmatched in the wellness industry.", duration: "Member since '24" },
      { name: "Julian Vance", title: "Architectural Director", body: "FORGE is the only facility where training coaches, somatic guides, and diagnostic nutritionist specialists collaborate as a single channel. The physical progress is rapid.", duration: "Member since '25" }
    ],
    memberships: [
      { order: 1, name: "CORE TRAINING", tag: "01 / STRENGTH PROTOCOL", price: "250", features: ["Full facility access to The Athletic Grid", "4 Individual 1-on-1 coaching consultations", "Standard movement diagnostics profile", "Private locker & towel services"] },
      { order: 2, name: "TOTAL PERFORMANCE", tag: "02 / UNIFIED ECOSYSTEM", price: "450", isRecommended: true, features: ["Unlimited facility access to Grid & Yoga", "8 Individual 1-on-1 coaching consultations", "Complete bi-weekly metabolic diagnostics", "4 Contrast Recovery Suite sessions / month", "Customized nutritional blueprints"] },
      { order: 3, name: "BESPOKE SYSTEM", tag: "03 / FORGE ELITE", price: "800", features: ["24/7 keycard access to private VIP bays", "Unlimited 1-on-1 coaching & daily check-ins", "Blood diagnostic review & DNA mapping baselines", "Daily chef-prepared post-workout recovery meals", "Unlimited Infrared & Cold Plunge access"] }
    ],
    faqs: [
      { question: "How is FORGE different from a commercial luxury gym?", answer: "Unlike open commercial fitness venues, FORGE operates strictly around private, calibrated training protocols. We control floor capacity to ensure you never wait for space, and align every physical workout session with scientific biometric tracking and certified recovery protocols." },
      { question: "What diagnostics are included in the onboarding profiling?", answer: "Onboarding includes muscular mass and visceral fat assessment via clinical DEXA scans, resting metabolic rate checks (RMR baselines), kinetic movement screens for joint restrictions, and a diagnostic dietary blood panel review with certified dieticians." },
      { question: "Can I pause my membership during corporate travel?", answer: "Yes. All members receive standard travel holding allowances of up to 45 days per calendar year. During travel, you retain full access to remote biometric reviews and virtual daily protocol routines via the custom dashboard app." },
      { question: "Are training sessions strictly one-on-one?", answer: "Yes. All physical workout sessions in the Athletic Grid, recovery suites, and somatic pilates studios are private and scheduled 1-on-1 directly with your dedicated human performance biomechanist." }
    ],
    inquiries: [],
    newsletter: []
  }
};

// Auto-run adapter initialization
window.dbService.init();
