# Pet Management CRUD App

A full-stack CRUD web application for managing pets in a veterinary clinic system.

## Live URL
https://strayalert-client.vercel.app

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL (Supabase)
- **Hosting:** Vercel

## Team & Roles
- **Frontend Developer (Noel/Arlan):** Built React components, routing, and UI
- **Backend Developer (Noel/Arlan):** Built Express API, database queries, and validation
- **Database Developer (Noel/Arlan):** Designed schema, migrated MySQL to PostgreSQL, added sample data

## Features

- Full CRUD operations for pets
- Search and filter pets by name, breed, color, or species
- View detailed pet information
- Add new pets with validation
- Edit existing pets
- Delete pets with confirmation
- Dropdown selection for owners
- Responsive design (mobile-friendly)
- Error handling and loading states

## Database Schema

### Major Table (Full CRUD): `pets`
- pet_id (SERIAL PRIMARY KEY)
- owner_id (Foreign Key to owners)
- pet_name, species, sex, breed, color_markings
- age_years, description, photo
- is_vaccinated, vaccine_name, last_vaccination_date
- registered_date

### Supporting Table (Read-only): `owners`
- owner_id, full_name, email, contact_number, address, password_hash, registered_date

## Local Development Setup

### Prerequisites
- Node.js 18+
- MySQL Server (or use XAMPP/WAMP)
- npm

### Database Setup

1. **Create MySQL database:**
```sql
CREATE DATABASE strayalert;
```

2. **Import the schema:**
```bash
mysql -u root -p strayalert < database/db_project.sql
```

3. **Add sample data** (create owners and pets as needed)

### Backend Setup

1. **Navigate to server folder:**
```bash
cd server
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create .env file:**
```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
CLIENT_URL=http://localhost:5173
```

4. **Start the server:**
```bash
node index.js
```

Server will run at http://localhost:3000

### Frontend Setup

1. **Navigate to client folder:**
```bash
cd client
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create .env file:**
```env
VITE_API_URL=http://localhost:3000
```

4. **Start the development server:**
```bash
npm run dev
```

Client will run at http://localhost:5173

## API Routes

| Method | Route | Purpose |
|--------|-------|---------|
| GET | /api/pets | List all pets (with search/filter) |
| GET | /api/pets/:id | Get one pet |
| POST | /api/pets | Create new pet |
| PUT | /api/pets/:id | Update pet |
| DELETE | /api/pets/:id | Delete pet |
| GET | /api/owners | Get all owners (for dropdown) |

## Deployment

### Supabase Setup

1. Create a Supabase project at supabase.com
2. Copy the transaction pooler URI (DATABASE_URL)
3. Run the PostgreSQL schema in Supabase SQL Editor:
```bash
database/supabase_schema.sql
```
4. Export data from MySQL as CSV and import to Supabase
5. Reset sequences after import:
```sql
SELECT setval(pg_get_serial_sequence('pets', 'pet_id'), (SELECT MAX(pet_id) FROM pets));
SELECT setval(pg_get_serial_sequence('owners', 'owner_id'), (SELECT MAX(owner_id) FROM owners));
```

### Convert Express to PostgreSQL

1. In server folder:
```bash
npm uninstall mysql2
npm install pg
```

2. Update server/db.js to use pg:
```javascript
import pg from "pg";
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 3,
});
```

3. Update all SQL queries:
- `await pool.execute(sql, [a, b])` → `await pool.query(sql, [a, b])`
- `WHERE id = ?` → `WHERE id = $1`
- `result.insertId` → Add `RETURNING *` to INSERT and use `rows[0]`
- `result.affectedRows === 0` → `result.rowCount === 0`

### Deploy to Vercel

1. **Push to GitHub** (exclude .env and node_modules)

2. **Deploy Server:**
   - Go to vercel.com
   - Add New Project → Import your repo
   - Set Root Directory to `server`
   - Add environment variable: `DATABASE_URL` (your Supabase URI)
   - Deploy

3. **Deploy Client:**
   - Add New Project → Same repo
   - Set Root Directory to `client`
   - Add environment variable: `VITE_API_URL` (your server URL without /api)
   - Deploy

4. **Update Server CORS:**
   - Go to server project → Settings → Environment Variables
   - Add `CLIENT_URL` (your client URL)
   - Redeploy server

## Environment Variables

### Server (.env)
```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
CLIENT_URL=http://localhost:5173
```

### Client (.env)
```env
VITE_API_URL=http://localhost:3000
```

For production:
```env
VITE_API_URL=https://strayalert-api.vercel.app
```

## Screenshots

### Desktop View
![Desktop View](screenshots/desktop-view.png)

### Mobile View
![Mobile View](screenshots/mobile-view.png)

### Add Pet Form
![Add Pet Form](screenshots/add-pet-form.png)

## Changes from the Database Project

- Added API layer (Express) for CRUD operations
- Converted MySQL schema to PostgreSQL for Supabase
- Built React frontend with search, validation, and error handling
- Added Row Level Security (RLS) to lock Supabase tables from public API
- All business logic moved from database triggers to Express routes
- Changed from local MySQL to cloud-based Supabase PostgreSQL

## Validation Rules

- Pet name: required, cannot be empty
- Species: must be "Dog" or "Cat"
- Sex: optional, must be "Male" or "Female" if provided
- Age: optional, must be non-negative number
- Vaccination: if checked, vaccine name and date are required

## Testing

Test all CRUD operations before deploying:
1. List pets
2. Search by name/breed/color
3. Filter by species
4. View pet details
5. Add new pet
6. Edit existing pet
7. Delete pet with confirmation
8. Test validation on all forms

## License

MIT License
