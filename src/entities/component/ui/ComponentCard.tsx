import { Link } from "react-router-dom";
import type { Component } from "../model/types";
import { imageSource } from "../../../shared/lib/media";

export function ComponentCard({
  component,
  showDelete,
  deleteDisabled,
  onDelete,
}: {
  component: Component;
  showDelete?: boolean;
  deleteDisabled?: boolean;
  onDelete?: () => void;
}) {
  return (
    <article className="component-card">
      {showDelete ? (
        <button
          type="button"
          className="component-card__delete"
          title="Удалить услугу"
          aria-label="Удалить услугу"
          disabled={deleteDisabled}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onDelete?.();
          }}
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M9 3h6l1 2h4v2H4V5h4l1-2zm1 6h2v8h-2V9zm4 0h2v8h-2V9zM7 9h2v8H7V9z" />
          </svg>
        </button>
      ) : null}
      <Link to={"/component/" + component.id}>
        <div className="component-card__media">
          <img
            src={imageSource(component.image_url)}
            alt={component.name}
            onError={(event) => {
              event.currentTarget.src = "/default.jpg";
            }}
          />
          <span className="component-card__likes">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.1 20.3 4.6 13a5.2 5.2 0 0 1 7.4-7.3l.1.1.1-.1a5.2 5.2 0 0 1 7.4 7.3l-7.5 7.3z" />
            </svg>
            {component.likes_count}
          </span>
        </div>
        <div className="component-card__body">
          <h2 className="component-card__title">{component.name}</h2>
          <div className="component-card__uptime">
            <span className="component-card__uptime-icon">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.2 16.6 4.8 12l1.4-1.4 3 3 8-8L18.6 7l-9.4 9.6z" />
              </svg>
            </span>
            Доступность: {component.uptime_percent === null ? "—" : component.uptime_percent + "%"}
          </div>
        </div>
      </Link>
    </article>
  );
}