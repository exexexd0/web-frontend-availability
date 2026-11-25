import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../app/store";
import { getComponentFeed, getSessionFeed, likeComponent } from "../entities/component/model/componentsSlice";
import { imageSource, MANAGE_ENGINE_LOGO, videoSource } from "../shared/lib/media";

function formatPercent(value: number | null) {
  return value === null || value === undefined ? "—" : value + "%";
}

function getDescriptionPreview(description: string) {
  return description.length > 170 ? description.slice(0, 170) : description;
}

export function FeedPage() {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const position = Math.max(1, Number(searchParams.get("position")) || 1);
  const navigate = useNavigate();
  const component = useSelector((state: RootState) => state.components.feed);
  const feedPosition = useSelector((state: RootState) => state.components.feedPosition);
  const loading = useSelector((state: RootState) => state.components.loading);
  const error = useSelector((state: RootState) => state.components.error);
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);
  const requestedId = id ? Number(id) : undefined;

  useEffect(() => {
    if (requestedId != null && !Number.isNaN(requestedId)) dispatch(getComponentFeed({ id: requestedId }));
    else dispatch(getSessionFeed(position));
  }, [dispatch, requestedId, position, isAuthenticated]);

  useEffect(() => {
    document.title = (component?.name ?? "Лента") + " — Лента компонентов";
    return () => {
      document.title = "Availability — услуги доступности";
    };
  }, [component?.name]);

  async function showNext() {
    if (!component || loading) return;
    navigate("/?position=" + (requestedId == null ? feedPosition + 1 : 1));
  }

  async function toggleLike() {
    if (!component || loading || isAuthenticated !== 1) return;
    const value = component.is_liked === 1 ? 0 : 1;
    try {
      await dispatch(likeComponent({ id: component.id, value })).unwrap();
      if (requestedId == null) await dispatch(getSessionFeed(feedPosition));
      else await dispatch(getComponentFeed({ id: component.id }));
    } catch {
      return;
    }
  }

  if (!component) {
    return <p className="grid-empty">{error ?? "Загрузка услуги"}</p>;
  }

  const descriptionTruncated = component.description.length > 170;
  const descriptionPreview = getDescriptionPreview(component.description);

  return (
    <article className="feed">
      <video
        className="feed__media"
        src={videoSource(component.video_url)}
        poster={imageSource(component.image_url)}
        autoPlay
        muted
        loop
        playsInline
        onError={(event) => {
          event.currentTarget.poster = "/default.jpg";
          event.currentTarget.src = "/default.mp4";
          event.currentTarget.load();
        }}
      />
      <div className="feed__scrim" aria-hidden="true" />

      <header className="feed__top">
        <div className="brand brand--light">
          <img className="brand__mark" src={MANAGE_ENGINE_LOGO} alt="ManageEngine" />
          <span className="brand__name">ManageEngine</span>
        </div>
      </header>

      <aside className="feed__actions" aria-label="Параметры и действия компонента">
        <div className="feed__metric">
          <span className="feed__metric-label">Доступность</span>
          <strong className="feed__metric-value">{formatPercent(component.uptime_percent)}</strong>
        </div>
        <div className="feed__metric">
          <span className="feed__metric-label">Влияние на систему</span>
          <strong className="feed__metric-value">{formatPercent(component.system_impact)}</strong>
        </div>
        <button
          className={"feed__action feed__action--like" + (component.is_liked === 1 ? " feed__action--liked" : "")}
          type="button"
          title={isAuthenticated === 1 ? "Поставить лайк" : "Лайк доступен после входа"}
          aria-label="Поставить лайк"
          disabled={loading || isAuthenticated !== 1}
          onClick={() => {
            void toggleLike();
          }}
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12.1 20.3 4.6 13a5.2 5.2 0 0 1 7.4-7.3l.1.1.1-.1a5.2 5.2 0 0 1 7.4 7.3l-7.5 7.3z"
              fill={component.is_liked === 1 ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </svg>
          <span className="feed__likes-count">{component.likes_count}</span>
        </button>
        <button
          className="feed__action feed__action--next"
          type="button"
          title="Пролистать дальше"
          aria-label="Пролистать дальше"
          disabled={loading}
          onClick={() => {
            void showNext();
          }}
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4a1 1 0 0 1 1 1v11.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4L11 16.6V5a1 1 0 0 1 1-1z" />
          </svg>
          <span className="feed__action-label">Пролистать дальше</span>
        </button>
      </aside>

      <div className="feed__body">
        <h1 className="feed__title">{component.name}</h1>
        {requestedId == null ? <p>Карточка № {feedPosition}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
        <div className="feed__description">
          {descriptionTruncated ? (
            <>
              <input
                className="feed__description-toggle"
                id={"description-toggle-" + component.id}
                type="checkbox"
              />
              <p className="feed__description-short">{descriptionPreview}…</p>
              <label className="feed__more feed__description-more" htmlFor={"description-toggle-" + component.id}>
                ЕЩЁ
              </label>
              <div className="feed__description-expanded">
                <p>{component.description}</p>
                <label className="feed__more feed__description-less" htmlFor={"description-toggle-" + component.id}>
                  СВЕРНУТЬ
                </label>
              </div>
            </>
          ) : (
            <p>{component.description}</p>
          )}
        </div>
      </div>
    </article>
  );
}
