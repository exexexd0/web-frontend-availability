import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import { deleteComponent, getComponents, setMinUptime, setPage } from "../entities/component/model/componentsSlice";
import { ComponentCard } from "../entities/component/ui/ComponentCard";
import { ComponentFilter } from "../features/component-filter/ui/ComponentFilter";
import { MANAGE_ENGINE_LOGO } from "../shared/lib/media";

export function GridPage() {
  const dispatch = useDispatch<AppDispatch>();
  const items = useSelector((state: RootState) => state.components.items);
  const minUptime = useSelector((state: RootState) => state.components.filters.minUptime);
  const page = useSelector((state: RootState) => state.components.page);
  const total = useSelector((state: RootState) => state.components.total);
  const queryMs = useSelector((state: RootState) => state.components.queryMs);
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const loading = useSelector((state: RootState) => state.components.loading);
  const error = useSelector((state: RootState) => state.components.error);
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);

  useEffect(() => {
    dispatch(getComponents());
  }, [dispatch, isAuthenticated, minUptime, page]);

  return (
    <div className="grid-page">
      <header className="grid-page__header">
        <div className="brand">
          <img className="brand__mark" src={MANAGE_ENGINE_LOGO} alt="ManageEngine" />
          <span className="brand__name">ManageEngine</span>
        </div>
      </header>

      <ComponentFilter
        value={minUptime}
        disabled={loading}
        onChange={(next) => { if (next === minUptime && page === 1) void dispatch(getComponents()); else dispatch(setMinUptime(next)); }}
      />
      {error ? <p className="form-error">{error}</p> : null}

      <p className="grid-pagination__info">Найдено: {total} · Страница {page} из {totalPages}{queryMs !== null ? ` · Запрос к БД: ${queryMs} мс` : ""}</p>
      <section className="component-grid" aria-label="Опубликованные компоненты системы">
        {items.length ? (
          items.map((item) => (
            <ComponentCard
              key={item.id}
              component={item}
              showDelete={isAuthenticated === 1 && item.is_owner === 1}
              deleteDisabled={loading}
              onDelete={() => {
                void dispatch(deleteComponent(item.id))
                  .unwrap()
                  .then(() => dispatch(getComponents()))
                  .catch(() => undefined);
              }}
            />
          ))
        ) : (
          <p className="grid-empty">Нет опубликованных компонентов с такой доступностью.</p>
        )}
      </section>
      <nav className="grid-pagination" aria-label="Страницы компонентов">
        <button type="button" disabled={loading || page <= 1} onClick={() => dispatch(setPage(1))}>«</button>
        <button type="button" disabled={loading || page <= 1} onClick={() => dispatch(setPage(page - 1))}>Назад</button>
        <span>{page} / {totalPages}</span>
        <button type="button" disabled={loading || page >= totalPages} onClick={() => dispatch(setPage(page + 1))}>Вперёд</button>
        <button type="button" disabled={loading || page >= totalPages} onClick={() => dispatch(setPage(totalPages))}>»</button>
      </nav>
    </div>
  );
}
