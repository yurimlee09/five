export interface ParsedResume {
  name: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
}

export async function parseNaturalLanguage(text: string): Promise<ParsedResume> {
  const response = await fetch("/api/parse", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("Failed to parse text");
  }

  return response.json();
}
