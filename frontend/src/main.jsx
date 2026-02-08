import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { ShopContextProvider } from "./context/ShopContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { CustomerProvider } from "./context/CustomerContext.jsx";
import { ProductProvider } from "./context/ProductContext.jsx";
import { InvoiceProvider } from "./context/InvoiceContext.jsx";
import { PaymentProvider } from "./context/PaymentContext.jsx";
import { UserProvider } from "./context/UserContext.jsx";
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ThemeProvider>
      <UserProvider>
        <ShopContextProvider>
          <CustomerProvider>
            <ProductProvider>
              <InvoiceProvider>
                <PaymentProvider>
                  <App />
                  <Toaster position="top-right" />
                </PaymentProvider>
              </InvoiceProvider>
            </ProductProvider>
          </CustomerProvider>
        </ShopContextProvider>
      </UserProvider>
    </ThemeProvider>
  </BrowserRouter>
);
