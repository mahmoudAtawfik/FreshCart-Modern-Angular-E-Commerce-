# FreshCart — Angular E-Commerce Frontend

[![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![SSR](https://img.shields.io/badge/SSR-Enabled-16A34A)](https://angular.dev/guide/ssr)

A responsive e-commerce storefront frontend built with **Angular 22**, **Angular Signals**, **RxJS**, **Tailwind CSS v4**, and **SSR**. Integrated with an external RESTful e-commerce API (`ecommerce.routemisr.com`) for product discovery, cart and wishlist management, checkout, and order tracking.

> **Scope Note:** Frontend-only implementation built with Angular. Backend services and API endpoints are provided by an external REST API.

---

## Key Features

- **Catalog & Search:** Browse products, categories, subcategories, and brands with keyword search, multi-filter sidebar, sorting, and pagination.
- **Product Details & Reviews:** Image gallery, stock and rating indicators, quantity and live total calculation, related products, and customer reviews.
- **Cart, Wishlist & Checkout:** Add/update/remove items, manage wishlist, select or enter shipping addresses, and place Cash on Delivery or online Stripe orders.
- **Orders & Account:** View order history and itemized details, manage saved addresses, update profile/password, and recover forgotten passwords.
- **Architecture & SSR:** Standalone components, lazy-loaded routes, functional route guards and HTTP interceptors, reactive state with Signals, and SSR support.

---

## Tech Stack

- **Core:** Angular 22, TypeScript, RxJS, Angular Signals
- **Styling & UI:** Tailwind CSS v4, Flowbite, FontAwesome, Swiper
- **SSR & Tooling:** Angular SSR, Express, Vitest, Prettier

---

## Getting Started

```bash
git clone [https://github.com/mahmoudAtawfik/FreshCart-Modern-Angular-E-Commerce-.git](https://github.com/mahmoudAtawfik/FreshCart-Modern-Angular-E-Commerce-.git)
cd FreshCart-Modern-Angular-E-Commerce-
npm install
npm start
