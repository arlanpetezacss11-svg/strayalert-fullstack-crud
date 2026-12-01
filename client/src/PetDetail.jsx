import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPet } from "./api";

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPet();
  }, [id]);

  const loadPet = async () => {
    try {
      setLoading(true);
      const data = await getPet(id);
      setPet(data);
      setError(null);
    } catch (err) {
      setError("Pet not found");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-danger">{error}</div>;
  if (!pet) return <div className="p-4">Pet not found</div>;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <Link to="/" className="text-blue-600 hover:underline">← Back to list</Link>
      <div className="mt-4 border rounded-lg p-6 shadow-sm">
        <h1 className="text-3xl font-bold mb-4">{pet.pet_name}</h1>
        <div className="space-y-2">
          <p><strong>Species:</strong> {pet.species}</p>
          <p><strong>Breed:</strong> {pet.breed || "Unknown"}</p>
          <p><strong>Sex:</strong> {pet.sex || "Unknown"}</p>
          <p><strong>Color:</strong> {pet.color_markings || "Unknown"}</p>
          <p><strong>Age:</strong> {pet.age_years ? `${pet.age_years} years` : "Unknown"}</p>
          <p><strong>Vaccinated:</strong> {pet.is_vaccinated ? "Yes" : "No"}</p>
          {pet.is_vaccinated && (
            <>
              <p><strong>Vaccine:</strong> {pet.vaccine_name || "Unknown"}</p>
              <p><strong>Last Vaccination:</strong> {pet.last_vaccination_date || "Unknown"}</p>
            </>
          )}
          <p><strong>Description:</strong> {pet.description || "No description"}</p>
          <p><strong>Owner:</strong> {pet.owner_name}</p>
          <p><strong>Owner Email:</strong> {pet.owner_email}</p>
          <p><strong>Owner Phone:</strong> {pet.owner_phone}</p>
          <p><strong>Registered:</strong> {pet.registered_date}</p>
        </div>
        <div className="mt-6 flex gap-2">
          <Link
            to={`/pets/${pet.pet_id}/edit`}
            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
          >
            Edit
          </Link>
        </div>
      </div>
    </div>
  );
}
