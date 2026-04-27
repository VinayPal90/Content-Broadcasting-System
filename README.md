# Content Broadcasting System

A robust Node.js and PostgreSQL backend system designed for educational environments. It allows teachers to upload subject-specific content and schedule its visibility, while principals manage the approval workflow. Students can access the currently active content via a dynamic, time-based public API.

## Tech Stack
- **Backend:** Node.js, Express.js (ES Modules)
- **Database:** PostgreSQL (pg library)
- **Authentication:** JWT (JSON Web Tokens), bcrypt
- **File Uploads:** Multer

## Project Setup & Installation

1. **Clone the repository:**
   \`\`\`bash
   git clone <your-github-repo-link>
   cd grubpac-broadcasting-system
   \`\`\`

2. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Environment Variables:**
   Create a `.env` file in the root directory and add the following:
   \`\`\`env
   PORT=3000
   JWT_SECRET=your_secret_key
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=grubpac_db
   DB_PASSWORD=your_db_password
   DB_PORT=5432
   \`\`\`

4. **Database Setup:**
   Run the SQL queries provided in the `src/utils/db-schema.sql` (or manually create the tables for Users, Content, Content Slots, and Content Schedule).

5. **Start the server:**
   \`\`\`bash
   npm run dev
   \`\`\`

## API Endpoints Overview

### Auth (Public)
- `POST /api/auth/register` - Register a Principal or Teacher
- `POST /api/auth/login` - Login and receive JWT

### Teacher (Requires Teacher JWT)
- `POST /api/content/upload` - Upload content with file, subject, and optional schedule parameters.

### Principal (Requires Principal JWT)
- `GET /api/content/pending` - Fetch all pending content.
- `PUT /api/content/review/:id` - Approve or reject specific content.

### Public Broadcast (No Auth Required)
- `GET /api/public/content/live/:subject` - Dynamically fetches the currently active, approved content based on time and rotation logic.