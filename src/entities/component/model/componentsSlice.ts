import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { api, httpClient } from "../../../shared/api";
import { errorMessage } from "../../../shared/api/errorMessage";
import type { UserState } from "../../user/model/userSlice";
import { MOCK_COMPONENTS } from "./mockComponents";
import type { Component, ConfigType } from "./types";

interface ComponentsState {
  items: Component[];
  feed: Component | null;
  page: number;
  total: number;
  queryMs: number | null;
  feedPosition: number;
  draft: Component | null;
  filters: { minUptime: number };
  loadingCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: ComponentsState = {
  items: [],
  feed: null,
  page: 1,
  total: 0,
  queryMs: null,
  feedPosition: 1,
  draft: null,
  filters: { minUptime: 0 },
  loadingCount: 0,
  loading: false,
  error: null,
};

type AppSliceState = { user: UserState; components: ComponentsState };

const IS_GITHUB_PAGES = import.meta.env.PROD && import.meta.env.BASE_URL !== "/";

interface ServiceRecord {
  id?: number;
  name?: string;
  description?: string;
  image_url?: string;
  video_url?: string;
  model_url?: string;
  angle_x?: number;
  angle_y?: number;
  config_type?: string;
  uptime_percent?: number;
  system_impact?: number;
  likes_count?: number;
  is_owner?: number;
  is_liked?: number;
  created_at?: string;
}

function asConfig(value: string | undefined): ConfigType {
  if (value === "Clustering" || value === "Replication" || value === "Single Node") return value;
  return "Single Node";
}

function toComponent(item: ServiceRecord): Component | null {
  if (item.id == null) return null;
  return {
    id: item.id,
    name: item.name ?? "",
    description: item.description ?? "",
    image_url: item.image_url ?? "",
    video_url: item.video_url ?? "",
    model_url: item.model_url,
    angle_x: item.angle_x,
    angle_y: item.angle_y,
    config_type: asConfig(item.config_type),
    uptime_percent: item.uptime_percent ?? null,
    system_impact: item.system_impact ?? null,
    likes_count: item.likes_count ?? 0,
    is_owner: item.is_owner,
    is_liked: item.is_liked,
    created_at: item.created_at,
  };
}

function mockFeed(id?: number, next?: boolean) {
  const items = MOCK_COMPONENTS;
  if (id == null) return items[0];
  const index = items.findIndex((item) => item.id === id);
  const current = index >= 0 ? index : 0;
  return next ? items[(current + 1) % items.length] : items[current];
}

function begin(state: ComponentsState) {
  state.loadingCount += 1;
  state.loading = true;
  state.error = null;
}

function finish(state: ComponentsState) {
  state.loadingCount = Math.max(0, state.loadingCount - 1);
  state.loading = state.loadingCount > 0;
}

const PAGE_SIZE = 20;
type PageResponse = { data: ServiceRecord[]; total: number; page: number; query_ms: number };
type FeedResponse = { data: ServiceRecord; position: number; batch: number; batch_size: number };
let initialFeedRequest: Promise<FeedResponse> | null = null;

function mockPage(minUptime: number, page: number) {
  const filtered = MOCK_COMPONENTS.filter((item) => (item.uptime_percent ?? 0) >= minUptime);
  const start = Math.max(0, page - 1) * PAGE_SIZE;
  return {
    items: filtered.slice(start, start + PAGE_SIZE),
    total: filtered.length,
    queryMs: 0.12,
  };
}

// Share the initial request so the layout and feed use the same session cookie.
export function initializeFeed() {
  if (IS_GITHUB_PAGES) {
    return Promise.resolve({ data: mockFeed() as unknown as ServiceRecord, position: 1, batch: 1, batch_size: 1 });
  }
  if (!initialFeedRequest) {
    initialFeedRequest = httpClient.get<FeedResponse>("/api/session-feed", { params: { position: 1 } })
      .then((response) => response.data)
      .finally(() => { initialFeedRequest = null; });
  }
  return initialFeedRequest;
}

export const getComponents = createAsyncThunk("components/getComponents", async (_, { getState, rejectWithValue }) => {
  const state = getState() as AppSliceState;
  if (IS_GITHUB_PAGES) {
    return mockPage(state.components.filters.minUptime, state.components.page);
  }
  try {
    const response = await httpClient.get<PageResponse>("/api/components", { params: {
      uptime_percent: state.components.filters.minUptime, page: state.components.page, limit: PAGE_SIZE,
    } });
    return { items: response.data.data.flatMap((item) => {
      const component = toComponent(item);
      return component ? [component] : [];
    }), total: response.data.total, queryMs: response.data.query_ms };
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Не удалось загрузить услуги"));
  }
});

export const getSessionFeed = createAsyncThunk("components/getSessionFeed", async (request: number | { position: number; next: true }, { rejectWithValue }) => {
  const position = typeof request === "number" ? request : request.position;
  const next = typeof request !== "number" ? true : undefined;
  if (IS_GITHUB_PAGES) {
    return { component: mockFeed(position, next), position: next ? position + 1 : position };
  }
  try {
    const data = position === 1 && !next ? await initializeFeed() :
      (await httpClient.get<FeedResponse>("/api/session-feed", { params: { position, next } })).data;
    const component = toComponent(data.data);
    if (!component) return rejectWithValue("Услуга не найдена");
    return { component, position: data.position };
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Не удалось загрузить ленту"));
  }
});

export const getComponentFeed = createAsyncThunk(
  "components/getComponentFeed",
  async (arg: { id?: number; next?: boolean } | undefined, { getState, rejectWithValue }) => {
    const state = getState() as AppSliceState;
    if (IS_GITHUB_PAGES) return mockFeed(arg?.id, arg?.next);
    try {
      const response =
        arg?.id == null
          ? await api.api.componentsFeedList()
          : await api.api.componentsFeedDetail(arg.id, arg.next ? { next: true } : undefined);
      const component = toComponent(response.data.data ?? {});
      if (!component) return rejectWithValue("Услуга не найдена");
      return component;
    } catch (error) {
      if (state.user.isAuthenticated === 0) return mockFeed(arg?.id, arg?.next);
      return rejectWithValue(errorMessage(error, "Не удалось загрузить ленту"));
    }
  },
);

export const getComponentDraft = createAsyncThunk("components/getComponentDraft", async (_, { rejectWithValue }) => {
  try {
    const response = await api.api.componentsDraftList();
    const component = toComponent(response.data.data ?? {});
    if (!component) return rejectWithValue("empty");
    return component;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return rejectWithValue("empty");
    return rejectWithValue(errorMessage(error, "Не удалось загрузить черновик"));
  }
});

export const addComponent = createAsyncThunk(
  "components/addComponent",
  async (
    body: {
      name: string;
      description: string;
      config_type: ConfigType;
      image?: File;
      model?: File;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.api.componentsCreate({
        name: body.name,
        description: body.description,
        config_type: body.config_type,
        ...(body.image ? { image: body.image } : {}),
        ...(body.model ? { model: body.model } : {}),
      });
      const component = toComponent(response.data.data ?? {});
      if (!component) return rejectWithValue("Не удалось создать услугу");
      return component;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Не удалось создать услугу"));
    }
  },
);

export const publishComponent = createAsyncThunk(
  "components/publishComponent",
  async (body: { id: number; uptime_percent: number; system_impact: number }, { rejectWithValue }) => {
    try {
      const response = await api.api.componentsUpdate(body.id, {
        uptime_percent: body.uptime_percent,
        system_impact: body.system_impact,
      });
      const component = toComponent(response.data.data ?? {});
      if (!component) return rejectWithValue("Не удалось опубликовать услугу");
      return component;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Не удалось опубликовать услугу"));
    }
  },
);

export const deleteComponent = createAsyncThunk("components/deleteComponent", async (id: number, { rejectWithValue }) => {
  try {
    await api.api.componentsDelete(id);
    return id;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Не удалось удалить услугу"));
  }
});

export const likeComponent = createAsyncThunk(
  "components/likeComponent",
  async (body: { id: number; value: 0 | 1 }, { rejectWithValue }) => {
    try {
      const response = await api.api.componentsLikeCreate(body.id, { value: body.value });
      return response.data.data ?? { component_id: body.id, value: body.value };
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Не удалось сохранить лайк"));
    }
  },
);

const componentsSlice = createSlice({
  name: "components",
  initialState,
  reducers: {
    setMinUptime(state, action: PayloadAction<number>) {
      state.filters.minUptime = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    resetFilters(state) {
      state.filters.minUptime = 0;
      state.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getComponents.pending, begin)
      .addCase(getComponents.fulfilled, (state, action) => {
        finish(state);
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.queryMs = action.payload.queryMs;
      })
      .addCase(getComponents.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось загрузить услуги");
      })
      .addCase(getSessionFeed.pending, begin)
      .addCase(getSessionFeed.fulfilled, (state, action) => {
        finish(state);
        state.feed = action.payload.component;
        state.feedPosition = action.payload.position;
      })
      .addCase(getSessionFeed.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось загрузить ленту");
      })
      .addCase(getComponentFeed.pending, begin)
      .addCase(getComponentFeed.fulfilled, (state, action) => {
        finish(state);
        state.feed = action.payload;
      })
      .addCase(getComponentFeed.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось загрузить ленту");
      })
      .addCase(getComponentDraft.pending, begin)
      .addCase(getComponentDraft.fulfilled, (state, action) => {
        finish(state);
        state.draft = action.payload;
      })
      .addCase(getComponentDraft.rejected, (state, action) => {
        finish(state);
        if (action.payload === "empty") return;
        state.error = String(action.payload ?? "Не удалось загрузить черновик");
      })
      .addCase(addComponent.pending, begin)
      .addCase(addComponent.fulfilled, (state, action) => {
        finish(state);
        state.draft = action.payload;
      })
      .addCase(addComponent.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось создать услугу");
      })
      .addCase(publishComponent.pending, begin)
      .addCase(publishComponent.fulfilled, (state) => {
        finish(state);
        state.draft = null;
      })
      .addCase(publishComponent.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось опубликовать услугу");
      })
      .addCase(deleteComponent.pending, begin)
      .addCase(deleteComponent.fulfilled, (state, action) => {
        finish(state);
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteComponent.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось удалить услугу");
      })
      .addCase(likeComponent.pending, begin)
      .addCase(likeComponent.fulfilled, finish)
      .addCase(likeComponent.rejected, (state, action) => {
        finish(state);
        state.error = String(action.payload ?? "Не удалось сохранить лайк");
      });
  },
});

export const { setMinUptime, setPage, resetFilters } = componentsSlice.actions;
export default componentsSlice.reducer;
