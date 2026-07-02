# AI Development Rules & Tech Stack Guidelines

This document outlines the tech stack, architectural rules, and library guidelines for the **AMARA** website. All AI assistants and developers must adhere to these rules to maintain consistency, performance, and clean code.

---

## 🚀 Tech Stack Overview

*   **Vue 3 (Composition API)**: Built using Single File Components (SFCs) with the `<script setup>` syntax.
*   **TypeScript**: Strict typing for all components, utilities, and state stores.
*   **Vite**: Fast build tool and development server with `@tailwindcss/vite` integration.
*   **Tailwind CSS v4**: Modern utility-first CSS framework for responsive, clean, and fast styling.
*   **Vue Router (v5)**: Client-side routing for seamless page transitions.
*   **Pinia (v3)**: Lightweight and intuitive state management store.
*   **Lucide Vue Next**: Modern, lightweight icon library.
*   **Financial & Analytics Charts**:
    *   `lightweight-charts` (TradingView) for high-performance financial sparklines and interactive price charts.
    *   `vue-echarts` / `echarts` for advanced, responsive data visualizations.
    *   `vue3-apexcharts` / `apexcharts` for simple, clean charts.

---

## 📐 Development Rules & Guidelines

### 1. Component Architecture
*   **Location**: Reusable UI components go in `src/components/` (e.g., `src/components/common/` or `src/components/base/`). Page-level views go in `src/views/`.
*   **Size**: Keep components small, focused, and under 100 lines of code where possible.
*   **Props & Emits**: Always use compiler macros `defineProps` and `defineEmits` with TypeScript type annotations.

### 2. Styling & Design System
*   **Tailwind CSS**: Use Tailwind utility classes for all layouts, spacing, and responsive designs.
*   **Brand Colors**: Always use the custom brand classes defined in `src/style.css`:
    *   *Primary Dark*: `bg-primary`, `text-primary` (`#062D35`)
    *   *Primary Light*: `bg-primary-light` (`#0B3C46`)
    *   *Secondary Green*: `bg-secondary`, `text-secondary` (`#0F5B56`)
    *   *Gold Accent*: `bg-gold`, `text-gold` (`#D7A547`)
    *   *Gold Light*: `bg-gold-light` (`#E6C46A`)
    *   *Success Green*: `bg-success`, `text-success` (`#23C48E`)
    *   *Background*: `bg-background` (`#F9F6EF`)
    *   *Surface Alt*: `bg-surface-alt` (`#EEE8DD`)
*   **Responsiveness**: Always design with mobile-first or fully responsive Tailwind classes (`sm:`, `md:`, `lg:`).

### 3. Library Usage Rules
*   **Icons**: Use `lucide-vue-next` exclusively. Do not import raw SVGs or install other icon packages unless explicitly requested.
*   **Charts**:
    *   For financial sparklines, stock charts, or trading-related data, use `lightweight-charts` (see `src/components/common/charts/SparkChart.vue`).
    *   For general analytics, pie charts, or bar charts, use `vue-echarts` (see `src/components/common/charts/SparkLineChart.vue`).
*   **State Management**: Use Pinia stores in `src/stores/` for any global state (e.g., user authentication, simulation portfolios, or language preferences).

### 4. Code Quality & TypeScript
*   **No Placeholders**: Never write placeholder code, `TODO` comments, or partial implementations. All code must be fully functional.
*   **Type Safety**: Avoid using `any`. Define interfaces or types for all data structures, especially API responses and chart data.