# 🚀 Content Broadcasting System (Backend)

A production-ready **Content Broadcasting System** built using Node.js and Express, designed for educational platforms where teachers upload content and students access it via public APIs after approval.

---

## 🌐 Live Deployment

🔗 https://content-broadcasting-system-hrpb.onrender.com/

---

## 📌 Problem Statement

In modern educational environments, teachers distribute content digitally instead of physical copies. This system enables:

* Teachers to upload subject-based content
* Principal to approve/reject content
* Students to access approved content via public API

---

## 🎯 Objective

* Centralized content distribution system
* Role-based access control (RBAC)
* Secure approval workflow
* Efficient scheduling & broadcasting
* Real-world backend architecture

---

## 🧠 System Workflow

### 👨‍🏫 Teacher Flow

* Login
* Upload content (title, subject, file, schedule)
* View content status

### 👨‍💼 Principal Flow

* Login
* View all uploaded content
* Approve / Reject content with reason

### 📱 Student Flow (Public API)

* Access endpoint:

  ```
  GET /content/live/:teacherId
  ```
* Receives only approved & scheduled content

---

## 🔄 Content Lifecycle

uploaded → pending → approved / rejected

* Rejected → rejection reason visible
* Approved → visible only within schedule

---

## ⏱️ Scheduling & Rotation Logic (Core Feature)

* Content is visible only between:

  * `start_time` and `end_time`
* Subject-based rotation system:

  * Content A → 5 mins
  * Content B → next 5 mins
  * Loop continues

👉 System dynamically decides active content based on current time

---

## 🏗️ Tech Stack

* Backend: Node.js, Express.js
* Database: PostgreSQL / MySQL
* Authentication: JWT
* Security: bcrypt
* Deployment: Render

---

## 📁 Folder Structure

```
src/
│── controllers/
│── routes/
│── services/
│── middlewares/
│── models/
│── utils/
│── index.js
```

---

## ⚙️ Installation & Setup

### 1. Clone Repository

```
git clone <your-repo-link>
cd content-broadcasting-system
```

### 2. Install Dependencies

```
npm install
```

### 3. Run Project

#### Development Mode

```
npm run dev
```

#### Production Mode

```
node src/index.js
```

---

## 🔐 Authentication & RBAC

* JWT-based authentication
* Role-based authorization

### Roles:

* Principal
* Teacher

---

## 📤 Content Upload System

### Allowed Formats

* JPG
* PNG
* GIF

### File Size

* Max: 10MB

### Required Fields

* Title
* Subject
* File

---

## 📊 Database Design

### Users Table

* id
* name
* email
* password_hash
* role

### Content Table

* title
* subject
* file_path
* status
* approved_by
* rejection_reason

### Content Schedule

* rotation_order
* duration

---

## 📡 API Endpoints

### Auth

* POST `/auth/login`

### Content

* POST `/content/upload`
* GET `/content/live/:teacherId`

### Approval

* PUT `/content/approve/:id`
* PUT `/content/reject/:id`

---

## ⚠️ Edge Case Handling

* No content available → empty response
* Approved but not scheduled → not visible
* Invalid subject → safe response
* Unauthorized access → blocked

---

## 🔒 Security Implementation

* Password hashing (bcrypt)
* JWT validation
* Input validation
* Protected routes

---

## 🧠 Architecture & Design Explanation

### 1. Authentication Flow

* User logs in → JWT generated
* Token used for protected APIs

---

### 2. RBAC Design

* Principal → Full control
* Teacher → Upload only

---

### 3. Upload Handling

* File validation (type + size)
* Stored locally (S3 optional upgrade)

---

### 4. Approval Workflow

* Teacher uploads → pending
* Principal approves/rejects
* Only approved content goes live

---

### 5. Scheduling System (MOST IMPORTANT)

* Content assigned to subject
* Each subject has rotation slots
* Based on time → system selects active content
* Continuous loop rotation

---

### 6. Database Design Decisions

* Normalized structure
* Clear relationships
* Separate schedule table
* Supports scalability

---

### 7. Middleware Usage

* Auth middleware
* Role-check middleware
* Error handling middleware

---

### 8. Scalability Approach

Future-ready improvements:

* Redis caching
* Queue system
* Cloud storage (S3)
* Rate limiting

---

## 🚀 Deployment

Live on Render:
👉 https://content-broadcasting-system-hrpb.onrender.com/

---

## 📈 Future Enhancements

* Redis caching for live API
* Rate limiting
* AWS S3 integration
* Analytics dashboard
* Pagination & filters

---

## 🎥 Demo

(Add your demo video link here)

---

## 👨‍💻 Author

Vinay Pal
Backend Developer (MERN Stack)

---

## ⭐ Final Thoughts

This project demonstrates:

* Real-world backend architecture
* Scheduling systems
* RBAC implementation
* Scalable API design

👉 Designed with production-level thinking 🚀
