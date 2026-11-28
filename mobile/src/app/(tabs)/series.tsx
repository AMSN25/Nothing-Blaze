import { Screen, PageTitle } from '@/components/ui'
import { Catalogue } from '@/components/Catalogue'

export default function SeriesScreen() {
  return (
    <Screen>
      <PageTitle title="Series" subtitle="Bingeable worlds, sorted by what people love." />
      <Catalogue kind="tv" title="Series" />
    </Screen>
  )
}
