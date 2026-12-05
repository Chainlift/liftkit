"use client";

import { cn } from "../../lib/cn";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Icon } from "../icon/icon";
import "./lk-accordion.css";

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn(className)} {...props} />;
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn(className)} {...props} />;
}

type AccordionTriggerProps = AccordionPrimitive.Trigger.Props & {
  /** Name of the icon shown at the end of the trigger. Defaults to "plus". */
  icon?: LkIconName;
};

function AccordionTrigger({ className, children, icon = "plus", ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header className={"Header"}>
      <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn(className)} {...props}>
        {children}
        <Icon name={icon} data-slot="accordion-trigger-icon" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel data-slot="accordion-content" className={cn(className)} {...props}>
      <div>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
