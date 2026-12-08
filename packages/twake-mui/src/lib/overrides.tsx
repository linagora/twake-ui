import { accordionSummaryClasses } from '@mui/material/AccordionSummary'
import { alertClasses } from '@mui/material/Alert'
import { buttonClasses } from '@mui/material/Button'
import { touchRippleClasses } from '@mui/material/ButtonBase'
import { checkboxClasses } from '@mui/material/Checkbox'
import { chipClasses } from '@mui/material/Chip'
import { dialogTitleClasses } from '@mui/material/DialogTitle'
import { formHelperTextClasses } from '@mui/material/FormHelperText'
import { formLabelClasses } from '@mui/material/FormLabel'
import { iconButtonClasses } from '@mui/material/IconButton'
import { listItemButtonClasses } from '@mui/material/ListItemButton'
import { listItemIconClasses } from '@mui/material/ListItemIcon'
import { listItemTextClasses } from '@mui/material/ListItemText'
import { outlinedInputClasses } from '@mui/material/OutlinedInput'
import { radioClasses } from '@mui/material/Radio'
import { selectClasses } from '@mui/material/Select'
import { switchClasses } from '@mui/material/Switch'
import { tabClasses } from '@mui/material/Tab'
import { tabsClasses } from '@mui/material/Tabs'
import {
  CSSObject,
  Theme,
  ThemeOptions,
  alpha,
  keyframes
} from '@mui/material/styles'
import React from 'react'

import {
  Bottom,
  CheckCircle,
  CheckSquare,
  Icon,
  IconProps,
  Info,
  RadioChecked,
  RadioUnchecked,
  Spinner,
  Warning,
  WarningCircle
} from '@linagora/twake-icons'

import AccordionExpandIcon from '../components/AccordionExpandIcon/index.js'
import { radius } from './radius.js'

export const alertSeverities = [
  'primary',
  'secondary',
  'success',
  'error',
  'warning',
  'info'
] as const

const alertIconColor = (
  severity: (typeof alertSeverities)[number],
  theme: Theme
): string | undefined => {
  if (severity === 'primary') return theme.vars.palette.primary.main
  if (severity === 'secondary') return theme.vars.palette.text.primary
  return undefined
}

const alertSeverityVariants = alertSeverities.flatMap(severity => [
  {
    props: { colorSeverity: severity, variant: 'standard' as const },
    style: ({ theme }: { theme: Theme }): CSSObject => ({
      color: theme.vars.palette.text.primary,
      backgroundColor: theme.alpha(theme.vars.palette[severity].main, 0.12),
      ...theme.applyStyles('dark', {
        backgroundColor: theme.alpha(theme.vars.palette[severity].main, 0.24)
      }),
      [`& .${alertClasses.icon}`]: { color: alertIconColor(severity, theme) },
      // targets close button
      [`& .${alertClasses.action} > .${iconButtonClasses.root}:only-child`]: {
        color: theme.vars.palette.text.secondary
      }
    })
  },
  {
    props: { colorSeverity: severity, variant: 'outlined' as const },
    style: ({ theme }: { theme: Theme }): CSSObject => ({
      color: theme.vars.palette.text.primary,
      border: `1px solid ${theme.vars.palette[severity].main}`,
      [`& .${alertClasses.icon}`]: { color: alertIconColor(severity, theme) }
    })
  },
  {
    props: { colorSeverity: severity, variant: 'filled' as const },
    style: ({ theme }: { theme: Theme }): CSSObject => ({
      color: theme.vars.palette[severity].contrastText,
      backgroundColor: theme.vars.palette[severity].main
    })
  }
])

const avatarSizes = {
  xs: [16, 8, 10],
  s: [24, 11, 16],
  m: [32, 16, 20],
  l: [48, 24, 28],
  xl: [64, 32, 36]
}

const makeAvatarSizes = (theme: Theme): CSSObject =>
  Object.fromEntries(
    Object.entries(avatarSizes).map(([size, [box, font, icon]]) => [
      `&.size-${size}`,
      {
        width: box,
        height: box,
        fontSize: theme.typography.pxToRem(font),
        '& svg': { width: icon, height: icon }
      }
    ])
  )

// Fields, their labels and their options take 14px from md, but not on a touch
// screen, which keeps 16px as wide (a tablet, a phone held sideways): iOS
// Safari zooms the page into a field whose text is under 16px
const makeMouseFromMdQuery = (theme: Theme): string =>
  `${theme.breakpoints.up('md')} and (not (pointer: coarse))`

// A finger needs 44 × 44 px (WCAG 2.5.5). On a touch screen, the delete icon
// of a chip keeps its size on screen but takes a transparent target of that
// size, centred on it. The icon moves away from the label when the target
// would cover its content (an `endIcon` button), and a deletable chip takes
// the margins that keep the target off the chips beside, above and below it.
// The sizes follow the default delete icon of the twake Chip, an IconButton:
// - chip: the height of the chip
// - button: the side of its delete icon
// - border: the border of the chip
// - labelPadding: the end padding of the label, before the icon
// - start, end: MUI's margins of the icon, written here as logical
//   properties, as MUI's physical ones put the icon outside the chip in RTL
const TOUCH_TARGET_SIZE = 44
const TOUCH_QUERY = '@media (pointer: coarse)'

const chipDeleteGeometry = {
  medium: {
    filled: {
      chip: 32,
      button: 32,
      border: 0,
      labelPadding: 12,
      start: -6,
      end: 5
    },
    outlined: {
      chip: 32,
      button: 32,
      border: 1,
      labelPadding: 11,
      start: -6,
      end: 5
    }
  },
  small: {
    filled: {
      chip: 24,
      button: 26,
      border: 0,
      labelPadding: 8,
      start: -4,
      end: 4
    },
    outlined: {
      chip: 24,
      button: 26,
      border: 1,
      labelPadding: 7,
      start: -4,
      end: 3
    }
  }
} as const

const makeChipDeleteIconStyles = (
  size: keyof typeof chipDeleteGeometry,
  variant: 'filled' | 'outlined'
): CSSObject => {
  const { chip, button, border, labelPadding, start, end } =
    chipDeleteGeometry[size][variant]
  const overflow = (TOUCH_TARGET_SIZE - button) / 2
  return {
    [`& .${chipClasses.deleteIcon}`]: {
      marginInlineStart: start,
      marginInlineEnd: end
    },
    [TOUCH_QUERY]: {
      [`& .${chipClasses.deleteIcon}`]: {
        position: 'relative',
        marginInlineStart: Math.max(start, overflow - labelPadding),
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: TOUCH_TARGET_SIZE,
          height: TOUCH_TARGET_SIZE,
          transform: 'translate(-50%, -50%)'
        }
      },
      // Two classes besides the chip's own, so that the tag margin of an
      // Autocomplete, as specific as one, cannot win by its insertion order
      [`&.${chipClasses.root}.${chipClasses.deletable}`]: {
        marginInlineEnd: overflow - end - border,
        marginBlock: (TOUCH_TARGET_SIZE - chip) / 2
      }
    }
  }
}

