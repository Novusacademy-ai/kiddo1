import React from 'react';

const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M15.5 2A1.5 1.5 0 0014 3.5V6H6V3.5A1.5 1.5 0 004.5 2h-1A1.5 1.5 0 002 3.5V6H1a1 1 0 00-1 1v1.5A1.5 1.5 0 001.5 10H3v5.5A1.5 1.5 0 004.5 17h11a1.5 1.5 0 001.5-1.5V10h1.5a1.5 1.5 0 001.5-1.5V7a1 1 0 00-1-1h-1V3.5A1.5 1.5 0 0015.5 2Zm-2.5 0h-6A.5.5 0 017.5 2h5a.5.5 0 01.5.5V6h-6v4h2.5a.5.5 0 01.5.5V12h1v-1.5a.5.5 0 01.5-.5H14V6h-1V2.5zM4 8h12V7H4v1zm-.5 3.5A.5.5 0 014 11v4a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-4a.5.5 0 01.5-.5h1zM16 11.5a.5.5 0 01.5.5v4a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-4a.5.5 0 01.5-.5h1z" />
    <path d="M6 11.5A1.5 1.5 0 017.5 10h5a1.5 1.5 0 011.5 1.5v1A1.5 1.5 0 0112.5 14H12v1.5a.5.5 0 01-.5.5h-3a.5.5 0 01-.5-.5V14H7.5a1.5 1.5 0 01-1.5-1.5v-1z" />
  </svg>
);
export default TrophyIcon;
