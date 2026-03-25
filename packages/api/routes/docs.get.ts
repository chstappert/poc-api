import { defineHandler } from 'nitro'

export default defineHandler((event) => {
  const title = 'Bookmark Manager API'
  const description = 'REST API for managing bookmarks and links with API key authentication'
  const openAPIEndpoint = '/_openapi.json'

  const scalarConfig = {
    url: openAPIEndpoint,
    spec: { url: openAPIEndpoint },
  }

  event.res.headers.set('Content-Type', 'text/html')
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${description}" />
    <title>${title}</title>
  </head>
  <body>
    <script
      id="api-reference"
      data-configuration="${JSON.stringify(scalarConfig).split('"').join('&quot;')}"
    ></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`
})
