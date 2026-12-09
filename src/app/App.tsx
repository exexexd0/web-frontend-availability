import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "../widgets/app-layout/AppLayout";
import { AddPage } from "../pages/AddPage";
import { FeedPage } from "../pages/FeedPage";
import { GridPage } from "../pages/GridPage";
import { LoginPage } from "../pages/LoginPage";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/component/:id" element={<FeedPage />} />
          <Route path="/components" element={<GridPage />} />
          <Route path="/grid" element={<GridPage />} />
          <Route path="/add_component" element={<AddPage />} />
          <Route path="/add" element={<AddPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
