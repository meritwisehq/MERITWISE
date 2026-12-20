export function GET() {
  return new Response(
    "This sample certificate route has been permanently retired. MERITWISE issues only genuine earned certificates to qualifying learners.",
    {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
