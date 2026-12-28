import React, { ReactNode } from 'react'

import { Filter, Icon } from '@linagora/twake-icons'
import { useI18n } from 'twake-i18n'

import { Badge, FilterPill, Header, Logo, Title } from './styles.js'
import type { WidgetFilter } from './types.js'

interface WidgetHeaderProps {
  icon?: ReactNode
  title: ReactNode
  titleId?: string
  badge?: ReactNode
  filters: WidgetFilter[]
  /** Buttons at the end of the header */
  children?: ReactNode
}

const WidgetHeader = ({
  icon,
  title,
  titleId,
  badge,
  filters,
  children
}: WidgetHeaderProps): React.ReactElement => {
  const { t } = useI18n()
  const labels = filters.map(filter => filter.label)

  return (
    <Header>
      {icon && <Logo>{icon}</Logo>}
      <Title id={titleId}>{title}</Title>
      {labels.length > 0 && (
        <FilterPill
          title={t('Widget.filteredBy', { filters: labels.join(', ') })}
        >
          <Icon icon={Filter} size={10} style={{ flexShrink: 0 }} />
          <span className="u-ellipsis">{labels[0]}</span>
          {labels.length > 1 && <span>+{labels.length - 1}</span>}
        </FilterPill>
      )}
      {badge != null && <Badge>{badge}</Badge>}
      {children}
    </Header>
  )
}

export default WidgetHeader
