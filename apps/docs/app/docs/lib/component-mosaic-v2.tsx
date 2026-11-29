"use client";

import { useId, useState, type ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  AvatarFallback,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  CheckboxIndicator,
  Field,
  FieldControl,
  FieldLabel,
  GoldenBox,
  Icon,
  IconButton,
  Input,
  Menu,
  MenuItem,
  MenuPopup,
  MenuPortal,
  MenuPositioner,
  MenuSeparator,
  MenuTrigger,
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  Select,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPopup,
  SelectPortal,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
  Separator,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  StateLayer,
  Switch,
  SwitchThumb,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
  Toast,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  Toggle,
  ToggleGroup,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useToastManager,
} from "liftkit";
import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePortal,
  AutocompletePositioner,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  ColorInput,
  Combobox,
  ComboboxClear,
  ComboboxEmpty,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxPopup,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxTrigger,
  Container,
  ContextMenu,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  Fieldset,
  FieldsetLegend,
  Form,
  Menubar,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  Popover,
  PopoverArrow,
  PopoverDescription,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTitle,
  PopoverTrigger,
  PreviewCard,
  PreviewCardPopup,
  PreviewCardPortal,
  PreviewCardPositioner,
  PreviewCardTrigger,
  Radio,
  RadioGroup,
  RadioIndicator,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  Section,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
} from "liftkit";
import "./component-mosaic-v2.css";

type IconName = React.ComponentProps<typeof Icon>["name"];

// ─── Building blocks ────────────────────────────────────

