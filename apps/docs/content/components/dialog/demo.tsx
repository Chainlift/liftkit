import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Button,
  Card,
} from "liftkit";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button label="View notifications" />}></DialogTrigger>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup
          render={
            <Card scaleFactor="title3" opticalCorrection="top">
              <DialogTitle>Notifications</DialogTitle>
              <DialogDescription>You are all caught up. Good job!</DialogDescription>
              <div className="flex items-center w-full justify-end">
                <DialogClose>Close</DialogClose>
              </div>
            </Card>
          }
        ></DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
