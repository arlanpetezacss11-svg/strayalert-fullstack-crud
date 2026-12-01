import express from "express";
import cors from "cors";
import { pool } from "./db.js";

const app = express();

app.use(express.json());
app.use(cors());

// Validation function
function validatePet(pet) {
  const errors = [];

  if (!pet.pet_name || pet.pet_name.trim() === "") {
    errors.push("Pet name is required");
  }
  if (!pet.species || !["Dog", "Cat"].includes(pet.species)) {
    errors.push("Species must be Dog or Cat");
  }
  if (pet.sex && !["Male", "Female"].includes(pet.sex)) {
    errors.push("Sex must be Male or Female");
  }
  if (pet.age_years && (isNaN(pet.age_years) || pet.age_years < 0)) {
    errors.push("Age must be a positive number");
  }
  if (pet.is_vaccinated && !pet.vaccine_name) {
    errors.push("Vaccine name is required when pet is vaccinated");
  }
  if (pet.is_vaccinated && !pet.last_vaccination_date) {
    errors.push("Last vaccination date is required when pet is vaccinated");
  }

  return errors;
}

// GET /api/pets - List all pets with optional search
app.get("/api/pets", async (req, res) => {
  try {
    const { q, species, owner_id } = req.query;
    let sql = `
      SELECT p.*, o.full_name as owner_name
      FROM pets p
      JOIN owners o ON p.owner_id = o.owner_id
    `;
    const params = [];
    let paramIndex = 1;

    const conditions = [];
    if (q) {
      conditions.push(`(p.pet_name ILIKE $${paramIndex} OR p.breed ILIKE $${paramIndex + 1} OR p.color_markings ILIKE $${paramIndex + 2})`);
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      paramIndex += 3;
    }
    if (species) {
      conditions.push(`p.species = $${paramIndex}`);
      params.push(species);
      paramIndex += 1;
    }
    if (owner_id) {
      conditions.push(`p.owner_id = $${paramIndex}`);
      params.push(owner_id);
      paramIndex += 1;
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " ORDER BY p.registered_date DESC";

    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch pets" });
  }
});

// GET /api/pets/:id - Get one pet
app.get("/api/pets/:id", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.*, o.full_name as owner_name, o.email as owner_email, o.contact_number as owner_phone
       FROM pets p
       JOIN owners o ON p.owner_id = o.owner_id
       WHERE p.pet_id = $1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Pet not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch pet" });
  }
});

// POST /api/pets - Create new pet
app.post("/api/pets", async (req, res) => {
  const errors = validatePet(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Please fix the highlighted fields", errors });
  }

  const {
    owner_id,
    pet_name,
    species,
    sex,
    breed,
    color_markings,
    age_years,
    description,
    photo,
    is_vaccinated,
    vaccine_name,
    last_vaccination_date,
  } = req.body;

  try {
    const sql = `
      INSERT INTO pets (owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    const params = [
      owner_id,
      pet_name,
      species,
      sex || null,
      breed || null,
      color_markings || null,
      age_years || null,
      description || null,
      photo || null,
      is_vaccinated,
      vaccine_name || null,
      last_vaccination_date || null,
    ];

    const { rows } = await pool.query(sql, params);

    // Get the created pet with owner name
    const pet = await pool.query(
      `SELECT p.*, o.full_name as owner_name
       FROM pets p
       JOIN owners o ON p.owner_id = o.owner_id
       WHERE p.pet_id = $1`,
      [rows[0].pet_id]
    );

    res.status(201).json(pet.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create pet" });
  }
});

// PUT /api/pets/:id - Update pet
app.put("/api/pets/:id", async (req, res) => {
  const errors = validatePet(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Please fix the highlighted fields", errors });
  }

  const {
    owner_id,
    pet_name,
    species,
    sex,
    breed,
    color_markings,
    age_years,
    description,
    photo,
    is_vaccinated,
    vaccine_name,
    last_vaccination_date,
  } = req.body;

  try {
    const sql = `
      UPDATE pets
      SET owner_id = $1, pet_name = $2, species = $3, sex = $4, breed = $5, color_markings = $6,
          age_years = $7, description = $8, photo = $9, is_vaccinated = $10, vaccine_name = $11, last_vaccination_date = $12
      WHERE pet_id = $13
      RETURNING *
    `;
    const params = [
      owner_id,
      pet_name,
      species,
      sex || null,
      breed || null,
      color_markings || null,
      age_years || null,
      description || null,
      photo || null,
      is_vaccinated,
      vaccine_name || null,
      last_vaccination_date || null,
      req.params.id,
    ];

    const { rows } = await pool.query(sql, params);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Pet not found" });
    }

    // Get the updated pet with owner name
    const pet = await pool.query(
      `SELECT p.*, o.full_name as owner_name
       FROM pets p
       JOIN owners o ON p.owner_id = o.owner_id
       WHERE p.pet_id = $1`,
      [req.params.id]
    );

    res.json(pet.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update pet" });
  }
});

// DELETE /api/pets/:id - Delete pet
app.delete("/api/pets/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM pets WHERE pet_id = $1", [req.params.id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Pet not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete pet" });
  }
});

// GET /api/owners - Get all owners (for dropdown)
app.get("/api/owners", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT owner_id, full_name, email FROM owners ORDER BY full_name"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch owners" });
  }
});

// Run a normal server on your laptop; on Vercel, export the app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
