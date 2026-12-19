import React from "react";
import Navbar from "./Components/Navbar";
import Firstpage from "./Pages/Firstpage";
import { Routes, Route } from "react-router-dom";
import Editorpage from "./Pages/Editorpage";
import Practicepage from "./Pages/Practicepage";
import PracticeWorkspace from "./Pages/PracticeWorkspace";

const App = () => {
  return (
    <div>
      <Routes>
        <Route
          path="/"
          element={
            <div>
              <Navbar />
              <Firstpage />
            </div>
          }
        />

        <Route path="/editor" element={<Editorpage />} />

        <Route path="/practice" element={<Practicepage />} />

        <Route path="/practice/:id" element={<PracticeWorkspace />} />
      </Routes>
    </div>
  );
};

export default App;
