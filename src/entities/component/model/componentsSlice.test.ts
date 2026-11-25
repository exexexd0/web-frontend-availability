import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../shared/api", () => ({
  api: { api: {} },
  httpClient: { get: vi.fn() },
}));

import { httpClient } from "../../../shared/api";
import components, { getComponents, getSessionFeed, setMinUptime, setPage } from "./componentsSlice";

function createStore() {
  return configureStore({ reducer: { components, user: () => ({ isAuthenticated: 0 as const, token: null, error: null }) } });
}

const record = { id: 42, name: "Component", description: "Test", config_type: "Single Node" };

beforeEach(() => vi.mocked(httpClient.get).mockReset());

describe("pagination and session feed", () => {
  it("requests the selected page and filter, then stores the total and query time", async () => {
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: { data: [record], total: 105, page: 3, query_ms: 1.25 } });
    const store = createStore();
    store.dispatch(setMinUptime(99.5));
    store.dispatch(setPage(3));
    await store.dispatch(getComponents()).unwrap();
    expect(httpClient.get).toHaveBeenCalledWith("/api/components", { params: { uptime_percent: 99.5, page: 3, limit: 20 } });
    expect(store.getState().components).toMatchObject({ page: 3, total: 105, queryMs: 1.25, items: [{ id: 42 }] });
  });

  it("returns to page one when the filter changes", () => {
    const store = createStore();
    store.dispatch(setPage(5));
    store.dispatch(setMinUptime(99));
    expect(store.getState().components.page).toBe(1);
  });

  it("requests and displays the numbered session card", async () => {
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: { data: record, position: 101, batch: 2, batch_size: 100 } });
    const store = createStore();
    await store.dispatch(getSessionFeed(101)).unwrap();
    expect(httpClient.get).toHaveBeenCalledWith("/api/session-feed", { params: { position: 101 } });
    expect(store.getState().components).toMatchObject({ feedPosition: 101, feed: { id: 42 } });
  });

  it("reports server errors for guests instead of replacing data with a mock", async () => {
    vi.mocked(httpClient.get).mockRejectedValueOnce(new Error("offline"));
    const store = createStore();
    await store.dispatch(getComponents());
    expect(store.getState().components.error).toBeTruthy();
    expect(store.getState().components.items).toEqual([]);
  });
});
