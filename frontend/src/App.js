import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./components/custom/Dashboard";
import PlaybookDetail from "./components/custom/PlaybookDetail";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/playbook/:id" element={<PlaybookDetail />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
