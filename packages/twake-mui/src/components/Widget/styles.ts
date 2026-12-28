import { keyframes, styled } from '@mui/material/styles'

const jiggle = keyframes`
  from { rotate: -0.7deg; }
  to { rotate: 0.7deg; }
`

const popIn = keyframes`
  from { opacity: 0; scale: 0.4; }
`

export const Root = styled('section', {
  shouldForwardProp: prop =>
    !['moving', 'resizing', 'dragging', 'onBoard', 'sx'].includes(String(prop))
})<{
  moving?: boolean
  resizing?: boolean
  dragging?: boolean
  onBoard?: boolean
}>(({ theme, moving, resizing, dragging, onBoard }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  borderRadius: 28,
  color: theme.vars.palette.text.primary,
  backgroundColor: theme.alpha(theme.vars.palette.background.paper, 0.8),
  backdropFilter: 'blur(10px)',
  // A board places the widgets from their size, so it has to be the final one
  transition: onBoard
    ? 'scale 0.2s ease, box-shadow 0.2s ease'
    : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), min-height 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.2s ease',
  ...(moving && {
    cursor: 'grab',
    animation: `${jiggle} 0.26s ease-in-out infinite alternate`,
    // Neighbours should not wiggle in phase
    '&:nth-of-type(even)': { animationDelay: '-0.13s' },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' }
  }),
  ...(resizing && {
    zIndex: 1,
    boxShadow: theme.vars.shadows[8],
    '&, &:nth-of-type(even)': { animation: 'none' }
  }),
  ...(dragging && {
    cursor: 'grabbing',
    scale: '1.04',
    boxShadow: theme.vars.shadows[12],
    '&, &:nth-of-type(even)': { animation: 'none' }
  })
}))

export const Inner = styled('div', {
  shouldForwardProp: prop => prop !== 'moving'
})<{ moving?: boolean }>(({ moving }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  boxSizing: 'border-box',
  flex: '1 0 auto',
  padding: 16,
  ...(moving && { pointerEvents: 'none', userSelect: 'none' })
}))

export const Header = styled('header')({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  minHeight: 32
})

export const Logo = styled('span')({
  display: 'flex',
  flexShrink: 0
})

export const Title = styled('span')(({ theme }) => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontFamily: theme.typography.fontFamily,
  fontSize: 14,
  fontWeight: 500,
  lineHeight: '19px',
  letterSpacing: 0.5
}))

export const Badge = styled('span')(({ theme }) => ({
  flexShrink: 0,
  boxSizing: 'border-box',
  minWidth: 16,
  height: 16,
  padding: '0 4px',
  borderRadius: 8,
  textAlign: 'center',
  fontFamily: theme.typography.fontFamily,
  fontSize: 11,
  fontWeight: 500,
  lineHeight: '16px',
  backgroundColor: theme.vars.palette.action.selected
}))

export const Actions = styled('div')({
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  gap: 8,
  marginLeft: 'auto',
  '& .MuiIconButton-root': { width: 32, height: 32, padding: 0 }
})

export const Content = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 0 auto'
})

export const FilterPill = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  boxSizing: 'border-box',
  // Shortened before the title
  flexShrink: 10,
  minWidth: 56,
  maxWidth: 170,
  height: 22,
  padding: '0 8px',
  borderRadius: 11,
  fontFamily: theme.typography.fontFamily,
  fontSize: 11,
  fontWeight: 500,
  letterSpacing: 0.3,
  color: theme.vars.palette.primary.main,
  backgroundColor: theme.alpha(
    theme.vars.palette.primary.main,
    theme.vars.palette.action.selectedOpacity
  )
}))

/** Where the widget lands while it is resized */
export const LandingSlot = styled('span')(({ theme }) => ({
  position: 'absolute',
  zIndex: -1,
  top: 0,
  left: 0,
  boxSizing: 'border-box',
  borderRadius: 28,
  border: `2px dashed ${theme.vars.palette.primary.main}`,
  opacity: 0.4,
  pointerEvents: 'none'
}))

export const RemoveBadge = styled('button')(({ theme }) => ({
  position: 'absolute',
  zIndex: 1,
  top: -8,
  left: -8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  width: 26,
  height: 26,
  padding: 0,
  border: `2px solid ${theme.vars.palette.common.white}`,
  borderRadius: '50%',
  color: theme.vars.palette.common.white,
  backgroundColor: theme.vars.palette.grey[600],
  boxShadow: theme.vars.shadows[2],
  cursor: 'pointer',
  animation: `${popIn} 0.2s cubic-bezier(0.2, 0.9, 0.3, 1.4) both`,
  '&:hover': { backgroundColor: theme.vars.palette.grey[700] }
}))

export const ResizeHandle = styled('span')(({ theme }) => ({
  position: 'absolute',
  zIndex: 1,
  right: -14,
  bottom: -14,
  width: 42,
  height: 42,
  color: theme.vars.palette.common.white,
  '& svg': { display: 'block' },
  filter: `drop-shadow(0 1px 4px ${theme.alpha(theme.vars.palette.common.black, 0.12)})`,
  cursor: 'nwse-resize',
  touchAction: 'none',
  animation: `${popIn} 0.2s cubic-bezier(0.2, 0.9, 0.3, 1.4) both`
}))
