import RifatGallery from "@/components/ui/rifat-gallery";

export default function App() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-neutral-100 p-4">
      {/* The component fills its parent, so it needs an explicit height.
          Hover the cards to flip them; hover the area and scroll to morph. */}
      <div className="relative h-[800px] w-full max-w-6xl overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
        <RifatGallery />
      </div>
    </main>
  );
}
