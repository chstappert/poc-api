/**
 * Spec-first OpenAPI 3.1.0 definition for the Bookmark Manager API.
 *
 * Maintained manually because Nitro v3 beta's `defineRouteMeta` extraction
 * relies on Rolldown-specific plugin hooks that Vite 8's Rollup-based dev
 * mode does not process. This is actually the recommended "spec-first"
 * approach used in enterprise API design.
 */
export function buildOpenAPISpec(serverUrl: string): Record<string, unknown> {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Bookmark Manager API',
      version: '1.0.0',
      description:
        'REST API for managing bookmarks and links with API key authentication.\n\n' +
        '## Authentication\n' +
        'All `/api/**` endpoints require a Bearer token. Pass your API key in the `Authorization` header:\n' +
        '```\nAuthorization: Bearer bm_...\n```\n\n' +
        '## Rate Limiting\n' +
        'API endpoints are rate-limited to 100 requests per 60-second window per API key. ' +
        'When exceeded, responses return `429 Too Many Requests` with a `Retry-After` header.\n\n' +
        '## Pagination\n' +
        'List endpoints support `page` and `perPage` query parameters with pagination metadata in the response.',
    },
    servers: [{ url: serverUrl, description: 'Current Server' }],
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'System', description: 'Health and status endpoints' },
      { name: 'Bookmarks', description: 'Bookmark CRUD operations' },
      { name: 'Tags', description: 'Tag management' },
      { name: 'Account', description: 'User account info' },
      { name: 'API Keys', description: 'API key lifecycle management' },
    ],
    paths: {
      // ── System ──────────────────────────────────────────────
      '/_health': {
        get: {
          tags: ['System'],
          summary: 'Health check',
          description: 'Returns server health status. No authentication required.',
          security: [],
          responses: {
            200: {
              description: 'Server is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ── Bookmarks ───────────────────────────────────────────
      '/api/v1/bookmarks': {
        get: {
          tags: ['Bookmarks'],
          summary: 'List bookmarks',
          description:
            'Returns paginated bookmarks with optional tag and search filters.',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number' },
            { name: 'perPage', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 }, description: 'Items per page' },
            { name: 'tag', in: 'query', schema: { type: 'string' }, description: 'Filter by tag name' },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search in title and URL' },
          ],
          responses: {
            200: {
              description: 'Paginated list of bookmarks',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/Bookmark' } },
                      meta: { $ref: '#/components/schemas/PaginationMeta' },
                    },
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
        post: {
          tags: ['Bookmarks'],
          summary: 'Create bookmark',
          description: 'Creates a new bookmark with optional tags.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['url', 'title'],
                  properties: {
                    url: { type: 'string', format: 'uri', description: 'Bookmark URL' },
                    title: { type: 'string', maxLength: 500, description: 'Bookmark title' },
                    description: { type: 'string', maxLength: 2000 },
                    faviconUrl: { type: 'string', format: 'uri' },
                    tags: { type: 'array', items: { type: 'string' }, maxItems: 20 },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Bookmark created',
              content: { 'application/json': { schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Bookmark' } } } } },
            },
            400: { $ref: '#/components/responses/BadRequest' },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },

      '/api/v1/bookmarks/{id}': {
        get: {
          tags: ['Bookmarks'],
          summary: 'Get bookmark',
          description: 'Returns a single bookmark by ID with its tags.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            200: {
              description: 'Bookmark found',
              content: { 'application/json': { schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Bookmark' } } } } },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
        put: {
          tags: ['Bookmarks'],
          summary: 'Update bookmark',
          description: 'Partially updates a bookmark. Tags are replaced if provided.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    url: { type: 'string', format: 'uri' },
                    title: { type: 'string', maxLength: 500 },
                    description: { type: 'string', nullable: true },
                    faviconUrl: { type: 'string', format: 'uri', nullable: true },
                    tags: { type: 'array', items: { type: 'string' } },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Bookmark updated',
              content: { 'application/json': { schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Bookmark' } } } } },
            },
            400: { $ref: '#/components/responses/BadRequest' },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
        delete: {
          tags: ['Bookmarks'],
          summary: 'Delete bookmark',
          description: 'Permanently deletes a bookmark and its tag associations.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            204: { description: 'Bookmark deleted' },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
      },

      // ── Tags ────────────────────────────────────────────────
      '/api/v1/tags': {
        get: {
          tags: ['Tags'],
          summary: 'List tags',
          description: 'Returns all tags for the authenticated user with bookmark counts.',
          responses: {
            200: {
              description: 'List of tags with counts',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/Tag' } },
                    },
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
        post: {
          tags: ['Tags'],
          summary: 'Create tag',
          description: 'Creates a new tag. Returns 409 if tag name already exists for this user.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: { name: { type: 'string', maxLength: 100 } },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Tag created',
              content: { 'application/json': { schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Tag' } } } } },
            },
            400: { $ref: '#/components/responses/BadRequest' },
            401: { $ref: '#/components/responses/Unauthorized' },
            409: {
              description: 'Tag already exists',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
            },
          },
        },
      },

      '/api/v1/tags/{id}': {
        delete: {
          tags: ['Tags'],
          summary: 'Delete tag',
          description: 'Permanently deletes a tag and removes it from all bookmarks.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            204: { description: 'Tag deleted' },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
      },

      // ── Account ─────────────────────────────────────────────
      '/api/v1/account': {
        get: {
          tags: ['Account'],
          summary: 'Get current user',
          description: 'Returns the authenticated user profile.',
          responses: {
            200: {
              description: 'User profile',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      user: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          email: { type: 'string', format: 'email' },
                          name: { type: 'string' },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },

      // ── API Keys ────────────────────────────────────────────
      '/api/v1/account/keys': {
        get: {
          tags: ['API Keys'],
          summary: 'List API keys',
          description: 'Returns all API keys for the authenticated user. Key hashes are not returned.',
          responses: {
            200: {
              description: 'List of API keys',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ApiKey' },
                      },
                    },
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
        post: {
          tags: ['API Keys'],
          summary: 'Create API key',
          description:
            'Generates a new API key. **The raw key is only returned in this response** — store it securely.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: {
                    name: { type: 'string', description: 'Human-readable key name' },
                    scopes: {
                      type: 'array',
                      items: { type: 'string', enum: ['read', 'write'] },
                      default: ['read', 'write'],
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'API key created — raw key included',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          name: { type: 'string' },
                          key: { type: 'string', description: 'Raw API key — store securely, shown only once' },
                          prefix: { type: 'string', example: 'bm_H3xtq0M' },
                          scopes: { type: 'array', items: { type: 'string' } },
                          createdAt: { type: 'string', format: 'date-time' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { $ref: '#/components/responses/BadRequest' },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },

      '/api/v1/account/keys/{id}': {
        delete: {
          tags: ['API Keys'],
          summary: 'Revoke API key',
          description: 'Soft-revokes an API key by setting the `revokedAt` timestamp. Revoked keys can no longer authenticate.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            200: {
              description: 'Key revoked',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          revoked: { type: 'boolean', example: true },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
      },
    },

    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'API key prefixed with `bm_`. Obtain via POST /api/v1/account/keys.',
        },
      },
      schemas: {
        Bookmark: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            url: { type: 'string', format: 'uri' },
            title: { type: 'string' },
            description: { type: 'string', nullable: true },
            faviconUrl: { type: 'string', format: 'uri', nullable: true },
            tags: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Tag: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            bookmarkCount: { type: 'integer' },
          },
        },
        ApiKey: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            keyPrefix: { type: 'string', example: 'bm_H3xtq0M' },
            scopes: { type: 'array', items: { type: 'string' } },
            lastUsedAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            revokedAt: { type: 'string', format: 'date-time', nullable: true },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            total: { type: 'integer' },
            page: { type: 'integer' },
            perPage: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                code: { type: 'string', example: 'BAD_REQUEST' },
                message: { type: 'string' },
                details: {},
              },
            },
          },
        },
      },
      responses: {
        BadRequest: {
          description: 'Validation error',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
        Unauthorized: {
          description: 'Missing or invalid API key',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
        NotFound: {
          description: 'Resource not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
    },
  }
}
