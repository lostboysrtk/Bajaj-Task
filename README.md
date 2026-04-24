# BFHL Node Hierarchy Explorer

A full-stack submission for the SRM Full Stack Engineering Challenge.

## Project Structure

```
/
├── backend/
│   ├── index.js        # Express API server
│   └── package.json
├── frontend/
│   └── index.html      # Single-page frontend
└── README.md
```

## Running Locally

### Backend

```bash
cd backend
npm install
node index.js
# Server starts on http://localhost:3000
```

### Frontend

Open `frontend/index.html` directly in your browser, or serve it via any static server:

```bash
npx serve frontend
```

The API URL input in the UI defaults to `http://localhost:3000`. Update it to your hosted backend URL when testing against the deployed API.

## Deployment

| Component | Platform | URL |
|-----------|----------|-----|
| Backend   | Render   | *(add after deploy)* |
| Frontend  | Netlify  | *(add after deploy)* |

## API

**POST /bfhl**

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Returns structured hierarchy analysis including tree construction, cycle detection, depth calculation, invalid entry filtering, and duplicate edge tracking.
