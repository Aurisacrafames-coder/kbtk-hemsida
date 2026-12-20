export type Sponsor = {
  name: string;
  href?: string;
  logo?: string;
  logoAlt: string;
};

export const sponsors: Sponsor[] = [
  {
    name: 'HusmanHagberg',
    href: 'https://www.husmanhagberg.se/maklare/kungalv/',
    logo: '/sponsorer/husmanhagberg.png',
    logoAlt: 'HusmanHagberg',
  },
  {
    name: 'Erik Olsson',
    href: 'https://www.erikolsson.se/',
    logo: '/sponsorer/erik-olsson.png',
    logoAlt: 'Erik Olsson Fastighetsförmedling',
  },
  {
    name: 'Bilab',
    href: 'https://bilab.se/',
    logo: '/sponsorer/bilab.svg',
    logoAlt: 'Bilab Kungälv',
  },
  {
    name: 'Gösab',
    href: 'https://gosab.se/',
    logo: '/sponsorer/gosab.png',
    logoAlt: 'Gösab',
  },
  {
    name: 'Rökila bysmed',
    logoAlt: 'Rökila bysmed',
  },
  {
    name: 'RC Maskiner',
    href: 'https://rc-maskiner.se/',
    logo: '/sponsorer/rc-maskiner.png',
    logoAlt: 'RC Maskiner',
  },
];
