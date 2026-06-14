declare module "@paypal/react-paypal-js" {
  import type React from "react";
  export const PayPalButtons: React.ComponentType<any>;
  export function usePayPalScriptReducer(): [any, (action: any) => void];
  export const PayPalScriptProvider: React.ComponentType<any>;
  export default PayPalButtons;
}
