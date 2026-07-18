# StockSense — Quick Start (Demo)

## 1. Backend (FastAPI)
```
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Runs at http://127.0.0.1:8000 (docs at /docs). The included `stocksense.db` is already seeded.
If you need to reseed from CSVs: put the `data/` folder next to `backend/` (already set up that way) and run `python seed_database.py`.

## 2. Frontend (React + Vite)
```
cd frontend
npm install
npm run dev
```
Runs at http://localhost:5173 and calls the API at http://127.0.0.1:8000/api (see `src/utils/api.js`).

## Demo flow
1. **Sales** page → Record a sale for a product with low stock → inventory decreases automatically.
2. **Dashboard** → see Total Products, Low Stock, AI Recommendations, Pending POs, and the sales/demand chart update.
3. **AI Recommendations** page → shows products needing reorder with suggested supplier + quantity → click "Generate Purchase Order".
4. **Purchase Orders** page → new order appears as "Pending" → click **Approve** → status flips to "Delivered" and stock is restocked automatically.

Start the backend first, then the frontend.
