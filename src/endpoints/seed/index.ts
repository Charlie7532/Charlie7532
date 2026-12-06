import type { CollectionSlug, GlobalSlug, Payload, PayloadRequest, File } from 'payload'

import { contactForm as contactFormData } from './contact-form'
import { contact as contactPageData } from './contact-page'
import { home } from './home'
import { image1 } from './image-1'
import { image2 } from './image-2'
import { imageHero1 } from './image-hero-1'
import { post1 } from './post-1'
import { post2 } from './post-2'
import { post3 } from './post-3'
import { seedTechnologies } from './technologies-seed'
import { seedInstitutes } from './institutes-seed'
import { seedClients } from './clients-seed'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'posts',
  'forms',
  'form-submissions',
  'search',
]
const globals: GlobalSlug[] = ['header', 'footer']

// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  // we need to clear the media directory before seeding
  // as well as the collections and globals
  // this is because while `yarn seed` drops the database
  // the custom `/api/seed` endpoint does not
  payload.logger.info(`— Clearing collections and globals...`)

  // clear the database
  await Promise.all([
    // Update header and footer with navItems
    ...globals.map((global) =>
      payload.updateGlobal({
        slug: global,
        data: {
          navItems: [],
        } as any, // Type assertion until types are regenerated
        depth: 0,
        context: {
          disableRevalidate: true,
        },
        overrideAccess: true,
      }),
    ),
    // Update site-settings separately since it has different structure
    payload.updateGlobal({
      slug: 'site-settings' as const,
      data: {},
      depth: 0,
      context: {
        disableRevalidate: true,
      },
      overrideAccess: true,
    }),
  ])

  await Promise.all(
    collections.map((collection) => payload.db.deleteMany({ collection, req, where: {} })),
  )

  await Promise.all(
    collections
      .filter((collection) => Boolean(payload.collections[collection].config.versions))
      .map((collection) => payload.db.deleteVersions({ collection, req, where: {} })),
  )

  payload.logger.info(`— Seeding demo author and user...`)

  await payload.delete({
    collection: 'users',
    depth: 0,
    where: {
      email: {
        equals: 'demo-author@example.com',
      },
    },
    overrideAccess: true,
  })

  payload.logger.info(`— Seeding media...`)

  const [image1Buffer, image2Buffer, image3Buffer, hero1Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post1.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post2.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post3.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [demoAuthor, image1Doc, image2Doc, image3Doc, imageHomeDoc] = await Promise.all([
    payload.create({
      collection: 'users',
      draft: false,
      data: {
        name: 'Demo Author',
        email: 'demo-author@example.com',
        password: 'password',
        role: 'user',
      },
      overrideAccess: true,
    }),
    payload.create({
      collection: 'media',
      data: image1,
      file: image1Buffer,
      overrideAccess: true,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image2Buffer,
      overrideAccess: true,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image3Buffer,
      overrideAccess: true,
    }),
    payload.create({
      collection: 'media',
      data: imageHero1,
      file: hero1Buffer,
      overrideAccess: true,
    }),

    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'Technology',
        slug: 'technology',
        breadcrumbs: [
          {
            label: 'Technology',
            url: '/technology',
          },
        ],
      },
      overrideAccess: true,
    }),

    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'News',
        slug: 'news',
        breadcrumbs: [
          {
            label: 'News',
            url: '/news',
          },
        ],
      },
      overrideAccess: true,
    }),

    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'Finance',
        slug: 'finance',
        breadcrumbs: [
          {
            label: 'Finance',
            url: '/finance',
          },
        ],
      },
      overrideAccess: true,
    }),
    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'Design',
        slug: 'design',
        breadcrumbs: [
          {
            label: 'Design',
            url: '/design',
          },
        ],
      },
      overrideAccess: true,
    }),

    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'Software',
        slug: 'software',
        breadcrumbs: [
          {
            label: 'Software',
            url: '/software',
          },
        ],
      },
      overrideAccess: true,
    }),

    payload.create({
      collection: 'categories',
      draft: false,
      data: {
        title: 'Engineering',
        slug: 'engineering',
        breadcrumbs: [
          {
            label: 'Engineering',
            url: '/engineering',
          },
        ],
      },
      overrideAccess: true,
    }),
  ])

  payload.logger.info(`— Seeding posts...`)

  // Do not create posts with `Promise.all` because we want the posts to be created in order
  // This way we can sort them by `createdAt` or `publishedAt` and they will be in the expected order
  const post1Doc = await payload.create({
    collection: 'posts',
    draft: false,
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post1({ heroImage: image1Doc, blockImage: image2Doc, author: demoAuthor }),
    overrideAccess: true,
  })

  const post2Doc = await payload.create({
    collection: 'posts',
    draft: false,
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post2({ heroImage: image2Doc, blockImage: image3Doc, author: demoAuthor }),
    overrideAccess: true,
  })

  const post3Doc = await payload.create({
    collection: 'posts',
    draft: false,
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post3({ heroImage: image3Doc, blockImage: image1Doc, author: demoAuthor }),
    overrideAccess: true,
  })

  // update each post with related posts
  await payload.update({
    id: post1Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post2Doc.id, post3Doc.id],
    },
    overrideAccess: true,
  })
  await payload.update({
    id: post2Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post3Doc.id],
    },
    overrideAccess: true,
  })
  await payload.update({
    id: post3Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post2Doc.id],
    },
    overrideAccess: true,
  })

  payload.logger.info(`— Seeding contact form...`)

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: contactFormData,
    overrideAccess: true,
  })

  payload.logger.info(`— Seeding pages...`)

  const [_, contactPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      draft: false,
      depth: 0,
      data: home({ heroImage: imageHomeDoc, metaImage: image2Doc }),
      overrideAccess: true,
    }),
    payload.create({
      collection: 'pages',
      draft: false,
      depth: 0,
      data: contactPageData({ contactForm: contactForm }),
      overrideAccess: true,
    }),
  ])

  payload.logger.info(`— Seeding globals...`)

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Posts',
              url: '/posts',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: contactPage.id,
              },
            },
          },
        ],
      },
      overrideAccess: true,
    }),
    payload.updateGlobal({
      slug: 'footer',
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Admin',
              url: '/admin',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Source Code',
              newTab: true,
              url: 'https://github.com/MAIN-12/main12-web-template',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Payload',
              newTab: true,
              url: 'https://payloadcms.com/',
            },
          },
        ],
      },
      overrideAccess: true,
    }),
  ])

  await seedTechnologies(payload, req).catch((e) =>
    payload.logger.error({ err: e, message: 'Error seeding technologies' }),
  )
  await seedInstitutes(payload, req).catch((e) =>
    payload.logger.error({ err: e, message: 'Error seeding institutes' }),
  )
  await seedClients(payload, req).catch((e) =>
    payload.logger.error({ err: e, message: 'Error seeding clients' }),
  )

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}
