import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

interface DisclosureProps {
  title: ReactNode;
  children: ReactNode;
  initiallyOpen: boolean;
  heading?: 'h2' | 'h3';
}

export function Disclosure({
  title,
  children,
  initiallyOpen,
  heading: Heading = 'h2',
}: DisclosureProps) {
  const [choice, setChoice] = useState<boolean>();
  const open = choice ?? initiallyOpen;
  const id = useId();
  return (
    <>
      <Heading>
        <button
          type="button"
          className="forecast-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setChoice(!open)}
        >
          {title}
          <ChevronDown aria-hidden size={19} />
        </button>
      </Heading>
      <div className="reveal" id={id} inert={!open} data-open={open}>
        <div>{children}</div>
      </div>
    </>
  );
}
