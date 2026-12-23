// MSW for the server / for Vitest
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);