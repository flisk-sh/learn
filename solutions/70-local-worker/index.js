// A Worker: one function that answers every request that is not a file.
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/hello') {
      return new Response('Hello from a Worker\n');
    }

    if (pathname === '/api/count') {
      // KV keeps the number. Locally, wrangler keeps it in the .wrangler folder.
      const count = Number((await env.COUNTER.get('hits')) ?? 0) + 1;
      await env.COUNTER.put('hits', String(count));
      return Response.json({ count });
    }

    return new Response('Not found\n', { status: 404 });
  },
};
