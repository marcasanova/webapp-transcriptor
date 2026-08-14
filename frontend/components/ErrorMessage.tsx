type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="error-banner" role="alert">
      <p className="error-title">No se pudo completar</p>
      <p className="error-body">{message}</p>
    </div>
  );
}
