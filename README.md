# Full Stack Open

Exercises for the [Full Stack Open](https://fullstackopen.com/) course.

## Deployed applications

- **Phonebook** (Part 3): <https://backend-solitary-frog-9366.fly.dev/>

## Phonebook (Part 3)

A phonebook application with a Node.js/Express backend and a React (Vite) frontend.
The frontend is built into the backend's `dist` directory and served by Express,
so the whole app runs as a single service.

### Structure

```
part3/phonebook/
├── backend/    Express API + serves the production frontend build
└── frontend/   React app (Vite)
```

### API

| Method   | Path              | Description                        |
| -------- | ----------------- | ---------------------------------- |
| `GET`    | `/api/persons`    | List all persons                   |
| `GET`    | `/api/persons/:id`| Get one person                     |
| `POST`   | `/api/persons`    | Add a person (`{ name, number }`)  |
| `PUT`    | `/api/persons/:id`| Update a person's number           |
| `DELETE` | `/api/persons/:id`| Delete a person                    |
| `GET`    | `/info`           | Number of persons and current time |

### Local development

Backend (port 3001):

```bash
cd part3/phonebook/backend
npm install
npm run dev
```

Frontend (Vite proxies `/api` to `http://localhost:3001`):

```bash
cd part3/phonebook/frontend
npm install
npm run dev
```

### Production build

```bash
cd part3/phonebook/backend
npm run build:ui
```

This builds the frontend and copies its `dist` folder into `backend/dist`.

### Deployment (Fly.io)

Run from the `part3/phonebook/backend` directory:

```bash
fly launch --no-deploy
fly deploy
```

Before deploying, build the frontend (`npm run build:ui`) or use `npm run deploy:full`.
Make sure `dist` is not excluded in `.dockerignore`, and the app listens on
`process.env.PORT` (Fly's `internal_port` should match, e.g. 3001).
