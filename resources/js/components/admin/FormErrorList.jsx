export default function FormErrorList({ errors }) {
  const messages = [...new Set(Object.values(errors))];

  return messages.length > 0 && (
    <ul role="alert" className="list-inside list-disc rounded-md border border-red-200 px-3 py-2 text-sm font-normal text-red-800 dark:border-red-400/35 dark:text-red-300">
      {messages.map((message) => <li key={message}>{message}</li>)}
    </ul>
  );
}
