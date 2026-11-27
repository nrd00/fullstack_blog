type AuthFeedbackProps = {
  error?: string;
  message?: string;
};

export default function AuthFeedback({
  error,
  message,
}: AuthFeedbackProps) {
  return (
    <>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700"
        >
          {message}
        </p>
      )}
    </>
  );
}
