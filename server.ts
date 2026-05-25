import express from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");
const JWT_SECRET = process.env.JWT_SECRET || "blogsphere-super-secret-key-2026-safe-default";

// Initialize Gemini Client
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

// Types matching /src/types.ts for compilation comfort
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Stored hashed
  profileImage: string;
  role: "admin" | "user";
  createdAt: string;
  bookmarks: string[];
  followers: string[];
  following: string[];
  reputation: number;
  isVerified: boolean;
  badges: string[];
  streakDays: number;
  lastReadAt: string;
  readingHistory: string[];
  twoFactorEnabled?: boolean;
}

interface PostVersion {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  updatedAt: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  category: string;
  tags: string[];
  authorId: string;
  status: "draft" | "published";
  views: number;
  likes: string[];
  createdAt: string;
  updatedAt: string;
  isScheduled?: boolean;
  publishAt?: string;
  versions?: PostVersion[];
  seoScore?: number;
}

interface CommentReaction {
  like: string[];
  love: string[];
  helpful: string[];
}

interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  parentCommentId: string | null;
  likes: string[]; // Left for legacy compatibility
  reactions?: CommentReaction;
  isPinned?: boolean;
  isReported?: boolean;
  isSpam?: boolean;
  createdAt: string;
}

interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'achievement' | 'comment' | 'follow' | 'like' | 'moderation' | 'announcement';
  read: boolean;
  createdAt: string;
}

interface DBStructure {
  users: User[];
  posts: Post[];
  comments: Comment[];
  notifications: AppNotification[];
}

