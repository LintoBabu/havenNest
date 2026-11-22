declare global {
  namespace Express {
    interface Request {
      /** Set by the requireAuth middleware for signed-in requests. */
      user?: { id: string };
    }
  }
}

export {};
