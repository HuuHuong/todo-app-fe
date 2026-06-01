import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HomeScreen } from "@screens/home";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
      </Routes>
    </BrowserRouter>
  );
}
