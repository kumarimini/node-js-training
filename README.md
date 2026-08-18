# User Management API

A REST API for managing users, built with Node.js, Express, MongoDB (Mongoose), and JWT-based authentication.

## Features

- User registration & login with JWT authentication
- Password hashing with bcrypt
- Role-based access control (`admin`, `user`)
- Admin-only user management: add, edit, delete, list (with pagination & search), get by id
- Centralized error handling
- Request validation with `express-validator`
- Security middleware (`helmet`, `cors`)

## Folder Structure

```
.
├── src/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # register, login, getMe
│   │   └── userController.js  # CRUD for users
│   ├── middleware/
│   │   ├── auth.js            # protect (JWT verify) & authorize (roles)
│   │   ├── errorHandler.js    # notFound + centralized error handler
│   │   └── validate.js        # express-validator result handler
│   ├── models/
│   │   └── User.js            # Mongoose User schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── generateToken.js   # JWT signing helper
│   ├── app.js                 # Express app setup
│   └── server.js              # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- Node.js (v18+)
- MongoDB (local instance or a connection string, e.g. MongoDB Atlas)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy the environment file and configure it:
   ```bash
   cp .env.example .env
   ```

   | Variable         | Description                                  |
   |------------------|-----------------------------------------------|
   | `PORT`           | Port the server listens on (default `5000`)    |
   | `NODE_ENV`       | `development` / `production`                   |
   | `MONGO_URI`      | MongoDB connection string                      |
   | `JWT_SECRET`     | Long, random secret used to sign JWTs          |
   | `JWT_EXPIRES_IN` | Token expiry (e.g. `1d`, `12h`)                |

   > Never commit `.env` or hardcode secrets — `JWT_SECRET` and `MONGO_URI` must come from environment variables / a secrets manager in any shared or deployed environment.

3. Run the server:
   ```bash
   npm run dev    # nodemon, auto-restart
   npm start      # plain node
   ```

The API will be available at `http://localhost:5000/api`.

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint         | Access  | Description                     |
|--------|------------------|---------|---------------------------------|
| POST   | `/register`      | Public  | Register a new user (role: `user`) |
| POST   | `/login`         | Public  | Authenticate and receive a JWT  |
| GET    | `/me`            | Private | Get the logged-in user's profile |

### Users (`/api/users`) — all routes require a valid JWT and `admin` role

| Method | Endpoint | Description                                  |
|--------|----------|-----------------------------------------------|
| GET    | `/`      | List users — supports `?page=&limit=&search=` |
| GET    | `/:id`   | Get a single user by id                        |
| POST   | `/`      | Add a new user                                 |
| PUT    | `/:id`   | Edit a user (name, email, role, isActive, password) |
| DELETE | `/:id`   | Delete a user                                  |

### Authentication

Send the JWT returned from `/login` or `/register` as a bearer token:

```
Authorization: Bearer <token>
```

### Example requests

**Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"secret123"}'
```

**Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'
```

**List users (admin)**
```bash
curl http://localhost:5000/api/users?page=1&limit=10 \
  -H "Authorization: Bearer <token>"
```

## Notes

- The first user registered via `/api/auth/register` will have the default `user` role. To create an `admin`, either promote a user directly in MongoDB (`role: "admin"`) or have an existing admin create one via `POST /api/users` with `"role": "admin"`.
- Passwords are never returned in API responses and are hashed with bcrypt before being stored.