// cozy-ui tints every colour but primary at 8%, primary at 25%
const buttonGhostColors = [
  'secondary',
  'success',
  'error',
  'warning',
  'info'
] as const

// cozy-ui's select caret, at the 16px twake icons render
const SelectIcon: React.FC<Omit<IconProps, 'icon'>> = props => (
  <Icon icon={Bottom} {...props} />
)

const radioColors = [
  'primary',
  'secondary',
  'success',
  'error',
  'warning',
  'info'
] as const

interface ListItemOwnerState {
  dense?: boolean
  disablePadding?: boolean
}

const listItemRoot: CSSObject = {
  gap: 16,
  variants: [
    {
      props: ({ dense, disablePadding }: ListItemOwnerState) =>
        !dense && !disablePadding,
      style: {
        paddingTop: 12,
        paddingBottom: 12,
        minHeight: 56,
        '&.small': { paddingTop: 8, paddingBottom: 8, minHeight: 48 },
        '&.large': { paddingTop: 16, paddingBottom: 16, minHeight: 64 }
      }
    },
    {
      props: ({ dense, disablePadding }: ListItemOwnerState) =>
        dense && !disablePadding,
      style: {
        paddingTop: 8,
        paddingBottom: 8,
        minHeight: 48,
        '&.small': { paddingTop: 4, paddingBottom: 4, minHeight: 40 },
        '&.large': { paddingTop: 12, paddingBottom: 12, minHeight: 56 }
      }
    },
    {
      props: { disableGutters: false },
      style: {
        '&.doubleGutters': { paddingLeft: 32, paddingRight: 32 },
        [`& > .${listItemIconClasses.root}:last-child`]: { marginRight: -8 }
      }
    }
  ]
}

// MUI grows its ripple from scale(0) over 550 ms: on every press the
// feedback lags behind the finger. This one starts at half size and is done
// in 250 ms, so the press reads at once.
const rippleEnter = keyframes`
  from { transform: scale(0.5); opacity: 0.1; }
  to { transform: scale(1); opacity: 0.3; }
`

