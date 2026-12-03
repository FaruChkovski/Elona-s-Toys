// Vitest runs in Node where the `server-only` package throws by design.
// Stub it so server modules (flags, inventory, notify) can be imported in tests.
import { vi } from "vitest"

vi.mock("server-only", () => ({}))