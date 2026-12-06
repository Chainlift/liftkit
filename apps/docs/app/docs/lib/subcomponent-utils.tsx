import "./subcomponent-table-styles.css";
import { Badge, Button } from "liftkit";
import { MdxTable, MdxTd, MdxTh } from "@/components/mdx/mdx-table";
import type { SubComponentEntry } from "./component-doc";
import Link from "next/link";
import { Markdown } from "./markdown";

/** Types with a reference page (a long list of values worth searching) link to it. */
const REFERENCE_PAGES: Record<string, string> = {
  LkIconName: "/docs/design-system/icons",
  LkColor: "/docs/design-system/color",
  LkColorWithOnToken: "/docs/design-system/color",
};

function TypeText({ type }: { type: string }) {
  const href = REFERENCE_PAGES[type.trim()];
  return href ? <Link href={href}>{type}</Link> : <>{type}</>;
}

/** Tables documenting one part of a compound component (e.g. Accordion's Root, Item, Trigger). */

/**
 * Component to render a props table for a sub-component
 * Usage: <SubComponentPropsTable name="Root" subComponent={meta.subComponents.Root} />
 */
interface SubComponentPropsTableProps {
  name: string;
  subComponent: SubComponentEntry;
  className?: string;
}

export function SubComponentPropsTable({ subComponent, className }: SubComponentPropsTableProps) {

  if (!subComponent || !subComponent.props || subComponent.props.length === 0) {
    return null;
  }

  return (
    <div data-instance="lk-docs-table">
      <MdxTable>
        <thead>
          <tr>
            <MdxTh>Prop</MdxTh>
            <MdxTh>Type</MdxTh>
            <MdxTh>Default</MdxTh>
            <MdxTh>Description</MdxTh>
          </tr>
        </thead>
        <tbody>
          {subComponent.props.map((prop) => (
            <tr key={prop.name}>
              <MdxTd>
                {prop.name}
                {prop.required && <span>*</span>}
                {prop.source === "liftkit" && (
                  <>
                    {" "}
                    <Badge fontClass="caption" color="primary" label="LiftKit" />
                  </>
                )}
              </MdxTd>
              <MdxTd>{prop.type ? <TypeText type={prop.type} /> : "-"}</MdxTd>
              <MdxTd>{prop.defaultValue || "-"}</MdxTd>
              <MdxTd>{prop.description && <Markdown>{prop.description}</Markdown>}</MdxTd>
            </tr>
          ))}
        </tbody>
      </MdxTable>
    </div>
  );
}

/**
 * Component to render data attributes table for a sub-component
 */
interface SubComponentDataAttributesTableProps {
  name: string;
  subComponent: SubComponentEntry;
  className?: string;
}

export function SubComponentDataAttributesTable({
  subComponent,
  className,
}: SubComponentDataAttributesTableProps) {

  if (!subComponent || !subComponent.dataAttributes || subComponent.dataAttributes.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <MdxTable>
        <thead>
          <tr>
            <MdxTh>Data Attribute</MdxTh>
            <MdxTh>Description</MdxTh>
          </tr>
        </thead>
        <tbody>
          {subComponent.dataAttributes.map((attr) => (
            <tr key={attr.name}>
              <MdxTd>{attr.name}</MdxTd>
              <MdxTd>{attr.description && <Markdown>{attr.description}</Markdown>}</MdxTd>
            </tr>
          ))}
        </tbody>
      </MdxTable>
    </div>
  );
}

/**
 * Component to render CSS variables table for a sub-component
 */
interface SubComponentCSSVariablesTableProps {
  name: string;
  subComponent: SubComponentEntry;
  className?: string;
}

export function SubComponentCSSVariablesTable({
  subComponent,
  className,
}: SubComponentCSSVariablesTableProps) {

  if (!subComponent || !subComponent.cssVariables || subComponent.cssVariables.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <MdxTable>
        <thead>
          <tr>
            <MdxTh>Variable</MdxTh>
            <MdxTh>Type</MdxTh>
            <MdxTh>Default</MdxTh>
            <MdxTh>Description</MdxTh>
          </tr>
        </thead>
        <tbody>
          {subComponent.cssVariables.map((cssVar) => (
            <tr key={cssVar.name}>
              <MdxTd>{cssVar.name}</MdxTd>
              <MdxTd>{cssVar.type || "-"}</MdxTd>
              <MdxTd>{cssVar.defaultValue || "-"}</MdxTd>
              <MdxTd>{cssVar.description && <Markdown>{cssVar.description}</Markdown>}</MdxTd>
            </tr>
          ))}
        </tbody>
      </MdxTable>
    </div>
  );
}

/**
 * Combined component that renders all documentation for a sub-component
 */
interface SubComponentDocsProps {
  name: string;
  subComponent: SubComponentEntry;
  linkToSource?: string;
  className?: string;
}

export function SubComponentDocs({ name, subComponent, linkToSource, className }: SubComponentDocsProps) {

  if (!subComponent) {
    return null;
  }

  return (
    <div className={className} data-instance="lk-docs-table">
      {/* Header */}
      <div data-slot="table-block">
        <h3
          className="title2-bold mb-xs"
          data-instance="component-name"
          id={name.toLowerCase().replace(/\s+/g, "-")}
        >
          {name}
        </h3>
        {subComponent.description && (
          <p className="body mb-lg color-onsurfacelow">
            <Markdown inline>{subComponent.description}</Markdown>
            {subComponent.renders ? (
              <>
                {" "}
                Renders a <code>{subComponent.renders}</code> element.
              </>
            ) : subComponent.renders === null ? (
              " Doesn't render its own HTML element."
            ) : null}
          </p>
        )}
      </div>

      {/* Props */}
      {subComponent.props && subComponent.props.length > 0 && (
        <div data-slot="table-block">
          <div className="flex items-baseline justify-start">
            <h4 className="title3-bold mb-xs">Props</h4>
            {linkToSource && (
              <a
                href={linkToSource}
                target="_blank"
                rel="noopener noreferrer"
                className="body color-primary flex items-center"
              >
                <Button fontClass="subheading" variant="text" label="Full API Reference" className="font-500" />
              </a>
            )}
          </div>
          <SubComponentPropsTable name={name} subComponent={subComponent} />
        </div>
      )}

      {/* Data Attributes */}
      {subComponent.dataAttributes && subComponent.dataAttributes.length > 0 && (
        <div data-slot="table-block">
          <h4 className="title3-bold mb-xs">Data Attributes</h4>
          <SubComponentDataAttributesTable name={name} subComponent={subComponent} />
        </div>
      )}

      {/* CSS Variables */}
      {subComponent.cssVariables && subComponent.cssVariables.length > 0 && (
        <div data-slot="table-block">
          <h4 className="heading-bold mt-lg mb-sm color-onsurfacelow">CSS Variables</h4>
          <SubComponentCSSVariablesTable name={name} subComponent={subComponent} />
        </div>
      )}
    </div>
  );
}