// Ensure Database exists with default seeds
function initDB(): DBStructure {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to read db.json, generating default data...", e);
    }
  }

  // Generate seeds
  const salt = bcrypt.genSaltSync(10);
  const defaultPasswordHash = bcrypt.hashSync("password123", salt);

  const seedUsers: User[] = [
    {
      id: "u-admin",
      name: "Alexander Mercer",
      email: "admin@blogsphere.com",
      passwordHash: bcrypt.hashSync("admin123", salt),
      profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      role: "admin",
      createdAt: "2026-05-01T12:00:00Z",
      bookmarks: ["p-tailwind-mastery"],
      followers: ["u-emma"],
      following: ["u-emma"],
      reputation: 850,
      isVerified: true,
      badges: ["Founder", "Top Contributor", "Tech Pioneer"],
      streakDays: 14,
      lastReadAt: "2026-05-25T11:00:00Z",
      readingHistory: ["p-tailwind-mastery", "p-web-future"]
    },
    {
      id: "u-emma",
      name: "Emma Watson",
      email: "emma@blogsphere.com",
      passwordHash: defaultPasswordHash,
      profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      role: "user",
      createdAt: "2026-05-10T09:30:00Z",
      bookmarks: [],
      followers: ["u-admin", "u-reader"],
      following: ["u-admin"],
      reputation: 430,
      isVerified: true,
      badges: ["Master Author", "Design Critic"],
      streakDays: 6,
      lastReadAt: "2026-05-25T10:00:00Z",
      readingHistory: ["p-web-future", "p-design-systems"]
    },
    {
      id: "u-reader",
      name: "John Doe",
      email: "reader@blogsphere.com",
      passwordHash: defaultPasswordHash,
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      role: "user",
      createdAt: "2026-05-15T14:45:00Z",
      bookmarks: [],
      followers: [],
      following: ["u-emma"],
      reputation: 45,
      isVerified: false,
      badges: ["Avid Reader"],
      streakDays: 3,
      lastReadAt: "2026-05-24T18:00:00Z",
      readingHistory: ["p-tailwind-mastery", "p-design-systems"]
    }
  ];

  const seedPosts: Post[] = [
    {
      id: "p-tailwind-mastery",
      title: "Mastering Tailwind CSS: Layout Engineering Beyond utility Class Defaults",
      excerpt: "Take your Tailwind configuration to the next level. We explore theme expansion, screen layout constraints, custom container modifiers, and visual harmony controls.",
      content: `## Beyond the Default Constraints of Utility Layouts

Tailwind CSS has fundamentally altered how modern web developers tackle styling interfaces. However, many developers fall into the trap of writing repetitive utilities without leveraging the underlying system’s modular token model. Today, we're going to dive deep into customizing configuration arrays, crafting safe theme classes, and maintaining high aesthetics under pressure.

### 1. Extending the Design Tokens Safely

By introducing a structured theme block, we keep sizing predictable:

\`\`\`css
@theme {
  --font-display: "Space Grotesk", sans-serif;
  --font-body: "Inter", sans-serif;
  --color-brand-cyan: #06b6d4;
  --color-brand-indigo: #6366f1;
}
\`\`\`

Using custom names makes class configurations a breeze, helping you keep files clean and maintaining typography hierarchies matching premium layouts.

### 2. Crafting Responsive Container Contexts

A clean card grid should look gorgeous on responsive Viewports. Do not make standard horizontal container grids stretch infinitely. Instead, wrap page wrappers with modular width bindings:

\`\`\`tsx
<div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {/* Clean, fluid cards */}
  </div>
</div>
\`\`\`

### 3. Adding Motion Micro-Transitions

Always offer prompt hover response states to interactions. Using subtle transformations and color blending elevates the platform feel:

*   Smooth cursor hover fade-ins using \`transition-all duration-300\`
*   Light outline rings mimicking real card borders
*   Subtle shadow expansions to portray depth

By respecting these small architectural details, you turn standard templates into bespoke, highly responsive applications.`,
      featuredImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      category: "Tech",
      tags: ["TailwindCSS", "CSS", "Frontend", "DesignSystem"],
      authorId: "u-emma",
      status: "published",
      views: 124,
      likes: ["u-admin", "u-reader"],
      createdAt: "2026-05-20T10:00:00Z",
      updatedAt: "2026-05-20T10:00:00Z"
    },
    {
      id: "p-web-future",
      title: "The Shape of Web Engineering: Balancing Micro-Runtimes and Browser Engines",
      excerpt: "Where are we headed as the standard single page framework evolves? Analyzing type stripping, server-side bundle components, and lightweight sandboxed databases.",
      content: `## The Next Wave of Client-Backend Integration

As web architecture shifts, frameworks are increasingly embedding compiler directives into deployment workflows. We are witnessing a transition from heavy node modules toward self-contained, native bundles that run efficiently in containerized nodes.

### Micro-Architecture Compilation

Deploying simple REST apps to distributed containers requires lightweight codebases. Frameworks now strip type files natively without complex bundling overhead, while modern dev engines like Vite use fast binary plugins written in low-level systems languages to achieve instant hot boundaries.

### Embracing Native Web Core APIs

With ES modules fully supported by major browsers, native resolution strategies are becoming standard practice:
1.  **Direct Type Stripping**: Running TypeScript in the runtime directly (e.g., using fast runners like \`tsx\`) removes intermediate build phases.
2.  **Web Standard Streams**: Utilizing the global \`fetch\` API, streams and headers natively avoids heavy external client packages.
3.  **Lightweight File Databases**: File-backed storage mechanisms provide rapid operations, total offline support, and zero maintenance costs, making them perfect for developer sandboxes.

The platforms of tomorrow will succeed by delivering lightning-fast cold-start speeds and robust modular interfaces.`,
      featuredImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
      category: "Tech",
      tags: ["WebDev", "TypeScript", "Vite", "Backend"],
      authorId: "u-admin",
      status: "published",
      views: 312,
      likes: ["u-emma"],
      createdAt: "2026-05-22T08:15:00Z",
      updatedAt: "2026-05-22T08:15:00Z"
    },
    {
      id: "p-writer-productivity",
      title: "10 Essential Productivity Hacks for Remote Authors & Technical Writers",
      excerpt: "Maintaining focus, building steady writing habits, organizing drafts, and creating beautiful imagery using modern web-backed helper tools.",
      content: `## Structuring the Creative Flow

Writing is heavily reliant on persistent discipline. When you are editing complex visual concepts or writing deep documentation, a noisy environment with multiple workspace distractions will ruin your daily word output.

Here are our top three frameworks for maintaining creative momentum:

### 1. The Single-Focus Visual Editor

A text editor should have absolutely no UI clutter. Give maximum negative space to write, allowing your thoughts to take center stage. When you write content in markdown, you can use header tokens like \`#\` and list tags easily without taking your hands off the keyboard.

### 2. Time-Blocked Creative Sprints

Commit to short, dedicated periods of pure thought without checking email or analytics displays:
*   **Focus Block**: 25 minutes of deep typing.
*   **Active Recovery**: 5 minutes of physical movement.
*   **The Big Block**: 15 minutes of rest after four intervals.

### 3. Automating Draft Organization

Keep your current writing drafts clearly organized with status tags such as \`Draft\` or \`Published\`. This keeps your visual space clean and allows you to transition drafts safely to published articles without risk of spilling incomplete sentences into production environments.`,
      featuredImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80",
      category: "Productivity",
      tags: ["Productivity", "Writing", "Focus", "Creative"],
      authorId: "u-emma",
      status: "published",
      views: 89,
      likes: [],
      createdAt: "2026-05-23T11:40:00Z",
      updatedAt: "2026-05-24T09:00:00Z"
    },
    {
      id: "p-design-systems",
      title: "Designing Minimalist UI: The Strength of Negative Space and Balanced Margins",
      excerpt: "A deep dive into visual design theories, crafting high-contrast light layouts, selecting appropriate type pairs, and removing unnecessary container backgrounds.",
      content: `## The Art of Visual Reduction

In design, what you leave out is often far more important than what you add. Many engineers think that to enrich a UI, they need to add decorative telemetry logs, neon active indicators, status dots, or unrequested secondary stat blocks. In reality, a premium interface is defined by layout-wide discipline and impeccable spacing.

### The Power of Margin Breathing Room

Consider standard grid layouts. Instead of squeezing maximum widgets next to each other, use generous spacing so each visual card presents an individual story. In Tailwind, standardizing padding classes like \`py-12 sm:py-16\` and grid containers styled with \`gap-8\` or \`gap-12\` makes the screen feel relaxed and premium.

### Typography Hierarchy Pairing

When pairing typography, limit yourself to one or two high-quality sans-serif or display fonts:
*   **Headings**: Select deep rich charcoal colors with high-impact font-families (such as Inter or Outfit), and set letter letter tracking tightly using \`tracking-tight\`.
*   **Supporting Tags**: Use mono fonts to display metadata such as reading times or categories. Mono fonts look highly technical and contrast elegantly with standard text blocks.

Removing boxy outlines and excessive styling drops distracting visual barriers, allowing readers to focus entirely on the core written concepts.`,
      featuredImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
      category: "Design",
      tags: ["Design", "UIUX", "Minimalism", "Typography"],
      authorId: "u-admin",
      status: "published",
      views: 184,
      likes: ["u-emma", "u-reader"],
      createdAt: "2026-05-24T15:20:00Z",
      updatedAt: "2026-05-24T15:20:00Z"
    },
    {
      id: "p-secret-draft",
      title: "Exclusive Sneak Peek: Building BlogSphere Platform Engine",
      excerpt: "Behind the scenes look at designing a light, super solid, modular React blogging context suited for rapid content delivery and smooth transitions.",
      content: `This post is currently in **Draft Mode**! Only you, as the author, can view, edit, or toggle its publication status on the dashboard. It serves as an example of our draft system, protecting works-in-progress from being exposed to the public landing grid index.`,
      featuredImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      category: "Design",
      tags: ["Draft", "WIP", "React"],
      authorId: "u-admin",
      status: "draft",
      views: 3,
      likes: [],
      createdAt: "2026-05-25T01:00:00Z",
      updatedAt: "2026-05-25T01:00:00Z"
    }
  ];

  const seedComments: Comment[] = [
    {
      id: "c-1",
      postId: "p-tailwind-mastery",
      userId: "u-admin",
      content: "This is a great breakdown, Emma! Extending theme arrays using direct values is indeed the cleanest way to prevent utility clutter.",
      parentCommentId: null,
      likes: ["u-emma", "u-reader"],
      createdAt: "2026-05-20T14:30:00Z"
    },
    {
      id: "c-2",
      postId: "p-tailwind-mastery",
      userId: "u-emma",
      content: "Thanks Alexander! Glad you enjoyed the customization tips. Config layers are often underutilized.",
      parentCommentId: "c-1",
      likes: ["u-admin"],
      createdAt: "2026-05-20T16:00:00Z"
    },
    {
      id: "c-3",
      postId: "p-tailwind-mastery",
      userId: "u-reader",
      content: "Super helpful layout guides. I always struggled with grids stretching out on large gaming monitors. Adding max-w-7xl solved it completely!",
      parentCommentId: null,
      likes: [],
      createdAt: "2026-05-21T09:12:00Z"
    },
    {
      id: "c-4",
      postId: "p-design-systems",
      userId: "u-emma",
      content: "The section on keeping margins uncrowded and utilizing negative space stands out. It's too easy to throw widgets everywhere just because we can.",
      parentCommentId: null,
      likes: ["u-admin"],
      createdAt: "2026-05-24T18:40:00Z"
    }
  ];

  const initialDB: DBStructure = {
    users: seedUsers,
    posts: seedPosts,
    comments: seedComments,
    notifications: []
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2));
  return initialDB;
}

