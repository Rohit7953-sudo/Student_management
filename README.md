# Student Management System (MERN Stack)

A complete, full-stack **Student Management System** built with MongoDB, Express.js, React.js (Vite), and Node.js. It provides secure JWT authentication, bcrypt password hashing, strict role-based access control (**Admin** and **Student** panels), full student CRUD operations, multi-criteria search/filtering/sorting, live MongoDB dashboard statistics, and a responsive blue-and-white user interface.

---

## Features

- **User Authentication & Security**
  - Public Student Registration (`POST /api/auth/register`) — automatically assigns the `student` role and prevents self-registration as `admin`.
  - Common Login Page (`POST /api/auth/login`) with automatic role-based redirect (`admin` -> `/admin/dashboard`, `student` -> `/student/dashboard`).
  - Password hashing with `bcrypt` (never stored in plain text).
  - Stateless JWT authentication with Express `protect` middleware and `authorizeRoles` RBAC middleware.
  - Idempotent CLI seed script (`npm run seed`) for initializing Admin and Demo Student accounts from environment variables.

- **Admin Panel**
  - Overview Dashboard showing live MongoDB statistics: **Total Students**, **Total Departments**, **Average Marks**, and **Highest Marks**.
  - Full Student CRUD: Add new student, View student details, Edit student details, and Delete student (with confirmation dialog).
  - Search, multi-filter, and sorting across all student records.

- **Student Panel (Read-Only)**
  - Overview Dashboard showing live MongoDB statistics: **Total Students**, **Total Departments**, and **Average Marks**.
  - View student list and inspect individual student details.
  - Search, filter, and sort records.
  - Create, Update, and Delete actions are hidden in the UI and blocked with `403 Forbidden` on the backend.

- **Search, Filtering & Sorting (`GET /api/students`)**
  - Search by **Name** or **Email** (`?search=...`)
  - Filter by **City** (`?city=...`)
  - Filter by **Department** (`?department=...`)
  - Filter by **Marks Greater Than** (`?minMarks=...`)
  - Filter by **Age Range** (`?minAge=...&maxAge=...`)
  - Sort by **Marks Ascending** (`?sort=marks_asc`) or **Marks Descending** (`?sort=marks_desc`)
  - All filters combine seamlessly in MongoDB queries.

---

## Technology Stack

- **Frontend**: React.js (Vite), JavaScript (JSX), HTML5, Plain CSS3, Axios, React Router DOM
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`

---

## Project Folder Structure

```text
Student Management System/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── Student.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── studentRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── DeleteConfirmDialog.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Notification.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StudentDetailsModal.jsx
│   │   │   ├── StudentFormModal.jsx
│   │   │   └── StudentTable.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── OverviewPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── StudentsPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── studentService.js
│   │   ├── styles/
│   │   │   ├── global.css
│   │   │   └── theme.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman_collection.json
└── README.md
```

---

## Demo Login Credentials

Initialized automatically when you run the database seed script (`npm run seed` in `backend/`):

| Role    | Email               | Password        | Access Level                          |
| ------- | ------------------- | --------------- | ------------------------------------- |
| Admin   | `admin@example.com` | `Admin@12345`   | Full CRUD, Dashboard Stats, Filtering |
| Student | `student@example.com` | `Student@12345` | Read-Only View, Search, Filter, Sort  |

> Demo credentials are configurable in `backend/.env` via `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `STUDENT_EMAIL`, and `STUDENT_PASSWORD`.

---

## MongoDB Configuration

### Option 1: Local MongoDB (Default)

Default local URI in `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/student_management
```

Make sure MongoDB Server (`mongod`) is running on port `27017`:
- If installed as a Windows Service, start the **MongoDB** service from Services (`services.msc`) or an Administrator terminal (`net start MongoDB`).
- Or start `mongod.exe` manually pointing to a user-writable data directory:
  ```powershell
  mkdir C:\mongodb-data -Force
  & "D:\MongoDB\Server\bin\mongod.exe" --dbpath C:\mongodb-data --port 27017 --bind_ip 127.0.0.1
  ```

### Option 2: MongoDB Atlas (Cloud)

If a local MongoDB server is unavailable or cannot run due to service/log file permissions:

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user (username + password).
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for college demo testing).
4. Copy the connection string and set `MONGO_URI` in `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management?retryWrites=true&w=majority&appName=Cluster0
   ```

---

## Installation & Setup

### 1. Backend Setup

```powershell
cd backend
npm install
copy .env.example .env
```

Update `backend/.env` with your `MONGO_URI` and a strong `JWT_SECRET`, then seed the Admin and Demo Student accounts:

```powershell
npm run seed
```

Start the backend server:

```powershell
npm run dev
# or for standard start:
npm start
```

The backend runs on `http://localhost:5000`.

### 2. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
```

Verify `frontend/.env` contains:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```powershell
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Complete API Documentation

Base URL: `http://localhost:5000/api`

### Authentication Endpoints

#### 1. Register Student
- **POST** `/api/auth/register`
- **Access**: Public (always assigns `role: "student"`)
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password@123"
  }
  ```
- **Responses**:
  - `201 Created`: Returns `{ success: true, message, token, user }`
  - `400 Bad Request`: Missing fields or password < 6 chars
  - `409 Conflict`: Email already exists

#### 2. Login
- **POST** `/api/auth/login`
- **Access**: Public
- **Body**:
  ```json
  {
    "email": "admin@example.com",
    "password": "Admin@12345"
  }
  ```
- **Responses**:
  - `200 OK`: Returns `{ success: true, message, token, user }`
  - `400 Bad Request`: Missing email or password
  - `401 Unauthorized`: Invalid email or password

#### 3. Current User Profile
- **GET** `/api/auth/me`
- **Access**: Private (`Authorization: Bearer <token>`)
- **Responses**: `200 OK` / `401 Unauthorized`

---

### Student Endpoints

All `/api/students` routes require header:
`Authorization: Bearer <JWT_TOKEN>`

#### 1. Create Student
- **POST** `/api/students`
- **Access**: Admin Only
- **Body**:
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "age": 20,
    "marks": 89,
    "city": "Mumbai",
    "department": "Computer Science"
  }
  ```
- **Responses**:
  - `201 Created`: Created student record
  - `400 Bad Request`: Missing or invalid fields
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Student role attempting to create
  - `409 Conflict`: Duplicate student email

#### 2. Get All Students (with Search, Filter, Sort & Stats)
- **GET** `/api/students`
- **Access**: Admin & Student
- **Optional Query Parameters** (can be combined):
  - `search`: Matches `name` or `email` (case-insensitive)
  - `city`: Filters by `city` (case-insensitive)
  - `department`: Filters by `department` (case-insensitive exact match)
  - `minMarks`: Students with `marks > minMarks`
  - `minAge`: Students with `age >= minAge`
  - `maxAge`: Students with `age <= maxAge`
  - `sort`: `marks_asc` or `marks_desc`
- **Example**:
  `/api/students?city=Mumbai&department=Computer%20Science&minMarks=75&minAge=18&maxAge=24&sort=marks_desc`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [ ... ],
    "stats": {
      "totalStudents": 4,
      "totalDepartments": 3,
      "averageMarks": 79.75,
      "highestMarks": 94,
      "departments": ["Computer Science", "Electronics", "Information Technology"]
    }
  }
  ```

#### 3. Get Single Student by ID
- **GET** `/api/students/:id`
- **Access**: Admin & Student
- **Responses**:
  - `200 OK`: `{ success: true, data: { ... } }`
  - `400 Bad Request`: Invalid MongoDB ObjectId
  - `404 Not Found`: Student does not exist

#### 4. Update Student
- **PUT** `/api/students/:id`
- **Access**: Admin Only
- **Body**: Any subset of `{ name, email, age, marks, city, department }`
- **Responses**: `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`

#### 5. Delete Student
- **DELETE** `/api/students/:id`
- **Access**: Admin Only
- **Responses**: `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`

---

## Testing with Postman

A ready-to-import Postman collection is included at [`postman_collection.json`](./postman_collection.json).

### Steps:
1. Ensure MongoDB is running, `npm run seed` has been executed, and the backend is running on `http://localhost:5000`.
2. Open **Postman** -> click **Import** -> select `postman_collection.json`.
3. Run **Auth -> Login Admin** (`admin@example.com` / `Admin@12345`). Copy the returned `token` into the collection variable `adminToken` (or let the test script auto-save it).
4. Run **Students -> Create Student** to add records and save the returned `_id` into `studentId`.
5. Test **Get All Students (Combined Filters & Sort)** to verify search, city, department, `minMarks`, `minAge`, `maxAge`, and `sort=marks_desc`.
6. Run **Auth -> Login Student** (`student@example.com` / `Student@12345`) and save `studentToken`.
7. Verify RBAC:
   - `GET /api/students` with `studentToken` returns `200 OK`.
   - `POST /api/students`, `PUT /api/students/:id`, and `DELETE /api/students/:id` with `studentToken` return `403 Forbidden`.
8. Test error handling:
   - Unauthenticated `GET /api/students` -> `401 Unauthorized`
   - Duplicate email on `POST /api/students` -> `409 Conflict`
   - Invalid ID `/api/students/invalid-id` -> `400 Bad Request`
