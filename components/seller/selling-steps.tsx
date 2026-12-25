const steps = [
  {
    title: "Apply",
    text: "Give your business name, say what you will sell, and add your NID or a business document.",
  },
  {
    title: "Get approved",
    text: "An admin reads your application. You get a notification either way, with the reason if it is not approved.",
  },
  {
    title: "List your items",
    text: "Add photos, a price and an honest description. After a short review, your listing is public.",
  },
]

// From application to first listing. Stands beside the application form.
export function SellingSteps() {
  return (
    <aside className="self-start rounded-xl bg-muted p-6">
      <h2 className="mb-5 text-xl font-bold">How it goes</h2>
      <ol className="space-y-5">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4">
            <span className="h-fit shrink-0 bg-tag tag-shape py-1 font-extrabold text-tag-foreground tabular-nums">
              {index + 1}
            </span>
            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  )
}
