import React from 'react';

const VideoCameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M10 3.75a2.25 2.25 0 0 0-2.25 2.25v8.5A2.25 2.25 0 0 0 10 16.75a2.25 2.25 0 0 0 2.25-2.25v-8.5A2.25 2.25 0 0 0 10 3.75ZM8.5 6A.75.75 0 0 1 9.25 5.25h1.5a.75.75 0 0 1 .75.75V7a.75.75 0 0 1-.75.75h-1.5A.75.75 0 0 1 8.5 7V6ZM10 15a.75.75 0 0 1-.75-.75V9.52l-2.049 1.024a.75.75 0 0 1-1.002-.866L6.5 7.5a.75.75 0 0 1 .5-.5h6a.75.75 0 0 1 .5.5l.299 2.093a.75.75 0 0 1-.501.954l-2.049 1.024A.75.75 0 0 1 10 12V9.52a.75.75 0 0 1 .75.75v3.98a.75.75 0 0 1-.75.75Z" />
    <path d="M13.5 6.75a.75.75 0 0 0 0-1.5H12V4.5a.75.75 0 0 0-1.5 0V6h-1.5a.75.75 0 0 0 0 1.5H9v1.5a.75.75 0 0 0 1.5 0V7.5h1.5a.75.75 0 0 0 1.5 0V6.75Z" />
    <path fillRule="evenodd" d="M3 5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H3Zm-1.5 2a.5.5 0 0 1 .5-.5h14a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5V7Z" clipRule="evenodd" />
  </svg>
);
export default VideoCameraIcon;