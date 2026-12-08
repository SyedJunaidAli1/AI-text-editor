"use client";

import { useEffect, useState } from "react";
import { Editor } from "@tiptap/react";
import { Toggle } from "@/components/ui/toggle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { LinkSimpleIcon } from "@phosphor-icons/react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

type Props = {
  editor: Editor;
  showHoverCard?: boolean;
  size?: "default" | "sm";
};

const LinkComponent = ({
  editor,
  showHoverCard = true,
  size = "default",
}: Props) => {
  const [url, setUrl] = useState("");

  const isLink = editor.isActive("link");

  // 👉 auto-fill existing link
  useEffect(() => {
    if (isLink) {
      const current = editor.getAttributes("link").href;
      setUrl(current || "");
    } else {
      setUrl("");
    }
  }, [isLink, editor]);

  const trigger = (
    <PopoverTrigger asChild>
      <Toggle pressed={isLink} size={size}>
        <LinkSimpleIcon size={32} />
      </Toggle>
    </PopoverTrigger>
  );

  return (
    <Popover>
      {showHoverCard ? (
        <HoverCard openDelay={200} closeDelay={100}>
          <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
          <HoverCardContent className="w-auto px-3 py-1.5 text-xs">
            Link
          </HoverCardContent>
        </HoverCard>
      ) : (
        trigger
      )}

      <PopoverContent className="w-64 space-y-2">
        <Input
          placeholder="Paste a link..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <div className="flex justify-between">
          <Button
            size="sm"
            onClick={() => {
              if (!url) return;

              editor
                .chain()
                .focus()
                .extendMarkRange("link")
                .setLink({ href: url })
                .run();
            }}
          >
            Apply
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              editor.chain().focus().unsetLink().run();
            }}
          >
            Remove
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default LinkComponent;