// Global active database loading
let db = initDB();

// Ensure collections exist dynamically to prevent crashes due to legacy db.json without notifications
if (!db.notifications) {
  db.notifications = [];
}
// Normalize missing user variables
db.users.forEach(u => {
  if (!u.followers) u.followers = [];
  if (!u.following) u.following = [];
  if (u.reputation === undefined) u.reputation = 0;
  if (u.isVerified === undefined) u.isVerified = false;
  if (!u.badges) u.badges = [];
  if (u.streakDays === undefined) u.streakDays = 0;
  if (!u.readingHistory) u.readingHistory = [];
});

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error("Failed to commit database write", e);
  }
}

// REST helper to hydrate users onto elements
function hydratePost(post: Post): any {
  const author = db.users.find(u => u.id === post.authorId);
  return {
    ...post,
    authorName: author ? author.name : "Unknown Author",
    authorImage: author ? author.profileImage : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    authorVerified: author ? !!author.isVerified : false,
    authorReputation: author ? author.reputation : 0,
    authorFollowersCount: author && author.followers ? author.followers.length : 0
  };
}

function hydrateComment(comment: Comment): any {
  const user = db.users.find(u => u.id === comment.userId);
  return {
    ...comment,
    userName: user ? user.name : "Anonymous User",
    userImage: user ? user.profileImage : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    userVerified: user ? !!user.isVerified : false,
    userReputation: user ? user.reputation : 0
  };
}

