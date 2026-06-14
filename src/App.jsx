import { BrowserRouter, Routes, Route } from "react-router-dom";
import StockPage from "./pages/StockPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StockPage />} />
      </Routes>
    </BrowserRouter>
  );
}