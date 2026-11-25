import { useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../app/store";
import { login } from "../entities/user/model/session";
import { MANAGE_ENGINE_LOGO } from "../shared/lib/media";
import { RequestBlock } from "../shared/ui/RequestBlock";

export function LoginPage() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const error = useSelector((state: RootState) => state.user.error);
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      await login(dispatch, { login: loginValue, password });
      navigate("/");
    } catch {
      setPending(false);
    }
  }

  return (
    <div className="add-page">
      {pending ? <RequestBlock /> : null}
      <header className="add-page__header">
        <div className="brand">
          <img className="brand__mark" src={MANAGE_ENGINE_LOGO} alt="ManageEngine" />
          <span className="brand__name">ManageEngine</span>
        </div>
      </header>
      <h1 className="add-page__title">Вход</h1>
      <p className="add-page__subtitle">Введите логин и пароль, чтобы открыть добавление, лайки и удаление своих услуг.</p>
      <form className="form-card" onSubmit={submit}>
        {error ? <p className="form-error">{error}</p> : null}
        <div className="form-field">
          <label className="form-field__label" htmlFor="login">Логин</label>
          <input
            className="form-field__control"
            id="login"
            name="login"
            type="text"
            autoComplete="username"
            value={loginValue}
            onChange={(event) => setLoginValue(event.target.value)}
            required
            disabled={pending}
          />
        </div>
        <div className="form-field">
          <label className="form-field__label" htmlFor="password">Пароль</label>
          <input
            className="form-field__control"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={pending}
          />
        </div>
        <div className="form-actions">
          <button className="btn btn--primary" type="submit" disabled={pending}>Войти</button>
        </div>
      </form>
    </div>
  );
}
