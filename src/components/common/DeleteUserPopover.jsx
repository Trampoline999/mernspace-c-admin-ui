import { useState } from "react";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverFooter,
  PopoverHeader,
  PopoverTrigger,
} from "@/components/base/popover/popover";


export function DeleteUserPopover({ user, onDelete }) {
  const [open, setOpen] = useState(false);
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "this user";

  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        variant="secondary"
        size="small"
        iconOnly
        leadingIcon={Trash}
        aria-label={`Delete ${fullName}`}
        className="[&_svg]:text-red-500 hover:[&_svg]:text-red-600 hover:bg-red-50/70 hover:border-red-200 dark:[&_svg]:text-red-400 dark:hover:[&_svg]:text-red-300 dark:hover:bg-red-950/30 dark:hover:border-red-900/50"
      />

      <Popover showArrow placement="top" className="w-72">
        <PopoverHeader
          title="Delete user?"
          description={`Are you sure you want to delete ${fullName}?`}
        />

        <PopoverFooter className="mt-1">
          <Button variant="secondary" size="small" onClick={() => setOpen(false)}>
            No
          </Button>

          <Button
            variant="danger"
            size="small"
            onClick={() => {
              onDelete?.(user);
              setOpen(false);
            }}
          >
            Yes
          </Button>
        </PopoverFooter>
      </Popover>
    </PopoverTrigger>
  );
}
