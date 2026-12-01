// Online: the Vercel API URL. Locally: falls back to your laptop's Express.
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api";

export const getPets = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const res = await fetch(`${API}/pets?${params}`);
  if (!res.ok) throw new Error("Failed to fetch pets");
  return res.json();
};

export const getPet = async (id) => {
  const res = await fetch(`${API}/pets/${id}`);
  if (!res.ok) throw new Error("Failed to fetch pet");
  return res.json();
};

export const createPet = async (pet) => {
  const res = await fetch(`${API}/pets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pet),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to create pet");
  }
  return res.json();
};

export const updatePet = async (id, pet) => {
  const res = await fetch(`${API}/pets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pet),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to update pet");
  }
  return res.json();
};

export const deletePet = async (id) => {
  const res = await fetch(`${API}/pets/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete pet");
};

export const getOwners = async () => {
  const res = await fetch(`${API}/owners`);
  if (!res.ok) throw new Error("Failed to fetch owners");
  return res.json();
};
