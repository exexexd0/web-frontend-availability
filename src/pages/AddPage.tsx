import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../app/store";
import { addComponent, getComponentDraft, publishComponent } from "../entities/component/model/componentsSlice";
import type { ConfigType } from "../entities/component/model/types";
import { imageSource, MANAGE_ENGINE_LOGO, videoSource } from "../shared/lib/media";

function selectedFile(event: ChangeEvent<HTMLInputElement>) {
  return event.target.files?.[0];
}

function fileFrom(data: FormData, name: string) {
  const value = data.get(name);
  return value instanceof File && value.size > 0 ? value : undefined;
}

export function AddPage() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);
  const draft = useSelector((state: RootState) => state.components.draft);
  const loading = useSelector((state: RootState) => state.components.loading);
  const error = useSelector((state: RootState) => state.components.error);
  const [imagePreview, setImagePreview] = useState("/default.jpg");
  const [videoPreview, setVideoPreview] = useState("/default.mp4");

  useEffect(() => {
    if (isAuthenticated === 0) navigate("/login", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated === 1) dispatch(getComponentDraft());
  }, [dispatch, isAuthenticated]);

  function changeImage(event: ChangeEvent<HTMLInputElement>) {
    const file = selectedFile(event);
    if (file) setImagePreview(URL.createObjectURL(file));
  }

  function changeVideo(event: ChangeEvent<HTMLInputElement>) {
    const file = selectedFile(event);
    if (file) setVideoPreview(URL.createObjectURL(file));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const configType = String(data.get("config_type") ?? "Single Node") as ConfigType;
    try {
      await dispatch(
        addComponent({
          name: String(data.get("component_name") ?? ""),
          description: String(data.get("description") ?? ""),
          config_type: configType,
          image: fileFrom(data, "component_image"),
          video: fileFrom(data, "evaluation_video"),
        }),
      ).unwrap();
    } catch {
      return;
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const data = new FormData(event.currentTarget);
    try {
      await dispatch(
        publishComponent({
          id: draft.id,
          uptime_percent: Number(data.get("uptime_percent")),
          system_impact: Number(data.get("system_impact")),
        }),
      ).unwrap();
      navigate("/components");
    } catch {
      return;
    }
  }

  if (isAuthenticated === 0) return null;

  return (
    <div className="add-page">
      <header className="add-page__header">
        <div className="brand">
          <img className="brand__mark" src={MANAGE_ENGINE_LOGO} alt="ManageEngine" />
          <span className="brand__name">ManageEngine</span>
        </div>
      </header>

      <h1 className="add-page__title">Новый компонент системы</h1>
      <p className="add-page__subtitle">
        {draft
          ? "Проверьте фото и видео, укажите расчётную доступность и влияние на систему, затем нажмите «Опубликовать»."
          : "Укажите фото, видео, название, описание и тип конфигурации, затем нажмите «Далее»."}
      </p>
      {error ? <p className="form-error">{error}</p> : null}

      {draft ? (
        <form className="form-card" onSubmit={(event) => void publish(event)}>
          <div className="draft-preview">
            <img src={imageSource(draft.image_url)} alt="Изображение компонента" />
          </div>
          <div className="draft-preview">
            <video src={videoSource(draft.video_url)} poster={imageSource(draft.image_url)} autoPlay muted loop playsInline />
          </div>
          <div className="form-field">
            <label className="form-field__label" htmlFor="draft_name">Название компонента</label>
            <input className="form-field__control" id="draft_name" value={draft.name} readOnly />
          </div>
          <div className="form-field">
            <label className="form-field__label" htmlFor="draft_description">Описание компонента</label>
            <textarea className="form-field__control" id="draft_description" value={draft.description} readOnly />
          </div>
          <div className="form-field">
            <label className="form-field__label" htmlFor="draft_config">Тип конфигурации</label>
            <input className="form-field__control" id="draft_config" value={draft.config_type} readOnly />
          </div>
          <div className="form-field">
            <label className="form-field__label" htmlFor="uptime_percent">Расчётная доступность</label>
            <div className="form-field__uptime">
              <input className="form-field__control" id="uptime_percent" name="uptime_percent" type="number" min="0" max="100" step="0.01" required disabled={loading} />
              <span className="form-field__suffix">%</span>
            </div>
          </div>
          <div className="form-field">
            <label className="form-field__label" htmlFor="system_impact">Влияние на систему</label>
            <div className="form-field__uptime">
              <input className="form-field__control" id="system_impact" name="system_impact" type="number" min="0" max="100" step="0.01" required disabled={loading} />
              <span className="form-field__suffix">%</span>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn--primary" type="submit" disabled={loading}>Опубликовать</button>
          </div>
        </form>
      ) : (
        <form className="form-card" onSubmit={(event) => void submit(event)}>
          <label className="draft-preview media-pick" title="Нажмите, чтобы выбрать своё изображение">
            <img id="component_image_preview" src={imagePreview} alt="Изображение компонента" />
            <input
              id="component_image"
              className="media-pick__input"
              name="component_image"
              type="file"
              accept="image/png,image/jpeg"
              onChange={changeImage}
            />
          </label>

          <label className="draft-preview media-pick" title="Нажмите, чтобы выбрать своё видео">
            <video
              id="evaluation_video_preview"
              src={videoPreview}
              poster={imagePreview}
              autoPlay
              muted
              loop
              playsInline
            />
            <input
              id="evaluation_video"
              className="media-pick__input"
              name="evaluation_video"
              type="file"
              accept="video/mp4,video/webm"
              onChange={changeVideo}
            />
          </label>

          <div className="form-field">
            <label className="form-field__label" htmlFor="component_name">Название компонента</label>
            <input
              className="form-field__control"
              id="component_name"
              name="component_name"
              type="text"
              maxLength={100}
              placeholder="например, узел веб-сервера Альфа"
              required
              disabled={loading}
            />
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="description">Описание компонента</label>
            <textarea
              className="form-field__control"
              id="description"
              name="description"
              maxLength={1000}
              placeholder="Введите технические характеристики..."
              required
              disabled={loading}
            />
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="config_type_select">Тип конфигурации</label>
            <select className="form-field__control" id="config_type_select" name="config_type" required defaultValue="Single Node" disabled={loading}>
              <option value="Single Node">Один узел</option>
              <option value="Replication">Репликация</option>
              <option value="Clustering">Кластеризация</option>
            </select>
          </div>

          <div className="form-actions">
            <button className="btn btn--primary" type="submit" disabled={loading}>Далее</button>
          </div>
        </form>
      )}
    </div>
  );
}