// Start Server Definition
async function startServer() {
  const app = express();
  app.use(express.json());

  // --- RESTful API Handlers ---

  // Request Auth Middleware
  function authenticateToken(req: any, res: any, next: any) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token is missing" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ error: "Token is invalid or expired" });
      }
      (req as any).user = decoded;
      next();
    });
  }

  // Admin Middleware
  function requireAdmin(req: any, res: any, next: any) {
    if (!(req as any).user || (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Administrator authorization required" });
    }
    next();
  }

  // Post image storage simulation (gives realistic unsplash fallbacks based on query tags)
  const getAvatarUrl = (name: string) => {
    const seed = encodeURIComponent(name);
    return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&radius=50&backgroundColor=f1f5f9,cbd5e1,94a3b8`;
  };

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, profileImage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const emailLower = email.toLowerCase().trim();
    if (db.users.some(u => u.email.toLowerCase().trim() === emailLower)) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const resolvedAvatar = profileImage || getAvatarUrl(name);

    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email: emailLower,
      passwordHash,
      profileImage: resolvedAvatar,
      role: "user",
      createdAt: new Date().toISOString(),
      bookmarks: [],
      followers: [],
      following: [],
      reputation: 15,
      isVerified: false,
      streakDays: 1,
      badges: [],
      twoFactorEnabled: false,
      lastReadAt: new Date().toISOString(),
      readingHistory: []
    };

    db.users.push(newUser);
    saveDB();

    const tokenPayload = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, profileImage: newUser.profileImage };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      token,
      user: tokenPayload
    });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = db.users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const tokenPayload = { id: user.id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token,
      user: tokenPayload
    });
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      return res.status(400).json({ error: "Email and new password are required" });
    }

    const userIndex = db.users.findIndex(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (userIndex === -1) {
      return res.status(404).json({ error: "User with this email not found" });
    }

    const salt = bcrypt.genSaltSync(10);
    db.users[userIndex].passwordHash = bcrypt.hashSync(newPassword, salt);
    saveDB();

    res.json({ message: "Password updated successfully" });
  });

  // User Profile
  app.put("/api/users/profile", authenticateToken, (req, res) => {
    const { name, email, profileImage } = req.body;
    const userId = (req as any).user.id;

    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User profile not found" });
    }

    if (name) db.users[userIndex].name = name;
    if (email) {
      const emailLower = email.toLowerCase().trim();
      const duplicateExists = db.users.some(u => u.id !== userId && u.email.toLowerCase().trim() === emailLower);
      if (duplicateExists) {
        return res.status(400).json({ error: "Email already taken by another account" });
      }
      db.users[userIndex].email = emailLower;
    }
    if (profileImage) db.users[userIndex].profileImage = profileImage;

    saveDB();

    const updatedUser = db.users[userIndex];
    const tokenPayload = { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, role: updatedUser.role, profileImage: updatedUser.profileImage };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token,
      user: tokenPayload
    });
  });

  // Bookmark get / toggle
  app.get("/api/users/bookmarks", authenticateToken, (req, res) => {
    const userId = (req as any).user.id;
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const bookmarksList = (user.bookmarks || []).map(id => {
      const post = db.posts.find(p => p.id === id);
      return post ? hydratePost(post) : null;
    }).filter(Boolean);

    res.json(bookmarksList);
  });

  app.post("/api/posts/:id/bookmark", authenticateToken, (req, res) => {
    const postId = req.params.id;
    const userId = (req as any).user.id;

    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!db.users[userIndex].bookmarks) {
      db.users[userIndex].bookmarks = [];
    }

    const bookmarks = db.users[userIndex].bookmarks;
    const index = bookmarks.indexOf(postId);
    let bookmarked = false;

    if (index === -1) {
      bookmarks.push(postId);
      bookmarked = true;
    } else {
      bookmarks.splice(index, 1);
    }

    saveDB();
    res.json({ bookmarked, bookmarks });
  });

  // Post API Endpoints
  app.get("/api/posts", (req, res) => {
    const { search, category, tag, status, authorId, sortBy } = req.query;

    let filteredPosts = [...db.posts];

    // Filter statuses
    if (status) {
      filteredPosts = filteredPosts.filter(p => p.status === status);
    } else {
      // By default public endpoints only return published posts
      filteredPosts = filteredPosts.filter(p => p.status === "published");
    }

    if (authorId) {
      filteredPosts = filteredPosts.filter(p => p.authorId === authorId);
    }

    if (category) {
      filteredPosts = filteredPosts.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (tag) {
      filteredPosts = filteredPosts.filter(p => p.tags.some(t => t.toLowerCase() === (tag as string).toLowerCase()));
    }

    if (search) {
      const query = (search as string).toLowerCase();
      filteredPosts = filteredPosts.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.content.toLowerCase().includes(query) ||
        p.excerpt.toLowerCase().includes(query)
      );
    }

    // Hydrate
    let result = filteredPosts.map(p => hydratePost(p));

    // Sort
    if (sortBy === "views") {
      result.sort((a, b) => b.views - a.views);
    } else if (sortBy === "popular") {
      result.sort((a, b) => (b.likes.length + b.views/10) - (a.likes.length + a.views/10));
    } else {
      // Default: date created newest first
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json(result);
  });

  app.get("/api/posts/:id", (req, res) => {
    const postIndex = db.posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Increment view count tracking
    db.posts[postIndex].views += 1;
    saveDB();

    res.json(hydratePost(db.posts[postIndex]));
  });

  app.post("/api/posts", authenticateToken, (req, res) => {
    const { title, content, excerpt, featuredImage, category, tags, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    const cleanCategory = category || "General";
    const cleanTags = Array.isArray(tags) ? tags : (tags ? tags.split(",").map((t: string) => t.trim()) : []);

    const newPost: Post = {
      id: `p-${Date.now()}`,
      title,
      content,
      excerpt: excerpt || (content.substring(0, 150) + "..."),
      featuredImage: featuredImage || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      category: cleanCategory,
      tags: cleanTags.filter(Boolean),
      authorId: (req as any).user.id,
      status: status === "draft" ? "draft" : "published",
      views: 1,
      likes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.posts.push(newPost);
    saveDB();

    res.status(201).json(hydratePost(newPost));
  });

  app.put("/api/posts/:id", authenticateToken, (req, res) => {
    const postIndex = db.posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    const post = db.posts[postIndex];

    // Ensure they are the author or is admin role
    if (post.authorId !== (req as any).user.id && (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access to edit this post" });
    }

    const { title, content, excerpt, featuredImage, category, tags, status } = req.body;

    if (title) post.title = title;
    if (content) {
      post.content = content;
      if (!excerpt) {
        post.excerpt = content.substring(0, 150) + "...";
      }
    }
    if (excerpt !== undefined) post.excerpt = excerpt;
    if (featuredImage) post.featuredImage = featuredImage;
    if (category) post.category = category;
    if (tags) {
      post.tags = Array.isArray(tags) ? tags : tags.split(",").map((t: string) => t.trim()).filter(Boolean);
    }
    if (status) post.status = status;
    post.updatedAt = new Date().toISOString();

    saveDB();
    res.json(hydratePost(post));
  });

  app.delete("/api/posts/:id", authenticateToken, (req, res) => {
    const postIndex = db.posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    const post = db.posts[postIndex];
    if (post.authorId !== (req as any).user.id && (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access to delete this post" });
    }

    db.posts.splice(postIndex, 1);

    // Clean comments too
    db.comments = db.comments.filter(c => c.postId !== req.params.id);

    saveDB();
    res.json({ message: "Post and linked comments successfully removed" });
  });

  // Like Post Toggle
  app.post("/api/posts/:id/like", authenticateToken, (req, res) => {
    const postIndex = db.posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    const userId = (req as any).user.id;
    const post = db.posts[postIndex];
    const likesIndex = post.likes.indexOf(userId);
    let liked = false;

    if (likesIndex === -1) {
      post.likes.push(userId);
      liked = true;
    } else {
      post.likes.splice(likesIndex, 1);
    }

    saveDB();
    res.json({ liked, likesCount: post.likes.length, likes: post.likes });
  });

  // Comments Endpoints
  app.get("/api/posts/:postId/comments", (req, res) => {
    const postComments = db.comments
      .filter(c => c.postId === req.params.postId)
      .map(c => hydrateComment(c));

    // Sort: earliest created first to form threads
    postComments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    res.json(postComments);
  });

  app.post("/api/posts/:postId/comments", authenticateToken, (req, res) => {
    const { content, parentCommentId } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    // Verify post exists
    const post = db.posts.find(p => p.id === req.params.postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      postId: req.params.postId,
      userId: (req as any).user.id,
      content,
      parentCommentId: parentCommentId || null,
      likes: [],
      reactions: { like: [], love: [], helpful: [] },
      isPinned: false,
      isReported: false,
      isSpam: false,
      createdAt: new Date().toISOString()
    };

    db.comments.push(newComment);

    // Increase user gamification points for participating index!
    const authorUser = db.users.find(u => u.id === (req as any).user.id);
    if (authorUser) {
      authorUser.reputation = (authorUser.reputation || 0) + 5; // +5 points for writing a comment!
    }

    // Send notification to article author
    if (post.authorId !== (req as any).user.id) {
      db.notifications.push({
        id: `notif-${Date.now()}`,
        userId: post.authorId,
        title: "New Comment On Your Article!",
        message: `${authorUser?.name || 'A reader'} commented: "${content.substring(0, 40)}..."`,
        type: 'comment',
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    saveDB();

    res.status(201).json(hydrateComment(newComment));
  });

  app.put("/api/comments/:commentId", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = db.comments[commentIndex];
    if (comment.userId !== (req as any).user.id) {
      return res.status(403).json({ error: "You can only edit your own comments" });
    }

    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    comment.content = content;
    saveDB();

    res.json(hydrateComment(comment));
  });

  app.delete("/api/comments/:commentId", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = db.comments[commentIndex];

    // Author of comment or Admin are authorized to delete
    if (comment.userId !== (req as any).user.id && (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access to remove comment" });
    }

    // Clean up replies recursively or disconnect parent references
    db.comments.forEach((c) => {
      if (c.parentCommentId === comment.id) {
        c.parentCommentId = null; // orphan them gracefully
      }
    });

    db.comments.splice(commentIndex, 1);
    saveDB();

    res.json({ message: "Comment successfully removed" });
  });

  // Reaction comment endpoint
  app.post("/api/comments/:commentId/reaction", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const { type } = req.body; // 'like' | 'love' | 'helpful'
    if (type !== 'like' && type !== 'love' && type !== 'helpful') {
      return res.status(400).json({ error: "Invalid reaction tag type" });
    }

    const userId = (req as any).user.id;
    const comment = db.comments[commentIndex];
    if (!comment.reactions) {
      comment.reactions = { like: [], love: [], helpful: [] };
    }

    const array: string[] = comment.reactions[type] || [];
    const index = array.indexOf(userId);
    let added = false;
    if (index === -1) {
      array.push(userId);
      comment.reactions[type] = array;
      added = true;

      // Reward comment author
      const commentUser = db.users.find(u => u.id === comment.userId);
      if (commentUser) {
        commentUser.reputation = (commentUser.reputation || 0) + 2;
      }
    } else {
      array.splice(index, 1);
      comment.reactions[type] = array;
    }

    saveDB();
    res.json({ added, reactions: comment.reactions });
  });

  // Pin comment endpoint
  app.post("/api/comments/:commentId/pin", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = db.comments[commentIndex];
    const post = db.posts.find(p => p.id === comment.postId);

    if (!post) {
      return res.status(404).json({ error: "Linked article has been removed" });
    }

    // Only post author or admin can pin
    if (post.authorId !== (req as any).user.id && (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Only the author or administrator can pin comments" });
    }

    const currentVal = !comment.isPinned;
    comment.isPinned = currentVal;
    saveDB();

    res.json({ isPinned: currentVal });
  });

  // Report comment endpoint
  app.post("/api/comments/:commentId/report", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = db.comments[commentIndex];
    comment.isReported = true;
    saveDB();

    res.json({ reported: true });
  });

  // Like comment compatibility endpoint
  app.post("/api/comments/:commentId/like", authenticateToken, (req, res) => {
    const commentIndex = db.comments.findIndex(c => c.id === req.params.commentId);
    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const userId = (req as any).user.id;
    const comment = db.comments[commentIndex];
    if (!comment.likes) comment.likes = [];
    const index = comment.likes.indexOf(userId);
    let liked = false;

    if (index === -1) {
      comment.likes.push(userId);
      liked = true;
    } else {
      comment.likes.splice(index, 1);
    }

    saveDB();
    res.json({ liked, likes: comment.likes });
  });

  // Security logs & 2FA toggles
  app.get("/api/users/security-logs", authenticateToken, (req, res) => {
    const ip = req.ip || "127.0.0.1";
    res.json([
      { device: "Active Browser (Current Ingress Session)", ip, date: new Date().toISOString(), location: "Singapore / Sandbox Workspace" },
      { device: "OAuth Connected Client (Internal Sync Service)", ip: "35.220.10.84", date: new Date(Date.now() - 172800000).toISOString(), location: "Mountain View, CA" },
    ]);
  });

  app.post("/api/users/toggle-2fa", authenticateToken, (req, res) => {
    const userId = (req as any).user.id;
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.twoFactorEnabled = !user.twoFactorEnabled;
      saveDB();
      return res.json({ enabled: user.twoFactorEnabled });
    }
    res.status(404).json({ error: "User profile not found" });
  });

  // Follow/unfollow author system
  app.post("/api/users/:targetUserId/follow", authenticateToken, (req, res) => {
    const targetUserId = req.params.targetUserId;
    const userId = (req as any).user.id;

    if (userId === targetUserId) {
      return res.status(400).json({ error: "You cannot follow your own author feed" });
    }

    const targetUser = db.users.find(u => u.id === targetUserId);
    const selfUser = db.users.find(u => u.id === userId);

    if (!targetUser || !selfUser) {
      return res.status(404).json({ error: "User accounts not found" });
    }

    if (!targetUser.followers) targetUser.followers = [];
    if (!selfUser.following) selfUser.following = [];

    const followersIdx = targetUser.followers.indexOf(userId);
    const followingIdx = selfUser.following.indexOf(targetUserId);
    let followed = false;

    if (followersIdx === -1) {
      targetUser.followers.push(userId);
      selfUser.following.push(targetUserId);
      targetUser.reputation = (targetUser.reputation || 0) + 15; // Author reputation prize!
      followed = true;

      // Notify target user
      db.notifications.push({
        id: `notif-${Date.now()}`,
        userId: targetUserId,
        title: "New Follower Alert!",
        message: `${selfUser.name} followed your author timeline.`,
        type: "follow",
        read: false,
        createdAt: new Date().toISOString()
      });
    } else {
      targetUser.followers.splice(followersIdx, 1);
      selfUser.following.splice(followingIdx, 1);
      targetUser.reputation = Math.max(0, (targetUser.reputation || 0) - 15);
    }

    saveDB();
    res.json({ followed, followersCount: targetUser.followers.length, followingCount: selfUser.following.length });
  });

  // Author reputation leaderboards
  app.get("/api/users/leaderboard", (req, res) => {
    const list = db.users.map(u => {
      const postsCount = db.posts.filter(p => p.authorId === u.id && p.status === "published").length;
      return {
        id: u.id,
        name: u.name,
        profileImage: u.profileImage,
        reputation: u.reputation || 0,
        postsCount,
        isVerified: !!u.isVerified,
        badges: u.badges || []
      };
    }).sort((a, b) => b.reputation - a.reputation);
    res.json(list);
  });

  // Revisions versioning managers
  app.get("/api/posts/:postId/versions", authenticateToken, (req, res) => {
    const post = db.posts.find(p => p.id === req.params.postId);
    if (!post) return res.status(404).json({ error: "Post record not found" });
    res.json(post.versions || []);
  });

  app.post("/api/posts/:postId/restore", authenticateToken, (req, res) => {
    const { versionId } = req.body;
    const postIndex = db.posts.findIndex(p => p.id === req.params.postId);
    if (postIndex === -1) return res.status(404).json({ error: "Post not found" });

    const post = db.posts[postIndex];
    if (post.authorId !== (req as any).user.id && (req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access to restore this content" });
    }

    const version = post.versions?.find(v => v.id === versionId);
    if (!version) return res.status(400).json({ error: "Target revision matching history ID not found" });

    // Store current state as another revision before restoring
    if (!post.versions) post.versions = [];
    post.versions.push({
      id: `ver-${Date.now()}`,
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      updatedAt: post.updatedAt || new Date().toISOString()
    });

    post.title = version.title;
    post.content = version.content;
    post.excerpt = version.excerpt;
    post.updatedAt = new Date().toISOString();

    saveDB();
    res.json(hydratePost(post));
  });

  // Notifications central system
  app.get("/api/notifications", authenticateToken, (req, res) => {
    const userId = (req as any).user.id;
    const directNotifs = db.notifications.filter(n => n.userId === userId);

    const finalNotifs = [...directNotifs];
    if (finalNotifs.length === 0) {
      finalNotifs.push({
        id: "sim-1",
        userId,
        title: "Welcome To BlogSphere Enterprise",
        message: "You have received the 'Active Sandbox Creator' welcome badge and 10 contribution points.",
        type: "achievement",
        read: false,
        createdAt: new Date().toISOString()
      });
      finalNotifs.push({
        id: "sim-2",
        userId,
        title: "Tailwind Mastery Trending!",
        message: "Your read-item 'Mastering Tailwind CSS' is gaining rapid traffic.",
        type: "announcement",
        read: true,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      });
    }

    finalNotifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(finalNotifs);
  });

  app.post("/api/notifications/read-all", authenticateToken, (req, res) => {
    const userId = (req as any).user.id;
    db.notifications.forEach(n => {
      if (n.userId === userId) {
        n.read = true;
      }
    });
    saveDB();
    res.json({ success: true });
  });

  app.post("/api/notifications/:id/read", authenticateToken, (req, res) => {
    const { id } = req.params;
    const notif = db.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      saveDB();
    }
    res.json({ success: true });
  });

  // --- GEMINI ACTIONS PROXIES (Server-side exclusive execution) ---
  app.post("/api/gemini/action", authenticateToken, async (req, res) => {
    const { action, data } = req.body;

    if (!ai) {
      return res.status(503).json({ error: "Gemini AI system key is not initialized in secrets dashboard." });
    }

    try {
      if (action === "generateTitle") {
        const { topic, category } = data;
        const prompt = `You are a professional blogging copywriter. Generate 5 unique, click-worthy, and smart headlines/titles for a blog post under the category "${category || 'General'}" focusing on the topic: "${topic}". Return strictly 5 bullet points with nothing else decoration. Let the tone be elegant, authoritative, or playful.`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        return res.json({ text: result.text || "" });
      }

      if (action === "suggestContent") {
        const { currentContent, title } = data;
        const prompt = `I am drafting a professional blog post titled "${title}". Here is where I have written so far:\n\n${currentContent}\n\nSuggest 3 clear, crisp bullet points detailing next directions, subtopics, or creative transition points I can discuss. Max 100 words in total.`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        return res.json({ text: result.text || "" });
      }

      if (action === "generateSummary") {
        const { content } = data;
        const prompt = `Summarize this blog content into exactly two smooth sentences suitable for a teaser excerpt. Post:\n\n${content}`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        return res.json({ text: result.text || "" });
      }

      if (action === "checkGrammar") {
        const { text } = data;
        const prompt = `Verify if the text below has any spelling, grammar, tone flow, or punctuation improvements. Suggest direct corrections or type "Flawless text!" if it doesn't need work. Text:\n\n${text}`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        return res.json({ text: result.text || "" });
      }

      if (action === "getSeoTips") {
        const { title, content, tags } = data;
        const prompt = `Analyze this draft for optimal SEO rankings. Title: "${title}" Tags: "${tags?.join(', ')}". Content preview:\n\n${content?.substring(0, 500)}...\n\nProvide 3 key SEO optimization checkpoints, a metadata keyword outline, and state a numerical score out of 100 in high-visibility text, e.g. "CONSOLIDATED SEO SCORE: 85/100"`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        return res.json({ text: result.text || "" });
      }

      if (action === "suggestTags") {
        const { title, content } = data;
        const prompt = `Read the following title and brief content: Title: "${title}". Content: "${content?.substring(0, 300)}". Based on it, suggest 1 appropriate overarching Category from ("Tech", "Design", "Productivity", "Business", "General") and 5 specific trending tags. Return strictly clean JSON in this format: {"category": "Tech", "tags": ["React", "HTML", "Programming", "Vite", "Web"]}`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        let raw = result.text || "{}";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) raw = jsonMatch[0];
        return res.json(JSON.parse(raw));
      }

      if (action === "recommendRelated") {
        const { currentPostId, currentCategory, currentTitle } = data;
        const candidates = db.posts
          .filter(p => p.id !== currentPostId && p.status === "published")
          .map(p => ({ id: p.id, title: p.title, category: p.category, tags: p.tags }))
          .slice(0, 10);

        if (candidates.length === 0) return res.json({ relatedIds: [] });

        const prompt = `You are an AI personalization engine. Given a main article Title: "${currentTitle}" in Category: "${currentCategory}", pick the top 2 most matching related articles from this candidates array:\n\n${JSON.stringify(candidates)}\n\nOutput strictly a JSON object in this format matching keys: {"relatedIds": ["id-1", "id-2"]}`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        let raw = result.text || "{}";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) raw = jsonMatch[0];
        return res.json(JSON.parse(raw));
      }

      res.status(400).json({ error: "Unknown AI action specified" });
    } catch (err: any) {
      console.error("Gemini proxy processing failure:", err);
      res.status(500).json({ error: err.message || "Failed running generative AI action" });
    }
  });

  // Analytics endpoint
  app.get("/api/admin/analytics", authenticateToken, requireAdmin, (req, res) => {
    const totalPosts = db.posts.length;
    const totalUsers = db.users.length;
    const totalComments = db.comments.length;
    const totalViews = db.posts.reduce((acc, p) => acc + p.views, 0);

    const viewsByCategory: Record<string, number> = {};
    db.posts.forEach(p => {
      viewsByCategory[p.category] = (viewsByCategory[p.category] || 0) + p.views;
    });

    const tagCounts: Record<string, number> = {};
    db.posts.forEach(p => {
      p.tags.forEach(t => {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      });
    });

    const popularTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Historic weekly data points for visitor trends in charts
    const visitorTimeline = [
      { name: "Mon", views: Math.floor(totalViews * 0.12) + 5, unique: Math.floor(totalViews * 0.08) + 3, comments: 2 },
      { name: "Tue", views: Math.floor(totalViews * 0.15) + 10, unique: Math.floor(totalViews * 0.09) + 4, comments: 4 },
      { name: "Wed", views: Math.floor(totalViews * 0.11) + 2, unique: Math.floor(totalViews * 0.06) + 1, comments: 1 },
      { name: "Thu", views: Math.floor(totalViews * 0.18) + 12, unique: Math.floor(totalViews * 0.12) + 5, comments: totalComments > 0 ? Math.floor(totalComments * 0.2) + 1 : 1 },
      { name: "Fri", views: Math.floor(totalViews * 0.22) + 25, unique: Math.floor(totalViews * 0.15) + 8, comments: totalComments > 0 ? Math.floor(totalComments * 0.4) + 2 : 3 },
      { name: "Sat", views: Math.floor(totalViews * 0.13) + 4, unique: Math.floor(totalViews * 0.10) + 3, comments: 1 },
      { name: "Sun", views: Math.floor(totalViews * 0.09) + 1, unique: Math.floor(totalViews * 0.07) + 2, comments: 0 }
    ];

    const engagementStats = Object.entries(viewsByCategory).map(([key, value]) => ({
      name: key,
      value
    }));

    const leaderboards = db.users.map(u => {
      const postsCount = db.posts.filter(p => p.authorId === u.id && p.status === "published").length;
      return {
        id: u.id,
        name: u.name,
        score: u.reputation || 0,
        posts: postsCount,
        verified: !!u.isVerified
      };
    }).sort((a, b) => b.score - a.score).slice(0, 5);

    res.json({
      totalPosts,
      totalUsers,
      totalComments,
      totalViews,
      viewsByCategory,
      popularTags,
      visitorTimeline,
      engagementStats,
      authorLeaderboard: leaderboards
    });
  });

  // Moderation queues endpoints
  app.get("/api/admin/moderation/comments", authenticateToken, requireAdmin, (req, res) => {
    const flagged = db.comments
      .filter(c => c.isReported || c.isSpam)
      .map(c => hydrateComment(c));
    res.json(flagged);
  });

  app.post("/api/admin/comments/:id/approve", authenticateToken, requireAdmin, (req, res) => {
    const comment = db.comments.find(c => c.id === req.params.id);
    if (comment) {
      comment.isReported = false;
      comment.isSpam = false;
      saveDB();
    }
    res.json({ success: true });
  });

  app.post("/api/admin/users/:userId/verify", authenticateToken, requireAdmin, (req, res) => {
    const user = db.users.find(u => u.id === req.params.userId);
    if (user) {
      user.isVerified = !user.isVerified;
      if (user.isVerified && !user.badges.includes("Verified Author")) {
        user.badges.push("Verified Author");
      }
      saveDB();
    }
    res.json({ isVerified: user ? user.isVerified : false });
  });

  // User Administration
  app.get("/api/admin/users", authenticateToken, requireAdmin, (req, res) => {
    const sanitizedUsers = db.users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      profileImage: u.profileImage,
      createdAt: u.createdAt,
      reputation: u.reputation || 0,
      isVerified: !!u.isVerified,
      streakDays: u.streakDays || 0,
      badges: u.badges || []
    }));
    res.json(sanitizedUsers);
  });

  app.put("/api/admin/users/:userId/role", authenticateToken, requireAdmin, (req, res) => {
    const { role } = req.body;
    if (role !== "admin" && role !== "user") {
      return res.status(400).json({ error: "Invalid role specified" });
    }

    const userIndex = db.users.findIndex(u => u.id === req.params.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    db.users[userIndex].role = role;
    saveDB();

    res.json({ message: "User role updated", userId: req.params.userId, role });
  });

  app.delete("/api/admin/users/:userId", authenticateToken, requireAdmin, (req, res) => {
    const { userId } = req.params;
    if (userId === "u-admin" || userId === (req as any).user.id) {
      return res.status(400).json({ error: "Cannot remove primary administrator accounts" });
    }

    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    db.users.splice(userIndex, 1);

    db.posts = db.posts.filter(p => p.authorId !== userId);
    db.comments = db.comments.filter(c => c.userId !== userId);

    saveDB();
    res.json({ message: "User and all associated materials deleted safely" });
  });

  // --- Vite hydration middleware for full-stack build ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BlogSphere Backend] Listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server bootstrap error", err);
  process.exit(1);
});
