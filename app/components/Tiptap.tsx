"use client";

import { EditorContent, useEditorState, Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { saveDocument } from "@/server/document";
import LinkComponent from "@/app/components/LinkComponent";
import { useQuery } from "@tanstack/react-query";
import { documentsQuery } from "@/lib/tanstack-queries/document";
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  CaretDownIcon,
  CodeBlockIcon,
  CodeIcon,
  HighlighterIcon,
  LinkBreakIcon,
  ListChecksIcon,
  ListIcon,
  ListNumbersIcon,
  ProhibitIcon,
  TextAlignCenterIcon,
  TextAlignJustifyIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBIcon,
  TextHFourIcon,
  TextHIcon,
  TextHOneIcon,
  TextHThreeIcon,
  TextHTwoIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
  TextSubscriptIcon,
  TextSuperscriptIcon,
  TextTIcon,
  TextUnderlineIcon,
  TextIndentIcon,
} from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

const Tiptap = ({
  docId,
  editor,
}: {
  docId?: string;
  editor: Editor | null;
}) => {
  const [currentDocId, setCurrentDocId] = useState(docId || null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const isInitialLoad = useRef(true);

  const { data: doc } = useQuery({
    ...documentsQuery.byId(docId!),
    enabled: !!docId, // 🔥 only run if exists
  });

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const save = useCallback(async () => {
    if (!editor || isInitialLoad.current) return;

    const text = editor.getText().trim();
    const isEmpty = !title.trim() && !description.trim() && !text.trim();

    if (isEmpty) return;

    setSaving(true);

    const json = editor.getJSON();
    const cleanJson = JSON.parse(JSON.stringify(json));

    const res = await saveDocument({
      id: currentDocId,
      content: cleanJson,
      title,
      description,
    });

    if (!currentDocId) {
      setCurrentDocId(res.id);
      window.history.replaceState(null, "", `/app?docId=${res.id}`);
    }

    setSaving(false);
  }, [editor, currentDocId, title, description]);

  useEffect(() => {
    if (!editor) return;

    const handler = () => {
      if (isInitialLoad.current) return;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      timeoutRef.current = setTimeout(save, 800);
    };

    editor.on("update", handler);

    return () => {
      editor.off("update", handler);
    };
  }, [editor, save]);

  useEffect(() => {
    if (isInitialLoad.current) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(save, 800);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [title, description, save]);

  useEffect(() => {
    if (!editor) return;

    // ✅ NEW DOCUMENT CASE
    if (!docId) {
      isInitialLoad.current = true;

      setCurrentDocId(null);

      editor.commands.setContent("", false);

      setTitle("");
      setDescription("");

      setTimeout(() => {
        isInitialLoad.current = false;
      }, 0);

      return;
    }

    // ✅ WAIT until doc is fetched
    if (!doc) return;

    // ✅ EXISTING DOCUMENT CASE
    isInitialLoad.current = true;

    editor.commands.setContent(doc.content, false);

    setTitle(doc.title || "");
    setDescription(doc.description || "");

    setTimeout(() => {
      isInitialLoad.current = false;
    }, 0);
  }, [editor, doc, docId]);

  return (
    <>
      {editor && (
        <Toolbar
          editor={editor}
          title={title}
          description={description}
          setTitle={setTitle}
          setDescription={setDescription}
        />
      )}
      {editor && <BubbleToolbar editor={editor} />}
      <EditorContent editor={editor} />
    </>
  );
};

const WithHoverCard = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <HoverCard openDelay={200} closeDelay={100}>
    <HoverCardTrigger asChild>{children}</HoverCardTrigger>
    <HoverCardContent className="w-auto px-3 py-1.5 text-xs">
      {label}
    </HoverCardContent>
  </HoverCard>
);

const ToolToggle = ({
  label,
  pressed,
  onPressedChange,
  size,
  className,
  children,
}: {
  label: string;
  pressed: boolean;
  onPressedChange: () => void;
  size?: "default" | "sm" | "lg";
  className?: string;
  children: ReactNode;
}) => (
  <WithHoverCard label={label}>
    <Toggle
      pressed={pressed}
      onPressedChange={onPressedChange}
      aria-label={label}
      size={size}
      className={className}
    >
      {children}
    </Toggle>
  </WithHoverCard>
);

const Toolbar = ({
  editor,
  title,
  description,
  setTitle,
  setDescription,
}: {
  editor: Editor;
  title: string;
  description: string;
  setTitle: (value: string) => void;
  setDescription: (value: string) => void;
}) => {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      return {
        isBold: ctx.editor.isActive("bold") ?? false,
        isItalic: ctx.editor.isActive("italic") ?? false,
        isStrike: ctx.editor.isActive("strike") ?? false,
        isUnderline: ctx.editor.isActive("underline") ?? false,
        isCode: ctx.editor.isActive("code") ?? false,
        isSuperscript: ctx.editor.isActive("superscript") ?? false,
        isSubscript: ctx.editor.isActive("subscript") ?? false,
        isAlignLeft: ctx.editor.isActive({ textAlign: "left" }) ?? false,
        isAlignCenter: ctx.editor.isActive({ textAlign: "center" }) ?? false,
        isAlignRight: ctx.editor.isActive({ textAlign: "right" }) ?? false,
        isAlignJustify: ctx.editor.isActive({ textAlign: "justify" }) ?? false,
        isBlockquote: ctx.editor.isActive("blockquote") ?? false,
        isCodeBlock: ctx.editor.isActive("codeBlock") ?? false,
        isHeading1: ctx.editor.isActive("heading", { level: 1 }) ?? false,
        isHeading2: ctx.editor.isActive("heading", { level: 2 }) ?? false,
        isHeading3: ctx.editor.isActive("heading", { level: 3 }) ?? false,
        isHeading4: ctx.editor.isActive("heading", { level: 4 }) ?? false,
        isParagraph: ctx.editor.isActive("paragraph") ?? false,
        isBulletList: ctx.editor.isActive("bulletList") ?? false,
        isOrderedList: ctx.editor.isActive("orderedList") ?? false,
        isTaskList: ctx.editor.isActive("taskList") ?? false,
        isHighlight: ctx.editor.isActive("highlight") ?? false,
        isLink: ctx.editor.isActive("link") ?? false,
      };
    },
  });

  const headings = [
    { level: 1, label: "Heading 1", icon: <TextHOneIcon size={32} /> },
    { level: 2, label: "Heading 2", icon: <TextHTwoIcon size={32} /> },
    { level: 3, label: "Heading 3", icon: <TextHThreeIcon size={32} /> },
    { level: 4, label: "Heading 4", icon: <TextHFourIcon size={32} /> },
  ];

  const colors = [
    "#facc15", // yellow
    "#4ade80", // green
    "#60a5fa", // blue
    "#c084fc", // purple
    "#f87171", // red
  ];

  return (
    <section className="flex flex-col w-full mb-1">
      <div className="w-full">
        <Input
          type="text"
          placeholder="Enter Title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="!text-3xl font-bold px-0 border-none bg-transparent focus-visible:ring-0"
        />

        <Input
          type="text"
          placeholder="Enter Description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="text-muted-foreground px-0 focus-visible:ring-0 border-none w-full max-w-xl bg-transparent"
        />
      </div>

      <div className="w-full flex flex-wrap items-center border-b gap-2">
        <WithHoverCard label="Undo">
          <Button
            onClick={() => editor.chain().focus().undo().run()}
            variant="ghost"
          >
            <ArrowUUpLeftIcon size={32} />
          </Button>
        </WithHoverCard>
        <WithHoverCard label="Redo">
          <Button
            onClick={() => editor.chain().focus().redo().run()}
            variant="ghost"
          >
            <ArrowUUpRightIcon size={32} />
          </Button>
        </WithHoverCard>

        <Separator orientation="vertical" />

        <DropdownMenu>
          <WithHoverCard label="Heading">
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="px-2">
                <div className="flex items-center gap-1">
                  {headings.find((h) =>
                    editor.isActive("heading", { level: h.level }),
                  )?.icon || <TextHIcon size={32} />}
                  <CaretDownIcon size={32} />
                </div>
              </Button>
            </DropdownMenuTrigger>
          </WithHoverCard>

          <DropdownMenuContent>
            {headings.map((h) => {
              const isActive = editor.isActive("heading", { level: h.level });

              return (
                <DropdownMenuItem
                  key={h.level}
                  onClick={() => {
                    if (isActive) {
                      editor.chain().focus().setParagraph().run();
                    } else {
                      editor
                        .chain()
                        .focus()
                        .toggleHeading({ level: h.level })
                        .run();
                    }
                  }}
                  className={isActive ? "bg-accent" : ""}
                >
                  {h.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* ✅ Fixed: value now reflects orderedList correctly */}
        <DropdownMenu>
          <WithHoverCard label="List">
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="px-2 gap-0">
                {editorState.isBulletList && <ListIcon size={32} />}
                {editorState.isOrderedList && <ListNumbersIcon size={32} />}
                {editorState.isTaskList && <ListChecksIcon size={32} />}
                {!editorState.isBulletList &&
                  !editorState.isOrderedList &&
                  !editorState.isTaskList && (
                    <div className="flex gap-0 p-0">
                      <ListIcon size={32} />
                      <CaretDownIcon size={32} />
                    </div>
                  )}
              </Button>
            </DropdownMenuTrigger>
          </WithHoverCard>
          <DropdownMenuContent>
            <DropdownMenuItem
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <ListIcon size={32} />
              Bulleted List
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListNumbersIcon size={32} />
              Ordered List
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => editor.chain().focus().toggleTaskList().run()}
            >
              <ListChecksIcon size={32} />
              Task List
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolToggle
          label="Blockquote"
          pressed={editorState.isBlockquote}
          onPressedChange={() =>
            editor.chain().focus().toggleBlockquote().run()
          }
        >
          <TextIndentIcon size={32} className="w-4 h-4" />
        </ToolToggle>
        <ToolToggle
          label="Code Block"
          pressed={editorState.isCodeBlock}
          onPressedChange={() =>
            editor.chain().focus().toggleCodeBlock().run()
          }
        >
          <CodeBlockIcon size={32} />
        </ToolToggle>

        <Separator orientation="vertical" />

        <ToolToggle
          label="Bold"
          pressed={editorState.isBold}
          onPressedChange={() => editor.chain().focus().toggleBold().run()}
        >
          <TextBIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Italic"
          pressed={editorState.isItalic}
          onPressedChange={() =>
            editor.chain().focus().toggleItalic().run()
          }
        >
          <TextItalicIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Strikethrough"
          pressed={editorState.isStrike}
          onPressedChange={() =>
            editor.chain().focus().toggleStrike().run()
          }
        >
          <TextStrikethroughIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Inline Code"
          pressed={editorState.isCode}
          onPressedChange={() => editor.chain().focus().toggleCode().run()}
        >
          <CodeIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Underline"
          pressed={editorState.isUnderline}
          onPressedChange={() =>
            editor.chain().focus().toggleUnderline().run()
          }
        >
          <TextUnderlineIcon size={32} />
        </ToolToggle>

        <DropdownMenu>
          <WithHoverCard label="Highlight">
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <HighlighterIcon size={32} />
              </Button>
            </DropdownMenuTrigger>
          </WithHoverCard>

          <DropdownMenuContent className="flex items-center gap-2 px-2 py-2">
            {colors.map((color) => (
              <DropdownMenuItem
                key={color}
                className="w-5 h-5 p-0 rounded-full border"
                style={{ backgroundColor: color }}
                onClick={() => {
                  editor.chain().focus().setHighlight({ color }).run();
                }}
              />
            ))}
            <Separator orientation="vertical" />
            <DropdownMenuItem
              className="p-0"
              onClick={() => editor.chain().focus().unsetHighlight().run()}
            >
              <ProhibitIcon size={32} />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {editorState.isLink ? (
          <ToolToggle
            label="Unlink"
            pressed
            onPressedChange={() => editor.chain().focus().unsetLink().run()}
          >
            <LinkBreakIcon size={32} />
          </ToolToggle>
        ) : (
          <LinkComponent editor={editor} />
        )}

        <Separator orientation="vertical" />

        <ToolToggle
          label="Superscript"
          pressed={editorState.isSuperscript}
          onPressedChange={() =>
            editor.chain().focus().toggleSuperscript().run()
          }
        >
          <TextSuperscriptIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Subscript"
          pressed={editorState.isSubscript}
          onPressedChange={() =>
            editor.chain().focus().toggleSubscript().run()
          }
        >
          <TextSubscriptIcon size={32} />
        </ToolToggle>

        <Separator orientation="vertical" />

        <ToolToggle
          label="Align Left"
          pressed={editorState.isAlignLeft}
          onPressedChange={() =>
            editor.chain().focus().setTextAlign("left").run()
          }
        >
          <TextAlignLeftIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Align Center"
          pressed={editorState.isAlignCenter}
          onPressedChange={() =>
            editor.chain().focus().setTextAlign("center").run()
          }
        >
          <TextAlignCenterIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Align Right"
          pressed={editorState.isAlignRight}
          onPressedChange={() =>
            editor.chain().focus().setTextAlign("right").run()
          }
        >
          <TextAlignRightIcon size={32} />
        </ToolToggle>
        <ToolToggle
          label="Align Justify"
          pressed={editorState.isAlignJustify}
          onPressedChange={() =>
            editor.chain().focus().setTextAlign("justify").run()
          }
        >
          <TextAlignJustifyIcon size={32} />
        </ToolToggle>
      </div>
    </section>
  );
};

const BubbleToolbar = ({ editor }: { editor: Editor }) => {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleContainer, setBubbleContainer] = useState<HTMLDivElement | null>(
    null,
  );

  useEffect(() => {
    setBubbleContainer(bubbleRef.current);
  }, []);

  const editorState = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold") ?? false,
      isItalic: ctx.editor.isActive("italic") ?? false,
      isUnderline: ctx.editor.isActive("underline") ?? false,
      isStrike: ctx.editor.isActive("strike") ?? false,
      isCode: ctx.editor.isActive("code") ?? false,
      isLink: ctx.editor.isActive("link") ?? false,
      headingLevel:
        ([1, 2, 3, 4] as const).find((level) =>
          ctx.editor.isActive("heading", { level }),
        ) ?? null,
    }),
  });

  const headings: { level: 1 | 2 | 3 | 4; label: string }[] = [
    { level: 1, label: "Heading 1" },
    { level: 2, label: "Heading 2" },
    { level: 3, label: "Heading 3" },
    { level: 4, label: "Heading 4" },
  ];

  const activeHeading = headings.find(
    (h) => h.level === editorState.headingLevel,
  );

  return (
    <BubbleMenu
      ref={bubbleRef}
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: currentEditor, state }) =>
        !state.selection.empty && !currentEditor.isActive("codeBlock")
      }
      className="z-50 flex items-center gap-0.5 rounded-2xl border bg-popover p-1 shadow-2xl"
    >
      <DropdownMenu modal={false}>
        <WithHoverCard label="Text style">
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1 px-2">
              {activeHeading ? <TextHIcon size={16} /> : <TextTIcon size={16} />}
              <span className="text-xs">
                {activeHeading ? activeHeading.label : "Text"}
              </span>
              <CaretDownIcon size={12} />
            </Button>
          </DropdownMenuTrigger>
        </WithHoverCard>
        <DropdownMenuContent
          align="start"
          className="min-w-40"
          container={bubbleContainer}
        >
          <DropdownMenuItem
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            Text
          </DropdownMenuItem>
          {headings.map((h) => (
            <DropdownMenuItem
              key={h.level}
              onClick={() => {
                if (editor.isActive("heading", { level: h.level })) {
                  editor.chain().focus().setParagraph().run();
                } else {
                  editor
                    .chain()
                    .focus()
                    .toggleHeading({ level: h.level })
                    .run();
                }
              }}
              className={
                editor.isActive("heading", { level: h.level })
                  ? "bg-accent"
                  : ""
              }
            >
              {h.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation="vertical" className="mx-1 h-5" />

      <ToolToggle
        label="Bold"
        pressed={editorState.isBold}
        onPressedChange={() => editor.chain().focus().toggleBold().run()}
        size="sm"
        className="h-8 min-w-8 px-2"
      >
        <TextBIcon size={16} />
      </ToolToggle>
      <ToolToggle
        label="Italic"
        pressed={editorState.isItalic}
        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        size="sm"
        className="h-8 min-w-8 px-2"
      >
        <TextItalicIcon size={16} />
      </ToolToggle>
      <ToolToggle
        label="Underline"
        pressed={editorState.isUnderline}
        onPressedChange={() =>
          editor.chain().focus().toggleUnderline().run()
        }
        size="sm"
        className="h-8 min-w-8 px-2"
      >
        <TextUnderlineIcon size={16} />
      </ToolToggle>
      <ToolToggle
        label="Strikethrough"
        pressed={editorState.isStrike}
        onPressedChange={() => editor.chain().focus().toggleStrike().run()}
        size="sm"
        className="h-8 min-w-8 px-2"
      >
        <TextStrikethroughIcon size={16} />
      </ToolToggle>
      <ToolToggle
        label="Inline Code"
        pressed={editorState.isCode}
        onPressedChange={() => editor.chain().focus().toggleCode().run()}
        size="sm"
        className="h-8 min-w-8 px-2"
      >
        <CodeIcon size={16} />
      </ToolToggle>

      {editorState.isLink ? (
        <ToolToggle
          label="Unlink"
          pressed
          onPressedChange={() => editor.chain().focus().unsetLink().run()}
          size="sm"
          className="h-8 min-w-8 px-2"
        >
          <LinkBreakIcon size={16} />
        </ToolToggle>
      ) : (
        <LinkComponent editor={editor} />
      )}
    </BubbleMenu>
  );
};

export default Tiptap;
