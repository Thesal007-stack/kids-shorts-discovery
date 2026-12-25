type ErrorAlertProps = {
  message: string;
  code?: string;
};

export function ErrorAlert({ message, code }: ErrorAlertProps) {
  return (
    <div
      className="rounded-md border border-ember/30 bg-ember/8 px-4 py-3 text-[0.875rem] text-ink"
      role="alert"
    >
      <p className="font-medium text-ember">{message}</p>
      {code ? <p className="mt-1 font-mono text-[0.75rem] text-ink-muted">{code}</p> : null}
    </div>
  );
}
