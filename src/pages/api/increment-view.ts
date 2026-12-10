export const prerender = false;

import type { APIRoute } from 'astro';
import { createClient } from '@sanity/client';
import { SANITY_WRITE_TOKEN } from 'astro:env/server';
import { sanityClient } from '../../../sanity.config.js';

// Write client exists only in this route; token is read at runtime, never bundled
const sanityWriteClient = SANITY_WRITE_TOKEN
  ? createClient({
      projectId: '6ivd3yto',
      dataset: 'production',
      useCdn: false,
      apiVersion: '2024-01-01',
      token: SANITY_WRITE_TOKEN,
    })
  : null;

// Plain document IDs only: no dots, so drafts.* and versions.* are rejected
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

const json = (data: object, status: number) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const POST: APIRoute = async ({ request }) => {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid request' }, 400);
    }

    const postId = (body as { postId?: unknown } | null)?.postId;

    if (typeof postId !== 'string' || !ID_PATTERN.test(postId)) {
      return json({ error: 'Invalid request' }, 400);
    }

    // Must be an existing published post (read-only client, no token)
    const isPost = await sanityClient.fetch<number>(
      'count(*[_type == "post" && _id == $id])',
      { id: postId }
    );

    if (!isPost) {
      return json({ error: 'Not found' }, 404);
    }

    if (!sanityWriteClient) {
      return json({ error: 'View tracking unavailable' }, 503);
    }

    await sanityWriteClient
      .patch(postId)
      .setIfMissing({ viewCount: 0 })
      .inc({ viewCount: 1 })
      .commit();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error incrementing view count:', error);
    return new Response(JSON.stringify({ error: 'Failed to increment view count' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
