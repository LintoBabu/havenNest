import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import "./index.css";
import App from "./App.jsx";
import { persistor, store } from "./redux/store.js";
import { signOutUserSuccess } from "./redux/user/userSlice.js";
import { setUnauthorizedHandler } from "./lib/api.js";

// If the session cookie has expired, clear the saved user so the UI shows "Sign in" again
setUnauthorizedHandler(() => store.dispatch(signOutUserSuccess()));

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
      </PersistGate>
    </Provider>
  </StrictMode>
);
