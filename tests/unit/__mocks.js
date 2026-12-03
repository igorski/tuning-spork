import { vi } from "vitest";
import store from "@/store";

export const createMockStore = () => ({
    ...store,
    commit: vi.fn(),
    dispatch: vi.fn(),
});