export const overrides: NonNullable<ThemeOptions['components']> = {
  MuiButtonBase: {
    styleOverrides: {
      // MuiTouchRipple has no theme key: its classes are reached from the
      // button, one class more specific than MUI's own ripple rules
      root: ({ theme }) => {
        const ripple: CSSObject = {
          [`& .${touchRippleClasses.ripple}.${touchRippleClasses.rippleVisible}`]:
            {
              animationName: rippleEnter,
              animationDuration: `${theme.transitions.duration.short}ms`,
              animationTimingFunction: theme.transitions.easing.easeOut
            },
          [`& .${touchRippleClasses.ripple} .${touchRippleClasses.childLeaving}`]:
            {
              animationDuration: `${theme.transitions.duration.short}ms`
            }
        }
        // Gated as MUI gates its own ripple (TouchRipple.js), or this would
        // bring back the animation that reducedMotion turned off
        if (theme.motion.reducedMotion === 'always') return {}
        if (theme.motion.reducedMotion === 'system')
          return { '@media (prefers-reduced-motion: no-preference)': ripple }
        return ripple
      }
    }
  },
  MuiCssBaseline: {
    styleOverrides: {
      // Browsers give form controls their own system font instead of the page's
      'button, input, optgroup, select, textarea': { font: 'inherit' }
    }
  },
  MuiAppBar: {
    // MUI otherwise paints every app bar with the paper colour in dark mode
    defaultProps: { color: 'default', enableColorOnDark: true },
    styleOverrides: {
      root: ({ theme }) => ({
        variants: [
          {
            props: { color: 'default' },
            style: {
              '--AppBar-background': theme.vars.palette.grey.A400,
              '--AppBar-color': theme.vars.palette.primary.contrastText,
              ...theme.applyStyles('dark', {
                '--AppBar-background': theme.vars.palette.primary.main,
                '--AppBar-color': theme.vars.palette.primary.contrastText
              })
            }
          }
        ]
      })
    }
  },
  MuiButton: {
    defaultProps: {
      variant: 'contained',
      disableElevation: true,
      loadingPosition: 'end',
      loadingIndicator: (
        <Icon icon={Spinner} spin aria-hidden focusable="false" />
      )
    },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: radius.pill,
        lineHeight: 'normal',
        minHeight: 40,
        padding: '10px 24px',
        variants: [
          {
            props: { variant: 'outlined' },
            style: { padding: '5px 15px', borderColor: 'currentColor' }
          },
          {
            props: { variant: 'text' },
            style: { minWidth: 'auto', padding: '10px 8px' }
          },
          {
            props: { variant: 'ghost' },
            style: {
              padding: '5px 15px',
              color: theme.vars.palette.text.primary,
              backgroundColor: theme.alpha(
                theme.vars.palette.primary.main,
                0.25
              ),
              '@media (hover: hover)': {
                '&:hover': {
                  backgroundColor: theme.alpha(
                    theme.vars.palette.primary.main,
                    0.32
                  )
                }
              },
              [`&.${buttonClasses.disabled}`]: {
                backgroundColor: 'transparent',
                border: `1px solid ${theme.vars.palette.action.disabledBackground}`
              }
            }
          },
          ...buttonGhostColors.map(color => ({
            props: { variant: 'ghost' as const, color },
            style: {
              color: theme.vars.palette[color].main,
              backgroundColor: theme.alpha(
                theme.vars.palette[color].main,
                theme.vars.palette.action.ghostOpacity
              ),
              '@media (hover: hover)': {
                '&:hover': {
                  backgroundColor: theme.alpha(
                    theme.vars.palette[color].main,
                    theme.vars.palette.action.hoverGhostOpacity
                  )
                }
              }
            }
          })),
          {
            props: { size: 'xsmall' },
            style: {
              minWidth: 'auto',
              minHeight: 24,
              padding: '4px 8px',
              fontSize: theme.typography.pxToRem(11),
              lineHeight: '16px',
              letterSpacing: '0.5px'
            }
          },
          {
            props: { size: 'xsmall', variant: 'outlined' },
            style: { padding: '3px 7px' }
          },
          // Vertical paddings sit 1px under cozy-ui's so the outlined border
          // still fits the fixed heights cozy-ui forces (36, 40, 48).
          {
            props: { size: 'small' },
            style: {
              minHeight: 36,
              padding: '9px 16px'
            }
          },
          {
            props: { size: 'small', variant: 'text' },
            style: { padding: '8px 16px' }
          },
          {
            props: { size: 'large' },
            style: {
              minHeight: 48,
              padding: '13px 32px'
            }
          },
          {
            props: { size: 'large', variant: 'text' },
            style: { padding: '14px 10px' }
          }
        ]
      }),
      // Keep the end spinner where cozy-ui's inline endIcon sat, i.e. at the
      // horizontal padding of each variant and size.
      loadingIndicator: {
        variants: [
          { props: { loadingPosition: 'end' }, style: { right: 24 } },
          {
            props: { loadingPosition: 'end', variant: 'outlined' },
            style: { right: 15 }
          },
          {
            props: { loadingPosition: 'end', variant: 'ghost' },
            style: { right: 15 }
          },
          {
            props: { loadingPosition: 'end', variant: 'text' },
            style: { right: 8 }
          },
          {
            props: { loadingPosition: 'end', size: 'xsmall' },
            style: { right: 8 }
          },
          {
            props: { loadingPosition: 'end', size: 'small' },
            style: { right: 16 }
          },
          {
            props: { loadingPosition: 'end', size: 'large' },
            style: { right: 32 }
          },
          {
            props: { loadingPosition: 'end', size: 'large', variant: 'text' },
            style: { right: 10 }
          }
        ]
      }
    }
  },
  MuiInputBase: {
    styleOverrides: {
      // Heights stay those of the 16px text: line height and input height in px
      root: ({ theme }) => ({
        [makeMouseFromMdQuery(theme)]: {
          ...theme.typography.body3,
          lineHeight: '23px'
        }
      }),
      input: ({ theme }) => ({
        variants: [
          {
            props: ({ ownerState }) => !ownerState.multiline,
            style: { [makeMouseFromMdQuery(theme)]: { height: 23 } }
          }
        ]
      })
    }
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: radius.sm,
        [`&.${outlinedInputClasses.disabled}`]: {
          background: theme.vars.palette.background.contrast
        },
        [`&:hover .${outlinedInputClasses.notchedOutline}`]: {
          borderColor: theme.vars.palette.text.disabled
        },
        [`&.${outlinedInputClasses.focused} .${outlinedInputClasses.notchedOutline}`]:
          {
            borderWidth: 1
          },
        [`&.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]:
          {
            borderColor: theme.alpha(
              theme.vars.palette.error.main,
              theme.vars.palette.border.opacity
            )
          },
        [`&.${outlinedInputClasses.error}:hover .${outlinedInputClasses.notchedOutline}, &.${outlinedInputClasses.error}.${outlinedInputClasses.focused} .${outlinedInputClasses.notchedOutline}`]:
          {
            borderColor: theme.vars.palette.error.main
          },
        variants: [
          {
            props: ({ ownerState }) => !!ownerState.startAdornment,
            style: { paddingLeft: 16 }
          },
          {
            props: ({ ownerState }) => !!ownerState.endAdornment,
            style: { paddingRight: 16 }
          },
          {
            props: ({ ownerState }) => !!ownerState.multiline,
            style: { padding: '16.5px 16px' }
          },
          {
            props: ({ ownerState }) =>
              !!ownerState.multiline && ownerState.size === 'small',
            style: { padding: '12.5px 16px' }
          }
        ]
      }),
      notchedOutline: ({ theme }) => ({
        borderColor: theme.vars.palette.border.main,
        transition: theme.transitions.create('border-color', {
          duration: theme.transitions.duration.shorter
        }),
        [makeMouseFromMdQuery(theme)]: {
          '& legend': { fontSize: theme.typography.pxToRem(12) }
        }
      }),
      // 16px gutters, and a 48px small field where MUI has 40px
      input: {
        variants: [
          {
            props: ({ ownerState }) =>
              !ownerState.multiline && !ownerState.startAdornment,
            style: { paddingLeft: 16 }
          },
          {
            props: ({ ownerState }) =>
              !ownerState.multiline && !ownerState.endAdornment,
            style: { paddingRight: 16 }
          },
          {
            props: ({ ownerState }) =>
              !ownerState.multiline && ownerState.size === 'small',
            style: { paddingTop: 12.5, paddingBottom: 12.5 }
          }
        ]
      }
    }
  },
  MuiInputLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        variants: [
          {
            props: ({ ownerState }) =>
              ownerState.variant === 'outlined' &&
              ownerState.size === 'small' &&
              !ownerState.shrink,
            style: { transform: 'translate(14px, 12px) scale(1)' }
          },
          {
            // 12px once shrunk, from a 14px label. MUI sizes the max width
            // for its 0.75 scale.
            props: ({ ownerState }) =>
              ownerState.variant === 'outlined' && !!ownerState.shrink,
            style: {
              [makeMouseFromMdQuery(theme)]: {
                transform: 'translate(14px, -10px) scale(0.857)',
                maxWidth: 'calc(116.7% - 28px)'
              }
            }
          },
          {
            props: ({ ownerState }) =>
              ownerState.variant === 'filled' && !!ownerState.shrink,
            style: {
              [makeMouseFromMdQuery(theme)]: {
                transform: 'translate(12px, 6px) scale(0.857)',
                maxWidth: 'calc(116.7% - 21px)'
              }
            }
          },
          {
            props: ({ ownerState }) =>
              ownerState.variant === 'filled' &&
              ownerState.size === 'small' &&
              !!ownerState.shrink,
            style: {
              [makeMouseFromMdQuery(theme)]: {
                transform: 'translate(12px, 3px) scale(0.857)'
              }
            }
          },
          {
            props: ({ ownerState }) =>
              ownerState.variant === 'standard' && !!ownerState.shrink,
            style: {
              [makeMouseFromMdQuery(theme)]: {
                transform: 'translate(0, -3px) scale(0.857)',
                maxWidth: '116.7%'
              }
            }
          },
          {
            // cozy-ui keeps the resting label grey even in error
            props: ({ ownerState }) =>
              ownerState.variant === 'outlined' && !ownerState.shrink,
            style: {
              [`&.${formLabelClasses.error}`]: {
                color: theme.vars.palette.text.secondary
              }
            }
          }
        ]
      })
    }
  },
  MuiFormLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        [`&.${formLabelClasses.disabled}.${formLabelClasses.error}`]: {
          color: theme.vars.palette.text.disabled
        },
        [makeMouseFromMdQuery(theme)]: {
          ...theme.typography.body3,
          lineHeight: '23px'
        }
      })
    }
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: ({ theme }) => ({
        fontStyle: 'italic',
        fontSize: theme.typography.pxToRem(14),
        marginTop: 4,
        [`&.${formHelperTextClasses.disabled}.${formHelperTextClasses.error}`]:
          {
            color: theme.vars.palette.text.disabled
          }
      })
    }
  },
  MuiSelect: {
    defaultProps: { IconComponent: SelectIcon },
    styleOverrides: {
      icon: ({ theme }) => ({
        right: 14,
        top: 'calc(50% - 8px)',
        color: theme.vars.palette.text.icon,
        [`&.${selectClasses.disabled}`]: {
          color: theme.vars.palette.text.disabled
        }
      }),
      outlined: {
        '&&': { paddingRight: 39 }
      }
    }
  },
  MuiAutocomplete: {
    styleOverrides: {
      root: {
        // Using "&&" to increase CSS specificity
        '&&': {
          '& .MuiOutlinedInput-root': {
            paddingLeft: '16px',
            borderRadius: radius.sm,
            '& fieldset.MuiOutlinedInput-notchedOutline': {
              borderRadius: radius.sm
            },
            '&.MuiInputBase-sizeSmall': {
              paddingTop: '8px',
              paddingBottom: '8px',
              paddingLeft: '16px',
              '& .MuiAutocomplete-input': {
                padding: '0px 4px 0px 8px'
              }
            }
          }
        }
      },
      // Styling for chips in Autocomplete
      tag: {
        margin: '2px'
      },
      paper: ({ theme }) => ({
        [makeMouseFromMdQuery(theme)]: {
          ...theme.typography.body3,
          lineHeight: '21px'
        }
      })
    }
  },
  MuiBackdrop: {
    styleOverrides: {
      root: ({ theme }) => ({
        variants: [
          {
            props: { invisible: false },
            style: {
              backgroundColor: alpha(theme.palette.common.black, 0.12),
              ...theme.applyStyles('dark', {
                backgroundColor: alpha(theme.palette.common.black, 0.5)
              })
            }
          }
        ]
      })
    }
  },
  MuiDialog: {
    defaultProps: { disableEnforceFocus: true },
    styleOverrides: {
      paper: ({ theme }) => ({
        width: '100%',
        '&.small': {
          maxWidth: 480,
          [theme.breakpoints.down('lg')]: {
            margin: 16,
            padding: '0 8px 8px',
            height: 'auto',
            maxHeight: 'calc(100% - 32px)',
            borderRadius: 6,
            '& .dialogDivider': { marginLeft: -8, marginRight: -8 }
          }
        },
        '&.medium': { maxWidth: 544 },
        '&.large': { maxWidth: 800 },
        '&.full': { maxWidth: '100%' }
      }),
      container: {
        '&.alignTop': { alignItems: 'start' }
      },
      paperFullScreen: {
        '&.small, &.medium, &.large': { maxWidth: '100%' },
        '& .dialogActions': { paddingBottom: 'env(safe-area-inset-bottom)' }
      }
    }
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...theme.typography.h3,
        boxSizing: 'border-box',
        width: '100%',
        padding: '1.5rem 2rem',
        [theme.breakpoints.down('md')]: {
          ...theme.typography.h4,
          padding: '0.75rem 1rem'
        },
        // padding base + button width + button margin
        '&.dialogTitleWithBack': {
          paddingLeft: '4rem',
          [theme.breakpoints.down('md')]: { paddingLeft: '3rem' }
        },
        '&.dialogTitleWithClose': {
          paddingRight: '4rem',
          [theme.breakpoints.down('md')]: { paddingRight: '3rem' }
        },
        '&.dialogTitleFluid': { paddingTop: 0 }
      })
    }
  },
  MuiDialogContent: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: '24px 32px 0',
        [theme.breakpoints.down('md')]: { padding: '24px 16px 0' },
        // MUI drops the top padding after a title, cozy-ui keeps it
        [`.${dialogTitleClasses.root} + &`]: { paddingTop: 24 },
        '&.disableGutters': {
          padding: 0,
          '& .dialogContentInner': { marginBottom: 0 },
          '& .dialogTitleFluidContainer': { margin: 0 }
        },
        '& .dialogContentInner': {
          marginBottom: 24,
          '&.withFluidActions': {
            [theme.breakpoints.down('md')]: {
              marginBottom: 0,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              '& .dialogContentWrapper': {
                flexGrow: 1,
                '&:not(.withActions)': {
                  paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)'
                }
              },
              '& .dialogActions': {
                paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)'
              }
            }
          },
          '& .dialogTitleFluidContainer': {
            marginLeft: '-2rem',
            marginRight: '-2rem',
            [theme.breakpoints.down('md')]: {
              marginLeft: '-1rem',
              marginRight: '-1rem',
              marginTop: '-0.75rem'
            }
          }
        }
      })
    }
  },
  MuiDialogActions: {
    styleOverrides: {
      root: ({ theme }) => ({
        margin: '16px 32px',
        padding: 0,
        [theme.breakpoints.down('md')]: {
          margin: '8px 16px',
          '& button': { flexGrow: 1 }
        },
        '& > :not(style) ~ :not(style)': { marginLeft: 4 },
        '&.dialogActionsFluid': { margin: '24px 0 0' },
        '&.columnLayout': {
          flexDirection: 'column-reverse',
          '& button': {
            width: '100%',
            margin: 0,
            '&:not(:first-child)': { marginBottom: 8 }
          }
        }
      })
    }
  },
  MuiDivider: {
    defaultProps: { textAlign: 'left' },
    styleOverrides: {
      root: {
        variants: [
          {
            props: { variant: 'inset' },
            style: { marginLeft: 64, '&.dialogDivider': { marginLeft: 80 } }
          },
          {
            props: ({ ownerState }) =>
              !!ownerState.children &&
              ownerState.textAlign === 'left' &&
              ownerState.orientation !== 'vertical',
            style: {
              '&::before': { width: 0 },
              '&::after': { width: '100%' }
            }
          }
        ]
      },
      wrapper: ({ theme }) => ({
        ...theme.typography.body2,
        paddingLeft: 8,
        paddingRight: 8,
        variants: [
          {
            props: { textAlign: 'left', orientation: 'horizontal' },
            style: { paddingLeft: 0 }
          }
        ]
      })
    }
  },
  MuiChip: {
    styleOverrides: {
      root: ({ theme }) => {
        const { action } = theme.vars.palette
        return {
          '&.square': {
            borderRadius: radius.md
          },
          '&[draggable="true"]': {
            cursor: 'grab'
          },
          [`& .${chipClasses.icon}, & .${chipClasses.deleteIcon}`]: {
            flexShrink: 0
          },
          ...makeChipDeleteIconStyles('medium', 'filled'),
          variants: [
            {
              props: { size: 'small' },
              style: makeChipDeleteIconStyles('small', 'filled')
            },
            {
              props: { variant: 'outlined' },
              style: makeChipDeleteIconStyles('medium', 'outlined')
            },
            {
              props: { size: 'small', variant: 'outlined' },
              style: makeChipDeleteIconStyles('small', 'outlined')
            },
            {
              props: ({ ownerState }) =>
                ownerState.color === 'default' &&
                ownerState.iconColor === 'default',
              style: theme.applyStyles('contrast', {
                [`& .${chipClasses.icon}`]: {
                  color: theme.vars.palette.primary.main
                }
              })
            },
            {
              props: { color: 'default' },
              style: theme.applyStyles('contrast', {
                [`& .${chipClasses.deleteIcon}, & .${chipClasses.deleteIcon}:hover`]:
                  { color: theme.vars.palette.primary.main }
              })
            },
            {
              props: { variant: 'ghost', color: 'default' },
              style: {
                color: theme.vars.palette.text.primary,
                backgroundColor: theme.vars.palette.background.default,
                // The action colours are translucent, so they go over the rest colour
                [`&.${chipClasses.clickable}:hover`]: {
                  backgroundColor: theme.vars.palette.background.default,
                  backgroundImage: `linear-gradient(${action.hover}, ${action.hover})`
                },
                [`&.${chipClasses.focusVisible}`]: {
                  backgroundColor: theme.vars.palette.background.default,
                  backgroundImage: `linear-gradient(${action.focus}, ${action.focus})`
                }
              }
            },
            ...radioColors.map(color => ({
              props: { variant: 'ghost' as const, color },
              style: {
                color: theme.vars.palette[color].main,
                backgroundColor: theme.alpha(
                  theme.vars.palette[color].main,
                  action.ghostOpacity
                ),
                [`& .${chipClasses.icon}, & .${chipClasses.deleteIcon}`]: {
                  color: 'inherit'
                },
                // MUI's coloured chips switch the delete icon to contrastText
                [`& .${chipClasses.deleteIcon}:hover, & .${chipClasses.deleteIcon}:active`]:
                  { color: 'inherit' },
                [`&.${chipClasses.clickable}:hover, &.${chipClasses.focusVisible}`]:
                  {
                    backgroundColor: theme.alpha(
                      theme.vars.palette[color].main,
                      action.hoverGhostOpacity
                    )
                  }
              }
            }))
          ]
        }
      }
    }
  },
  MuiBadge: {
    defaultProps: {
      overlap: 'circular',
      showZero: true
    },
    styleOverrides: {
      badge: ({ theme }) => ({
        // Sizes include the border, so an app setting minWidth gets that width
        boxSizing: 'border-box',
        height: 18,
        minWidth: 18,
        padding: 0,
        border: `2px solid ${theme.vars.palette.background.paper}`,
        borderRadius: radius.pill,
        fontSize: theme.typography.pxToRem(10),
        // Every two-digit count fits the circle, longer counts grow into a pill
        fontVariantNumeric: 'tabular-nums'
      }),
      dot: {
        height: 12,
        minWidth: 12
      },
      anchorOriginTopRightRectangular: {
        transform: 'scale(1) translate(37%, -37%)'
      },
      anchorOriginBottomRightRectangular: {
        transform: 'scale(1) translate(37%, 37%)'
      },
      anchorOriginBottomLeftRectangular: {
        transform: 'scale(1) translate(-37%, 37%)'
      },
      anchorOriginTopLeftRectangular: {
        transform: 'scale(1) translate(-37%, -37%)'
      }
    }
  },
  MuiAvatar: {
    styleOverrides: {
      root: ({ theme }) => ({
        fontWeight: 600,
        ...makeAvatarSizes(theme),
        '&.disabled': {
          color: theme.vars.palette.primary.contrastText,
          // cozy-ui's legacy `silver`, the same in both modes
          background: '#d6d8da',
          '& img': {
            filter: 'grayscale(1) brightness(2)',
            opacity: 0.5
          }
        },
        '&.displayInline': {
          display: 'inline-flex'
        },
        '&.border': {
          border: `2px solid ${theme.vars.palette.background.paper}`
        },
        '&.innerBorder': {
          boxShadow: `inset 0 0 0 1px ${theme.vars.palette.border.main}`
        }
      }),
      colorDefault: ({ theme }) => ({
        backgroundColor: theme.vars.palette.background.paper,
        color: theme.vars.palette.text.secondary
      })
    }
  },
  MuiAvatarGroup: {
    styleOverrides: {
      root: ({ theme }) => ({
        '& > div:last-child': {
          boxShadow: `inset 0 0 0 1px ${theme.vars.palette.border.main}`
        }
      }),
      avatar: ({ theme }) => ({
        border: `2px solid ${theme.vars.palette.background.paper}`
      })
    }
  },
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderColor: theme.vars.palette.secondary.dark,
        '& .MuiToggleButton-root:not(.Mui-selected)': {
          color: theme.vars.palette.text.secondary,
          backgroundColor: theme.alpha(theme.vars.palette.text.secondary, 0.08),
          '& svg, & .MuiSvgIcon-root': {
            color: theme.vars.palette.text.secondary
          }
        }
      })
    }
  },
  MuiToggleButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.vars.palette.text.primary,
        '&.Mui-selected': {
          color: theme.vars.palette.text.primary,
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: 'transparent'
          },
          '& svg, & .MuiSvgIcon-root': {
            color: theme.vars.palette.primary.main
          }
        },
        variants: [
          {
            props: { size: 'medium' },
            style: {
              padding: '9px 24px'
            }
          }
        ]
      })
    }
  },
  MuiIconButton: {
    defaultProps: { size: 'large' },
    styleOverrides: {
      root: ({ theme }) => ({
        '&.dialogIconButton': {
          position: 'absolute',
          top: '1.15rem',
          zIndex: 1,
          backgroundColor: theme.vars.palette.background.paper,
          '&:hover': { backgroundColor: theme.vars.palette.action.selected },
          [theme.breakpoints.down('md')]: { top: '0.25rem' }
        },
        '&.dialogCloseButton': {
          right: '1.15rem',
          [theme.breakpoints.down('md')]: { right: '0.25rem' }
        },
        '&.dialogBackButton': {
          left: '1.15rem',
          [theme.breakpoints.down('md')]: { left: '0.25rem' }
        },
        variants: [
          {
            props: { color: 'default' },
            style: {
              color: theme.vars.palette.text.secondary
            }
          },
          {
            props: { size: 'xsmall' },
            style: {
              padding: '5px'
            }
          },
          {
            props: { size: 'small' },
            style: {
              padding: '8px'
            }
          },
          {
            props: { size: 'medium' },
            style: {
              padding: '12px'
            }
          },
          {
            props: { size: 'large' },
            style: {
              padding: '16px'
            }
          }
        ]
      })
    }
  },
  MuiCheckbox: {
    defaultProps: { checkedIcon: <Icon icon={CheckSquare} /> },
    styleOverrides: {
      root: ({ theme }) => ({
        padding: 8,
        // MUI colours an indeterminate box on its own, cozy-ui only once it is
        // also checked
        [`&.${checkboxClasses.indeterminate}:not(.${checkboxClasses.checked}):not(.${checkboxClasses.disabled})`]:
          {
            color: theme.vars.palette.text.secondary
          },
        '& svg.twake-icon': {
          boxSizing: 'content-box',
          width: 18,
          height: 18,
          padding: 3
        },
        variants: [
          {
            props: { size: 'small' },
            style: {
              padding: 6.4,
              '& .MuiSvgIcon-root': {
                fontSize: theme.typography.pxToRem(19.2)
              },
              '& svg.twake-icon': { width: 14.4, height: 14.4, padding: 2.4 }
            }
          }
        ]
      })
    }
  },
  MuiRadio: {
    defaultProps: {
      icon: <Icon icon={RadioUnchecked} />,
      checkedIcon: <Icon icon={RadioChecked} />
    },
    styleOverrides: {
      root: ({ theme }) => ({
        padding: 12,
        '& svg': { fill: theme.vars.palette.border.main },
        variants: [
          ...radioColors.map(color => ({
            props: { color },
            style: {
              [`&.${radioClasses.checked} svg`]: {
                fill: theme.vars.palette[color].main
              }
            }
          })),
          {
            props: { disabled: true },
            style: {
              '& svg': {
                borderRadius: '50%',
                backgroundColor: theme.vars.palette.background.contrast
              },
              [`&.${radioClasses.checked} svg`]: {
                fill: theme.vars.palette.text.disabled
              }
            }
          }
        ]
      })
    }
  },
  MuiSnackbar: {
    defaultProps: {
      anchorOrigin: { vertical: 'bottom', horizontal: 'center' },
      autoHideDuration: 2000
    },
    styleOverrides: {
      root: {
        // An unbreakable Matrix id would widen a <Snackbar><Alert> past the
        // screen; scoped here because `anywhere` would squeeze the message of
        // a standalone Alert beside its actions
        [`& .${alertClasses.message}`]: { overflowWrap: 'anywhere' }
      }
    }
  },
  MuiSnackbarContent: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: '4px 12px',
        backgroundColor: theme.vars.palette.grey[600]
      }),
      // A Matrix id or a URL has no break opportunity: without this it
      // widens the toast past the screen
      message: { overflowWrap: 'anywhere' }
    }
  },
  MuiSwitch: {
    styleOverrides: {
      root: {
        width: 56,
        height: 40,
        padding: '6px 1px',
        justifyContent: 'center'
      },
      switchBase: ({ theme }) => ({
        padding: 5,
        top: 5,
        left: 5,
        color: theme.vars.palette.text.icon,
        [`&.${switchClasses.checked}`]: { transform: 'translateX(15px)' },
        [`&.${switchClasses.checked} + .${switchClasses.track}`]: {
          opacity: 1
        },
        [`&.${switchClasses.disabled}, &.${switchClasses.checked}.${switchClasses.disabled}`]:
          {
            color: theme.vars.palette.grey[400]
          },
        [`&.${switchClasses.disabled} + .${switchClasses.track}, &.${switchClasses.checked}.${switchClasses.disabled} + .${switchClasses.track}`]:
          {
            opacity: 1,
            backgroundColor: theme.vars.palette.action.disabledBackground
          },
        // The Switch wrapper draws its own thumb so it can hold an icon
        '& .switchThumb': {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 20,
          height: 20,
          borderRadius: '50%',
          boxShadow: theme.vars.shadows[1],
          backgroundColor: theme.vars.palette.common.white
        },
        [`&.${switchClasses.disabled} .switchThumb, &.${switchClasses.disabled} .${switchClasses.thumb}`]:
          {
            backgroundColor: theme.vars.palette.background.default
          },
        // High contrast outlines the thumb and the track. The thumb, its
        // icon and its outline take the switch colour: border.main when
        // unchecked, the colour of the switch when checked.
        ...theme.applyStyles('contrast', {
          [`&:not(.${switchClasses.checked}):not(.${switchClasses.disabled})`]:
            { color: theme.vars.palette.border.main },
          [`&:not(.${switchClasses.disabled}) .switchThumb, &:not(.${switchClasses.disabled}) .${switchClasses.thumb}`]:
            { boxSizing: 'border-box', border: '1px solid currentColor' },
          // Transparent on a checked track: its fill shows through
          [`&:not(.${switchClasses.disabled}) + .${switchClasses.track}`]: {
            boxSizing: 'border-box',
            border: '1px solid transparent'
          },
          [`&:not(.${switchClasses.checked}):not(.${switchClasses.disabled}) + .${switchClasses.track}`]:
            {
              borderColor: theme.vars.palette.border.main,
              backgroundColor: theme.alpha(
                theme.vars.palette.text.primary,
                theme.vars.palette.action.focusOpacity
              )
            }
        }),
        variants: [
          {
            // cozy-ui draws the secondary colour as success
            props: { color: 'secondary' },
            style: {
              [`&.${switchClasses.checked}`]: {
                color: theme.vars.palette.success.main
              },
              [`&.${switchClasses.checked} + .${switchClasses.track}`]: {
                backgroundColor: theme.vars.palette.success.main
              }
            }
          }
        ]
      }),
      thumb: ({ theme }) => ({
        backgroundColor: theme.vars.palette.common.white
      }),
      track: ({ theme }) => ({
        width: 44,
        height: '100%',
        borderRadius: 100,
        opacity: 1,
        backgroundColor: theme.vars.palette.text.disabled
      })
    }
  },
  MuiTabs: {
    styleOverrides: {
      // MUI transitions `all`; only what MUI writes inline to move the
      // indicator (left or right and width, top and height when vertical)
      indicator: ({ theme }) => ({
        transition: theme.transitions.create([
          'left',
          'right',
          'top',
          'width',
          'height'
        ]),
        // Our flat `transition` overwrites MUI's flat 'always' reset; its
        // 'system' @media reset is emitted later and still wins
        ...(theme.motion.reducedMotion === 'always' && { transition: 'none' })
      }),
      root: ({ theme }) => ({
        '&.segmented': {
          borderRadius: 99,
          backgroundColor: theme.vars.palette.background.contrast,
          overflow: 'visible',
          minHeight: 40,
          [`& .${tabsClasses.indicator}`]: {
            top: 1,
            height: 'calc(100% - 2px)',
            transform: 'scale(0.99)',
            borderRadius: 99,
            zIndex: 0,
            boxShadow: theme.vars.shadows[1],
            backgroundColor: theme.vars.palette.background.paper
          },
          [`& .${tabsClasses.fixed}`]: { overflow: 'visible !important' },
          [`& .${tabsClasses.scrollButtons}`]: { borderRadius: 99 },
          [`& .${tabClasses.root}`]: {
            ...theme.typography.body2,
            textTransform: 'initial',
            zIndex: 1,
            borderRadius: 99,
            minHeight: 40
          }
        },
        [`&.narrowed .${tabClasses.root}`]: { minWidth: 'auto' },
        variants: [
          {
            // cozy-ui stretches standard tabs across the width on mobile
            props: { variant: 'standard' },
            style: {
              [theme.breakpoints.down('md')]: {
                [`& .${tabClasses.root}`]: {
                  flexShrink: 1,
                  flexGrow: 1,
                  flexBasis: 0,
                  maxWidth: 'none'
                }
              }
            }
          }
        ]
      })
    }
  },
  MuiTab: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...theme.typography.subtitle2,
        minWidth: 72,
        padding: '6px 12px',
        [theme.breakpoints.up('sm')]: { minWidth: 160 },
        [`&:hover:not(.${tabClasses.selected}):not(.${tabClasses.disabled})`]: {
          color: theme.vars.palette.text.primary,
          opacity: 1
        },
        [`&:focus:not(.${tabClasses.selected}):not(.${tabClasses.disabled})`]: {
          color: theme.vars.palette.text.primary
        }
      })
    }
  },
  MuiTypography: {
    defaultProps: { variantMapping: { body3: 'p' } },
    styleOverrides: {
      root: ({ theme }) => ({
        variants: [
          {
            // cozy-ui greys captions unless a colour is asked for
            props: ({ ownerState }) =>
              ownerState.variant === 'caption' && !ownerState.color,
            style: { color: theme.vars.palette.text.secondary }
          }
        ]
      })
    }
  },
  MuiLink: {
    defaultProps: {
      underline: 'hover'
    }
  },
  MuiAlert: {
    defaultProps: {
      severity: 'primary',
      // 16px icons; the icon padding below centres them on the first line of
      // the message.
      iconMapping: {
        primary: <Icon icon={Info} />,
        secondary: <Icon icon={Info} />,
        success: <Icon icon={CheckCircle} />,
        warning: <Icon icon={Warning} />,
        error: <Icon icon={WarningCircle} />,
        info: <Icon icon={Info} />
      }
    },
    styleOverrides: {
      root: {
        padding: '8px 16px',
        variants: alertSeverityVariants,
        '&.block': {
          flexWrap: 'wrap',
          // At least half the row: never on the row of the full width action,
          // with an icon or without one
          [`& .${alertClasses.message}`]: { flex: '1 1 0', minWidth: '50%' },
          [`& .${alertClasses.action}`]: {
            flexBasis: '100%',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            paddingLeft: 0
          }
        },
        [`&.blockStart .${alertClasses.action}`]: {
          justifyContent: 'flex-start',
          margin: 0
        },
        [`&.blockCenter .${alertClasses.action}`]: {
          justifyContent: 'center',
          margin: 0
        }
      },
      icon: {
        paddingTop: '9px'
      },
      message: {
        flex: 'auto',
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap'
      },
      action: {
        alignItems: 'center',
        paddingTop: 0
      }
    }
  },
  MuiAlertTitle: {
    styleOverrides: {
      root: {
        width: '100%',
        fontWeight: 'bold'
      }
    }
  },
  MuiAccordion: {
    styleOverrides: {
      root: ({ theme }) => ({
        boxShadow: theme.vars.shadows[1],
        border: `1px solid ${theme.vars.palette.border.main}`,
        overflow: 'hidden',
        marginBottom: 16,
        '&::before': { display: 'none' }
      }),
      rounded: ({ theme }) => ({ borderRadius: theme.shape.borderRadius })
    }
  },
  MuiAccordionSummary: {
    defaultProps: { expandIcon: <AccordionExpandIcon /> },
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: theme.vars.palette.background.default,
        textTransform: 'uppercase',
        fontWeight: 'bold',
        fontSize: theme.typography.pxToRem(14),
        minHeight: 56,
        padding: 0,
        [`&.${accordionSummaryClasses.expanded}`]: { minHeight: 56 }
      }),
      expandIconWrapper: ({ theme }) => ({
        color: theme.vars.palette.text.secondary,
        padding: 12,
        marginLeft: 5,
        marginRight: -12,
        transform: 'rotate(-90deg)',
        [`&.${accordionSummaryClasses.expanded}`]: {
          transform: 'rotate(0deg)'
        }
      }),
      content: {
        paddingLeft: 8,
        paddingRight: 4,
        order: 1,
        '& > :last-child': { paddingRight: 0 },
        [`&.${accordionSummaryClasses.expanded}`]: { margin: '12px 0' }
      }
    }
  },
  MuiAccordionDetails: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: 0,
        borderTop: `1px solid ${theme.vars.palette.border.main}`
      })
    }
  },
  MuiFab: {
    defaultProps: { size: 'medium' },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 28,
        width: 96,
        height: 96,
        color: theme.vars.palette.text.primary,
        backgroundColor: theme.vars.palette.background.paper,
        '&:hover': {
          backgroundColor: `color-mix(in srgb, ${theme.vars.palette.background.paper}, #000 5%)`
        },
        '@media (hover: none)': {
          backgroundColor: theme.vars.palette.background.paper
        }
      }),
      primary: ({ theme }) => ({
        color: theme.vars.palette.primary.dark,
        backgroundColor: theme.vars.palette.primary.light,
        ...theme.applyStyles('dark', {
          color: theme.vars.palette.primary.contrastText
        }),
        '&:hover': {
          backgroundColor: `color-mix(in srgb, ${theme.vars.palette.primary.light}, #000 5%)`
        },
        '@media (hover: none)': {
          backgroundColor: theme.vars.palette.primary.light
        }
      }),
      extended: {
        borderRadius: 16,
        width: 'auto',
        height: 56,
        minWidth: 56,
        padding: '0 20px',
        '&.MuiFab-sizeSmall': {
          borderRadius: 16,
          width: 'auto',
          height: 42,
          minWidth: 42,
          padding: '0 12px'
        },
        '&.MuiFab-sizeMedium': {
          borderRadius: 16,
          width: 'auto',
          height: 48,
          minWidth: 48,
          padding: '0 16px'
        }
      },
      sizeSmall: {
        borderRadius: 12,
        width: 40,
        height: 40
      },
      sizeMedium: {
        borderRadius: 16,
        width: 56,
        height: 56
      }
    }
  },
  MuiTooltip: {
    defaultProps: { arrow: true },
    styleOverrides: {
      tooltip: ({ theme }) => ({
        backgroundColor: alpha(theme.palette.grey[800], 0.9),
        borderRadius: radius.sm,
        variants: [
          {
            props: ({ ownerState }) => !ownerState.touch,
            style: {
              fontSize: theme.typography.pxToRem(16),
              lineHeight: 1.3,
              padding: '8px 12px',
              [theme.breakpoints.up('md')]: {
                ...theme.typography.caption,
                padding: '4px 8px'
              }
            }
          }
        ]
      })
    }
  },
  MuiListItem: {
    styleOverrides: {
      root: listItemRoot
    }
  },
  MuiListItemButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...listItemRoot,
        [`&.${listItemButtonClasses.selected}, &.${listItemButtonClasses.selected}:hover, &.${listItemButtonClasses.focusVisible}, &.${listItemButtonClasses.selected}.${listItemButtonClasses.focusVisible}`]:
          {
            backgroundColor: theme.vars.palette.action.selected
          },
        [`&.${listItemButtonClasses.disabled}`]: {
          opacity: 0.5
        }
      })
    }
  },
  MuiListItemIcon: {
    styleOverrides: {
      root: ({ theme }) => ({
        minWidth: 'auto',
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        color: theme.vars.palette.text.icon
      })
    }
  },
  MuiListSubheader: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...theme.typography.subtitle2,
        paddingTop: 8,
        paddingBottom: 8,
        marginBottom: '0.5rem',
        backgroundColor: theme.vars.palette.background.contrast,
        variants: [
          {
            props: { disableSticky: false },
            style: { backgroundColor: theme.vars.palette.background.default }
          },
          {
            props: { disableGutters: false },
            style: {
              '&.doubleGutters': { paddingLeft: 32, paddingRight: 32 }
            }
          }
        ]
      })
    }
  },
  MuiListItemText: {
    styleOverrides: {
      root: {
        marginTop: 1,
        marginBottom: 1
      },
      secondary: {
        marginTop: 1
      }
    }
  },
  MuiListItemSecondaryAction: {
    styleOverrides: {
      root: {
        right: 0,
        '.doubleGutters > &, .doubleGutters ~ &': {
          marginRight: 16
        }
      }
    }
  },
  MuiMenu: {
    styleOverrides: {
      paper: { maxWidth: 320 }
    }
  },
  MuiMenuItem: {
    styleOverrides: {
      root: ({ theme }) => ({
        gap: 16,
        paddingTop: 4,
        paddingBottom: 4,
        whiteSpace: 'normal',
        wordBreak: 'break-word',
        [`& .${listItemIconClasses.root}`]: {
          minWidth: 'auto',
          width: 'auto',
          height: 'auto',
          color: theme.vars.palette.text.icon
        },
        [`& .${listItemTextClasses.root}`]: {
          marginTop: 1,
          marginBottom: 1
        },
        // Heights stay those of the 16px text: line height in px
        [makeMouseFromMdQuery(theme)]: {
          ...theme.typography.body3,
          lineHeight: '21px',
          [`& .${listItemTextClasses.primary}`]: {
            ...theme.typography.body3,
            lineHeight: '21px'
          }
        },
        variants: [
          {
            props: { dense: false },
            style: { [theme.breakpoints.up('sm')]: { minHeight: 40 } }
          }
        ]
      })
    }
  },
  MuiTableHead: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: theme.vars.palette.background.paper
      })
    }
  },
  MuiTableRow: {
    styleOverrides: {
      root: ({ theme }) => ({
        '&.new': {
          backgroundColor: theme.vars.palette.action.hover
        },
        '&.disabled': {
          pointerEvents: 'none',
          opacity: 0.5
        }
      })
    }
  },
  MuiTableCell: {
    styleOverrides: {
      root: {
        padding: '8px 4px'
      },
      head: ({ theme }) => ({
        ...theme.typography.subtitle2,
        color: theme.vars.palette.text.secondary,
        lineHeight: 1.292
      }),
      body: ({ theme }) => ({
        color: theme.vars.palette.text.secondary,
        // We want cell's sizes to be 2rem of content plus padding and border (49px).
        // CssBaseline makes Twake apps border-box, where 2rem would be the total
        // height, so the cell opts back into content-box to keep the same row.
        boxSizing: 'content-box',
        height: '2rem'
      }),
      sizeSmall: ({ theme }) => ({
        ...theme.typography.subtitle2,
        // restated because the root padding above beats MUI's own size variant
        padding: '0 16px',
        outline: `1px solid ${theme.vars.palette.background.default}`,
        borderBottom: 'none',
        backgroundColor: theme.vars.palette.background.default
      }),
      paddingCheckbox: {
        width: 32,
        padding: 0
      },
      stickyHeader: ({ theme }) => ({
        backgroundColor: theme.vars.palette.background.paper
      })
    }
  },
  MuiTableSortLabel: {
    styleOverrides: {
      root: {
        padding: '8px 0'
      },
      icon: {
        fontSize: 14
      }
    }
  }
}
