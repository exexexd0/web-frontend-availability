import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Link, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import { isTauri } from "@tauri-apps/api/core";
import { fetch as nativeFetch } from "@tauri-apps/plugin-http";
import { rankMatches, search, type Component } from "./search";
import "./native.css";

const native = isTauri();
const apiRoot = native ? (import.meta.env.VITE_TAURI_API || "http://127.0.0.1:8081").replace(/\/+$/, "") : "";
const mediaRoot = native ? (import.meta.env.VITE_TAURI_MEDIA || "http://127.0.0.1:9000").replace(/\/+$/, "") : "";
const request = native ? nativeFetch : fetch;
const size = 20;
async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await request(apiRoot + path, { signal });
  if (!response.ok) throw new Error("Ошибка API: " + response.status);
  return response.json() as Promise<T>;
}
function photo(value: string) {
  if (!value) return "/default.jpg";
  const path = value.startsWith("http") ? new URL(value).pathname : value.startsWith("/media/") ? value : "/media/" + value;
  return mediaRoot + path;
}
function Picture({ item }: { item: Component }) {
  return <img src={photo(item.image_url)} alt={item.name} onError={(e) => {
    if (!e.currentTarget.src.endsWith("/default.jpg")) e.currentTarget.src = "/default.jpg";
  }} />;
}
const percent = (n: number | null) => n == null ? "—" : n + "%";

function Catalog() {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page"));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const min = params.get("min") ?? "0";
  const [components, setComponents] = useState<Component[]>([]);
  const [total, setTotal] = useState(0);
  const [waiting, setWaiting] = useState(true);
  const [notice, setNotice] = useState("");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [scores, setScores] = useState<Map<number, number>>();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const action = useRef(0);
  const [refresh, setRefresh] = useState(0);

  function clear() {
    action.current++;
    setRunning(false);
    setFile(undefined);
    setScores(undefined);
    setNotice("");
    if (input.current) input.current.value = "";
  }

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const controller = new AbortController();
    setWaiting(true);
    setRunning(false);
    setFile(undefined);
    setScores(undefined);
    setNotice("");
    if (input.current) input.current.value = "";
    get<{ data: Component[]; total: number }>(
      "/api/components?" + new URLSearchParams({ uptime_percent: min, page: String(page), limit: String(size) }),
      controller.signal,
    ).then((result) => {
      if (controller.signal.aborted) return;
      setComponents(result.data);
      setTotal(result.total);
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setComponents([]);
        setTotal(0);
        setNotice(String(error.message));
      }
    }).finally(() => {
      if (!controller.signal.aborted) setWaiting(false);
    });
    return () => { controller.abort(); action.current++; };
  }, [min, page, refresh]);

  async function choose(image?: File) {
    if (!image) return;
    setFile(image);
    setScores(undefined);
    setProgress(0);
    setNotice("");
    setRunning(true);
    const id = ++action.current;
    try {
      const result = await search(image, components, (pct) => { if (action.current === id) setProgress(pct); });
      if (action.current === id) setScores(result);
    } catch (error) {
      if (action.current === id) setNotice("Не удалось обработать изображение. " + (error instanceof Error ? error.message : ""));
    } finally {
      if (action.current === id) setRunning(false);
    }
  }

  const pages = Math.max(1, Math.ceil(total / size));
  const visible = scores ? rankMatches(components, scores) : components;
  function go(next: number, filter = min) {
    clear();
    setParams({ min: filter, page: String(next) });
  }

  return <main>
    <h1>Компоненты системы</h1>
    <form className="toolbar" onSubmit={(e) => {
      e.preventDefault();
      const value = String(new FormData(e.currentTarget).get("minimum"));
      if (value === min && page === 1) setRefresh((count) => count + 1);
      go(1, value);
    }}>
      <label>Минимальная доступность, % <input key={min} name="minimum" type="number" min="0" max="100" step="0.01" defaultValue={min} required /></label>
      <button type="submit">Применить</button>
    </form>
    <section className="image-search" aria-label="Поиск по фотографии">
      {preview ? <img className="preview" src={preview} alt="Фото запроса" /> : <div className="preview placeholder">Нет фото</div>}
      <div className="actions">
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => void choose(e.target.files?.[0])} />
        <button disabled={waiting || running || components.length === 0} onClick={() => input.current?.click()}>Загрузить фото</button>
        <button className="secondary" disabled={!file} onClick={clear}>Сбросить</button>
        {running && <p role="status">{progress > 0 && progress < 100 ? `Загрузка модели… ${Math.round(progress)}%` : "Поиск по фотографии…"}</p>}
        <small>Фото сравнивается с английскими описаниями на текущей странице.</small>
      </div>
    </section>
    {notice && <p role="alert">{notice}</p>}
    {waiting ? <p role="status">Загрузка компонентов…</p> : <>
      <p className="catalog-count">Найдено: {total} · Страница {page} из {pages}</p>
      {scores && <p role="status">{visible.length ? `Найдено совпадений: ${visible.length}` : "Похожих компонентов на этой странице нет."}</p>}
      {!scores && !components.length && !notice && <p>Нет компонентов с такой доступностью.</p>}
      <div className="cards">
        {visible.map((item) => <Link key={item.id} className="card" data-id={item.id}
          data-similarity={scores?.get(item.id)} to={"/components/" + item.id + "?" + params.toString()}>
          <Picture item={item} />
          <div><h2>{item.name}</h2><p>{item.description}</p>
            <small>Доступность {percent(item.uptime_percent)} · Надёжность {percent(item.system_impact)}</small>
          </div>
          {scores && <strong>Сходство {(scores.get(item.id)! * 100).toFixed(1)}%</strong>}
          <span className="card-details">Подробнее</span>
        </Link>)}
      </div>
      <nav aria-label="Страницы компонентов">
        <button className="secondary" type="button" aria-label="Первая страница" disabled={page <= 1} onClick={() => go(1)}>«</button>
        <button className="secondary" type="button" disabled={page <= 1} onClick={() => go(page - 1)}>Назад</button>
        <span>{page} / {pages}</span>
        <button className="secondary" type="button" disabled={page >= pages} onClick={() => go(page + 1)}>Вперёд</button>
        <button className="secondary" type="button" aria-label="Последняя страница" disabled={page >= pages} onClick={() => go(pages)}>»</button>
      </nav>
    </>}
  </main>;
}

function Detail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [item, setItem] = useState<Component>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    get<{ data: Component }>("/api/components/feed/" + id, controller.signal)
      .then((result) => { if (!controller.signal.aborted) setItem(result.data); })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message); });
    return () => controller.abort();
  }, [id]);
  return <main>
    <Link to={"/?" + params.toString()}>К списку компонентов</Link>
    {item ? <article className="detail"><h1>{item.name}</h1><Picture item={item} />
      <p>{item.description}</p><p>Доступность {percent(item.uptime_percent)} · Надёжность {percent(item.system_impact)}</p>
    </article> : <p role={error ? "alert" : "status"}>{error || "Загрузка компонента…"}</p>}
  </main>;
}

createRoot(document.getElementById("root")!).render(<HashRouter><Routes>
  <Route path="/" element={<Catalog />} />
  <Route path="/components/:id" element={<Detail />} />
</Routes></HashRouter>);