/** A card with an optional title, description, and corner action. */
function MosaicCard({
  title,
  description,
  action,
  color,
  children,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  color?: LkColorWithOnToken;
  children: ReactNode;
}) {
  return (
    <Card className="shadow-xs bg-surfacecontainer" scaleFactor="heading" color={color}>
      {title && (
        <div className="flex items-start justify-between gap-md mb-md">
          <div>
            <h3 className="heading-bold mb-xs">{title}</h3>
            {description && <p className={`subheading ${color ? "" : " color-onsurfacelowest"}`}>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}

/** A labeled group of navigation rows. */
function NavGroup({ label, items, activeIndex }: { label: string; items: [IconName, string][]; activeIndex?: number }) {
  return (
    <div>
      <div className="subheading-bold color-onsurfacelowest mb-md">{label}</div>
      <nav className="flex-v">
        {items.map(([icon, text], index) => (
          <a
            key={text}
            href="#"
            onClick={(event) => event.preventDefault()}
            aria-current={index === activeIndex ? "page" : undefined}
            className={`flex items-center gap-sm px-sm py-xs rounded-xs relative overflow-hidden color-onsurface${
              index === activeIndex ? " bg-surfacecontainerhigh font-500" : ""
            }`}
          >
            <Icon name={icon} aria-hidden="true" />
            <span className="callout">{text}</span>
            <StateLayer />
          </a>
        ))}
      </nav>
    </div>
  );
}

function LabeledRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-md callout${bold ? " font-500" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

/** Container colors that tiles and avatars cycle through, each with the text color made for it. */
const CONTAINER_COLORS = [
  "bg-primarycontainer color-onprimarycontainer",
  "bg-secondarycontainer color-onsecondarycontainer",
  "bg-tertiarycontainer color-ontertiarycontainer",
  "bg-successcontainer color-onsuccesscontainer",
  "bg-warningcontainer color-onwarningcontainer",
  "bg-errorcontainer color-onerrorcontainer",
  "bg-infocontainer color-oninfocontainer",
];

/** The container color classes for the nth tile or avatar in a list. */
const containerColor = (index: number) => CONTAINER_COLORS[index % CONTAINER_COLORS.length];

/** A rounded tile holding an icon. */
function IconTile({ name, className = "bg-surfacecontainerhigh" }: { name: IconName; className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-xs p-xs flex-none ${className}`}>
      <Icon name={name} aria-hidden="true" />
    </div>
  );
}

function Check() {
  return (
    <CheckboxIndicator>
      <Icon name="check" aria-hidden="true" />
    </CheckboxIndicator>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <AccordionItem>
      <AccordionTrigger>
        <GoldenBox scaleFactor="body" opticalCorrection="all">
          <span className="body font-500">{question}</span>
        </GoldenBox>
        <StateLayer />
      </AccordionTrigger>
      <AccordionContent className="p-0">
        <GoldenBox scaleFactor="body" noPadding="top">
          {answer}
        </GoldenBox>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Dashboard header ───────────────────────────────────

function AnnounceButton() {
  const toasts = useToastManager();
  return (
    <Button
      startIcon="megaphone"
      onClick={() =>
        toasts.add({
          title: "Announcement sent",
          description: "Guests in the app and on the PA system were notified.",
        })
      }
    >
      Send announcement
    </Button>
  );
}

function ToastList() {
  const { toasts } = useToastManager();
  return toasts.map((toast) => (
    <Toast key={toast.id} toast={toast}>
      <ToastContent>
        <ToastTitle />
        <ToastDescription />
        <ToastClose aria-label="Close">
          <Icon name="x" aria-hidden="true" />
        </ToastClose>
      </ToastContent>
    </Toast>
  ));
}

function ParkHeader() {
  const [range, setRange] = useState("today");
  return (
    <div className="flex items-center justify-between gap-lg flex-wrap mb-lg">
      <div className="flex items-center gap-md">
        <div>
          <h2 className="title2-bold mb-2xs">Wildwood Adventure Park</h2>
          <p className="body color-onsurfacelowest">Saturday, June 14 · Open 9 AM to 9 PM</p>
        </div>
      </div>
      <div className="flex items-center gap-md flex-wrap">
        <ToggleGroup
          aria-label="Time range"
          value={[range]}
          onValueChange={(next) => {
            if (next[0]) setRange(next[0]);
          }}
        >
          <Toggle value="today" className="w-max px-sm">
            Today
          </Toggle>
          <Toggle value="week" className="w-max px-sm">
            Week
          </Toggle>
          <Toggle value="season" className="w-max px-sm">
            Season
          </Toggle>
        </ToggleGroup>
        <ToastProvider>
          <AnnounceButton />
          <ToastPortal>
            <ToastViewport>
              <ToastList />
            </ToastViewport>
          </ToastPortal>
        </ToastProvider>
      </div>
    </div>
  );
}

// ─── Cards ──────────────────────────────────────────────

function TodayCard() {
  return (
    <MosaicCard color="primarycontainer">
      <div className="subheading mb-2xs">Guests in the park</div>
      <div className="display2-bold mb-xs">18,420</div>
      <div className="flex items-center gap-2xs callout mb-lg">
        <Icon name="trending-up" aria-hidden="true" />
        12% above last Saturday
      </div>
      <Meter value={74} className="mb-lg">
        <MeterLabel>Park capacity</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <div className="flex-v gap-xs">
        <LabeledRow label="Day passes" value="11,240" />
        <LabeledRow label="Season pass entries" value="5,310" />
        <LabeledRow label="Group bookings" value="1,870" />
      </div>
      <Separator className="my-md" />
      <p className="caption color-onsurfacelowest">Capacity cap is 25,000 guests. Gates pause entry at 95%.</p>
    </MosaicCard>
  );
}

function CommandCard() {
  return (
    <MosaicCard title="Command center">
      <div className="mb-md">
        <Input placeholder="Search rides, staff, guests" aria-label="Search rides, staff, and guests" />
      </div>
      <div className="flex items-center gap-sm flex-wrap mb-md">
        <Button fontClass="subheading" startIcon="shield-alert">
          Log incident
        </Button>
        <Button fontClass="subheading" variant="outline" startIcon="bell-ring">
          Page staff
        </Button>
        <Menu>
          <MenuTrigger>
            Reports <Icon name="chevron-down" aria-hidden="true" />
          </MenuTrigger>
          <MenuPortal>
            <MenuPositioner sideOffset={8}>
              <MenuPopup>
                <MenuItem>Daily attendance</MenuItem>
                <MenuItem>Ride downtime</MenuItem>
                <MenuItem>Revenue summary</MenuItem>
                <MenuSeparator />
                <MenuItem>Schedule a report</MenuItem>
              </MenuPopup>
            </MenuPositioner>
          </MenuPortal>
        </Menu>
      </div>
      <Separator className="mb-md" />
      <div className="flex items-center justify-between gap-md">
        <span className="callout color-onsurfacelowest">Emergencies only</span>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" color="error" />}>Close the park</AlertDialogTrigger>
          <AlertDialogContent render={<Card scaleFactor="title3" opticalCorrection="top" />}>
            <AlertDialogHeader>
              <AlertDialogTitle className="title3-bold mb-2xs">Close the park now?</AlertDialogTitle>
              <AlertDialogDescription className="body mb-sm">
                Every ride stops and guests are told to head to the exits.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <div className="flex items-center justify-end gap-sm">
                <AlertDialogClose render={<Button label="Cancel" color="error" variant="outline" />}>
                  Cancel
                </AlertDialogClose>
                <AlertDialogAction>Close the park</AlertDialogAction>
              </div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MosaicCard>
  );
}

function ParkMapCard() {
  return (
    <MosaicCard>
      <div className="flex-v gap-lg">
        <NavGroup
          label="Zones"
          activeIndex={1}
          items={[
            ["waves", "Adventure Bay"],
            ["castle", "Skyline Plaza"],
            ["baby", "Kids' Cove"],
            ["tent", "Lantern Gardens"],
          ]}
        />
        <NavGroup
          label="Guest services"
          items={[
            ["life-buoy", "First aid"],
            ["map-pin", "Lost and found"],
            ["utensils", "Restaurants"],
            ["car-front", "Parking"],
          ]}
        />
      </div>
    </MosaicCard>
  );
}

const RIDES: {
  name: string;
  zone: string;
  icon: IconName;
  wait: number;
  open: boolean;
  note?: string;
}[] = [
  {
    name: "Thunder Loop",
    zone: "Skyline Plaza",
    icon: "roller-coaster",
    wait: 45,
    open: true,
  },
  {
    name: "Lantern River Rapids",
    zone: "Adventure Bay",
    icon: "waves",
    wait: 25,
    open: true,
  },
  {
    name: "Skyfall Tower",
    zone: "Skyline Plaza",
    icon: "castle",
    wait: 0,
    open: false,
    note: "Brake inspection",
  },
  {
    name: "Sunrise Carousel",
    zone: "Kids' Cove",
    icon: "tent",
    wait: 5,
    open: true,
  },
  {
    name: "Gravity Drift",
    zone: "Lantern Gardens",
    icon: "ferris-wheel",
    wait: 60,
    open: true,
  },
];

function RideStatusCard() {
  const [open, setOpen] = useState(RIDES.map((ride) => ride.open));
  const openCount = open.filter(Boolean).length;
  return (
    <MosaicCard title="Ride status" description={`${openCount} of ${RIDES.length} rides open`}>
      <TooltipProvider>
        <div className="flex-v gap-md">
          {RIDES.map((ride, index) => (
            <div key={ride.name} className="flex items-center gap-md">
              <IconTile name={ride.icon} className={containerColor(index)} />
              <div className="fill-container">
                <div className="callout font-500">{ride.name}</div>
                <div className="subheading color-onsurfacelowest">{ride.zone}</div>
              </div>
              <div className="text-align-center">
                <div className="heading-bold">{open[index] ? ride.wait : "-"}</div>
                <div className="caption color-onsurfacelowest">min</div>
              </div>
              <Tooltip>
                {/* The trigger is a plain wrapper: using the Switch as the trigger would overwrite its data-slot and unstyle it */}
                <TooltipTrigger render={<span className="flex" />}>
                  <Switch
                    aria-label={`${ride.name} is open`}
                    checked={open[index]}
                    onCheckedChange={(checked) =>
                      setOpen((current) => current.map((value, i) => (i === index ? checked : value)))
                    }
                  >
                    <SwitchThumb />
                  </Switch>
                </TooltipTrigger>
                <TooltipContent>{open[index] ? "Open to guests" : (ride.note ?? "Closed")}</TooltipContent>
              </Tooltip>
            </div>
          ))}
        </div>
      </TooltipProvider>
    </MosaicCard>
  );
}

function CrowdingCard() {
  return (
    <MosaicCard title="Zone crowding" description="Share of each zone's capacity in use">
      <div className="flex-v gap-md mb-md">
        {[
          ["Skyline Plaza", 88],
          ["Adventure Bay", 62],
          ["Lantern Gardens", 47],
          ["Kids' Cove", 35],
        ].map(([label, value]) => (
          <Meter key={label} value={value as number}>
            <MeterLabel>{label}</MeterLabel>
            <MeterValue />
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        ))}
      </div>
      <div className="flex items-center gap-xs callout color-onsurfacelowest mb-md">
        <Icon name="users" aria-hidden="true" />
        Skyline Plaza is nearing capacity
      </div>
      <Button className="w-full" variant="outline">
        Open crowd map
      </Button>
    </MosaicCard>
  );
}

function WeatherCard() {
  const [miles, setMiles] = useState(10);
  return (
    <MosaicCard color="warningcontainer">
      <div className="flex items-start gap-md mb-md">
        <IconTile name="cloud-lightning" className="bg-warning color-onwarning" />
        <div>
          <h3 className="heading-bold mb-xs">Storm watch</h3>
          <p className="subheading color-onsurfacelowest">
            Lightning detected 12 miles west. Outdoor rides may pause around 5:40 PM.
          </p>
        </div>
      </div>
      <div className="mb-md">
        <div className="flex items-end justify-between gap-md">
          <span className="callout font-500">Pause when lightning is within</span>
          <span className="title3-bold flex-none">{miles} mi</span>
        </div>
        <Slider
          min={5}
          max={30}
          step={1}
          value={miles}
          onValueChange={(next) => setMiles(Array.isArray(next) ? next[0] : next)}
        >
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Pause rides when lightning is within (miles)" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </div>
      <label className="flex items-center justify-between gap-md callout">
        Pause outdoor rides automatically
        <Switch defaultChecked>
          <SwitchThumb />
        </Switch>
      </label>
    </MosaicCard>
  );
}

const SHIFTS: Record<string, [string, string, string][]> = {
  morning: [
    ["Maya Okafor", "Ride operator, Thunder Loop", "MO"],
    ["Dev Patel", "Lifeguard, River Rapids", "DP"],
    ["Sofia Marin", "Guest services, Main gate", "SM"],
  ],
  evening: [
    ["Luis Ortega", "Safety lead, Skyline Plaza", "LO"],
    ["Hana Kimura", "Ride operator, Gravity Drift", "HK"],
  ],
};

function StaffCard() {
  return (
    <MosaicCard
      title="Staff on duty"
      description="148 on shift today"
      action={
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<IconButton iconName="user-plus" variant="outline" aria-label="Add a shift" />} />
            <TooltipContent>Add a shift</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      }
    >
      <Tabs defaultValue="morning">
        <TabsList>
          <TabsTab value="morning">Morning</TabsTab>
          <TabsTab value="evening">Evening</TabsTab>
          <TabsIndicator />
        </TabsList>
        {Object.entries(SHIFTS).map(([shift, people], shiftIndex) => (
          <TabsPanel key={shift} value={shift} className="w-full">
            <div className="flex-v w-full pt-sm">
              {people.map(([name, role, initials], personIndex) => (
                <div key={name} className="flex items-center gap-md py-xs">
                  <Avatar className={containerColor(3 + shiftIndex * 3 + personIndex)}>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="fill-container">
                    <div className="callout font-500">{name}</div>
                    <div className="subheading color-onsurfacelowest">{role}</div>
                  </div>
                  <Menu>
                    <MenuTrigger
                      render={<IconButton iconName="ellipsis" variant="text" aria-label={`Actions for ${name}`} />}
                    />
                    <MenuPortal>
                      <MenuPositioner sideOffset={8}>
                        <MenuPopup>
                          <MenuItem>Reassign</MenuItem>
                          <MenuItem>Send a message</MenuItem>
                          <MenuSeparator />
                          <MenuItem>End shift</MenuItem>
                        </MenuPopup>
                      </MenuPositioner>
                    </MenuPortal>
                  </Menu>
                </div>
              ))}
            </div>
          </TabsPanel>
        ))}
      </Tabs>
    </MosaicCard>
  );
}

const TASKS = [
  ["brakes", "Inspect Skyfall Tower brakes"],
  ["bulbs", "Replace carousel bulbs"],
  ["rails", "Lubricate Thunder Loop rails"],
  ["soap", "Refill soap stations"],
  ["signs", "Repaint queue-line signs"],
];

function MaintenanceCard() {
  const [done, setDone] = useState<string[]>(["bulbs", "soap"]);
  return (
    <MosaicCard title="Maintenance queue" description="Due before gates open tomorrow">
      <Progress value={Math.round((done.length / TASKS.length) * 100)} className="mb-lg">
        <ProgressLabel>Completed</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <CheckboxGroup
        aria-label="Maintenance tasks"
        value={done}
        onValueChange={setDone}
        className="flex flex-col gap-sm"
      >
        {TASKS.map(([id, label]) => (
          <label key={id} className="flex items-center gap-sm callout">
            <Checkbox name="task" value={id}>
              <Check />
            </Checkbox>
            {label}
          </label>
        ))}
      </CheckboxGroup>
    </MosaicCard>
  );
}

const REQUESTS = [
  {
    id: 1,
    name: "Rina Alvarez",
    initials: "RA",
    text: "Stroller left at Kids' Cove entrance",
    time: "2 min ago",
  },
  {
    id: 2,
    name: "Ben Whitfield",
    initials: "BW",
    text: "Wheelchair-accessible route to Skyline Plaza?",
    time: "9 min ago",
  },
  {
    id: 3,
    name: "Aiko Tanaka",
    initials: "AT",
    text: "Phone charger lost near the carousel",
    time: "21 min ago",
  },
];

function GuestRequestsCard() {
  const [requests, setRequests] = useState(REQUESTS);
  return (
    <MosaicCard title="Guest requests" description={requests.length ? `${requests.length} open` : "All caught up"}>
      <div className="flex-v gap-md">
        {requests.map((request) => (
          <div key={request.id} className="flex items-start gap-md">
            <Avatar className={containerColor(request.id)}>
              <AvatarFallback>{request.initials}</AvatarFallback>
            </Avatar>
            <div className="fill-container">
              <div className="body-bold ">{request.name}</div>
              <div className="subheading mb-sm color-onsurfacelowest">{request.text}</div>
            </div>
            <IconButton
              iconName="check"
              variant="outline"
              aria-label={`Resolve request from ${request.name}`}
              onClick={() => setRequests((current) => current.filter((r) => r.id !== request.id))}
            />
          </div>
        ))}
        {requests.length === 0 && (
          <div className="flex items-center gap-xs callout color-onsurfacelowest">
            <Icon name="sparkles" aria-hidden="true" />
            Nothing waiting on you.
          </div>
        )}
      </div>
    </MosaicCard>
  );
}

const TICKET_TYPES = [
  { label: "Night pass, after 5 PM", value: "night" },
  { label: "Day pass", value: "day" },
  { label: "Season pass", value: "season" },
];

function PromoCard() {
  return (
    <MosaicCard title="Summer night pass" description="Create a limited-time ticket for the guest app.">
      <div className="flex-v gap-md mb-lg">
        <Field>
          <FieldLabel>Promotion name</FieldLabel>
          <FieldControl defaultValue="Summer Night Pass" />
        </Field>
        <Field>
          <FieldLabel nativeLabel={false} render={<div />}>
            Ticket type
          </FieldLabel>
          <Select items={TICKET_TYPES} defaultValue="night">
            <SelectTrigger className="w-full">
              <SelectValue />
              <SelectIcon>
                <Icon name="chevron-down" aria-hidden="true" />
              </SelectIcon>
            </SelectTrigger>
            <SelectPortal>
              <SelectPositioner sideOffset={8}>
                <SelectPopup>
                  <SelectList>
                    {TICKET_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <SelectItemIndicator>
                          <Icon name="check" aria-hidden="true" />
                        </SelectItemIndicator>
                        <SelectItemText>{type.label}</SelectItemText>
                      </SelectItem>
                    ))}
                  </SelectList>
                </SelectPopup>
              </SelectPositioner>
            </SelectPortal>
          </Select>
        </Field>
        <div className="flex gap-sm">
          <Field className="fill-container">
            <FieldLabel>Price</FieldLabel>
            <FieldControl defaultValue="$39" />
          </Field>
          <Field className="fill-container">
            <FieldLabel>Ends</FieldLabel>
            <FieldControl defaultValue="Aug 31" />
          </Field>
        </div>
        <label className="flex items-center justify-between gap-md callout">
          Show in the guest app
          <Switch defaultChecked>
            <SwitchThumb />
          </Switch>
        </label>
      </div>
      <div className="flex-v gap-sm text-align-center">
        <Button className="w-full">Publish promotion</Button>
        <Button className="w-full" variant="outline">
          Save draft
        </Button>
      </div>
    </MosaicCard>
  );
}

function GuestFaqCard() {
  return (
    <MosaicCard title="Guest FAQ">
      <Accordion>
        <FaqItem
          question="Is there a height requirement?"
          answer="Most coasters need 48 inches. Kids' Cove rides have no minimum."
        />
        <FaqItem
          question="What happens if it rains?"
          answer="Indoor attractions stay open. Outdoor rides pause during lightning and reopen after 30 clear minutes."
        />
        <FaqItem
          question="Where is lost and found?"
          answer="Next to First Aid by the main gate. We also post found items in the guest app."
        />
      </Accordion>
    </MosaicCard>
  );
}

/** The surface roles, in nesting order, each shown as a card nested inside the one before it. */
const SURFACE_LEVELS: { label: string; className: string }[] = [
  { label: "Surface", className: "bg-surface" },
  { label: "Surface container lowest", className: "bg-surfacecontainerlowest" },
  { label: "Surface container low", className: "bg-surfacecontainerlow" },
  { label: "Surface container", className: "bg-surfacecontainer" },
  { label: "Surface container high", className: "bg-surfacecontainerhigh" },
  {
    label: "Surface container highest",
    className: "bg-surfacecontainerhighest",
  },
];

/** One surface level and, inside it, the levels after it. Each card is inset by its own padding, on every side. */
function SurfaceLevel({ level = 0 }: { level?: number }) {
  const { label, className } = SURFACE_LEVELS[level];
  const hasNext = level < SURFACE_LEVELS.length - 1;
  return (
    <Card scaleFactor="label" className={className}>
      <p className={`caption-bold color-onsurfacelowest ${hasNext ? "mb-md" : "pb-2xl"}`}>{label}</p>
      {hasNext && <SurfaceLevel level={level + 1} />}
    </Card>
  );
}

function SurfaceLevelsCard() {
  return (
    <MosaicCard
      title="Surface + Surface containers"
      description="High/Low terminology refers to emphasis, NOT elevation!"
    >
      <SurfaceLevel />
    </MosaicCard>
  );
}

// ─── Park banner ────────────────────────────────────────

/** The night's headline: the largest and smallest font classes, on inverse colors. */
function ParkBanner() {
  return (
    <Section padding="xl" className="bg-inversesurface color-inverseonsurface rounded-sm mb-lg">
      <Container maxWidth="none" className="gap-sm">
        <span className="capline color-inverseprimary">Saturday special</span>
        <h2 className="display1-bold">Lantern Night</h2>
        <p className="title1">Glowing parades, late rides, and fireworks at 9.</p>
        <div className="flex items-center gap-sm flex-wrap mt-sm">
          <Button startIcon="ticket">Plan your visit</Button>
          <IconButton
            iconName="calendar-days"
            variant="outline"
            color="primarycontainer"
            aria-label="Show the full schedule"
            showTooltip
            tooltipContent="Full schedule"
          />
        </div>
      </Container>
    </Section>
  );
}

// ─── Plan a visit ───────────────────────────────────────

const ZONES = [
  { label: "Skyline Plaza", value: "skyline" },
  { label: "Adventure Bay", value: "bay" },
  { label: "Kids' Cove", value: "cove" },
  { label: "Lantern Gardens", value: "gardens" },
];

const ATTRACTIONS = [
  { id: "a1", value: "Thunder Loop" },
  { id: "a2", value: "Lantern River Rapids" },
  { id: "a3", value: "Skyfall Tower" },
  { id: "a4", value: "Sunrise Carousel" },
  { id: "a5", value: "Gravity Drift" },
];

function PlanVisitCard() {
  const [wristband, setWristband] = useState("#0051e0");
  const [reserved, setReserved] = useState(false);
  const firstRideId = useId();
  return (
    <MosaicCard title="Plan a visit" description="Reserve entry and pick where to start.">
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          setReserved(true);
        }}
      >
        <Fieldset>
          <FieldsetLegend className="subheading-bold mb-sm">Party details</FieldsetLegend>
          <div className="flex-v gap-md mb-lg">
            <Autocomplete items={ATTRACTIONS}>
              <Field>
                <FieldLabel htmlFor={firstRideId}>First ride on your list</FieldLabel>
                <AutocompleteInput id={firstRideId} placeholder="Search rides" />
              </Field>
              <AutocompletePortal>
                <AutocompletePositioner>
                  <AutocompletePopup>
                    <AutocompleteEmpty>No rides found.</AutocompleteEmpty>
                    <AutocompleteList>
                      {(ride: (typeof ATTRACTIONS)[number]) => (
                        <AutocompleteItem key={ride.id} value={ride}>
                          {ride.value}
                        </AutocompleteItem>
                      )}
                    </AutocompleteList>
                  </AutocompletePopup>
                </AutocompletePositioner>
              </AutocompletePortal>
            </Autocomplete>

            <Combobox items={ZONES}>
              <Field>
                <FieldLabel>Starting zone</FieldLabel>
                <div className="w-full">
                  <ComboboxInputGroup placeholder="Pick a zone" />
                  <div data-slot="action-buttons">
                    <ComboboxClear aria-label="Clear the zone">
                      <Icon name="x" />
                    </ComboboxClear>
                    <ComboboxTrigger aria-label="Open the zones">
                      <Icon name="chevron-down" />
                    </ComboboxTrigger>
                  </div>
                </div>
              </Field>
              <ComboboxPortal>
                <ComboboxPositioner sideOffset={4}>
                  <ComboboxPopup>
                    <ComboboxEmpty>No zones found.</ComboboxEmpty>
                    <ComboboxList>
                      {(zone: (typeof ZONES)[number]) => (
                        <ComboboxItem key={zone.value} value={zone}>
                          <ComboboxItemIndicator>
                            <Icon name="check" />
                          </ComboboxItemIndicator>
                          <div>{zone.label}</div>
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxPopup>
                </ComboboxPositioner>
              </ComboboxPortal>
            </Combobox>

            <Field>
              <FieldLabel>Guests in your party</FieldLabel>
              <NumberField defaultValue={4} min={1} max={12}>
                <NumberFieldGroup>
                  <NumberFieldDecrement aria-label="One fewer guest">
                    <Icon name="minus" />
                  </NumberFieldDecrement>
                  <NumberFieldInput />
                  <NumberFieldIncrement aria-label="One more guest">
                    <Icon name="plus" />
                  </NumberFieldIncrement>
                </NumberFieldGroup>
              </NumberField>
            </Field>

            <Field>
              <FieldLabel nativeLabel={false} render={<div />}>
                Ticket pickup
              </FieldLabel>
              <RadioGroup defaultValue="app" className="flex-v gap-xs">
                {[
                  ["app", "Guest app"],
                  ["gate", "Main gate"],
                  ["kiosk", "Kiosk"],
                ].map(([value, text]) => (
                  <label key={value} className="flex items-center gap-sm callout">
                    <Radio value={value}>
                      <RadioIndicator />
                    </Radio>
                    {text}
                  </label>
                ))}
              </RadioGroup>
            </Field>

            <div className="flex items-center justify-between gap-md">
              <span className="label">Wristband color</span>
              <ColorInput value={wristband} onValueChange={setWristband} aria-label="Wristband color" />
            </div>
          </div>
        </Fieldset>
        <Button type="submit" className="w-full">
          Reserve entry
        </Button>
      </Form>
      {reserved && (
        <p className="caption color-onsurfacelow mt-sm">
          Booking ref <span className="caption-mono color-onsurface">WW-4821</span> saved to the guest app.
        </p>
      )}
    </MosaicCard>
  );
}

// ─── Announcements ──────────────────────────────────────

const ANNOUNCEMENTS = [
  ["5:40 PM", "Storm watch lifted for Adventure Bay. Outdoor rides are reopening."],
  ["4:15 PM", "Lantern parade starts at 7:30 PM on Main Street. Viewing spots fill early."],
  ["3:05 PM", "Skyfall Tower stays closed tonight for a brake inspection."],
  ["1:20 PM", "Lost and found moved next to First Aid by the main gate."],
  ["11:00 AM", "Night passes are on sale in the guest app until 5 PM."],
];

const EARLIER = [
  ["9:30 AM", "Gates are open. Kids' Cove is first on the shuttle loop."],
  ["8:00 AM", "Staff briefing complete. All safety checks passed."],
];

function AnnouncementRow({ time, text }: { time: string; text: string }) {
  return (
    <div className="py-xs">
      <div className="caption-mono color-onsurfacelow mb-2xs">{time}</div>
      <div className="body">{text}</div>
    </div>
  );
}

function AnnouncementsCard() {
  return (
    <MosaicCard title="Announcements" description="Everything the PA system said today.">
      <ScrollArea
        className="w-full bg-surfacecontainerlow border border-color-outlinevariant rounded-xs mb-md"
        style={{ height: "var(--lk-base-5xl)" }}
      >
        <ScrollAreaViewport>
          <ScrollAreaContent className="px-sm">
            {ANNOUNCEMENTS.map(([time, text]) => (
              <AnnouncementRow key={time} time={time} text={text} />
            ))}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>
      {/* The collapsible's default size is for its docs demo, so it's set to fill the card */}
      <Collapsible className="w-full justify-start" style={{ minHeight: 0 }}>
        <CollapsibleTrigger nativeButton={false} render={<GoldenBox scaleFactor="callout" opticalCorrection="all" />}>
          <Icon name="chevron-right" data-slot="collapsible-trigger-icon" />
          <span className="callout font-500">Earlier this morning</span>
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <GoldenBox scaleFactor="callout" opticalCorrection="y">
            {EARLIER.map(([time, text]) => (
              <AnnouncementRow key={time} time={time} text={text} />
            ))}
          </GoldenBox>
        </CollapsiblePanel>
      </Collapsible>
    </MosaicCard>
  );
}

// ─── Control room ───────────────────────────────────────

const MAP_LAYERS: [string, IconName, string][] = [
  ["crowds", "users", "Crowd levels"],
  ["food", "utensils", "Restaurants"],
  ["aid", "life-buoy", "First aid"],
];

function ControlRoomCard() {
  return (
    <MosaicCard title="Control room" description="Menus, layers, and shortcuts for the ops team.">
      <div className="flex-v gap-md">
        <Menubar>
          {[
            ["Park", ["Open gates", "Close gates", "Send an announcement"]],
            ["Rides", ["Pause all rides", "Resume all rides", "Log downtime"]],
            ["Staff", ["Page a lead", "Swap a shift", "Start a briefing"]],
          ].map(([label, items]) => (
            <Menu key={label as string}>
              <MenuTrigger>{label as string}</MenuTrigger>
              <MenuPortal>
                <MenuPositioner sideOffset={6}>
                  <MenuPopup>
                    {(items as string[]).map((item) => (
                      <MenuItem key={item}>{item}</MenuItem>
                    ))}
                  </MenuPopup>
                </MenuPositioner>
              </MenuPortal>
            </Menu>
          ))}
        </Menubar>

        <Toolbar>
          <ToggleGroup aria-label="Map layers" multiple defaultValue={["crowds"]}>
            {MAP_LAYERS.map(([value, icon, label]) => (
              <ToolbarButton key={value} render={<Toggle />} aria-label={label} value={value}>
                <Icon name={icon} />
              </ToolbarButton>
            ))}
          </ToggleGroup>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Zoom">
            <ToolbarButton aria-label="Zoom in">
              <Icon name="zoom-in" />
            </ToolbarButton>
            <ToolbarButton aria-label="Zoom out">
              <Icon name="zoom-out" />
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarLink href="#" onClick={(event) => event.preventDefault()}>
            2 min ago
          </ToolbarLink>
        </Toolbar>

        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Zones</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul>
                  {[
                    ["Adventure Bay", "Water rides and the river walk."],
                    ["Skyline Plaza", "Coasters, the tower, and the main stage."],
                    ["Kids' Cove", "Gentle rides and the splash pad."],
                  ].map(([title, description]) => (
                    <li key={title}>
                      <NavigationMenuLink
                        render={
                          <a href="#" onClick={(event) => event.preventDefault()}>
                            <div className="callout font-500 mb-xs">{title}</div>
                            <div className="subheading color-onsurfacelow">{description}</div>
                          </a>
                        }
                      />
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                render={
                  <a href="#" onClick={(event) => event.preventDefault()}>
                    Shows
                  </a>
                }
              />
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                render={
                  <a href="#" onClick={(event) => event.preventDefault()}>
                    Dining
                  </a>
                }
              />
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </MosaicCard>
  );
}

// ─── Park map and status key ────────────────────────────

/** Zone tiles use the fixed colors, which stay the same in light and dark mode. */
const MAP_ZONES = [
  {
    name: "Skyline Plaza",
    note: "Coasters and the tower",
    fixed: "bg-primaryfixed color-onprimaryfixed",
    variant: "color-onprimaryfixedvariant",
    dim: "bg-primaryfixeddim",
    onFixed: "color-onprimaryfixed",
  },
  {
    name: "Adventure Bay",
    note: "Water rides",
    fixed: "bg-secondaryfixed color-onsecondaryfixed",
    variant: "color-onsecondaryfixedvariant",
    dim: "bg-secondaryfixeddim",
    onFixed: "color-onsecondaryfixed",
  },
  {
    name: "Kids' Cove",
    note: "Gentle rides",
    fixed: "bg-tertiaryfixed color-ontertiaryfixed",
    variant: "color-ontertiaryfixedvariant",
    dim: "bg-tertiaryfixeddim",
    onFixed: "color-ontertiaryfixed",
  },
];

/** The status key: one chip for each solid color role. */
const STATUS_KEY = [
  ["Open", "bg-success color-onsuccess"],
  ["Closed", "bg-error color-onerror"],
  ["Delayed", "bg-warning color-onwarning"],
  ["Show time", "bg-info color-oninfo"],
  ["Group event", "bg-secondary color-onsecondary"],
  ["VIP", "bg-tertiary color-ontertiary"],
  ["Free", "bg-primary color-onprimary"],
];

function MapLegendCard() {
  return (
    <MosaicCard title="Park map" description="Right-click a zone for quick actions.">
      <ContextMenu>
        <ContextMenuTrigger className="block w-full mb-md">
          <div className="flex-v gap-xs w-full rounded-xs p-xs bg-surfacedim">
            {MAP_ZONES.map((zone) => (
              <div key={zone.name} className={`rounded-xs p-sm ${zone.fixed}`}>
                <div className="callout font-500">{zone.name}</div>
                <div className={`caption ${zone.variant}`}>{zone.note}</div>
                {/* After dark, the lights switch to the dim tone */}
                <div className={`rounded-2xs mt-xs px-xs ${zone.dim} ${zone.onFixed}`}>
                  <span className="caption">After dark</span>
                </div>
              </div>
            ))}
            {/* A closed ride: the scrim dims the tile under its text */}
            <div className="relative z-0 overflow-hidden rounded-xs p-sm bg-surfacebright border border-color-outline">
              <div className="scrim" />
              <div className="callout font-500 color-onsurface">Skyfall Tower</div>
              <div className="caption color-onsurfacevariant">Closed for inspection</div>
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuPositioner>
            <ContextMenuPopup>
              <ContextMenuItem>Mark as crowded</ContextMenuItem>
              <ContextMenuItem>Send a staff member</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>Close this zone</ContextMenuItem>
            </ContextMenuPopup>
          </ContextMenuPositioner>
        </ContextMenuPortal>
      </ContextMenu>

      <div className="subheading-bold color-onsurfacelowest mb-sm">Status key</div>
      <div className="flex items-center gap-xs flex-wrap mb-md">
        {STATUS_KEY.map(([label, classes]) => (
          <span key={label} className={`caption rounded-2xs px-xs ${classes}`}>
            {label}
          </span>
        ))}
        <span className="caption rounded-2xs px-xs bg-surfacevariant color-onsurfacevariant">Unknown</span>
        <span className="rounded-2xs px-xs bg-shadow">
          <span className="caption color-inverseonsurface">Shaded seating</span>
        </span>
      </div>
      <p className="caption color-onsurfacelow">Colors in the key match the ride and staff cards.</p>
    </MosaicCard>
  );
}

// ─── Safety ─────────────────────────────────────────────

function SafetyCard() {
  return (
    <MosaicCard
      title="Safety and alerts"
      description="Rules and plans every team lead should know."
      action={
        <Popover>
          <PopoverTrigger aria-label="Show open alerts">
            <Icon name="bell-ring" />
          </PopoverTrigger>
          <PopoverPortal>
            <PopoverPositioner sideOffset={8}>
              <PopoverPopup>
                <PopoverArrow />
                <PopoverTitle>2 open alerts</PopoverTitle>
                <PopoverDescription>Storm watch in the west and one closed ride.</PopoverDescription>
              </PopoverPopup>
            </PopoverPositioner>
          </PopoverPortal>
        </Popover>
      }
    >
      <PreviewCard>
        <p className="body mb-md">
          Riders on{" "}
          <PreviewCardTrigger href="#" onClick={(event) => event.preventDefault()} className="font-600">
            Thunder Loop
          </PreviewCardTrigger>{" "}
          must be at least 48 inches tall and keep loose items in a locker.
        </p>
        <PreviewCardPortal>
          <PreviewCardPositioner sideOffset={8}>
            <PreviewCardPopup>
              <div data-slot="popup-content">
                <p className="callout font-500 mb-xs">Thunder Loop</p>
                <p className="subheading color-onsurfacelow">
                  A launched coaster with three inversions. Current wait: 45 minutes.
                </p>
              </div>
            </PreviewCardPopup>
          </PreviewCardPositioner>
        </PreviewCardPortal>
      </PreviewCard>
      <Dialog>
        <DialogTrigger>Open the evacuation plan</DialogTrigger>
        <DialogPortal>
          <DialogBackdrop />
          <DialogPopup>
            <DialogTitle>Evacuation plan</DialogTitle>
            <DialogDescription>
              Stop every ride, announce the exits on the PA system, and meet at the main gate. Team leads carry the
              radios.
            </DialogDescription>
            <div className="flex items-center w-full justify-end">
              <DialogClose>Got it</DialogClose>
            </div>
          </DialogPopup>
        </DialogPortal>
      </Dialog>
    </MosaicCard>
  );
}

/**
 * A showcase of LiftKit components arranged as an amusement park operations dashboard: live ride status, crowding,
 * weather, staffing, maintenance, and guest requests. Cards flow into balanced columns that collapse as the space
 * narrows.
 */
export function ComponentMosaicV2() {
  return (
    <div className="w-full">
      <ParkHeader />
      <ParkBanner />
      <div className="mosaic-v2">
        <TodayCard />
        <CommandCard />
        <ParkMapCard />
        <RideStatusCard />
        <CrowdingCard />
        <WeatherCard />
        <StaffCard />
        <MaintenanceCard />
        <SurfaceLevelsCard />
        <GuestRequestsCard />
        <PromoCard />
        <GuestFaqCard />
        <PlanVisitCard />
        <MapLegendCard />
        <ControlRoomCard />
        <AnnouncementsCard />
        <SafetyCard />
      </div>
    </div>
  );
}
