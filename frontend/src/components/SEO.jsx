import { useEffect } from 'react';

const SEO = ({
  title = "JIM Exam Vault | Jagran Institute of Management Question Papers & CT Vault",
  description = "JIM Exam Vault (Jagran Institute of Management Exam Vault) - Access Class Test Papers (CT-1 & CT-2) and Last 5 Years AKTU Previous Year Question Papers for MCA, BCA, MBA & PGDM.",
  keywords = "jim exam vault, JIM Exam Vault, jim exam vault kanpur, jagran institute of management exam vault, jim kanpur question papers, jim vault, jim aktu papers, jagran institute of management kanpur, jim bca mca mba papers, jim ct1 ct2 papers",
  canonical = "https://jim-exam-vault.vercel.app/",
  ogType = "website",
  ogImage = "https://jim-exam-vault.vercel.app/hero-campus.jpg"
}) => {
  useEffect(() => {
    // Update Title
    document.title = title;

    // Helper to set or update meta tag
    const setMetaTag = (selector, attribute, value) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        const [attrName, attrVal] = selector.replace('meta[', '').replace(']', '').split('=');
        element.setAttribute(attrName, attrVal.replace(/"/g, ''));
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };

    // Update standard SEO meta tags
    setMetaTag('meta[name="description"]', 'content', description);
    setMetaTag('meta[name="keywords"]', 'content', keywords);
    setMetaTag('meta[name="title"]', 'content', title);

    // Update Open Graph tags
    setMetaTag('meta[property="og:title"]', 'content', title);
    setMetaTag('meta[property="og:description"]', 'content', description);
    setMetaTag('meta[property="og:url"]', 'content', canonical);
    setMetaTag('meta[property="og:type"]', 'content', ogType);
    setMetaTag('meta[property="og:image"]', 'content', ogImage);

    // Update Twitter Card tags
    setMetaTag('meta[name="twitter:title"]', 'content', title);
    setMetaTag('meta[name="twitter:description"]', 'content', description);
    setMetaTag('meta[name="twitter:image"]', 'content', ogImage);

    // Update Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);
  }, [title, description, keywords, canonical, ogType, ogImage]);

  return null;
};

export default SEO;
