import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPet, updatePet, getOwners } from "./api";

export default function PetEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    owner_id: "",
    pet_name: "",
    species: "Dog",
    sex: "",
    breed: "",
    color_markings: "",
    age_years: "",
    description: "",
    is_vaccinated: false,
    vaccine_name: "",
    last_vaccination_date: "",
  });

  useEffect(() => {
    loadPet();
    loadOwners();
  }, [id]);

  const loadPet = async () => {
    try {
      const data = await getPet(id);
      setForm({
        owner_id: data.owner_id,
        pet_name: data.pet_name,
        species: data.species,
        sex: data.sex || "",
        breed: data.breed || "",
        color_markings: data.color_markings || "",
        age_years: data.age_years || "",
        description: data.description || "",
        is_vaccinated: data.is_vaccinated === true,
        vaccine_name: data.vaccine_name || "",
        last_vaccination_date: data.last_vaccination_date || "",
      });
    } catch (err) {
      setError("Pet not found");
    } finally {
      setLoading(false);
    }
  };

  const loadOwners = async () => {
    try {
      const data = await getOwners();
      setOwners(data);
    } catch (err) {
      console.error("Failed to load owners:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      // Convert owner_id and age_years to numbers
      const petData = {
        ...form,
        owner_id: parseInt(form.owner_id),
        age_years: form.age_years ? parseInt(form.age_years) : null,
      };
      await updatePet(id, petData);
      navigate(`/pets/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error && !form.pet_name) return <div className="p-4 text-danger">{error}</div>;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <Link to={`/pets/${id}`} className="text-blue-600 hover:underline">← Back to pet</Link>
      <h1 className="text-3xl font-bold mt-4 mb-6">Edit Pet</h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 p-3 rounded mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-semibold mb-1">Owner *</label>
          <select
            name="owner_id"
            value={form.owner_id}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          >
            <option value="">Select owner</option>
            {owners.map((owner) => (
              <option key={owner.owner_id} value={owner.owner_id}>
                {owner.full_name} ({owner.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Pet Name *</label>
          <input
            type="text"
            name="pet_name"
            value={form.pet_name}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Species *</label>
          <select
            name="species"
            value={form.species}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          >
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Sex</label>
          <select
            name="sex"
            value={form.sex}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="">Select sex</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Breed</label>
          <input
            type="text"
            name="breed"
            value={form.breed}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Color/Markings</label>
          <input
            type="text"
            name="color_markings"
            value={form.color_markings}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Age (years)</label>
          <input
            type="number"
            name="age_years"
            value={form.age_years}
            onChange={handleChange}
            min="0"
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_vaccinated"
            id="is_vaccinated"
            checked={form.is_vaccinated}
            onChange={handleChange}
            className="w-4 h-4"
          />
          <label htmlFor="is_vaccinated" className="font-semibold">Vaccinated</label>
        </div>

        {form.is_vaccinated && (
          <>
            <div>
              <label className="block font-semibold mb-1">Vaccine Name *</label>
              <input
                type="text"
                name="vaccine_name"
                value={form.vaccine_name}
                onChange={handleChange}
                required={form.is_vaccinated}
                className="w-full border p-2 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Last Vaccination Date *</label>
              <input
                type="date"
                name="last_vaccination_date"
                value={form.last_vaccination_date}
                onChange={handleChange}
                required={form.is_vaccinated}
                className="w-full border p-2 rounded"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-yellow-600 text-white py-2 rounded hover:bg-yellow-700 disabled:bg-gray-400"
        >
          {loading ? "Saving..." : "Update Pet"}
        </button>
      </form>
    </div>
  );
}
