# 🚀 NeonFlow Blog
> **The Modern, High-Performance Content Management System**

Welcome to **NeonFlow**, a state-of-the-art blogging platform built for performance, security, and a premium user experience. This project demonstrates how to build a production-ready application using the latest web technologies.

---

## 🧠 The Tech Stack: What & Why?

We didn't just pick random tools. Every library in this project was chosen for a specific reason to solve a specific problem. Here is the breakdown:

### 1. The Core Engine
-   **React 19**: The latest version of the world's most popular UI library. We use it for its component-based architecture, making code reusable and easy to maintain.
-   **TypeScript**: JavaScript with superpowers. It adds "types" to our code, which catches bugs *while we write* instead of when the user finds them. It makes the codebase robust and self-documenting.
-   **Vite**: The build tool. Unlike older tools (like Webpack) that take forever to start, Vite is instant. It makes development joyfully fast.

### 2. The Backend Powerhouse
-   **Supabase**: This is our "Backend-as-a-Service". Instead of spending weeks building a custom server, Supabase gives us:
    -   **PostgreSQL Database**: A powerful, industrial-strength database.
    -   **Authentication**: Secure login/signup flows (email/password).
    -   **Row Level Security (RLS)**: Database-level security rules that ensure users can only touch their own data.
    -   **Storage**: For uploading post images.

### 3. Styling & Aesthetics
-   **Tailwind CSS (v4)**: A utility-first CSS framework. Instead of writing separate `.css` files, we style directly in our components. It ensures consistency and makes the site look great on mobile automatically.
-   **Framer Motion**: The animation library. It powers the smooth page transitions, the "toast" notifications, and the interactive elements. It makes the app feel "alive" and premium.
-   **Lucide React**: A beautiful, consistent icon set. Lightweight and crisp on any screen.
-   **Three.js / React Three Fiber**: Used for the 3D visual effects on the landing page. It provides that "wow" factor that separates a standard blog from a modern experience.

### 4. Architecture & State
-   **React Router v7**: Handles navigation. It lets users switch pages instantly without the browser reloading the whole page (Single Page Application).
-   **Context API**: We use this for global state management (like `AuthContext` and `ToastContext`). It allows data (like "is the user logged in?") to be available anywhere in the app without passing props down manually.

---

## ✨ Key Features

### 🔐 Security & Authentication
-   **Role-Based Access Control (RBAC)**:
    -   **Admins**: Can do everything (manage users, settings, approve posts).
    -   **Editors**: Can manage content but not system settings.
    -   **Authors**: Can write posts but need approval.
-   **Terms & Ethics Flow**: New users *must* agree to a Code of Ethics before joining. This is enforced at the database level.

### 📝 Content Management
-   **Moderation Queue**: Posts don't go live immediately. They enter a "Pending" state where Admins review them.
-   **Soft Delete**: When a post is deleted, it's not gone forever. It's marked as "deleted" in the database, allowing for recovery if needed.
-   **Rich Text Editing**: Authors can write posts using Markdown.

### ⚡ Performance
-   **Optimistic UI**: The app feels instant because we update the screen *before* the server responds.
-   **Caching**: We cache user profiles and posts locally so you don't have to wait for the same data twice.
-   **Database Indexing**: We added special "indexes" to the database so it can find posts and users milliseconds faster.

---

## 📂 Project Structure

A quick map to help you navigate the code:

```
src/
├── api/            # Functions that talk to Supabase (getPosts, login, etc.)
├── components/     # Reusable UI blocks (Buttons, Inputs, Navbar)
├── context/        # Global state (Auth, Toasts)
├── hooks/          # Custom logic (usePermissions, usePosts)
├── pages/          # The actual screens (Home, Dashboard, Login)
│   └── admin/      # Protected admin pages
├── routes/         # The map of all URLs in the app
└── types/          # TypeScript definitions (What does a "User" look like?)
```

---

## 🚀 Getting Started

Want to run this on your machine? Follow these steps:

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
    *This downloads all the libraries listed above.*

2.  **Start the Development Server**:
    ```bash
    npm run dev
    ```
    *This starts Vite. Open the link (usually http://localhost:5173) in your browser.*

3.  **Database Setup (Supabase)**:
    *   You need to run the migration scripts in the `supabase_migration_*.sql` files in your Supabase SQL Editor to set up the tables and security rules.

---

## 🛡️ Database Schema Overview

-   **`users`**: Extends the basic auth user. Stores `role`, `full_name`, `avatar_url`, and `accepted_terms`.
-   **`posts`**: Stores blog content. Includes `status` (draft/pending/published), `slug` (for URLs), and `author_id`.
-   **`settings`**: Stores global site configuration (site title, terms version, etc.).
-   **`activity_logs`**: Tracks important actions (who deleted what, who logged in) for security auditing.

---

*Built with ❤️ by the NeonFlow Team.*
