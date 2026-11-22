import request from "supertest";
import app from "../api/app.js";

export const api = () => request(app);

let counter = 0;

/** Creates a user, signs in and returns { agent, user } where agent keeps the auth cookie. */
export async function signedInUser(overrides = {}) {
  counter += 1;
  const credentials = {
    username: `user${counter}`,
    email: `user${counter}@test.com`,
    password: "secret123",
    ...overrides,
  };
  await request(app).post("/api/auth/signup").send(credentials).expect(201);
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/signin")
    .send({ email: credentials.email, password: credentials.password })
    .expect(200);
  return { agent, user: res.body, credentials };
}

export const validListing = (overrides = {}) => ({
  name: "Bright 2BHK apartment near the park",
  description: "Sunny flat with a balcony",
  address: "MG Road, Kochi",
  regularPrice: 1000,
  discountPrice: 0,
  bathrooms: 1,
  bedrooms: 2,
  furnished: true,
  parking: false,
  type: "rent",
  offer: false,
  imageUrls: ["https://example.com/1.jpg"],
  ...overrides,
});

export async function createListing(agent, overrides) {
  const res = await agent.post("/api/listing/create").send(validListing(overrides)).expect(201);
  return res.body;
}
