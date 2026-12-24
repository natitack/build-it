import GhostContentAPI from '@tryghost/content-api';

const TIMEOUT_MS = 5000;

// Created on first use so that missing Ghost settings don't break the build.
let client: any;

function posts() {
  client ??= new GhostContentAPI({
    url: process.env.GHOST_URL,
    key: process.env.GHOST_KEY,
    version: 'v5.0'
  });
  return client.posts;
}

// The Ghost client has no timeout of its own, so an unresponsive server would hang the build.
async function withTimeout(request: () => Promise<any>): Promise<any> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Ghost request timed out')), TIMEOUT_MS);
  });
  try {
    return await Promise.race([request(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const api = {
  posts: {
    browse: (options?: object) => withTimeout(() => posts().browse(options)),
    read: (data: object, options?: object) => withTimeout(() => posts().read(data, options)),
  },
};

export default api;
