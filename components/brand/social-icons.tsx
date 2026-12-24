type IconProps = React.ComponentProps<"svg">

const icon = (path: string) =>
  function SocialIcon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
        <path d={path} />
      </svg>
    )
  }

export const XLogo = icon(
  "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
)
export const FacebookLogo = icon(
  "M14 8.500h3.500v-4H14c-2.800 0-5 2.200-5 5v2H6v4h3V24h4v-8.500h3.500l.5-4h-4v-2c0-.6.4-1 1-1Z"
)
export const LinkedInLogo = icon(
  "M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5ZM3 9.800h4V21H3zM9.500 9.800h3.800v1.500c.6-1 1.900-1.800 3.700-1.800 3.300 0 4 2.100 4 5V21h-4v-5.800c0-1.500-.3-2.700-1.900-2.700s-1.900 1.300-1.900 2.600V21H9.500z"
)
