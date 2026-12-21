import { Router, type IRouter, type Request, type Response } from "express";
import { z } from "zod";
import {
  getWebsiteBlogs,
  getWebsiteCareers,
  websiteTaxonomy,
  type WebsiteBlogResource,
} from "../lib/website-delivery";

const router: IRouter = Router();
const slugSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,200}$/);
const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(200).optional(),
  category: z.string().trim().max(200).optional(),
  tag: z.string().trim().max(200).optional(),
});

function noStore(res: Response) {
  res.setHeader("Cache-Control", "no-store");
}

function upstreamFailure(req: Request, res: Response, operation: string, error: unknown): void {
  req.log.error(
    { errorName: error instanceof Error ? error.name : "UnknownError" },
    `eCloud ${operation} request failed`,
  );
  res.status(502).json({ error: "Published website content is temporarily unavailable." });
}

function blogListItem(entry: WebsiteBlogResource) {
  const {
    id, title, slug, contentType, typeSlug, status, featured, shortDescription,
    featuredImageUrl, categoryId, categoryName, categorySlug,
    publishedAt, createdAt, updatedAt, tags,
  } = entry;
  return {
    id, title, slug, contentType, typeSlug, status, featured, shortDescription,
    featuredImageUrl, body: null, categoryId, categoryName, categorySlug,
    publishedAt, createdAt, updatedAt, tags,
  };
}

router.get("/website-delivery/blog", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Blog listing filters." });
    return;
  }
  try {
    const allBlogs = await getWebsiteBlogs();
    const query = parsed.data.search?.toLocaleLowerCase() ?? "";
    const filtered = allBlogs.filter(blog =>
      (!query || `${blog.title} ${blog.shortDescription ?? ""}`.toLocaleLowerCase().includes(query)) &&
      (!parsed.data.category || blog.categorySlug === parsed.data.category) &&
      (!parsed.data.tag || blog.tags.some(tag => tag.slug === parsed.data.tag)),
    );
    const start = (parsed.data.page - 1) * parsed.data.limit;
    const resources = filtered.slice(start, start + parsed.data.limit).map(blogListItem);
    const taxonomy = websiteTaxonomy(allBlogs);
    res.json({
      resources,
      total: filtered.length,
      page: parsed.data.page,
      limit: parsed.data.limit,
      totalPages: Math.ceil(filtered.length / parsed.data.limit),
      categories: taxonomy.categories,
      tags: taxonomy.tags,
    });
  } catch (error) {
    upstreamFailure(req, res, "Blog listing", error);
  }
});

router.get("/website-delivery/blog-taxonomy", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  try {
    res.json(websiteTaxonomy(await getWebsiteBlogs()));
  } catch (error) {
    upstreamFailure(req, res, "Blog taxonomy", error);
  }
});

router.get("/website-delivery/blog/:slug/adjacent", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  const parsedSlug = slugSchema.safeParse(req.params.slug);
  if (!parsedSlug.success) {
    res.status(400).json({ error: "Invalid Blog slug." });
    return;
  }
  try {
    const blogs = await getWebsiteBlogs();
    const index = blogs.findIndex(blog => blog.slug === parsedSlug.data);
    const adjacent = (blog: WebsiteBlogResource | undefined) => blog ? ({
      id: blog.id,
      title: blog.title,
      slug: blog.slug,
      featuredImageUrl: blog.featuredImageUrl,
      publishedAt: blog.publishedAt,
    }) : null;
    res.json({
      prev: index >= 0 ? adjacent(blogs[index - 1]) : null,
      next: index >= 0 ? adjacent(blogs[index + 1]) : null,
    });
  } catch (error) {
    upstreamFailure(req, res, "Blog navigation", error);
  }
});

router.get("/website-delivery/blog/:slug", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  const parsedSlug = slugSchema.safeParse(req.params.slug);
  if (!parsedSlug.success) {
    res.status(400).json({ error: "Invalid Blog slug." });
    return;
  }
  try {
    const resource = (await getWebsiteBlogs()).find(blog => blog.slug === parsedSlug.data);
    if (!resource) {
      res.status(404).json({ error: "Published Blog entry not found." });
      return;
    }
    res.json({ resource });
  } catch (error) {
    upstreamFailure(req, res, "Blog detail", error);
  }
});

router.get("/website-delivery/careers", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  try {
    res.json({ jobs: await getWebsiteCareers() });
  } catch (error) {
    upstreamFailure(req, res, "Careers listing", error);
  }
});

router.get("/website-delivery/careers/:slug", async (req: Request, res: Response): Promise<void> => {
  noStore(res);
  const parsedSlug = slugSchema.safeParse(req.params.slug);
  if (!parsedSlug.success) {
    res.status(400).json({ error: "Invalid Careers slug." });
    return;
  }
  try {
    const job = (await getWebsiteCareers()).find(career => career.slug === parsedSlug.data);
    if (!job) {
      res.status(404).json({ error: "Published Careers entry not found." });
      return;
    }
    res.json({ job });
  } catch (error) {
    upstreamFailure(req, res, "Careers detail", error);
  }
});

export default router;
