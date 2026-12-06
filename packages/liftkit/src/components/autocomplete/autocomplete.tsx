"use client";

import { cn } from "../../lib/cn";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import "./lk-autocomplete.css";

// Typed as Base UI's Root, which is generic over the item type and has a flat and a grouped overload. A wrapper written
// out by hand would collapse the item type to unknown.
const Autocomplete = ((props: React.ComponentProps<typeof AutocompletePrimitive.Root>) => (
  <AutocompletePrimitive.Root data-slot="autocomplete" {...props} />
)) as typeof AutocompletePrimitive.Root;

function AutocompleteInput({ className, ...props }: AutocompletePrimitive.Input.Props) {
  return <AutocompletePrimitive.Input data-slot="autocomplete-input" className={cn(className)} {...props} />;
}

function AutocompletePortal({ ...props }: AutocompletePrimitive.Portal.Props) {
  return <AutocompletePrimitive.Portal {...props} />;
}

function AutocompletePositioner({ className, ...props }: AutocompletePrimitive.Positioner.Props) {
  return <AutocompletePrimitive.Positioner data-slot="autocomplete-positioner" className={cn(className)} {...props} />;
}

function AutocompletePopup({ className, ...props }: AutocompletePrimitive.Popup.Props) {
  return <AutocompletePrimitive.Popup data-slot="autocomplete-popup" className={cn(className)} {...props} />;
}

function AutocompleteEmpty({ className, ...props }: AutocompletePrimitive.Empty.Props) {
  return <AutocompletePrimitive.Empty data-slot="autocomplete-empty" className={cn(className)} {...props} />;
}

function AutocompleteList({ className, ...props }: AutocompletePrimitive.List.Props) {
  return <AutocompletePrimitive.List data-slot="autocomplete-list" className={cn(className)} {...props} />;
}

function AutocompleteItem({ className, ...props }: AutocompletePrimitive.Item.Props) {
  return <AutocompletePrimitive.Item data-slot="autocomplete-item" className={cn(className)} {...props} />;
}

export {
  Autocomplete,
  AutocompleteInput,
  AutocompletePortal,
  AutocompletePositioner,
  AutocompletePopup,
  AutocompleteEmpty,
  AutocompleteList,
  AutocompleteItem,
};
