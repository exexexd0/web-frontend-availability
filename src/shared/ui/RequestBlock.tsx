import { Spinner } from "react-bootstrap";

export function RequestBlock() {
  return (
    <div className="request-block" role="status" aria-live="polite" aria-label="Запрос выполняется">
      <Spinner animation="border" />
    </div>
  );
}
