import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PetList from "./PetList";
import PetDetail from "./PetDetail";
import PetAdd from "./PetAdd";
import PetEdit from "./PetEdit";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<PetList />} />
          <Route path="/pets/:id" element={<PetDetail />} />
          <Route path="/pets/new" element={<PetAdd />} />
          <Route path="/pets/:id/edit" element={<PetEdit />} />
        </Routes>
      </div>
    </Router>
  );
}
