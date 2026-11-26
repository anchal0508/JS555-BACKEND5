# JS555 Backend

REST API backend built with Node.js, Express, and Sequelize. This handles authentication, database operations, payment verification, email notifications, and request validation for the frontend application.

- **Live App:** https://abcrob.in
- **Frontend Repo:** https://github.com
  
Live App: https://abcrob.in  
Frontend Repo: https://github.com

## Architecture & Key Features

The codebase follows a modular MVC + Service layer pattern to keep route handlers thin and business logic easy to maintain:

- **Authentication (JWT):** Token-based auth with protected middleware routes for user sessions.
- **Database & Migrations (Sequelize):** Structured SQL models with version-controlled migrations via `.sequelizerc`.
- **Request Validation (Zod):** Incoming request bodies and params are validated against strict schemas before hitting the controllers.
- **Payments (Razorpay):** Server-side order creation and payment signature verification.
- **Email Service (Nodemailer):** Automated transactional emails (account verification, alerts, receipts).
- **Containerization (Docker):** Configured with `Dockerfile` and `docker-compose.yml` for consistent local and production deployments.
- **Security:** Configured CORS policies and environment-based secrets management.

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** Sequelize (with Sequelize CLI migrations)
- **Validation:** Zod
- **Auth & Security:** JSON Web Tokens (JWT), CORS
- **Integrations:** Razorpay, Nodemailer
- **DevOps:** Docker, Docker Compose

## Folder Structure

```text
JS555-BACKEND5/
├── config/             # Database and app configurations
├── controller/         # Request handling and response logic
├── middleware/         # Auth checks, error handling, validation wrappers
├── migrations/         # Sequelize database schema migrations
├── models/             # Sequelize database models
├── routes/             # API endpoint definitions
├── schemas/            # Zod validation schemas
├── services/           # Business logic, Razorpay & Nodemailer helpers
├── Dockerfile          # Container image setup
├── docker-compose.yml  # Multi-container orchestration
└── server.js           # App entry point
```

## Running it locally

### Option 1: Using Docker (Recommended)

```bash
git clone https://github.com
cd JS555-BACKEND5
docker-compose up --build
```

### Option 2: Manual Setup

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com
   cd JS555-BACKEND5
   npm install
   ```

2. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=
   DB_PASS=
   DB_NAME=
   JWT_SECRET=
   RAZORPAY_KEY_ID=
   RAZORPAY_KEY_SECRET=
   EMAIL_USER=
   EMAIL_PASS=
   CLIENT_URL=http://localhost:5173
   ```

3. **Run database migrations**
   ```bash
   npx sequelize-cli db:migrate
   ```

4. **Start the server**
   ```bash
   npm start
   ```

## Author

Built by **Anchal**  
GitHub: https://github.com/anchal0508
