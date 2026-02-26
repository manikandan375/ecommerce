import { CartProvider } from "./Customer/Context/CartContext";
import Mainroute from "./Customer/Mainroute";
import { OrdersProvider } from './Customer/Context/OrdersContext';
import { Provider } from "react-redux";
import store from "../src/Customer/store";
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <CartProvider>
          <OrdersProvider>
            <Mainroute />
          </OrdersProvider>
        </CartProvider>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
