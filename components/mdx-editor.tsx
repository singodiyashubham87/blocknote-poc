"use client";

import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/shadcn";
import { BlockNoteEditor, PartialBlock } from "@blocknote/core";
import "@blocknote/shadcn/style.css";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, Edit3, FileText, Lock, Unlock } from "lucide-react";

interface MdxEditorProps {
  initialContent?: PartialBlock[] | string; // Now accepts both formats
  onChange?: (content: PartialBlock[]) => void;
}

export default function MdxEditor({ initialContent, onChange }: MdxEditorProps) {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [markdownContent, setMarkdownContent] = useState("");
  const [initialBlocks, setInitialBlocks] = useState<PartialBlock[]>([]);
  const [isReadonly, setIsReadonly] = useState(false);

  // Create the BlockNote editor instance
  const editor: BlockNoteEditor = useCreateBlockNote({
    initialContent: initialBlocks.length > 0 ? initialBlocks : [
      {
        type: "paragraph",
        content: "Welcome to your MDX Editor! Start writing your content here...",
      },
    ],
  });

  // Update editor readonly state when isReadonly changes
  useEffect(() => {
    editor.isEditable = !isReadonly;
  }, [isReadonly, editor]);

  // Convert markdown string to blocks on mount
  useEffect(() => {
    const processInitialContent = async () => {
      if (typeof initialContent === "string") {
        try {
          // Convert markdown string to blocks
          const blocks = await editor.tryParseMarkdownToBlocks(initialContent);
          setInitialBlocks(blocks);
          
          // Replace the editor content
          editor.replaceBlocks(editor.document, blocks);
          
          // Set initial markdown content for preview
          setMarkdownContent(initialContent);
        } catch (error) {
          console.error("Error parsing markdown:", error);
          // Fallback to default content if parsing fails
          setInitialBlocks([
            {
              type: "paragraph",
              content: "Error parsing markdown content. Please check the format.",
            },
          ]);
        }
      } else if (Array.isArray(initialContent)) {
        // If it's already blocks, use them directly
        setInitialBlocks(initialContent);
        
        // Convert to markdown for preview
        const markdown = await editor.blocksToMarkdownLossy(initialContent);
        setMarkdownContent(markdown);
      }
    };

    if (initialContent) {
      processInitialContent();
    }
  }, [initialContent, editor]);

  // Handle content changes
  const handleChange = async () => {
    const blocks = editor.document;
    onChange?.(blocks);
    
    // Convert to markdown for preview
    const markdown = await editor.blocksToMarkdownLossy(blocks);
    setMarkdownContent(markdown);
  };

  // Export content as markdown
  const exportToMarkdown = async () => {
    const markdown = await editor.blocksToMarkdownLossy(editor.document);
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "content.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Edit3 className="h-5 w-5" />
                MDX Editor
              </CardTitle>
              <CardDescription>
                Create and edit your content with a modern block-based editor. 
                Supports markdown string input and block format.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <FileText className="h-3 w-3" />
                Markdown Ready
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Toolbar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant={isPreviewMode ? "outline" : "default"}
                size="sm"
                onClick={() => setIsPreviewMode(false)}
                className="gap-2"
              >
                <Edit3 className="h-4 w-4" />
                Edit Mode
              </Button>
              <Button
                variant={isPreviewMode ? "default" : "outline"}
                size="sm"
                onClick={() => setIsPreviewMode(true)}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Button
                variant={isReadonly ? "default" : "outline"}
                size="sm"
                onClick={() => setIsReadonly(!isReadonly)}
                className="gap-2"
              >
                {isReadonly ? (
                  <>
                    <Lock className="h-4 w-4" />
                    Read-only
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    Editable
                  </>
                )}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportToMarkdown}
                className="gap-2"
                disabled={isReadonly && !markdownContent}
              >
                <Download className="h-4 w-4" />
                Export Markdown
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editor/Preview Content */}
      <Card className="min-h-[600px]">
        <CardContent className="p-0">
          {isPreviewMode ? (
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Markdown Preview</h3>
                <Separator />
              </div>
              <div className="prose prose-neutral dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap bg-muted p-4 rounded-lg text-sm">
                  {markdownContent || "No content yet..."}
                </pre>
              </div>
            </div>
          ) : (
            <div className="min-h-[600px]">
              <BlockNoteView
                editor={editor}
                onChange={handleChange}
                theme="light"
                className="min-h-[600px]"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="font-medium">Editor Features:</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <Badge variant="outline">Rich Text Editing</Badge>
              <Badge variant="outline">Markdown Import/Export</Badge>
              <Badge variant="outline">Block-based Structure</Badge>
              <Badge variant="outline">Drag & Drop</Badge>
              <Badge variant="outline">Read-only Mode</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}