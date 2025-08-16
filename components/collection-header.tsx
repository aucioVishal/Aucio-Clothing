interface CollectionHeaderProps {
  title: string
  description: string
  image: string
}

export function CollectionHeader({ title, description, image }: CollectionHeaderProps) {
  return (
    <section className="relative bg-gradient-to-r from-slate-50 to-blue-50 py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="font-serif text-4xl font-black tracking-tight text-gray-900 sm:text-5xl">{title}</h1>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl">{description}</p>
          </div>
          <div className="flex-1 max-w-md">
            <img
              src={image || "/placeholder.svg"}
              alt={title}
              className="w-full h-64 object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
