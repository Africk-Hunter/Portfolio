import stockZImage from '../images/StockZ-4x3.png';
import ghostwryteImage from '../images/ghostwryte.png';
import portfolioImage from '../images/portfolio.png';
import twentyOnImage from '../images/20on20off.png';
import sixOnTinImage from '../images/sixontin-logo.svg';
import luckyLifeImg from '../images/luckylife-logo.svg';
import intraconnectedImg from '../images/intraconnected.svg';
import biggestLittleMediaImg from '../images/BiggestLittleMedia.svg';
import whoseDebutImg from '../images/whoseDebut.svg';

export const projects = {
  intraconnected: {
    projectTitle: 'Intraconnected',
    projectDesc: 'An idea tracking tool that helps users organize thoughts, concepts, and hierarchies using a visual, node-based layout, enabling users to explore and manage their ideas intuitively.',
    projectLink: 'https://intraconnected.app',
    githubLink: 'https://github.com/Africk-Hunter/Intraconnected-Releases',
    projectImage: intraconnectedImg,
    technologyArray: [
      { name: 'React.js' },
      { name: 'TypeScript' },
      { name: 'SCSS' },
    ]
  },
  whoseDebut: {
    projectTitle: 'WHOSE DEBUT?',
    projectDesc: 'A music discovery platform spotlighting weekly album releases from local Reno, NV artists, giving them a space to grow their audience beyond crowded streaming platforms.',
    projectLink: 'https://whosedebut.com',
    githubLink: 'https://github.com/Africk-Hunter/WHOSE-DEBUT-',
    projectImage: whoseDebutImg,
    technologyArray: [
      { name: 'React.js' },
      { name: 'TypeScript' },
      { name: 'Firebase' },
      { name: 'Cloudinary' },
    ]
  },
  biggestLittleMedia: {
    projectTitle: 'Biggest Little Media',
    projectDesc: 'Website for Biggest Little Media, a social media strategy and brand consulting studio helping Reno, NV small businesses grow their online presence.',
    projectLink: 'https://biggestlittlemedia.com',
    githubLink: 'https://github.com/Africk-Hunter/Biggest-Little-Media',
    projectImage: biggestLittleMediaImg,
    technologyArray: [
      { name: 'React.js' },
      { name: 'TypeScript' },
      { name: 'SCSS' },
      { name: 'Claude' },
    ]
  },
  sixOnTin: {
    projectTitle: 'Six on Tin',
    projectDesc: 'A sales site for a small-home community in Henderson, NV.',
    projectLink: 'https://sixontin.com',
    githubLink: '',
    projectImage: sixOnTinImage,
    technologyArray: [
      { name: 'React.js' },
      { name: 'Vite' },
    ]
  },
  stockZ: {
    projectTitle: 'Stock Z',
    projectDesc: 'A web app that helps users identify optimal stock purchasing price ranges using historical data to provide insights for informed decision-making.',
    projectLink: 'https://www.Stock-Z.com',
    githubLink: 'https://github.com/Africk-Hunter/StockZ',
    projectImage: stockZImage,
    technologyArray: [
      { name: 'JavaScript' },
      { name: 'HTML' },
      { name: 'Tailwind CSS' },
      { name: 'Firebase' }
    ]
  },
  luckyLife: {
    projectTitle: 'Lucky Life Therapy',
    projectDesc: 'Website for Lucky Life Therapy, Patricia Greenfield’s perinatal, couples and family therapy practice in Henderson, NV, with a private contact form and illustrated scenery.',
    projectLink: 'https://luckylifetherapy.com',
    githubLink: '',
    projectImage: luckyLifeImg,
    technologyArray: [
      { name: 'React.js' },
      { name: 'Vite' },
      { name: 'Sass' },
    ]
  },
  ghostwryte: {
    projectTitle: 'Ghostwryte.ai',
    projectDesc: 'An AI copilot for knowledge-based content creators, designed to help users craft authentic, personalized content with a minimalist, intuitive interface.',
    projectLink: '',
    githubLink: 'https://github.com/CS425Team46/Ghostwryrte.ai',
    projectImage: ghostwryteImage,
    technologyArray: [
      { name: 'JavaScript' },
      { name: 'HTML' },
      { name: 'CSS' },
      { name: 'Firebase' }
    ]
  },
  portfolio: {
    projectTitle: 'Portfolio Website',
    projectDesc: 'The website you’re viewing now, built with React, Sass, and Vite.',
    projectLink: '',
    githubLink: 'https://github.com/Africk-Hunter/Portfolio',
    projectImage: portfolioImage,
    technologyArray: [
      { name: 'React.js' },
      { name: 'Sass' },
      { name: 'Vite' },
    ]
  },
  twentyOnOff: {
    projectTitle: '20ON20OFF',
    projectDesc: 'A timer app that supports the 20-20-20 rule to reduce eye strain by encouraging breaks during extended screen use.',
    projectLink: 'https://two0on20off.onrender.com/',
    githubLink: 'https://github.com/Africk-Hunter/20ON20OFF',
    projectImage: twentyOnImage,
    technologyArray: [
      { name: 'React.js' },
      { name: 'CSS' },
    ]
  },
};

// Order used by the home page. Keep exactly this order.
export const defaultProjectIds = ['intraconnected', 'whoseDebut', 'biggestLittleMedia', 'luckyLife', 'sixOnTin', 'stockZ'];
