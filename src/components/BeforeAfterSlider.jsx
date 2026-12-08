import Photo from './Photo';
import { useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

export default function BeforeAfterSlider() {
  const [position, setPosition] = useState(50);
  return (
    <div className="comparison" style={{ '--position': `${position}%` }}>
      <Photo
        src="/images/garworkz/transformation.webp"
        style={{ objectPosition: '50% 74%' }}
        alt="Orange and black Honda Click in full color"
        width="768"
        height="1024"
        decoding="async"
      />
      <div className="comparison-before">
        <Photo
          src="/images/garworkz/transformation.webp"
          style={{ objectPosition: '50% 74%' }}
          alt="The same Honda Click with a simulated faded treatment"
          width="768"
          height="1024"
          decoding="async"
        />
      </div>
      <span className="comparison-label before-label">BEFORE</span>
      <span className="comparison-label after-label">AFTER</span>
      <div className="comparison-divider">
        <span>
          <ChevronsLeftRight />
        </span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Before and after comparison"
        aria-valuetext={`${position}% before, ${100 - position}% after`}
      />
      <span className="comparison-hint">DRAG TO REVEAL</span>
    </div>
  );
}
