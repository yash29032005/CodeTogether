import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { FileProvider } from "./Context/FileContext.jsx";
import "./index.css";
import App from "./App.jsx";
import { UserProvider } from "./Context/UserContext.jsx";
import { ChatProvider } from "./Context/ChatContext.jsx";
import { ToastContainer } from "react-toastify";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <UserProvider>
      <ChatProvider>
        <FileProvider>
          <ToastContainer
            position="bottom-right"
            autoClose={2600}
            hideProgressBar
            newestOnTop
            closeOnClick
            pauseOnHover
            limit={2}
            toastClassName="ct-toast"
            bodyClassName="ct-toast-body"
          />
          <App />
        </FileProvider>
      </ChatProvider>
    </UserProvider>
  </BrowserRouter>
);
