import request from "supertest";
import type TestAgent from "supertest/lib/agent.js";
import { createApp } from "../src/app.js";

export const app = createApp();
export const api = () => request(app);

let counter = 0;

export type SignedInUser = {
  agent: TestAgent;
  user: { _id: string; username: string; email: string };
  credentials: { username: string; email: string; password: string };
};

/** Signs up a fresh user and returns an agent that keeps their session cookie. */
export async function signedInUser(overrides: Partial<SignedInUser["credentials"]> = {}): Promise<SignedInUser> {
  counter += 1;
  const credentials = {
    username: `user${counter}`,
    email: `user${counter}@test.com`,
    password: "secret123",
    ...overrides,
  };
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/sign-up").send(credentials).expect(201);
  return { agent, user: res.body, credentials };
}

export const validListing = (overrides: Record<string, unknown> = {}) => ({
  title: "Bright 2BHK apartment near the park",
  description: "Sunny flat with a balcony, close to the metro and shops.",
  address: "MG Road, Kochi",
  type: "rent",
  price: 1000,
  offer: false,
  discountPrice: 0,
  bedrooms: 2,
  bathrooms: 1,
  furnished: true,
  parking: false,
  images: ["https://example.com/1.jpg"],
  propertyType: "apartment",
  area: 1100,
  ...overrides,
});

export async function createListing(agent: TestAgent, overrides?: Record<string, unknown>) {
  const res = await agent.post("/api/listings").send(validListing(overrides)).expect(201);
  return res.body as { _id: string; owner: string; title: string; price: number };
}
