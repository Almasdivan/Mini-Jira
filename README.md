# DevBoard — Full-Stack Task Management with RBAC & JWT

DevBoard is a full-stack agile project and task management web application inspired by Jira. It is built to demonstrate production-style **Role-Based Access Control (RBAC)** and **stateless JWT authentication** across a React (Vite) frontend and a Django REST Framework backend backed by MySQL.

---

## Dashboard Preview

<img width="1919" height="911" alt="Screenshot 2026-12-20 195107" src="https://github.com/user-attachments/assets/103ee554-6efd-4efd-8654-043b3f8715f7" />

## Core Focus: Security & Architecture

### 1. Role-Based Access Control (RBAC)
Every project and ticket operation is gated by explicit user roles on both the **Django REST Framework backend** (permission enforcement) and the **React frontend** (conditional UI rendering via `AuthContext`).

| Capability | Admin | Manager | QA | Developer |
| :--- | :---: | :---: | :---: | :---: |
| Register / Login / Logout | Yes | Yes | Yes | Yes |
| View assigned projects & boards | Yes | Yes | Yes | Yes |
| Create projects & manage members | Yes | Yes | — | — |
| Create new tickets | Yes | Yes | Yes | — |
| Update ticket status (`To Do` → `In Progress` → `In Review` → `Done`) | Yes | Yes | Yes | Yes |
| View ticket details, comments & activity | Yes | Yes | Yes | Yes |

### 2. JWT Authentication & Silent Token Refresh
Authentication is implemented with **`djangorestframework-simplejwt`** using a dual-token flow:

* **Access Token (60 minutes):** Attached to every protected API request via the `Authorization: Bearer <token>` header.
* **Refresh Token (7 days):** Used automatically by an **Axios response interceptor** when an access token expires (`401 Unauthorized`), calling `/api/auth/token/refresh/` to issue a new access token and retry the original request without interrupting the user.
* **Protected Routes:** Unauthenticated users attempting to visit `/` or `/projects/:id` are redirected to `/login` through a reusable `ProtectedRoute` wrapper.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Material UI (MUI), Emotion, Axios, React Router (`react-router-dom`) |
| **Backend** | Python 3.12, Django 5.2 LTS, Django REST Framework, `djangorestframework-simplejwt`, `django-cors-headers` |
| **Database** | MySQL 8.0 (`mysqlclient`) |
| **Tooling** | ESLint, Git & GitHub |

---

## Key Features

* **Authentication & Profile Menu:** Clean Sign In and Registration flows with role selection and a global avatar dropdown displaying the active username, formatted role badge, and logout action.
* **Projects Dashboard:** Create projects with unique keys (e.g., `WEB`), view descriptions, and jump directly into each project's Kanban board.
* **Kanban Task Board:** Four-column workflow (`To Do`, `In Progress`, `In Review`, `Done`) with live ticket counts, priority chips (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), and a compact **three-dot `Move to` menu** on each card that only lists other destination columns.
* **Project Member Management:** Admins and Managers can assign or remove team members per project using a multi-select dialog.
* **Ticket Details & Collaboration:** Modal view for ticket details, comments, and activity tracking.
* **Consistent Global Layout:** Shared `Header` and `Footer` components wrapping all routes in `App.jsx` for a unified workspace experience.

---

## Project Structure

```text
├── backend/
│   ├── config/          # Django settings, SIMPLE_JWT config, URL routing
│   ├── users/           # Custom user model, roles, auth & user listing APIs
│   ├── projects/        # Project CRUD and member management APIs
│   └── tickets/         # Ticket CRUD, status updates, comments & activity APIs
└── frontend/
    ├── src/
    │   ├── api/         # Axios instance with JWT & refresh token interceptors
    │   ├── components/  # Header, Footer, ProtectedRoute, TicketModal
    │   ├── context/     # AuthContext for global user & token state
    │   ├── pages/       # Login, Register, ProjectsDashboard, ProjectBoard
    │   └── App.jsx      # Route definitions wrapped in global Header/Footer
    └── index.css        # Base full-width layout styles
