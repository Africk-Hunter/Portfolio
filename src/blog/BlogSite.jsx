import React, { useEffect, useRef } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { BlogProvider } from '../blog-kit/src';
import ZineShell from '../components/portfolio/ZineShell';
import AudioConverter from './audio/AudioConverter';
import '../blog-kit/styles/blog.css';
import '../styles/portfolio/blog.scss';

const EMAIL = 'HunterAfrick@gmail.com';

// The kit hands its Link an `href`; site paths go through the router, everything else (mailto, other sites) is a plain <a>.
const Link = ({ href, ...rest }) => (href.startsWith('/') ? <RouterLink to={href} {...rest} /> : <a href={href} {...rest} />);

// The zine scrolls inside its fixed .tz sheet, not the window. The kit's side rail listens for window scrolls to light
// the current section, so the sheet's scrolls are passed on to the window.
function ForwardScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const sheet = ref.current && ref.current.closest('.tz');
    if (!sheet) return undefined;
    const pass = () => window.dispatchEvent(new Event('scroll'));
    sheet.addEventListener('scroll', pass, { passive: true });
    return () => sheet.removeEventListener('scroll', pass);
  }, []);
  return <span ref={ref} hidden />;
}

// The zine's paper, running header and footer around every blog page. Contact points at the footer (it has the email).
const Shell = ({ children }) => (
  <ZineShell prerender sections={[['contact', 'Contact']]} contactId="contact">
    <ForwardScroll />
    <div className="tz-blog">{children}</div>
  </ZineShell>
);

const CTA = {
  title: 'Have a project? Let’s talk.',
  root: 'Hunter Africk',
  branches: [
    { label: 'Email me', kind: 'Write', href: `mailto:${EMAIL}`, main: true },
    { label: 'Web design', kind: 'Work', href: '/web-design/' },
    { label: 'Music', kind: 'Listen', href: '/music/' },
  ],
  fine: `Or write to ${EMAIL}.`,
};

// This site's own block types (posts use them as { type: 'audioConverter', heading }).
const BLOCKS = {
  audioConverter: { render: () => <AudioConverter />, layout: 'full' },
};

// Wraps a post page in the kit's provider with this site's settings.
// `posts` and `basePath` are props so the dev-only /blog-kit showcase can reuse the same setup with the sample posts.
export default function BlogSite({ posts, basePath = '/blog', children }) {
  const navigate = useNavigate();
  return (
    <BlogProvider config={{ posts, basePath, Link, navigate: (href) => navigate(href), Shell, cta: CTA, blocks: BLOCKS }}>
      {children}
    </BlogProvider>
  );
}
