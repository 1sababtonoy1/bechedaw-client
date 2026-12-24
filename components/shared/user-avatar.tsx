import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { initials } from "@/lib/format"

// Always stands next to a name or inside a labelled button, so it is
// decoration for assistive technology.
export function UserAvatar({
  name,
  image,
  ...props
}: { name: string; image?: string | null } & React.ComponentProps<
  typeof Avatar
>) {
  return (
    <Avatar aria-hidden {...props}>
      {image && <AvatarImage src={image} alt="" />}
      <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
