# Achievement Management System

Students submit achievements with a certificate; an admin approves or rejects them.

**Tools:** Next.js, Node.js, Express.js, MongoDB (Mongoose), JWT, Cloudinary (optional).

## Features
- JWT login, hashed passwords (bcrypt) and two roles: student and admin
- REST API organised as models, controllers and routes
- Certificate upload (PDF, PNG or JPG, up to 2 MB)
- Search, status filter and approval workflow

## Run (PowerShell)

Backend, from the `backend` folder:

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

Edit `.env`, then:

```powershell
npm start
```

Frontend, from the `frontend` folder in a second terminal:

```powershell
npm install
```

```powershell
npm run dev
```

Open http://localhost:3000. Run the API test with `npm test` in `backend`.

## Limitations
- Without `MONGODB_URI` the database is temporary and data is lost on restart.
- Cloudinary upload is implemented but has not been tested; local storage is the default.
- Locally stored certificates are readable by anyone who has the file link.
- The token is kept in localStorage; an httpOnly cookie would be safer.
- No pagination or login rate limiting. It is not deployed.
