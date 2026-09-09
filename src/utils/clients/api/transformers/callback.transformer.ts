type CallbackTransformerResponse = {
  success: boolean;
  token: string | null;
  error?: {
    code: string | number;
    message: string;
  };
};

/** Reads a login response, which may be the envelope, a plain text body or nothing at all. */
export function callbackTransformer(raw: any) {
  const token = typeof raw?.token === 'string' ? raw.token : null;
  const response: CallbackTransformerResponse = {
    success: raw?.success === true && !!token,
    token,
  };

  if (!response.success) {
    response.error = {
      code: raw?.error?.code ?? raw?.error?.statusCode ?? -1,
      message: raw?.error?.message || 'Unknown error',
    };
  }

  return response;
}
