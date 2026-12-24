import type { MetadataRoute } from "next";
export default function robots():MetadataRoute.Robots{
  // Permit the crawler to see the route-level noindex directives, including previews.
  return {rules:{userAgent:"*",allow:"/"},...(process.env.VERCEL_ENV==="production"?{sitemap:"https://workinrhythm.online/sitemap.xml"}:{})};
}
