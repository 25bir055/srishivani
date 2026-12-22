import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'http://localhost:3000';

  return [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/shop`, lastModified: new Date() },
    { url: `${baseUrl}/shop?category=sarees`, lastModified: new Date() },
    { url: `${baseUrl}/shop?category=sudithar`, lastModified: new Date() },
    { url: `${baseUrl}/shop?category=kids-wear`, lastModified: new Date() },
    { url: `${baseUrl}/custom-saree`, lastModified: new Date() },
    { url: `${baseUrl}/track`, lastModified: new Date() },
    { url: `${baseUrl}/account`, lastModified: new Date() },
    { url: `${baseUrl}/info/about-us`, lastModified: new Date() },
    { url: `${baseUrl}/info/contact-us`, lastModified: new Date() },
    { url: `${baseUrl}/info/shipping-policy`, lastModified: new Date() },
    { url: `${baseUrl}/info/return-policy`, lastModified: new Date() },
    { url: `${baseUrl}/info/privacy-policy`, lastModified: new Date() },
    { url: `${baseUrl}/info/terms`, lastModified: new Date() }
  ];
}
