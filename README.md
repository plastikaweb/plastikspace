# Plastikspace

<div align="center">
  <img width="100" src="./documentation/img/plastikaweb.png" alt="plastikaweb">
</div>

## Modern Angular Experimentation Lab

### A personal multi-repository to explore Nx, Angular 22, and cutting-edge web technologies

<div align="center">

[![Deploy Staging](https://github.com/plastikaweb/plastikspace/actions/workflows/ci.yml/badge.svg)](https://github.com/plastikaweb/plastikspace/actions/workflows/ci.yml)
![Coverage](https://img.shields.io/endpoint?url=https://gist.githubusercontent.com/plastikaweb/bd70c4cce17a0ad5e1af4a9f063ebdc7/raw/coverage-badge.json)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/plastikaweb/plastikspace)

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular 22](https://img.shields.io/badge/angular-22-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![TailwindCSS 4](https://img.shields.io/badge/tailwindcss-4-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Signals](https://img.shields.io/badge/NgRx-Signals-%23593d88.svg?style=for-the-badge&logo=redux&logoColor=white)
![Firebase](https://img.shields.io/badge/firebase-a08021?style=for-the-badge&logo=firebase&logoColor=ffcd34)
![PocketBase](https://img.shields.io/badge/pocketbase-%23b8dbe4.svg?style=for-the-badge&logo=Pocketbase&logoColor=black)
![Apollo-GraphQL](https://img.shields.io/badge/-ApolloGraphQL-311C87?style=for-the-badge&logo=apollo-graphql)

[![Commitizen friendly](https://img.shields.io/badge/commitizen-friendly-brightgreen.svg?style=for-the-badge)](http://commitizen.github.io/cz-cli/)
[![tested with vitest](https://img.shields.io/badge/tested_with-vitest-729b1b.svg?style=for-the-badge)](https://vitest.dev/)
![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white)
![Accessibility](https://img.shields.io/badge/Accessibility-%230170EA.svg?style=for-the-badge&logo=Accessibility&logoColor=white)

</div>

---

## 🚀 Tech Stack Highlights

- **Framework:** [Angular 22](https://angular.io/) (Standalone Components, Signals, SSR, Hydration)
- **Monorepo Tooling:** [Nx](https://nx.dev/) (Project Graph, Distributed Task Execution)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/)
- **State Management:** [NgRx Signal Store](https://ngrx.io/guide/signals/signal-store)
- **Backend Integrations:**
  - **Firebase:** Real-time DB, Auth, and Cloud Functions (llecoop)
  - **PocketBase:** Lightweight Go backend (eco-store)
  - **GraphQL:** Apollo Client integration (plastikaweb)
- **Quality Assurance:** Vitest, Playwright with axe and Pa11y (Accessibility), ESLint

---

## 🏗️ Architecture

This project follows a **Domain-Driven Design (DDD)** approach within an Nx workspace.

```mermaid
graph TD
    subgraph Applications
        Apps[Any Application]
    end

    subgraph Libraries
        direction TB
        AppSpecific[App Specific Libs]
        Shared[Shared Libs]
        Core[Core Libs]
    end

    Apps --> AppSpecific
    Apps --> Shared
    Apps --> Core

    AppSpecific --> Shared
    AppSpecific --> Core
    Shared --> Core
```

For more details, see the [🏛️ NX Architecture Guide](documentation/nx-architecture.md).

---

## 📥 Getting Started

### Prerequisites

- **Node.js**: v22 (see `.nvmrc`)
- **Yarn**: v4+
- **rimraf**: `npm install -g rimraf` (required for clean scripts)
- **gitleaks**: `brew install gitleaks` (the pre-commit scans every commit for secrets and stops without it)

### Installation

1. **Clone the repo**

   ```bash
   git clone git@github.com:plastikaweb/plastikspace.git
   cd plastikspace
   ```

2. **Full Environment Setup**

   ```bash
   node tools/scripts/setup-local.js
   ```

   > 💡 **Intelligent Setup**: This command is the recommended way to start the repository. It performs a full workspace cleanup, installs dependencies, and checks for the PocketBase binary used in eco-store app.

3. **Local parallelism (optional)**

   Nx runs 3 tasks at a time. On a machine with cores to spare, create `.env.local` (ignored by git, loaded by Nx) in the repository root:

   ```bash
   NX_PARALLEL=8
   VITEST_MAX_WORKERS=2
   ```

   Those values suit 18 cores. Keep the product of both within the core count: Vitest otherwise starts one worker per core but one in **each** project. Never set `VITEST_MAX_WORKERS=1`, the specs fail with it.

---

## 🔧 Development Commands

### Running Applications (Full Local Environment)

Some apps require a backend to be running. These commands start both:

| Command                  | Description                                          |
| :----------------------- | :--------------------------------------------------- |
| `yarn eco-store:local`   | Starts **PocketBase** + **eco-store** frontend       |
| `yarn llecoop:local`     | Starts **Firebase Emulators** + **llecoop** frontend |
| `yarn nasa-images:serve` | Starts the NASA image gallery                        |
| `yarn plastikaweb:serve` | Starts the personal website                          |
| `yarn tracker:serve`     | Starts the expense tracker (no backend yet)          |

### Common Nx Tasks

- **Test Everything**: `yarn test:all`
- **Lint Everything**: `yarn lint:all`
- **Visualize Workspace**: `yarn dep-graph`
- **Affected Changes**: `nx affected:test`

---

## 📘 Documentation & Standards

| Resource                                               | Description                                  |
| :----------------------------------------------------- | :------------------------------------------- |
| [🎨 Code Style](documentation/code-style.md)           | ESLint, Prettier, and Angular best practices |
| [📝 Commit Guide](documentation/commit-conventions.md) | Conventional Commits & Commitizen usage      |
| [♿ Accessibility](documentation/accessibility.md)     | WCAG compliance and Pa11y testing            |
| [🌐 I18n Guide](documentation/i18n.md)                 | ngx-translate and multi-language support     |
| [💅 CSS Styling](documentation/css-styles.md)          | Tailwind 4 configuration and presets         |
| [🗃️ Signal Store](documentation/signal-store.md)       | Loading, late answers, sessions, splitting   |
| [🤖 Claude Code](documentation/claude-code.md)         | Guards, deny rules, Stop check, permissions  |

---

## 📱 Applications Overview

| Application                                   | Stack                | Description                         |
| :-------------------------------------------- | :------------------- | :---------------------------------- |
| [**eco-admin**](apps/eco-admin/README.md)     | PocketBase, Signals  | Administration panel for eco-store. |
| [**eco-store**](apps/eco-store/README.md)     | PocketBase, Signals  | Modern e-commerce showcase.         |
| [**llecoop**](apps/llecoop/README.md)         | Firebase, NgRx       | Collaborative shopping application. |
| [**nasa-images**](apps/nasa-images/README.md) | Public API, Material | NASA imagery explorer.              |
| [**plastikaweb**](apps/plastikaweb/README.md) | GraphQL, Apollo      | Personal portfolio & blog.          |
| [**tracker**](apps/tracker/README.md)         | Signals, PWA         | Expense tracker, just started.      |

---

## 📚 Libraries

### 🧩 Core

Foundation libraries used across applications.

#### API and Data Access

- [**api-base**](libs/core/util/api-base/README.md): Base interfaces and types for API services.
- [**api-http**](libs/core/util/api-http/README.md): Generic HTTP CRUD services.
- [**api-firebase**](libs/core/util/api-firebase/README.md): Generic Firebase CRUD services.
- [**api-pocketbase**](libs/core/util/api-pocketbase/README.md): Generic PocketBase CRUD services.

#### Utilities

- [**environments**](libs/core/util/environments/README.md): Environment configuration helpers.
- [**assets**](libs/core/util/assets/README.md): Asset management.
- [**paginator**](libs/core/paginator/README.md): Material Paginator internationalization service.

#### UI and Layout

- [**cms-layout**](libs/core/cms-layout/feature/README.md): CMS layout features.
- [**ng-entry-html**](libs/core/ng-entry-html/util/README.md): HTML entry utilities.
- [**styles-preset**](libs/core/styles/util/tailwind-preset/README.md): Core styles and presets.
- [**styles-tailwind4**](libs/core/styles/util/tailwind4/README.md): Global CSS variables for TailwindCSS v4.
- [**styles-material**](libs/core/styles/util/material/README.md): Global CSS adjustments for Angular Material.

### 🔄 Shared

Reusable features and UI components.

#### Signal State (NgRx Signal Store)

- [**data-access-http**](libs/shared/signal-state/data-access-http/README.md): Signal Store features for HTTP.
- [**data-access-firebase**](libs/shared/signal-state/data-access-firebase/README.md): Signal Store features for Firebase.
- [**data-access-pocketbase**](libs/shared/signal-state/data-access-pocketbase/README.md): Signal Store features for PocketBase.

#### Auth

- [**auth-feature**](libs/shared/auth/feature/README.md)
- [**auth-entities**](libs/shared/auth/entities/README.md)
- [**auth-firebase**](libs/shared/auth/firebase/data-access/README.md)
- [**auth-pocketbase**](libs/shared/auth/pocketbase/data-access/README.md)
- [**login**](libs/shared/auth/login/feature/README.md)
- [**register**](libs/shared/auth/register/feature/README.md)
- [**request-password**](libs/shared/auth/request-password/feature/README.md)

#### UI Components

- [**button**](libs/shared/button/ui/README.md)
- [**pwa**](libs/shared/pwa/README.md)
- [**table**](libs/shared/table/ui/README.md)
- [**form**](libs/shared/form/feature/README.md)
- [**address-card**](libs/shared/address-card/ui/README.md)
- [**img-cropper**](libs/shared/img-cropper/ui/README.md)
- [**notification**](libs/shared/notification/data-access/README.md)
- [**notification-ui-hot-toast**](libs/shared/notification/ui/hot-toast/README.md)
- [**activity**](libs/shared/activity/ui/README.md)
- [**img-container**](libs/shared/img-container/ui/README.md)
- [**mat-theme-toggle**](libs/shared/mat-theme-toggle/README.md)
- [**pagination-ui**](libs/shared/pagination/ui/README.md)
- [**pagination-util**](libs/shared/pagination/util/README.md)
- [**sort-selector**](libs/shared/sort-selector/README.md)
- [**shared-chip**](libs/shared/chip/ui/README.md)
- [**shared-filter-bar**](libs/shared/filter-bar/ui/README.md)
- [**shared-alert**](libs/shared/alert/ui/README.md)
- [**translation**](libs/shared/translation/README.md)

#### Utilities

- [**storage**](libs/shared/storage/data-access/README.md)
- [**testing**](libs/shared/testing/README.md)
- [**util**](libs/shared/util/objects/README.md)
- [**countdown**](libs/shared/countdown/util/README.md)
- [**view-transition**](libs/shared/util/view-transition/README.md)
- [**highlight**](libs/shared/util/highlight/README.md)
- [**swipe-to-close**](libs/shared/util/swipe-to-close/README.md)

---

## ☁️ Nx Cloud Configuration & CI Strategy

This monorepo uses a dual caching and testing strategy to optimize performance and quality.

- **Caching**: Leverages local disk cache for development and Nx Cloud for CI sharing.
- **CI Strategy**: Fast feedback on Pull Requests (affected only) and full validation on `develop` to maintain global quality metrics.

For detailed technical information, see the [Git Flow and CI/CD Guide](documentation/git-flow.md#cicd-strategy--caching).

---

## 📬 Contact

### Carlos Matheu Armengol

[![LinkedIn](https://img.shields.io/badge/linkedin-%230077B5.svg?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/plastikaweb)

> 📧 [info@plastikaweb.com](mailto:info@plastikaweb.com)
> 🌐 [www.plastikaweb.com](https://www.plastikaweb.com)
