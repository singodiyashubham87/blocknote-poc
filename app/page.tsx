import MdxEditor from "@/components/mdx-editor";

export default function Home() {
  // const initialContent = [
  //   {
  //     type: "heading",
  //     content: "#### Heading",
  //   }
  // ]

  const initialContent = '## Welcome to the MDX Editor \n *italic* \n\n **bold** \n\n `inline code` \n\n ```ts\nconst a = "testing"\n\nconsole.log("Hello, world!");\n```';  

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            MDX Editor
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A powerful, modern editor built with BlockNote, Next.js, and shadcn/ui.
            Create rich content with markdown support and beautiful typography.
          </p>
        </div>

        <MdxEditor initialContent={initialContent} />
      </div>
    </main>
  );
}