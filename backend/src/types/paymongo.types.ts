// PayMongo API types

export interface PayMongoCheckoutSessionRequest {
  data: {
    attributes: {
      billing:              { name: string; email: string; phone: string };
      line_items:           Array<{ currency: string; amount: number; name: string; quantity: number }>;
      payment_method_types: string[];
      success_url:          string;
      cancel_url:           string;
      description:          string;
      metadata:             Record<string, string>;
    };
  };
}

export interface PayMongoCheckoutSessionResponse {
  data: {
    id:         string;
    type:       'checkout_session';
    attributes: {
      checkout_url: string;
      status:       string;
      payments:     unknown[];
    };
  };
}

export interface PayMongoWebhookPayload {
  data: {
    id:         string; // event id
    type:       string; // e.g. 'checkout_session.payment.paid'
    attributes: {
      type: string;
      data: {
        id:         string; // checkout_session id
        attributes: {
          amount:      number; // centavos
          currency:    string;
          status:      string;
          description: string | null;
          metadata:    Record<string, string> | null;
          payments:    Array<{ id: string; attributes: { amount: number; status: string } }>;
        };
      };
    };
  };
}
