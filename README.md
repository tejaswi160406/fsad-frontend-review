# 🌾 Farming Awareness Platform — Backend API

Node.js + Express + MySQL REST API for the Farming Awareness Platform.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=farming_platform
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Set Up Database
Run the SQL schema in your MySQL client:
```bash
mysql -u root -p < config/schema.sql
```

### 4. Run the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

---

## 📡 API Endpoints

### Auth Routes — `/api/auth`

| Method | Endpoint         | Description           | Access  |
|--------|------------------|-----------------------|---------|
| POST   | `/signup`        | Register new user     | Public  |
| POST   | `/login`         | Login user            | Public  |
| GET    | `/me`            | Get current user info | Private |

**Signup body:**
```json
{
  "name": "John Farmer",
  "email": "john@farm.com",
  "password": "pass123",
  "role": "farmer"
}
```
**Login body:**
```json
{
  "email": "john@farm.com",
  "password": "pass123"
}
```
**Response includes:**
```json
{
  "success": true,
  "token": "JWT_TOKEN_HERE",
  "user": { "id": 1, "name": "John Farmer", "email": "john@farm.com", "role": "farmer" }
}
```

---

### Question Routes — `/api/questions`

| Method | Endpoint              | Description                    | Access         |
|--------|-----------------------|--------------------------------|----------------|
| GET    | `/`                   | Get questions (role-filtered)  | Private (all)  |
| POST   | `/`                   | Post a new question            | Farmer only    |
| PUT    | `/:id/answer`         | Submit an answer               | Expert / Admin |
| DELETE | `/:id`               | Delete a question              | Admin only     |
| GET    | `/stats`              | Platform statistics            | Private (all)  |

**Role-based GET behavior:**
- `farmer` → sees only their own questions
- `expert` → sees all questions
- `public` → sees only answered questions
- `admin` → sees all questions

---

### User Routes — `/api/users`

| Method | Endpoint          | Description         | Access     |
|--------|-------------------|---------------------|------------|
| GET    | `/`               | List all users      | Admin only |
| DELETE | `/:id`            | Delete a user       | Admin only |
| PUT    | `/:id/role`       | Update user's role  | Admin only |

---

## 🔐 Authentication

All private routes require a **Bearer Token** in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 🔗 Connecting to the React Frontend

In your React project, replace all `localStorage` data calls with API calls. Use the token stored in memory (or state) to authenticate requests.

**Example — Login in `AuthForm.jsx`:**
```js
const res = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
const data = await res.json();
if (data.success) {
  // Store token in memory/context, NOT localStorage
  onLoginSuccess(data.user, data.token);
}
```

**Example — Post Question in `Dashboard.jsx` (FarmerDashboard):**
```js
const res = await fetch('http://localhost:5000/api/questions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({ question: questionText }),
});
```

---

## 📁 Project Structure

```
farming-backend/
├── server.js              # Entry point
├── package.json
├── .env.example           # Environment variable template
├── config/
│   ├── db.js              # MySQL connection pool
│   └── schema.sql         # Database schema + seed
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   └── errorHandler.js    # Global error handler
└── routes/
    ├── auth.js            # /api/auth (signup, login, me)
    ├── questions.js       # /api/questions (CRUD + answer)
    └── users.js           # /api/users (admin management)
```

---

## 🛡️ Default Admin Account
After running the schema, a default admin is created:
- **Email:** admin@farming.com
- **Password:** password *(change this immediately!)*

---

## 🌐 Health Check
```
GET http://localhost:5000/api/health
```
