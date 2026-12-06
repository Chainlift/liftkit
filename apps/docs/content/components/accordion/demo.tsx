import type { ComponentProps } from "react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "liftkit";
import { GoldenBox } from "liftkit";
import { StateLayer } from "liftkit";

export default function AccordionDemo(knobs: ComponentProps<typeof Accordion>) {
  return (
    <Accordion className="w-full" {...knobs}>
      <AccordionItem>
        <AccordionTrigger>
          <GoldenBox scaleFactor="body" opticalCorrection="all">
            <span className="body font-500">What is LiftKit?</span>
          </GoldenBox>
          <StateLayer />
        </AccordionTrigger>
        <AccordionContent>
          <GoldenBox scaleFactor="body" noPadding="top">
          LiftKit is a highly-customizable design system built on Base UI.
          </GoldenBox>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem>
        <AccordionTrigger>
          <GoldenBox scaleFactor="body" opticalCorrection="all">
            <span className="body font-500">How do I get started?</span>
          </GoldenBox>
          <StateLayer />
        </AccordionTrigger>
        <AccordionContent>
          <GoldenBox scaleFactor="body" noPadding="top">
            Head to the "Quick start" guide in the docs. 
          </GoldenBox>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem>
        <AccordionTrigger>
          <GoldenBox scaleFactor="body" opticalCorrection="all">
            <span className="body font-500"> Can I use it for my project?</span>
          </GoldenBox>
          <StateLayer />
        </AccordionTrigger>
        <AccordionContent>
          <GoldenBox scaleFactor="body" noPadding="top">
            By all accounts, it's probably not a good idea. But yes, you can.
          </GoldenBox>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
