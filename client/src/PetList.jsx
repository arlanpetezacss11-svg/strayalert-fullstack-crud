import { useState, useEffect } from "react";
import { getPets, deletePet } from "./api";
import { Link } from "react-router-dom";

export default function PetList() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("");

  useEffect(() => {
    loadPets();
  }, [search, speciesFilter]);

  const loadPets = async () => {
    try {
      setLoading(true);
      const filters = {};
      if (search) filters.q = search;
      if (speciesFilter) filters.species = speciesFilter;
      const data = await getPets(filters);
      setPets(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this pet?")) return;
    try {
      await deletePet(id);
      loadPets();
    } catch (err) {
      alert("Failed to delete pet: " + err.message);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-danger">Error: {error}</div>;

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Pets</h1>
        <Link
          to="/pets/new"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Add Pet
        </Link>
      </div>

      <div className="mb-4 flex gap-4">
        <input
          type="text"
          placeholder="Search by name, breed, or color..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Species</option>
          <option value="Dog">Dog</option>
          <option value="Cat">Cat</option>
        </select>
      </div>

      {pets.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No pets found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pets.map((pet) => (
            <div key={pet.pet_id} className="border rounded-lg p-4 shadow-sm">
              <h2 className="text-xl font-semibold">{pet.pet_name}</h2>
              <p className="text-gray-600">{pet.species} - {pet.breed || "Unknown breed"}</p>
              <p className="text-sm text-gray-500">Owner: {pet.owner_name}</p>
              <p className="text-sm">
                {pet.is_vaccinated ? (
                  <span className="text-green-600">Vaccinated</span>
                ) : (
                  <span className="text-red-600">Not vaccinated</span>
                )}
              </p>
              <div className="mt-4 flex gap-2">
                <Link
                  to={`/pets/${pet.pet_id}`}
                  className="flex-1 bg-blue-600 text-white text-center py-2 rounded hover:bg-blue-700"
                >
                  View
                </Link>
                <Link
                  to={`/pets/${pet.pet_id}/edit`}
                  className="flex-1 bg-yellow-600 text-white text-center py-2 rounded hover:bg-yellow-700"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(pet.pet_id)}
                  className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
