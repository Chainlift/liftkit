import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Combobox",
  description: "An input combined with a list of options the user can filter and choose from.",
  baseUiUrl: "https://base-ui.com/react/components/combobox",
  subComponents: {
    Root: {
      description: "The root provider component for the combobox. Manages state and context.",
      props: [
        // Their generated types are a conditional on `multiple` that doesn't spell out (ComboboxInputValue<any, boolean>)
        { name: "value", type: "any | any[] | null" },
        { name: "defaultValue", type: "any | any[] | null" },
        {
          name: "onValueChange",
          type: "(value: any | any[] | null, eventDetails: ComboboxRoot.ChangeEventDetails) => void",
        },
      ],
    },
    InputGroup: {
      description: "The text input field for typing and filtering options.",
      renders: "<input>",
      props: [],
    },
    InputWrapper: {
      description:
        "A relative box that fills its container and wraps the input and its action buttons. This is a LiftKit part; Base UI has no equivalent.",
      renders: "<div>",
      props: [],
    },
    ActionButtons: {
      description:
        "Holds the Clear and Trigger buttons over the end of the input. This is a LiftKit part; Base UI has no equivalent. Put it next to the input inside an InputWrapper, with nothing else beside them.",
      renders: "<div>",
      props: [],
    },
    Clear: {
      description: "A button that clears the current input value.",
      renders: "<button>",
      props: [],
    },
    Trigger: {
      description: "The button that opens the combobox dropdown.",
      renders: "<button>",
      props: [],
    },
    Portal: {
      description: "Portals the popup out of the DOM hierarchy.",
      props: [],
    },
    Positioner: {
      description: "Positions the popup relative to the input.",
      renders: "<div>",
      props: [],
    },
    Popup: {
      description: "The dropdown popup containing the list of options.",
      renders: "<div>",
      props: [],
    },
    Empty: {
      description: "Displayed when no options match the input value.",
      renders: "<div>",
      props: [],
    },
    List: {
      description: "The list container for combobox items.",
      renders: "<ul>",
      props: [],
    },
    Item: {
      description: "An individual selectable option in the combobox list.",
      renders: "<li>",
      props: [],
    },
    ItemIndicator: {
      description: "Renders an indicator when the item is selected.",
      renders: "<span>",
      props: [],
    },
  },
};

export default meta;
