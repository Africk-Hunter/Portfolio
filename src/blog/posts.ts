// The blog's posts. Each post is a plain `BlogPost` object (see src/blog-kit/COMPONENTS.md for every block).
// Import from the kit's leaf modules only (types, compose): vite.config.js imports this file to build the sitemap
// and validate the posts, so it must not pull in React components.
//
// Site-only block types (registered in src/blog/BlogSite.jsx): `audioConverter`.
// The dev server shows every built-in block in the site's style at /blog-kit (built from src/blog-kit/example/posts.ts).

import type { BlogPost } from '../blog-kit/src/types';

const audioConverter: BlogPost = {
  slug: 'audio-converter',
  category: 'Tools',
  title: 'Audio converter: WAV, MP3, M4A, FLAC and OGG, in your browser',
  description: 'Convert WAV to MP3, M4A to MP3, MP3 to WAV, FLAC, OGG and back. It runs in your browser, so nothing is uploaded and you don’t wait on an upload.',
  heading: 'Convert WAV, MP3, M4A, FLAC and OGG',
  intro: [
    'Drop in a file and pick a format. It works in every direction (WAV to MP3, M4A to MP3, MP3 to WAV and the rest) and pulls the sound out of videos too. The encoding happens in this tab, so your audio is never uploaded.',
  ],
  published: '2026-12-22',
  blocks: [
    { type: 'audioConverter', heading: 'Convert your files', hideHeading: true },
    {
      type: 'table',
      heading: 'Which format to pick',
      intro: 'Lossy formats throw away detail you mostly can’t hear, so the files are small. Lossless formats keep every sample. Sizes are for one minute of stereo music.',
      head: ['Format', 'Type', 'One minute', 'Use it for'],
      rows: [
        ['MP3', 'Lossy', 'About 1.4 MB at 192 kbps', 'Sending a mix or a demo. Every phone, browser and car stereo plays it.'],
        ['M4A (AAC)', 'Lossy', 'About 1.4 MB at 192 kbps', 'Apple devices and video editors. A little cleaner than MP3 at the same size.'],
        ['OGG (Opus)', 'Lossy', 'About 1 MB at 128 kbps', 'The smallest file that still sounds good. Older iPhones and Macs may not play it.'],
        ['FLAC', 'Lossless', 'About 5 to 6 MB', 'Masters and archives. It is about half the size of WAV and loses nothing.'],
        ['WAV', 'Lossless', 'About 10 MB at 16-bit', 'Recording software, mastering, and anything that asks for uncompressed audio.'],
      ],
    },
    {
      type: 'faq',
      heading: 'Questions',
      items: [
        { q: 'Are my files uploaded anywhere?', a: 'No. The audio is read and encoded inside this browser tab, and the new file is saved straight from memory. Nothing is sent to a server.' },
        { q: 'Does converting an MP3 to WAV make it sound better?', a: 'No. An MP3 lost its detail when it was made, and converting it can’t bring that back. You get a bigger file that sounds the same. Convert to WAV only when a program asks for it.' },
        { q: 'Which quality setting should I use?', a: 'Standard (192 kbps for MP3 and M4A) is hard to tell apart from the original on most speakers and headphones. Use Best for releases or for files you might convert again, and Small for voice memos and long recordings.' },
        { q: 'Is there a file size limit?', a: 'There is no set limit. The file and its converted copy are held in memory while you work, so recordings that run for hours can be too much for a phone.' },
        { q: 'Are tags and cover art kept?', a: 'Yes, where the new format can hold them. Title, artist, album and cover art carry over to MP3, M4A, FLAC and OGG. WAV only holds basic text tags.' },
        { q: 'Why is OGG greyed out?', a: 'OGG files here use the Opus encoder that comes with the browser. A few browsers, mostly older Safari, don’t have one, so the button is turned off there.' },
        { q: 'Can I get the audio out of a video?', a: 'Yes. Drop an MP4, MOV, MKV or WebM file and pick an audio format. The picture is left out and only the sound is saved.' },
      ],
    },
  ],
};

export const POSTS: BlogPost[] = [audioConverter];
