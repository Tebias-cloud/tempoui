# ⏳ TempoUI

**TempoUI** is a premium, high-performance Pomodoro and Focus application built with **Next.js 16**, **Tailwind CSS 4**, and **Framer Motion**. Designed with a "Zen-first" approach, it offers multiple immersive themes and a seamless, modular architecture.

![TempoUI Preview](public/preview.png)

## ✨ Features

- 🎭 **Ultra-Fluid Themes**: Switch between `Zen`, `Enderman`, and `Galaxy` experiences with high-fps transitions.
- ⚓ **Interactive Dock**: A premium macOS-style dock with magnification effects for intuitive navigation.
- 💾 **Persistent State**: Your theme and timer preferences are saved across sessions using Zustand middleware.
- 🎯 **Modular Architecture**: Clean separation of concerns between layout, logic, and UI components.
- 🖱️ **Smooth Cursor**: Custom-built interactive cursor for a unique desktop feeling.
- 🔋 **Optimized for Next.js 16**: Utilizing the latest Turbopack features for lightning-fast development and build times.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion / Motion 12](https://motion.dev/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with Persistence Middleware
- **Icons**: [Lucide React](https://lucide.dev/)
- **UI Components**: Custom-built modular atoms and layout wrappers.

## 🚀 Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```text
src/
├── app/            # Next.js App Router (Layout, Page, Orbitals)
├── components/
│   ├── features/   # Business logic components (Timer, ThemeSelector)
│   ├── layout/     # Structural modules (Backgrounds, NavDock)
│   └── ui/         # Atomic UI components (Dock, Particles, Ripple)
├── lib/            # Utility functions
├── store/          # Zustand state management
└── hooks/          # Custom React hooks
```

## 📄 License

This project is licensed under the MIT License.

---

Crafted with ❤️ by a Senior Software Engineer for focus and productivity.
