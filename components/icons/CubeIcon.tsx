import React from 'react';

const CubeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M3.5 3.5a2.5 2.5 0 0 0-2.5 2.5v8a2.5 2.5 0 0 0 2.5 2.5h8a2.5 2.5 0 0 0 2.5-2.5v-8a2.5 2.5 0 0 0-2.5-2.5h-8ZM12.5 5A.5.5 0 0 1 13 5.5v8a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-8A.5.5 0 0 1 4.5 5h8Z" />
    <path d="M15.5 6.452a2.502 2.502 0 0 0-2.028-.952H6.028c-.808 0-1.54.382-2.028.952V11.5A2.5 2.5 0 0 0 6.5 14h8a2.5 2.5 0 0 0 2.5-2.5V6.452Zm-1.528.548A.5.5 0 0 1 14 7.5v4a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .028-.15A.5.5 0 0 1 5 7h9a.5.5 0 0 1 .472.35Z" />
  </svg>
);
export default CubeIcon;